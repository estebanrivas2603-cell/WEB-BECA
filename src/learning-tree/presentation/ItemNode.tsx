/**
 * A single node — a star in the map.
 *
 * The star carries state (brightness/glow) and dimension (core tint); the label sits below it.
 * The old <rect> stays as an invisible hit area so geometry, hit-testing and the layout check
 * are untouched. Fixed size: a bigger star would lie about importance.
 *
 * `role="button"` on a <g> rather than a real <button>: SVG has no interactive element, and a
 * foreignObject button would break drawing and keyboard traversal. Disabled for this folder
 * only — see biome.json overrides.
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
  /** The single star the recommendation panel points to next — it breathes to draw the eye. */
  readonly recommended: boolean;
  readonly progressRatio: number;
  readonly onSelect: (item: Item) => void;
};

const STAR_CX = NODE_W / 2;
const STAR_CY = 16;
// Uniform for every node (size never lies about importance), but large enough that a state's
// ring/glow is legible at node scale — the recurring design-review note.
const STAR_R = 6.5;

/** Progress arc around the star, clockwise from 12 o'clock, proportional to `ratio` (0..1). */
const arcPath = (ratio: number): string => {
  const rr = STAR_R + 4;
  const angle = Math.min(1, Math.max(0, ratio)) * 2 * Math.PI;
  const endX = STAR_CX + rr * Math.sin(angle);
  const endY = STAR_CY - rr * Math.cos(angle);
  const large = ratio > 0.5 ? 1 : 0;
  return `M ${STAR_CX} ${STAR_CY - rr} A ${rr} ${rr} 0 ${large} 1 ${endX} ${endY}`;
};

const Star = ({ kind }: { readonly kind: Item["kind"] }): React.ReactElement => {
  if (kind === "milestone") {
    // Rombo dorado: el hito, donde el árbol toca el mundo real.
    const d = `M ${STAR_CX} ${STAR_CY - 8} L ${STAR_CX + 8} ${STAR_CY} L ${STAR_CX} ${STAR_CY + 8} L ${STAR_CX - 8} ${STAR_CY} Z`;
    return <path className="star" data-shape="milestone" d={d} />;
  }
  if (kind === "phaseChallenge") {
    // Anillo: el hub de la constelación de la fase (mismo peso, glifo distinto).
    return (
      <circle className="star" data-shape="challenge" cx={STAR_CX} cy={STAR_CY} r={STAR_R + 1} />
    );
  }
  return <circle className="star" cx={STAR_CX} cy={STAR_CY} r={STAR_R} />;
};

export const ItemNode = ({
  item,
  gate,
  retention,
  selected,
  newlyAvailable,
  recommended,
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
      data-dimension={item.dimensionId}
      data-selected={selected}
      data-newly-available={newlyAvailable}
      data-recommended={recommended}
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

      <Star kind={item.kind} />
      {showProgress ? <path className="progress-arc" d={arcPath(progressRatio)} /> : null}
      <line
        className="dim-underline"
        x1={STAR_CX - 11}
        y1={STAR_CY + STAR_R + 4}
        x2={STAR_CX + 11}
        y2={STAR_CY + STAR_R + 4}
      />

      {lines.map((line, index) => (
        <text key={line} className="node-title" x={STAR_CX} y={34 + index * 14} textAnchor="middle">
          {line}
        </text>
      ))}

      {retention === "fading" ? (
        <circle
          className="retention-mark"
          data-status="fading"
          cx={STAR_CX + 9}
          cy={STAR_CY - 7}
          r={3.5}
        />
      ) : null}
      {retention === "needsReview" ? (
        <circle
          className="retention-mark"
          data-status="needsReview"
          cx={STAR_CX + 9}
          cy={STAR_CY - 7}
          r={5}
        />
      ) : null}
    </g>
  );
};
