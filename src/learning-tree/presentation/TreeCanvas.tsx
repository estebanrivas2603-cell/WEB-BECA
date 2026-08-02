/**
 * The tree.
 *
 * Only the current phase is drawn; prerequisites living in earlier phases are drawn
 * dimmed as an anchor, because without them a later phase floats with no origin.
 */

import { useMemo, useRef } from "react";
import type { Area, Item, ItemId, KnowledgeState, PhaseId } from "../../knowledge-space/index.js";
import { gate } from "../../knowledge-space/index.js";
import type { RetentionStatus } from "../../progress/index.js";
import { useCanvasScale } from "../hooks/useCanvasScale.js";
import { usePanZoom } from "../hooks/usePanZoom.js";
import { canvasSize, HEX_R, naturalCanvasSize } from "./geometry.js";
import { ItemNode } from "./ItemNode.js";
import { edgesFor, visibleItems } from "./selectors.js";
import { starfield } from "./starfield.js";

type Props = {
  readonly area: Area;
  readonly phaseId: PhaseId;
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
}: Props): React.ReactElement => {
  const visible = useMemo(() => visibleItems(area, phaseId), [area, phaseId]);
  const edges = useMemo(
    () => edgesFor(area, visible, state, selectedId),
    [area, visible, state, selectedId],
  );
  const positions = useMemo(() => visible.map((item) => item.position), [visible]);
  const size = useMemo(() => canvasSize(positions), [positions]);
  // Centre the tree inside the aspect-normalised canvas — natural bounding box goes at (0,0),
  // and the padded canvas around it shifts content to the middle so sparse areas do not hug
  // the top-left corner of the viewBox after normalisation.
  const centre = useMemo(() => {
    const natural = naturalCanvasSize(positions);
    return { x: (size.width - natural.width) / 2, y: (size.height - natural.height) / 2 };
  }, [positions, size]);
  const sky = useMemo(() => starfield(size.width, size.height), [size]);
  const svgRef = useRef<SVGSVGElement>(null);
  const panZoom = usePanZoom(svgRef, size.width, size.height);
  // Target: every area renders its hex at ~24 px diameter on 1600×1000 (radius ~12 px). The
  // formula divides by the applied fit-to-view zoom so dense areas grow their hex in viewBox
  // units and sparse areas shrink them. The clamp keeps the hex readable (min radius 6 px in
  // viewBox units) and inside the node's 96×72 cell (max radius 30). While the ResizeObserver
  // has not measured yet, fall back to the authored HEX_R so the first paint is honest.
  const scale = useCanvasScale(svgRef, size.width, size.height);
  const TARGET_HEX_R_PX = 12;
  const hexR = scale > 0 ? Math.min(30, Math.max(6, TARGET_HEX_R_PX / scale)) : HEX_R;

  const hasSelection = selectedId !== undefined;

  const zoomedIn = panZoom.viewBox !== `0 0 ${size.width} ${size.height}` && size.width > 0;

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

        {/* Decoration only: nameless, non-interactive circles are ignored by assistive tech. */}
        <g className="starfield">
          {sky.map((star) => (
            <circle
              key={`${star.x.toFixed(1)}-${star.y.toFixed(1)}`}
              cx={star.x}
              cy={star.y}
              r={star.r}
              opacity={star.opacity}
            />
          ))}
        </g>

        <g transform={`translate(${centre.x} ${centre.y})`}>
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
            />
          ))}
        </g>
      </svg>
    </div>
  );
};
