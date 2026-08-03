/**
 * A single node — a struck plate in the study chart.
 *
 * Every item is a square plate the size of a manuscript-paper cell (原稿用紙), with the
 * dimension glyph struck into it and the title set below. The square is not a stylistic
 * choice alone: it is exactly the box `layout.ts` measures when deciding whether an edge
 * crosses a node, so what the checker guarantees is what the eye sees.
 *
 * Four materials carry four meanings and never overlap — see tokens.css. Mastery is the
 * 済 seal and nothing else.
 *
 * `role="button"` on a <g> rather than a real <button>: SVG has no interactive element, and
 * a foreignObject button would break drawing and keyboard traversal. Disabled for this
 * folder only — see biome.json overrides.
 */

import type { DimensionId, Gate, Item } from "../../knowledge-space/index.js";
import type { RetentionStatus } from "../../progress/index.js";
import {
  CAPSTONE_SCALE,
  HEX_R,
  isRank,
  NODE_CX,
  NODE_CY,
  NODE_H,
  NODE_W,
  nodeOrigin,
  plateScale,
  wrapTitle,
} from "./geometry.js";
import { gateLabel } from "./labels.js";

type Props = {
  readonly item: Item;
  readonly gate: Gate;
  readonly retention: RetentionStatus;
  readonly selected: boolean;
  readonly newlyAvailable: boolean;
  /** The single plate the recommendation panel points to next — its keyline thickens. */
  readonly recommended: boolean;
  readonly progressRatio: number;
  readonly onSelect: (item: Item) => void;
  /**
   * Effective plate half-side in viewBox units. TreeCanvas measures the canvas at runtime and
   * scales this inversely to the fit-to-view zoom, so the RENDERED plate stays clamped to a
   * similar pixel size regardless of the tree's viewBox size (design-review round 7: the node
   * was 7 px on Inglés vs 29 px on Japonés). Defaults to HEX_R when unspecified.
   */
  readonly hexR?: number;
  /**
   * How many items this one ultimately unlocks. Drives the plate's size — see
   * geometry.ts::plateScale for why size is now allowed to carry a meaning.
   */
  readonly unlocks?: number;
  /** The area's own third-quartile cut-offs — see geometry.ts::plateThresholds. */
  readonly thresholds?: { readonly hub: number; readonly branch: number };
  /**
   * The graph, in words, for assistive technology.
   *
   * A node announced as "Pronombres, botón" tells a screen-reader user nothing about what it
   * requires or opens — which is the only reason the artefact exists. The edges carry that
   * visually and carry nothing at all to the accessibility tree, so it is spelled out here:
   * dimension, unlock count, and the prerequisites by name (WCAG 1.3.1 and 1.1.1).
   */
  readonly description?: string;
  /**
   * Title size in viewBox units, already divided by the applied zoom so it renders at a
   * constant pixel size. Clamping it in viewBox units — which is what it did — meant the
   * same 13 units drew 17 px on a sparse area and 9 px on a dense one, a 2.2x spread of the
   * primary information layer. Both r13 reviews traced the illegible labels back to this.
   */
  readonly labelR?: number;
  /**
   * The item's own source could not be corroborated. Drawn as a dashed frame, the same
   * vocabulary the header pill uses for a provisional phase, so a citation the product cannot
   * stand behind says so where the reader is actually looking.
   */
  readonly provisional?: boolean;
};

/**
 * Glyph per dimension, struck into the plate. This is now the ONLY channel carrying
 * dimension — the palette holds four meanings (ink, copper, brass, vermilion) and dimension
 * is not one of them. A shape channel is the colour-blind-safe one, so dropping the eight
 * dimension hues costs nothing in accessibility and settles the "green means two things"
 * collision for good.
 *
 * The symbols themselves are unchanged from the set all five r11 judges validated: iconic,
 * language-neutral, and legible down to 10 px, which the denser kanji alternatives are not
 * at plate scale.
 */
export const DIMENSION_GLYPH: Readonly<Record<string, string>> = {
  grammar: "A",
  vocabulary: "≡",
  listening: "♪",
  speaking: "◗",
  reading: "▤",
  writing: "✎",
  pronunciation: "◈",
  core: "∑",
  "writing-system": "書",
};

const glyphOf = (dimensionId: DimensionId): string => DIMENSION_GLYPH[dimensionId] ?? "•";

/** Progress bar along the foot of the plate, proportional to `ratio` (0..1). */
const progressPath = (ratio: number, r: number): string => {
  const clamped = Math.min(1, Math.max(0, ratio));
  const y = NODE_CY + r - 1.5;
  const x1 = NODE_CX - r + 2;
  return `M ${x1} ${y} L ${x1 + (2 * r - 4) * clamped} ${y}`;
};

/**
 * The plate. One square footprint for every kind — size never lies about importance — with
 * rank carried by the frame material and, for a phase challenge, a second inset keyline.
 */
const Plate = ({
  kind,
  r,
}: {
  readonly kind: Item["kind"];
  readonly r: number;
}): React.ReactElement => (
  <>
    <rect
      className="plate"
      data-shape={kind}
      x={NODE_CX - r}
      y={NODE_CY - r}
      width={r * 2}
      height={r * 2}
      rx={1.5}
    />
    <rect
      className="plate-keyline"
      data-shape={kind}
      x={NODE_CX - r + r * 0.22}
      y={NODE_CY - r + r * 0.22}
      width={r * 2 - r * 0.44}
      height={r * 2 - r * 0.44}
      rx={1}
    />
    {kind === "phaseChallenge" ? (
      <rect
        className="plate-keyline"
        data-shape="phaseChallenge-inner"
        x={NODE_CX - r + r * 0.42}
        y={NODE_CY - r + r * 0.42}
        width={r * 2 - r * 0.84}
        height={r * 2 - r * 0.84}
        rx={1}
      />
    ) : null}
  </>
);

/**
 * A corner notch cut into a plate that is open right now.
 *
 * "Available" was carried by copper alone — a hue on a 2 px stroke, which is roughly three
 * percent of the plate's area doing one hundred percent of the "you can spend here" work.
 * Dimension is deliberately on the shape channel and state was not, so a reader with
 * deuteranopia had no redundant cue for the single most actionable state on the chart. The
 * doubled keyline already marks rank, so the pattern existed; it just had never been applied
 * where it mattered most.
 */
const OpenNotch = ({ r }: { readonly r: number }): React.ReactElement => {
  const inset = r * 0.52;
  return (
    <path
      className="open-notch"
      d={`M ${NODE_CX + r - inset} ${NODE_CY - r} L ${NODE_CX + r} ${NODE_CY - r} L ${NODE_CX + r} ${NODE_CY - r + inset}`}
    />
  );
};

/**
 * 済 — "settled". The character a teacher stamps on finished work. It clips the corner of the
 * plate rather than covering it: the seal marks the work, it does not hide it.
 */
const Seal = ({ r }: { readonly r: number }): React.ReactElement => {
  const cx = NODE_CX + r - r * 0.15;
  const cy = NODE_CY - r + r * 0.15;
  const sr = Math.max(5, r * 0.62);
  return (
    <g className="seal">
      <circle className="seal-ring" cx={cx} cy={cy} r={sr} />
      <text
        className="seal-kanji"
        x={cx}
        y={cy}
        textAnchor="middle"
        dominantBaseline="central"
        style={{ fontSize: `${(sr * 1.25).toFixed(1)}px` }}
      >
        済
      </text>
    </g>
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
  unlocks = 0,
  thresholds,
  description = "",
  labelR,
  provisional = false,
}: Props): React.ReactElement => {
  const origin = nodeOrigin(item.position);
  // Size carries magnitude; the label stays captioned to the plate whatever size it takes.
  const r =
    hexR *
    (isRank(item.kind)
      ? CAPSTONE_SCALE
      : plateScale(
          unlocks,
          thresholds ?? { hub: Number.POSITIVE_INFINITY, branch: Number.POSITIVE_INFINITY },
        ));
  const lines = wrapTitle(item.title);
  const showProgress = gate === "inProgress" && progressRatio > 0;
  // Diagonal label stagger — nodes at (x+y) even put their label BELOW, odd put it ABOVE, so
  // neighbouring cells never share a horizontal band. The knockout stroke in tree.css keeps a
  // label legible over the rules it crosses; the stagger is what keeps labels off each other.
  const labelBelow = (item.position.x + item.position.y) % 2 === 0;
  // The title is caption to the plate, so it is capped independently of the plate's own scale.
  // Letting it track r unbounded made a sparse area (Japonés F1) set 20 px titles against
  // 24 px plates, and the caption swallowed the thing it was captioning.
  const labelSize = labelR ?? Math.min(13, Math.max(11, r * 0.62));
  const labelStep = labelSize * 1.2;
  const labelBaseY = labelBelow
    ? NODE_CY + r + labelSize + 2
    : NODE_CY - r - 6 - (lines.length - 1) * labelStep;

  return (
    <g
      className="node"
      data-gate={gate}
      data-kind={item.kind}
      data-dimension={item.dimensionId}
      data-selected={selected}
      data-newly-available={newlyAvailable}
      data-recommended={recommended}
      data-provisional={provisional}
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
      aria-description={description === "" ? undefined : description}
      aria-current={selected ? "true" : undefined}
    >
      <rect className="node-box" width={NODE_W} height={NODE_H} />

      <Plate kind={item.kind} r={r} />
      {gate === "available" || gate === "inProgress" ? <OpenNotch r={r} /> : null}

      {/* Deliberately NOT aria-hidden. The group carries an explicit aria-label, and an
          explicit label replaces descendant content when the accessible name is computed, so
          the glyph never reaches the name anyway. Its meaning reaches assistive tech through
          `description` instead, in words rather than as a symbol. */}
      <text
        className="node-glyph"
        x={NODE_CX}
        y={NODE_CY}
        textAnchor="middle"
        dominantBaseline="central"
        style={{ fontSize: `${(r * 1.15).toFixed(1)}px` }}
      >
        {glyphOf(item.dimensionId)}
      </text>

      {showProgress ? <path className="progress-bar" d={progressPath(progressRatio, r)} /> : null}

      {gate === "mastered" ? <Seal r={r} /> : null}

      {lines.map((line, index) => (
        <text
          key={line}
          className="node-title"
          x={NODE_CX}
          y={labelBaseY + index * labelStep}
          textAnchor="middle"
          style={{ fontSize: `${labelSize.toFixed(1)}px` }}
        >
          {line}
        </text>
      ))}

      {retention === "fading" ? (
        <circle
          className="retention-mark"
          data-status="fading"
          cx={NODE_CX - r}
          cy={NODE_CY + r}
          r={Math.max(2.5, r * 0.3)}
        />
      ) : null}
      {retention === "needsReview" ? (
        <circle
          className="retention-mark"
          data-status="needsReview"
          cx={NODE_CX - r}
          cy={NODE_CY + r}
          r={Math.max(3.5, r * 0.42)}
        />
      ) : null}
    </g>
  );
};
