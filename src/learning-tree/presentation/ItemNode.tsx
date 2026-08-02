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
import { HEX_R, NODE_CX, NODE_CY, NODE_H, NODE_W, nodeOrigin, wrapTitle } from "./geometry.js";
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
  /**
   * Effective hex circumradius in viewBox units. TreeCanvas measures the canvas at runtime
   * and scales this inversely to the fit-to-view zoom, so the RENDERED hex stays clamped to
   * a similar pixel size regardless of the tree's viewBox size (design-review round 7: hex
   * was 7 px on Inglés vs 29 px on Japonés). Defaults to HEX_R when unspecified.
   */
  readonly hexR?: number;
};

// NODE_CX/NODE_CY/HEX_R live in geometry.ts so the layout checker can measure the visible
// hex box (not the invisible NODE_W×NODE_H hit-area) when deciding whether an edge crosses.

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

/** A regular flat-top hexagon centred at (NODE_CX, NODE_CY) with circumradius `r`. */
const hexPointsAt = (r: number): string => {
  const points: string[] = [];
  for (let i = 0; i < 6; i++) {
    const angle = (Math.PI / 3) * i - Math.PI / 6; // flat-top
    const x = NODE_CX + r * Math.cos(angle);
    const y = NODE_CY + r * Math.sin(angle);
    points.push(`${x.toFixed(3)},${y.toFixed(3)}`);
  }
  return points.join(" ");
};

/** Progress arc around the node, clockwise from 12 o'clock, proportional to `ratio` (0..1). */
const arcPath = (ratio: number, r: number): string => {
  const rr = r + 3;
  const angle = Math.min(1, Math.max(0, ratio)) * 2 * Math.PI;
  const endX = NODE_CX + rr * Math.sin(angle);
  const endY = NODE_CY - rr * Math.cos(angle);
  const large = ratio > 0.5 ? 1 : 0;
  return `M ${NODE_CX} ${NODE_CY - rr} A ${rr} ${rr} 0 ${large} 1 ${endX} ${endY}`;
};

const NodeShape = ({
  kind,
  glyph,
  r,
}: {
  readonly kind: Item["kind"];
  readonly glyph: string;
  readonly r: number;
}): React.ReactElement => {
  const points = hexPointsAt(r);
  if (kind === "milestone") {
    // Rombo dorado: silueta única, escalada al mismo radio circunscrito que el hex.
    const d = `M ${NODE_CX} ${NODE_CY - r} L ${NODE_CX + r} ${NODE_CY} L ${NODE_CX} ${NODE_CY + r} L ${NODE_CX - r} ${NODE_CY} Z`;
    return <path className="star" data-shape="milestone" d={d} />;
  }
  if (kind === "phaseChallenge") {
    // Doble anillo hexagonal — silueta distinta al mismo radio.
    return (
      <>
        <polygon className="star" data-shape="challenge" points={points} />
        <polygon
          className="star-inner"
          data-shape="challenge"
          points={points}
          transform={`translate(${NODE_CX} ${NODE_CY}) scale(0.55) translate(${-NODE_CX} ${-NODE_CY})`}
        />
      </>
    );
  }
  return (
    <>
      <polygon className="star" data-shape="hex" points={points} />
      <text
        className="node-glyph"
        x={NODE_CX}
        y={NODE_CY}
        textAnchor="middle"
        dominantBaseline="central"
        style={{ fontSize: `${Math.max(9, r * 1.05).toFixed(1)}px` }}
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
  hexR = HEX_R,
}: Props): React.ReactElement => {
  const origin = nodeOrigin(item.position);
  const lines = wrapTitle(item.title);
  const showProgress = gate === "inProgress" && progressRatio > 0;
  // Label sits below the hex; the retention mark sits at the hex's top-right corner.
  const labelBaseY = NODE_CY + hexR + 12;
  const labelStep = Math.max(12, hexR * 1.1);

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

      <NodeShape kind={item.kind} glyph={glyphOf(item.dimensionId)} r={hexR} />
      {showProgress ? <path className="progress-arc" d={arcPath(progressRatio, hexR)} /> : null}

      {lines.map((line, index) => (
        <text
          key={line}
          className="node-title"
          x={NODE_CX}
          y={labelBaseY + index * labelStep}
          textAnchor="middle"
          style={{ fontSize: `${Math.max(10, hexR * 0.9).toFixed(1)}px` }}
        >
          {line}
        </text>
      ))}

      {retention === "fading" ? (
        <circle
          className="retention-mark"
          data-status="fading"
          cx={NODE_CX + hexR}
          cy={NODE_CY - hexR}
          r={Math.max(2.5, hexR * 0.32)}
        />
      ) : null}
      {retention === "needsReview" ? (
        <circle
          className="retention-mark"
          data-status="needsReview"
          cx={NODE_CX + hexR}
          cy={NODE_CY - hexR}
          r={Math.max(3.5, hexR * 0.45)}
        />
      ) : null}
    </g>
  );
};
