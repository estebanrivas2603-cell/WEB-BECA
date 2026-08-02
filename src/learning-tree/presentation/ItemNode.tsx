/**
 * A single node — a hex tile in the skill map.
 *
 * A regular hexagon carries state (fill/glow/ring), dimension (tint + glyph inside), and the
 * label sits below it. The old <rect> stays as an invisible hit area so geometry, hit-testing
 * and the layout check are untouched. Fixed size — a bigger hex would lie about importance.
 *
 * `role="button"` on a <g> rather than a real <button>: SVG has no interactive element, and a
 * foreignObject button would break drawing and keyboard traversal. Disabled for this folder
 * only — see biome.json overrides.
 */

import type { DimensionId, Gate, Item } from "../../knowledge-space/index.js";
import type { RetentionStatus } from "../../progress/index.js";
import { NODE_H, NODE_W, nodeOrigin, wrapTitle } from "./geometry.js";
import { gateLabel } from "./labels.js";

type Props = {
  readonly item: Item;
  readonly gate: Gate;
  readonly retention: RetentionStatus;
  readonly selected: boolean;
  readonly newlyAvailable: boolean;
  /** The single hex the recommendation panel points to next — it breathes to draw the eye. */
  readonly recommended: boolean;
  readonly progressRatio: number;
  readonly onSelect: (item: Item) => void;
};

const NODE_CX = NODE_W / 2;
const NODE_CY = 16;
// Uniform for every node (size never lies about importance). The hex circumradius is larger
// than the old star radius because the glyph must be legible inside it at map scale.
const HEX_R = 11;

/**
 * Glyph per dimension. A short letter (roman) or a single kanji for Japanese writing-system,
 * so the map carries dimension information redundantly (color + shape channel), addressing the
 * design-review round-6 note that "dimension effectively lives only in the legend".
 */
export const DIMENSION_GLYPH: Readonly<Record<string, string>> = {
  grammar: "G",
  vocabulary: "V",
  listening: "L",
  speaking: "S",
  reading: "R",
  writing: "W",
  pronunciation: "P",
  core: "M",
  "writing-system": "書",
};

const glyphOf = (dimensionId: DimensionId): string => DIMENSION_GLYPH[dimensionId] ?? "•";

/** A regular flat-top hexagon centred at (NODE_CX, NODE_CY) with circumradius HEX_R. */
const hexPoints = ((): string => {
  const points: string[] = [];
  for (let i = 0; i < 6; i++) {
    const angle = (Math.PI / 3) * i - Math.PI / 6; // flat-top
    const x = NODE_CX + HEX_R * Math.cos(angle);
    const y = NODE_CY + HEX_R * Math.sin(angle);
    points.push(`${x.toFixed(3)},${y.toFixed(3)}`);
  }
  return points.join(" ");
})();

/** Progress arc around the node, clockwise from 12 o'clock, proportional to `ratio` (0..1). */
const arcPath = (ratio: number): string => {
  const rr = HEX_R + 3;
  const angle = Math.min(1, Math.max(0, ratio)) * 2 * Math.PI;
  const endX = NODE_CX + rr * Math.sin(angle);
  const endY = NODE_CY - rr * Math.cos(angle);
  const large = ratio > 0.5 ? 1 : 0;
  return `M ${NODE_CX} ${NODE_CY - rr} A ${rr} ${rr} 0 ${large} 1 ${endX} ${endY}`;
};

const NodeShape = ({
  kind,
  glyph,
}: {
  readonly kind: Item["kind"];
  readonly glyph: string;
}): React.ReactElement => {
  if (kind === "milestone") {
    // Rombo dorado: el hito, donde el árbol toca el mundo real. Silueta única.
    const d = `M ${NODE_CX} ${NODE_CY - 10} L ${NODE_CX + 10} ${NODE_CY} L ${NODE_CX} ${NODE_CY + 10} L ${NODE_CX - 10} ${NODE_CY} Z`;
    return <path className="star" data-shape="milestone" d={d} />;
  }
  if (kind === "phaseChallenge") {
    // Doble anillo hexagonal: el hub de la fase, silueta claramente distinta.
    return (
      <>
        <polygon className="star" data-shape="challenge" points={hexPoints} />
        <polygon
          className="star-inner"
          data-shape="challenge"
          points={hexPoints}
          transform={`translate(${NODE_CX} ${NODE_CY}) scale(0.55) translate(${-NODE_CX} ${-NODE_CY})`}
        />
      </>
    );
  }
  return (
    <>
      <polygon className="star" data-shape="hex" points={hexPoints} />
      <text
        className="node-glyph"
        x={NODE_CX}
        y={NODE_CY}
        textAnchor="middle"
        dominantBaseline="central"
      >
        {glyph}
      </text>
    </>
  );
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

      <NodeShape kind={item.kind} glyph={glyphOf(item.dimensionId)} />
      {showProgress ? <path className="progress-arc" d={arcPath(progressRatio)} /> : null}

      {lines.map((line, index) => (
        <text
          key={line}
          className="node-title"
          x={NODE_CX}
          y={NODE_CY + HEX_R + 12 + index * 14}
          textAnchor="middle"
        >
          {line}
        </text>
      ))}

      {retention === "fading" ? (
        <circle
          className="retention-mark"
          data-status="fading"
          cx={NODE_CX + HEX_R}
          cy={NODE_CY - HEX_R}
          r={3.5}
        />
      ) : null}
      {retention === "needsReview" ? (
        <circle
          className="retention-mark"
          data-status="needsReview"
          cx={NODE_CX + HEX_R}
          cy={NODE_CY - HEX_R}
          r={5}
        />
      ) : null}
    </g>
  );
};
