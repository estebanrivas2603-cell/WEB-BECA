/**
 * Grid geometry and orthogonal edge routing.
 *
 * Positions are authored in the content, never computed. Orthogonality is what makes a
 * focus tree read as a plan rather than a web.
 *
 * See docs/diseno/lenguaje-visual.md §5.
 */

import type { GridPosition } from "../../knowledge-space/index.js";

export const GRID_X = 112;
export const GRID_Y = 96;
export const NODE_W = 96;
export const NODE_H = 72;

/**
 * The hex is the actual visible glyph — its bounding box is what matters when checking
 * whether an edge visually crosses a node. The old NODE_W×NODE_H box is invisible hit-area
 * only; using it as the collision target reports false positives for lines that pass through
 * the empty gutter of the node.
 */
export const NODE_CX = NODE_W / 2;
export const NODE_CY = 16;
export const HEX_R = 11;

/**
 * Plate half-size by how much the item unlocks.
 *
 * The rule used to be "one footprint for everything — size never lies about importance". That
 * was the right rule while size encoded nothing, because an arbitrary size difference IS a
 * lie. It is the wrong rule now: the count of items a node opens is a real, derived quantity
 * the product already computes and shows in the detail panel ("habilita 79 ítems"), and
 * hiding it behind a click left the map with no magnitude at all — every plate identical, the
 * eye with nowhere to go. A size that encodes a measured quantity is not a lie, it is the
 * measurement.
 *
 * Three steps rather than a continuous scale: a reader can tell three sizes apart at a glance
 * and cannot rank thirty. The thresholds are stated here rather than tuned per area so the
 * same plate means the same thing in Inglés and in Matemáticas.
 */
export const CAPSTONE_SCALE = 1.5;

/**
 * Thresholds come from the AREA, not from a global constant.
 *
 * Fixed cut-offs of 12 and 4 unlocks only articulate where a phase is big enough to reach
 * them: pixel-measured review found three clean steps in Inglés and a single flat step in
 * Japonés, Matemáticas and tree-v1, so the channel said nothing in three areas out of four.
 * A rewritten rule that authorises a channel which is not wired costs more trust than the
 * rule it replaced, so the cut-offs now split each area's own distribution into thirds.
 *
 * The trade is deliberate: a plate is comparable WITHIN an area and not across them. That
 * matches what a reader actually does — you weigh two English skills against each other, not
 * an English skill against a Japanese one — and the exact count stays in the detail panel for
 * anyone who needs the number rather than the ranking.
 */
export const plateThresholds = (
  unlockCounts: readonly number[],
): { readonly hub: number; readonly branch: number } => {
  // Terciles over the DISTINCT values, not over the items.
  //
  // Two earlier attempts collapsed. Filtering zeros removed the bottom third entirely, because
  // the phase gate depends on the whole phase and so leaves every item with at least one
  // descendant. Taking terciles over the items then put the lower cut-off ON the minimum —
  // a third of a phase are leaves that unlock only the gate, all tied at the same count — so
  // "at least the minimum" was true of everything and the smallest step never appeared.
  //
  // Splitting the distinct values keeps ties together, which is the property that matters:
  // two items that unlock the same amount must never draw at different sizes.
  const distinct = [...new Set(unlockCounts)].sort((a, b) => a - b);
  if (distinct.length === 0) {
    return { hub: Number.POSITIVE_INFINITY, branch: Number.POSITIVE_INFINITY };
  }
  const at = (fraction: number): number =>
    distinct[Math.min(distinct.length - 1, Math.floor(distinct.length * fraction))] as number;
  return { hub: at(2 / 3), branch: at(1 / 3) };
};

export const plateScale = (
  unlocks: number,
  thresholds: { readonly hub: number; readonly branch: number },
): number => {
  if (unlocks >= thresholds.hub) return 1.5;
  if (unlocks >= thresholds.branch) return 1.2;
  return 1;
};

/**
 * Rank is not magnitude, so a milestone or a phase gate is not sized by what it unlocks.
 *
 * A terminal gate unlocks nothing by definition, which drew Inglés's phase challenge at the
 * SMALLEST size on the chart while Matemáticas's — which happens to sit upstream of a later
 * phase — drew at the largest. The same semantic object at opposite extremes of the scale is
 * the map contradicting itself. A capstone gets a capstone's footprint.
 */
export const isRank = (kind: string): boolean => kind === "milestone" || kind === "phaseChallenge";

export type Point = { readonly x: number; readonly y: number };

export const nodeOrigin = (position: GridPosition): Point => ({
  x: position.x * GRID_X,
  y: position.y * GRID_Y,
});

export const nodeCentreX = (position: GridPosition): number => nodeOrigin(position).x + NODE_W / 2;

export const nodeBottom = (position: GridPosition): Point => ({
  x: nodeCentreX(position),
  y: nodeOrigin(position).y + NODE_H,
});

export const nodeTop = (position: GridPosition): Point => ({
  x: nodeCentreX(position),
  y: nodeOrigin(position).y,
});

/**
 * Straight constellation line between the bottom of the source node and the top of the
 * target — a single `M … L …` segment. Diagonals thread between hex nodes, which now sit at
 * an authored grid whose positions guarantee zero edge/hex collisions (layout.ts::check).
 */
export const linePath = (
  from: GridPosition,
  to: GridPosition,
  radii?: { readonly from: number; readonly to: number },
): string => {
  if (radii === undefined) {
    const start = nodeBottom(from);
    const end = nodeTop(to);
    return `M ${start.x} ${start.y} L ${end.x} ${end.y}`;
  }

  // Clip both ends to the PLATE, not to the cell.
  //
  // nodeTop and nodeBottom are the CELL's edges, while the plate is centred at NODE_CY with
  // its own half-size. Harmless while every plate was the same small square; visible the
  // moment plates began to scale, because a hub's plate reaches 22 units above its cell top,
  // so the line ran a fifth of the way into it and every node with a parent looked scratched.
  // A pixel-measured review found it across all seven nodes of one row.
  const centreOf = (position: GridPosition): Point => ({
    x: nodeCentreX(position),
    y: nodeOrigin(position).y + NODE_CY,
  });
  const a = centreOf(from);
  const b = centreOf(to);
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const length = Math.hypot(dx, dy);
  if (length === 0) return `M ${a.x} ${a.y} L ${b.x} ${b.y}`;
  // Distance from a square's centre to its edge along this direction.
  const reach = (radius: number): number =>
    radius / Math.max(Math.abs(dx) / length, Math.abs(dy) / length);
  const start = {
    x: a.x + (dx / length) * reach(radii.from),
    y: a.y + (dy / length) * reach(radii.from),
  };
  const end = {
    x: b.x - (dx / length) * reach(radii.to),
    y: b.y - (dy / length) * reach(radii.to),
  };
  return `M ${start.x.toFixed(2)} ${start.y.toFixed(2)} L ${end.x.toFixed(2)} ${end.y.toFixed(2)}`;
};

/**
 * The viewBox for a set of positions: origin at the tree's own top-left, sized to its own
 * extent, plus half a gutter of padding on every side.
 *
 * The origin is the part that matters. Every earlier version measured the box from (0,0)
 * regardless of where the tree actually sat, which is invisible in a first phase (it starts
 * at y=0 anyway) and ruinous in a later one: Matemáticas phase 4 lives at y 18–25, so a
 * from-zero box billed 18 empty rows above it as canvas and the fit-to-view zoom collapsed to
 * an aspect of 0.34. Every phase past the first was paying the same tax.
 *
 * There is deliberately no aspect normalisation here. Rounds 7–12 padded each area towards a
 * fixed ratio so node sizes would match across areas; `useCanvasScale` now does that directly
 * by measuring the applied zoom, and keeping both had them fighting each other.
 */
export const canvasBounds = (
  positions: readonly GridPosition[],
): { x: number; y: number; width: number; height: number } => {
  if (positions.length === 0) {
    return { x: 0, y: 0, width: NODE_W + GRID_X, height: NODE_H + GRID_Y };
  }
  const xs = positions.map((p) => p.x);
  const ys = positions.map((p) => p.y);
  const minX = Math.min(...xs);
  const minY = Math.min(...ys);
  const maxX = Math.max(...xs);
  const maxY = Math.max(...ys);
  return {
    x: minX * GRID_X - GRID_X / 2,
    y: minY * GRID_Y - GRID_Y / 2,
    width: (maxX - minX) * GRID_X + NODE_W + GRID_X,
    height: (maxY - minY) * GRID_Y + NODE_H + GRID_Y,
  };
};

/** Size only, for callers that do not place the viewBox origin. */
export const canvasSize = (
  positions: readonly GridPosition[],
): { width: number; height: number } => {
  const { width, height } = canvasBounds(positions);
  return { width, height };
};

const ellipsise = (text: string, maxChars: number): string => `${text.slice(0, maxChars - 1)}…`;

/** Greedy packing of words onto at most `maxLines` lines, each at most `maxChars` long. */
const packLines = (
  words: readonly string[],
  maxChars: number,
  maxLines: number,
): readonly string[] => {
  const lines: string[] = [];
  let current = "";
  for (const word of words) {
    const candidate = current === "" ? word : `${current} ${word}`;
    if (candidate.length <= maxChars) {
      current = candidate;
      continue;
    }
    if (current !== "") lines.push(current);
    current = word;
    if (lines.length === maxLines) break;
  }
  if (current !== "" && lines.length < maxLines) lines.push(current);
  return lines;
};

/**
 * Three lines of at most 16 characters, which leaves 95 percent of the authored titles whole.
 *
 * The previous budget of two lines of 13 ellipsised 109 of the 319 titles across the four
 * areas — and 69 of tree-v1's 78, so that area was simply unreadable and the reader had to
 * open every node to learn its name. The rule read "if a title does not fit, the title is too
 * long"; when nine tenths of an area fails a rule, the rule is what is wrong.
 *
 * 16 rather than the 18 or 20 that would reach 99 and 100 percent: at 12 px a 20-character
 * line runs about 130 px against a 112 px grid column, so the extra coverage would be bought
 * with label-on-label collisions. The titles still ellipsised are long by any measure, and
 * the detail panel carries their full text.
 */
export const wrapTitle = (title: string, maxChars = 16, maxLines = 3): readonly string[] => {
  const lines = packLines(title.split(" "), maxChars, maxLines);
  if (lines.length === 0) return lines;

  const last = lines[lines.length - 1] as string;
  const packed = lines.join(" ").replace(/\s+/g, " ");
  const whole = title.replace(/\s+/g, " ");

  // The budget ran out before the title did, or a single word overruns the cell. Either way
  // the loss is marked rather than hidden.
  if (packed !== whole || last.length > maxChars) {
    return [...lines.slice(0, -1), ellipsise(last, maxChars)];
  }
  return lines;
};
