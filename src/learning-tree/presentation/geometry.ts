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
export const CORNER = 6;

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
 * Down from the source, across at the midpoint, down into the target. Rounded corners,
 * no diagonals, no curves.
 */
export const orthogonalPath = (from: GridPosition, to: GridPosition): string => {
  const start = nodeBottom(from);
  const end = nodeTop(to);

  if (Math.abs(start.x - end.x) < 1) {
    return `M ${start.x} ${start.y} L ${end.x} ${end.y}`;
  }

  // The horizontal run sits in the gutter just below the source, not at the midpoint.
  // At the midpoint a two-row jump lands the line inside the intervening row and it
  // cuts straight through whatever node lives there.
  const gutter = (GRID_Y - NODE_H) / 2;
  const midY = start.y + gutter;
  const goingRight = end.x > start.x;
  const radius = Math.min(CORNER, Math.abs(end.x - start.x) / 2, Math.abs(end.y - start.y) / 2);
  const sweepIn = goingRight ? 1 : 0;
  const sweepOut = goingRight ? 0 : 1;
  const stepX = goingRight ? radius : -radius;

  return [
    `M ${start.x} ${start.y}`,
    `L ${start.x} ${midY - radius}`,
    `A ${radius} ${radius} 0 0 ${sweepIn} ${start.x + stepX} ${midY}`,
    `L ${end.x - stepX} ${midY}`,
    `A ${radius} ${radius} 0 0 ${sweepOut} ${end.x} ${midY + radius}`,
    `L ${end.x} ${end.y}`,
  ].join(" ");
};

export const canvasSize = (
  positions: readonly GridPosition[],
): { width: number; height: number } => {
  const maxX = Math.max(0, ...positions.map((p) => p.x));
  const maxY = Math.max(0, ...positions.map((p) => p.y));
  return { width: maxX * GRID_X + NODE_W + GRID_X, height: maxY * GRID_Y + NODE_H + GRID_Y };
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
export const wrapTitle = (title: string, maxChars = 14): readonly string[] => {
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
