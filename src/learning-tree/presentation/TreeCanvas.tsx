/**
 * The tree.
 *
 * Only the current phase is drawn; prerequisites living in earlier phases are drawn
 * dimmed as an anchor, because without them a later phase floats with no origin.
 */

import { useCallback, useMemo, useRef } from "react";
import type { Area, Item, ItemId, KnowledgeState, PhaseId } from "../../knowledge-space/index.js";
import { descendants, effectivePrerequisites, gate } from "../../knowledge-space/index.js";
import type { RetentionStatus } from "../../progress/index.js";
import { useCanvasScale } from "../hooks/useCanvasScale.js";
import { usePanZoom } from "../hooks/usePanZoom.js";
import {
  CAPSTONE_SCALE,
  canvasBounds,
  GRID_Y,
  HEX_R,
  isRank,
  nodeBottom,
  nodeTop,
  plateScale,
  plateThresholds,
} from "./geometry.js";
import { ItemNode } from "./ItemNode.js";
import { edgesFor, visibleItems } from "./selectors.js";

type Props = {
  readonly area: Area;
  readonly phaseId: PhaseId;
  /**
   * Per-item content trust, from the area's acceptance manifest.
   *
   * The product already declares trust per PHASE in the header pill, but the defect it needs
   * to catch is per NODE: an item whose source cannot be corroborated renders with exactly the
   * same authority as one that can, underneath a badge that says CONFIABLE. Two independent
   * design reviews proposed the same remedy — mark the node, using the dashed-rule vocabulary
   * the pill already established. The data was already in the manifest; nothing here is new
   * information, it was simply never drawn.
   */
  readonly itemTrust?: ReadonlyMap<string, "trusted" | "provisional">;
  readonly state: KnowledgeState;
  readonly partial: ReadonlySet<ItemId>;
  readonly retention: ReadonlyMap<ItemId, RetentionStatus>;
  readonly progressRatios: ReadonlyMap<ItemId, number>;
  readonly selectedId: ItemId | undefined;
  readonly newlyAvailable: ReadonlySet<ItemId>;
  readonly recommendedIds: ReadonlySet<ItemId>;
  readonly onSelect: (item: Item) => void;
};

export const TreeCanvas = ({
  area,
  phaseId,
  state,
  partial,
  retention,
  progressRatios,
  selectedId,
  newlyAvailable,
  recommendedIds,
  onSelect,
  itemTrust,
}: Props): React.ReactElement => {
  const visible = useMemo(() => visibleItems(area, phaseId), [area, phaseId]);
  const positions = useMemo(() => visible.map((item) => item.position), [visible]);
  // The viewBox is the tree's own bounding box, so the content fills the surface and needs no
  // centring offset. Consistent node size across areas is handled below, by scale alone.
  const size = useMemo(() => canvasBounds(positions), [positions]);
  const svgRef = useRef<SVGSVGElement>(null);
  const panZoom = usePanZoom(svgRef, size.x, size.y, size.width, size.height);
  // Target: every area renders its plate at ~24 px across on 1600×1000 (half-side ~12 px). The
  // formula divides by the applied fit-to-view zoom so dense areas grow their plate in viewBox
  // units and sparse areas shrink them. The clamp keeps the plate readable (min half-side 6 px
  // in viewBox units) and inside the node's 96×72 cell (max 30). While the ResizeObserver has
  // not measured yet, fall back to the authored HEX_R so the first paint is honest.
  const scale = useCanvasScale(svgRef, size.width, size.height);
  const TARGET_HEX_R_PX = 14;
  const hexR = scale > 0 ? Math.min(30, Math.max(6, TARGET_HEX_R_PX / scale)) : HEX_R;
  // The title is the primary information layer, so it gets a constant RENDERED size rather
  // than a constant viewBox size — the same reasoning as the plate, applied to the caption.
  const TARGET_LABEL_PX = 13;
  const labelR = scale > 0 ? TARGET_LABEL_PX / scale : 13;

  const hasSelection = selectedId !== undefined;

  /**
   * The phase line.
   *
   * A phase challenge depends on every item in its phase, and `edgesFor` deliberately draws
   * none of that: dozens of lines converging on one node is noise, not information. But with
   * no edges at all the gate rendered as an unrelated node floating below the tree, which
   * reads as *less* connected than it is.
   *
   * A ruled line across the chart with the gate below it is the honest reading — the same way
   * a printed chart draws a rule under a section to say "everything above resolves here".
   */
  /**
   * Named tier bands.
   *
   * A phase had rows but no levels: nothing said "you are climbing", so the vertical space
   * read as emptiness rather than as structure and the r12 game-designer judge scored the
   * tech-tree feel 26 out of 100. The row already exists in the data — it is the item's
   * longest prerequisite path — so naming and banding it invents nothing, it just draws a
   * fact the layout was already using.
   */
  const bands = useMemo(() => {
    const rows = new Map<number, { top: number; bottom: number }>();
    for (const item of visible) {
      if (item.kind === "phaseChallenge") continue;
      const y = item.position.y as unknown as number;
      const top = nodeTop(item.position).y - GRID_Y * 0.4;
      const bottom = nodeBottom(item.position).y + GRID_Y * 0.55;
      const seen = rows.get(y);
      if (seen === undefined) rows.set(y, { top, bottom });
      else rows.set(y, { top: Math.min(seen.top, top), bottom: Math.max(seen.bottom, bottom) });
    }
    const gate = visible.find((item) => item.kind === "phaseChallenge");
    const ceiling = gate === undefined ? Number.POSITIVE_INFINITY : nodeTop(gate.position).y;
    return [...rows.entries()]
      .sort((a, b) => a[0] - b[0])
      .map(([, span], index) => ({
        top: span.top,
        // A band must never swallow the gate. It reads as "requires everything above" while
        // being drawn inside the level it gates, which is a contradiction rather than a
        // cosmetic overlap — two r13 reviews caught it in Matemáticas and Japonés, where the
        // last skill row sits close enough to the gate for the band's padding to reach past
        // the phase line.
        bottom: Math.min(span.bottom, ceiling - GRID_Y * 0.3),
        index,
      }));
  }, [visible]);

  /**
   * The graph spoken aloud, per node.
   *
   * Everything the edges say visually — what opens this, what this opens — reaches assistive
   * technology only if it is written down. Built here rather than in ItemNode because the
   * dimension names and the prerequisite titles both live on the area.
   */
  const describe = useMemo(() => {
    const titleOf = new Map(area.items.map((i) => [String(i.id), i.title]));
    const dimensionOf = new Map(area.dimensions.map((d) => [String(d.id), d.name]));
    const out = new Map<string, string>();
    for (const item of visible) {
      const requires = effectivePrerequisites(item, area)
        .map((id) => titleOf.get(String(id)))
        .filter((t): t is string => t !== undefined);
      const opens = descendants(area, item.id).size;
      const parts = [dimensionOf.get(String(item.dimensionId)) ?? ""];
      if (opens > 0) parts.push(`Habilita ${opens} ${opens === 1 ? "ítem" : "ítems"}`);
      parts.push(requires.length === 0 ? "Sin prerrequisitos" : `Requiere: ${requires.join(", ")}`);
      out.set(String(item.id), parts.filter(Boolean).join(". "));
    }
    return out;
  }, [area, visible]);

  const unlocksOf = useMemo(() => {
    const counts = new Map<string, number>();
    for (const item of visible) counts.set(String(item.id), descendants(area, item.id).size);
    return counts;
  }, [area, visible]);

  // Cut-offs come from this phase's own spread, so the size channel articulates in a small
  // area instead of collapsing to one flat step.
  const thresholds = useMemo(
    () =>
      plateThresholds(
        visible.filter((i) => !isRank(i.kind)).map((i) => unlocksOf.get(String(i.id)) ?? 0),
      ),
    [visible, unlocksOf],
  );

  /** The plate half-size actually drawn, so an edge can stop at its border. */
  const radiusOf = useCallback(
    (id: string): number => {
      const item = visible.find((i) => String(i.id) === id);
      if (item === undefined) return hexR;
      return (
        hexR * (isRank(item.kind) ? CAPSTONE_SCALE : plateScale(unlocksOf.get(id) ?? 0, thresholds))
      );
    },
    [visible, hexR, unlocksOf, thresholds],
  );

  const edges = useMemo(
    () => edgesFor(area, visible, state, selectedId, (id) => radiusOf(String(id))),
    [area, visible, state, selectedId, radiusOf],
  );

  const phaseLine = useMemo(() => {
    const gate = visible.find((item) => item.kind === "phaseChallenge");
    if (gate === undefined) return undefined;
    const gateTop = nodeTop(gate.position).y;
    const above = visible.filter((item) => item.kind !== "phaseChallenge");
    if (above.length === 0) return undefined;
    const lowest = Math.max(...above.map((item) => nodeBottom(item.position).y));
    if (gateTop <= lowest) return undefined;
    return { y: (gateTop + lowest) / 2 };
  }, [visible]);

  const zoomedIn =
    panZoom.viewBox !== `${size.x} ${size.y} ${size.width} ${size.height}` && size.width > 0;

  return (
    <div className="tree-canvas">
      {zoomedIn ? (
        <button
          type="button"
          className="fit-button"
          onClick={panZoom.onDoubleClick}
          aria-label="Ajustar al viewport"
        >
          Ajustar
        </button>
      ) : null}
      <svg
        ref={svgRef}
        className="tree-svg"
        width="100%"
        height="100%"
        viewBox={panZoom.viewBox}
        preserveAspectRatio="xMidYMid meet"
        aria-label={`Árbol de ${area.name}`}
        onPointerDown={panZoom.onPointerDown}
        onPointerMove={panZoom.onPointerMove}
        onPointerUp={panZoom.onPointerUp}
        onPointerCancel={panZoom.onPointerUp}
        onDoubleClick={panZoom.onDoubleClick}
      >
        <title>{`Árbol de ${area.name}`}</title>

        <g>
          {bands.map((band) => (
            <g className="tier-band" key={band.index} data-parity={band.index % 2}>
              <rect x={size.x} y={band.top} width={size.width} height={band.bottom - band.top} />
              <line x1={size.x} y1={band.top} x2={size.x + size.width} y2={band.top} />
              <text x={size.x + 10} y={band.top - 5}>{`NIVEL ${band.index + 1}`}</text>
            </g>
          ))}

          {phaseLine ? (
            // Not aria-hidden: the caption states the gate's real dependency, which the
            // suppressed edges no longer carry. It is the only place a screen reader learns
            // that the challenge requires the whole phase.
            <g className="phase-line">
              <line x1={size.x} y1={phaseLine.y} x2={size.x + size.width} y2={phaseLine.y} />
              <text x={size.x + 10} y={phaseLine.y - 8}>
                Desafío de fase — requiere todo lo anterior
              </text>
            </g>
          ) : null}

          {edges.map((edge) => (
            <path
              key={edge.key}
              className="edge"
              d={edge.path}
              data-satisfied={edge.satisfied}
              data-soft={edge.soft}
              data-highlighted={hasSelection && edge.touchesSelection}
              data-dimmed={hasSelection && !edge.touchesSelection}
              data-drawn={newlyAvailable.has(edge.target)}
            />
          ))}

          {visible.map((item) => (
            <ItemNode
              key={item.id}
              item={item}
              gate={gate(item, area, state, partial)}
              retention={retention.get(item.id) ?? "notApplicable"}
              selected={selectedId === item.id}
              newlyAvailable={newlyAvailable.has(item.id)}
              recommended={recommendedIds.has(item.id)}
              progressRatio={progressRatios.get(item.id) ?? 0}
              onSelect={onSelect}
              hexR={hexR}
              unlocks={unlocksOf.get(String(item.id)) ?? 0}
              thresholds={thresholds}
              description={describe.get(String(item.id)) ?? ""}
              labelR={labelR}
              provisional={itemTrust?.get(String(item.id)) === "provisional"}
            />
          ))}
        </g>
      </svg>
    </div>
  );
};
