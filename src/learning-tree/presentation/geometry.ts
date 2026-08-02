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

/**
 * Two lines maximum. If a title does not fit, the title is too long.
 *
 * 13 rather than 11: the tiered layout put a full grid column between siblings, so a label
 * has room it did not have when a phase was one dense band. At 11 the single long words in
 * the content ("Conjunciones", "Preposiciones") were being ellipsised even though nothing
 * was next to them — truncating a word the reader needs in order to save space that was
 * never contested.
 */
export const wrapTitle = (title: string, maxChars = 13): readonly string[] => {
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
