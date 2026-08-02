/**
 * A single node.
 *
 * Fixed width: varying sizes would lie about importance. The node shows identity and
 * state; everything else lives in the side panel.
 *
 * `role="button"` on a <g> rather than a real <button>: SVG has no interactive element,
 * and a foreignObject button would break both the drawing and keyboard traversal. The
 * rule is disabled for this folder only — see biome.json overrides.
 */

import type { Gate, Item } from "../../knowledge-space/index.js";
import type { RetentionStatus } from "../../progress/index.js";
import { NODE_H, NODE_W, nodeOrigin, wrapTitle } from "./geometry.js";
import { gateLabel } from "./labels.js";

type Props = {
  readonly item: Item;
  readonly gate: Gate;
  readonly retention: RetentionStatus;
  readonly selected: boolean;
  readonly newlyAvailable: boolean;
  readonly progressRatio: number;
  readonly onSelect: (item: Item) => void;
};

const KindGlyph = ({ kind }: { readonly kind: Item["kind"] }): React.ReactElement | null => {
  if (kind === "milestone") {
    return <path className="node-kind" d="M 10 12 L 14 8 L 18 12 L 14 16 Z" />;
  }
  if (kind === "phaseChallenge") {
    return <circle className="node-kind" cx={14} cy={12} r={4} />;
  }
  return null;
};

export const ItemNode = ({
  item,
  gate,
  retention,
  selected,
  newlyAvailable,
  progressRatio,
  onSelect,
}: Props): React.ReactElement => {
  const origin = nodeOrigin(item.position);
  const lines = wrapTitle(item.title);
  const showProgress = gate === "inProgress" && progressRatio > 0;

  return (
    <g
      className="node"
      data-gate={gate}
      data-kind={item.kind}
      data-selected={selected}
      data-newly-available={newlyAvailable}
      transform={`translate(${origin.x} ${origin.y})`}
      onClick={() => onSelect(item)}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          onSelect(item);
        }
      }}
      tabIndex={0}
      role="button"
      aria-label={`${item.title}. ${gateLabel(gate)}`}
    >
      <rect className="node-box" width={NODE_W} height={NODE_H} />

      <KindGlyph kind={item.kind} />

      {lines.map((line, index) => (
        <text
          key={line}
          className="node-title"
          x={NODE_W / 2}
          y={NODE_H / 2 + (lines.length === 1 ? 4 : index * 15 - 3)}
          textAnchor="middle"
        >
          {line}
        </text>
      ))}

      {showProgress ? (
        <>
          <rect
            className="progress-track"
            x={12}
            y={NODE_H - 14}
            width={NODE_W - 24}
            height={3}
            rx={1.5}
          />
          <rect
            className="progress-fill"
            x={12}
            y={NODE_H - 14}
            width={(NODE_W - 24) * progressRatio}
            height={3}
            rx={1.5}
          />
        </>
      ) : null}

      {retention === "fading" ? (
        <circle className="retention-mark" data-status="fading" cx={NODE_W - 12} cy={12} r={4} />
      ) : null}
      {retention === "needsReview" ? (
        <circle
          className="retention-mark"
          data-status="needsReview"
          cx={NODE_W - 12}
          cy={12}
          r={6}
        />
      ) : null}
    </g>
  );
};
