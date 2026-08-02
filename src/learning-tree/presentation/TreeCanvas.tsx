/**
 * The tree.
 *
 * Only the current phase is drawn; prerequisites living in earlier phases are drawn
 * dimmed as an anchor, because without them a later phase floats with no origin.
 */

import { useMemo } from "react";
import type { Area, Item, ItemId, KnowledgeState, PhaseId } from "../../knowledge-space/index.js";
import { gate } from "../../knowledge-space/index.js";
import type { RetentionStatus } from "../../progress/index.js";
import { canvasSize } from "./geometry.js";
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
  const size = useMemo(() => canvasSize(visible.map((item) => item.position)), [visible]);
  const sky = useMemo(() => starfield(size.width, size.height), [size]);

  const hasSelection = selectedId !== undefined;

  return (
    <div className="tree-canvas">
      <svg
        className="tree-svg"
        width="100%"
        height="100%"
        viewBox={`0 0 ${size.width} ${size.height}`}
        preserveAspectRatio="xMidYMid meet"
        aria-label={`Árbol de ${area.name}`}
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
          />
        ))}
      </svg>
    </div>
  );
};
