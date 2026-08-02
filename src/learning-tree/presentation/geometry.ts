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
export const linePath = (from: GridPosition, to: GridPosition): string => {
  const start = nodeBottom(from);
  const end = nodeTop(to);
  return `M ${start.x} ${start.y} L ${end.x} ${end.y}`;
};

/**
 * The natural tight bounding box of the authored positions plus one gutter of padding.
 * Kept as an internal helper so the CANVAS_ASPECT normalisation below can build on top of it.
 */
export const naturalCanvasSize = (
  positions: readonly GridPosition[],
): { width: number; height: number } => {
  const maxX = Math.max(0, ...positions.map((p) => p.x));
  const maxY = Math.max(0, ...positions.map((p) => p.y));
  return { width: maxX * GRID_X + NODE_W + GRID_X, height: maxY * GRID_Y + NODE_H + GRID_Y };
};

/**
 * Every area's viewBox is normalised to this aspect ratio. Tightened from the pixel-perfect
 * 1160/880 to a squarer 1000/900 after r11 judges flagged that dense wide areas (Inglés F1)
 * were being aspect-squashed into a thin horizontal band with 60% of the canvas empty above
 * and below the tree. A squarer target lets the tree occupy more vertical space when it is
 * naturally wider than tall, without shrinking the hex in absolute pixels.
 */
const CANVAS_ASPECT = 1000 / 900;

export const canvasSize = (
  positions: readonly GridPosition[],
): { width: number; height: number } => {
  const natural = naturalCanvasSize(positions);
  const naturalAspect = natural.width / natural.height;
  if (naturalAspect >= CANVAS_ASPECT) {
    // Tree is wider than the target aspect — pad height so the viewBox matches the canvas.
    return { width: natural.width, height: natural.width / CANVAS_ASPECT };
  }
  // Tree is taller/narrower than the target aspect — pad width.
  return { width: natural.height * CANVAS_ASPECT, height: natural.height };
};

const ellipsise = (text: string, maxChars: number): string => `${text.slice(0, maxChars - 1)}…`;

/** Greedy packing of words onto at most two lines, each at most maxChars long. */
const packLines = (words: readonly string[], maxChars: number): readonly string[] => {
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
    if (lines.length === 2) break;
  }
  if (current !== "" && lines.length < 2) lines.push(current);
  return lines;
};

/** Two lines maximum. If a title does not fit, the title is too long. */
export const wrapTitle = (title: string, maxChars = 11): readonly string[] => {
  const lines = packLines(title.split(" "), maxChars);
  const [first, second] = lines;

  // A second line that overflows the two-line budget gets truncated with an ellipsis.
  if (second !== undefined && title.length > maxChars * 2) {
    return [first ?? "", ellipsise(second, maxChars)];
  }
  // A single word longer than maxChars would overflow the fixed-width node — truncate it.
  if (second === undefined && first !== undefined && first.length > maxChars) {
    return [ellipsise(first, maxChars)];
  }
  return lines;
};
