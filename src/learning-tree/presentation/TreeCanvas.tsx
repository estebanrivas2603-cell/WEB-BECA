/**
 * The tree.
 *
 * Only the current phase is drawn; prerequisites living in earlier phases are drawn
 * dimmed as an anchor, because without them a later phase floats with no origin.
 */

import { useMemo } from "react";
import type { Area, Item, ItemId, KnowledgeState, PhaseId } from "../../knowledge-space/index.js";
import { effectivePrerequisites, gate, isActive } from "../../knowledge-space/index.js";
import type { RetentionStatus } from "../../progress/index.js";
import { canvasSize, orthogonalPath } from "./geometry.js";
import { ItemNode } from "./ItemNode.js";

type Props = {
  readonly area: Area;
  readonly phaseId: PhaseId;
  readonly state: KnowledgeState;
  readonly partial: ReadonlySet<ItemId>;
  readonly retention: ReadonlyMap<ItemId, RetentionStatus>;
  readonly progressRatios: ReadonlyMap<ItemId, number>;
  readonly selectedId: ItemId | undefined;
  readonly newlyAvailable: ReadonlySet<ItemId>;
  readonly onSelect: (item: Item) => void;
};

type Edge = {
  readonly key: string;
  readonly path: string;
  readonly satisfied: boolean;
  readonly soft: boolean;
  readonly touchesSelection: boolean;
};

/** Items of the current phase, plus earlier-phase prerequisites drawn as anchors. */
const visibleItems = (area: Area, phaseId: PhaseId): readonly Item[] => {
  const active = area.items.filter(isActive);
  const inPhaseIds = new Set(active.filter((item) => item.phaseId === phaseId).map((i) => i.id));

  const anchorIds = new Set<ItemId>();
  for (const item of active) {
    if (!inPhaseIds.has(item.id)) continue;
    for (const id of effectivePrerequisites(item, area)) {
      if (!inPhaseIds.has(id)) anchorIds.add(id);
    }
  }
  return active.filter((item) => inPhaseIds.has(item.id) || anchorIds.has(item.id));
};

const edgesFor = (
  area: Area,
  shown: readonly Item[],
  state: KnowledgeState,
  selectedId: ItemId | undefined,
): readonly Edge[] => {
  const byId = new Map(shown.map((item) => [item.id, item]));

  const build = (item: Item, id: ItemId, soft: boolean): readonly Edge[] => {
    const from = byId.get(id);
    if (from === undefined) return [];
    return [
      {
        key: `${soft ? "soft:" : ""}${id}->${item.id}`,
        path: orthogonalPath(from.position, item.position),
        satisfied: !soft && state.has(id),
        soft,
        touchesSelection: selectedId === id || selectedId === item.id,
      },
    ];
  };

  return shown.flatMap((item) => {
    // A phase challenge depends on every item of its phase. Drawing that is dozens of
    // lines converging on one node, which turns the tree into noise — the relationship
    // is real, it just is not readable as edges. It is stated in the side panel instead.
    // This only became obvious once the tree was actually rendered.
    if (item.kind === "phaseChallenge") return [];
    return [
      ...effectivePrerequisites(item, area).flatMap((id) => build(item, id, false)),
      ...item.softPrerequisiteIds.flatMap((id) => build(item, id, true)),
    ];
  });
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
  onSelect,
}: Props): React.ReactElement => {
  const visible = useMemo(() => visibleItems(area, phaseId), [area, phaseId]);
  const edges = useMemo(
    () => edgesFor(area, visible, state, selectedId),
    [area, visible, state, selectedId],
  );
  const size = useMemo(() => canvasSize(visible.map((item) => item.position)), [visible]);

  const hasSelection = selectedId !== undefined;

  return (
    <div className="tree-canvas">
      <svg
        className="tree-svg"
        width={size.width}
        height={size.height}
        aria-label={`Árbol de ${area.name}`}
      >
        <title>{`Árbol de ${area.name}`}</title>

        {edges.map((edge) => (
          <path
            key={edge.key}
            className="edge"
            d={edge.path}
            data-satisfied={edge.satisfied}
            data-soft={edge.soft}
            data-highlighted={hasSelection && edge.touchesSelection}
            data-dimmed={hasSelection && !edge.touchesSelection}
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
            progressRatio={progressRatios.get(item.id) ?? 0}
            onSelect={onSelect}
          />
        ))}
      </svg>
    </div>
  );
};
