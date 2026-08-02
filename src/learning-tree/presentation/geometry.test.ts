import { describe, expect, it } from "vitest";
import type { GridPosition } from "../../knowledge-space/index.js";
import {
  canvasSize,
  GRID_X,
  GRID_Y,
  linePath,
  NODE_H,
  NODE_W,
  nodeBottom,
  nodeOrigin,
  nodeTop,
  wrapTitle,
} from "./geometry.js";

const at = (x: number, y: number): GridPosition => ({ x, y }) as GridPosition;

describe("nodeOrigin", () => {
  it("maps grid coordinates to pixel origin", () => {
    expect(nodeOrigin(at(2, 3))).toEqual({ x: 2 * GRID_X, y: 3 * GRID_Y });
  });

  it("places the origin of the top-left node at 0,0", () => {
    expect(nodeOrigin(at(0, 0))).toEqual({ x: 0, y: 0 });
  });
});

describe("nodeTop / nodeBottom", () => {
  it("centre the anchors horizontally on the node", () => {
    expect(nodeTop(at(0, 0))).toEqual({ x: NODE_W / 2, y: 0 });
    expect(nodeBottom(at(0, 0))).toEqual({ x: NODE_W / 2, y: NODE_H });
  });

  it("keep top above bottom for the same node", () => {
    const top = nodeTop(at(1, 1));
    const bottom = nodeBottom(at(1, 1));
    expect(top.x).toBe(bottom.x);
    expect(top.y).toBeLessThan(bottom.y);
  });
});

describe("linePath", () => {
  it("draws a single straight segment from the source bottom to the target top", () => {
    // Two nodes on different columns: no arcs, no midpoints — a direct constellation line.
    const path = linePath(at(0, 0), at(1, 1));
    const start = nodeBottom(at(0, 0));
    const end = nodeTop(at(1, 1));
    expect(path).toBe(`M ${start.x} ${start.y} L ${end.x} ${end.y}`);
    expect(path).not.toContain("A ");
  });

  it("still emits a straight vertical when nodes share a column", () => {
    const path = linePath(at(1, 0), at(1, 1));
    expect(path).toBe(
      `M ${1 * GRID_X + NODE_W / 2} ${NODE_H} L ${1 * GRID_X + NODE_W / 2} ${GRID_Y}`,
    );
  });
});

describe("canvasSize", () => {
  it("sizes the canvas from the furthest node plus one gutter", () => {
    expect(canvasSize([at(0, 0), at(2, 1)])).toEqual({
      width: 2 * GRID_X + NODE_W + GRID_X,
      height: 1 * GRID_Y + NODE_H + GRID_Y,
    });
  });

  it("never collapses below a single node when positions are empty", () => {
    expect(canvasSize([])).toEqual({ width: NODE_W + GRID_X, height: NODE_H + GRID_Y });
  });
});

describe("wrapTitle", () => {
  it("keeps a short title on a single line (valid case)", () => {
    expect(wrapTitle("Present Simple")).toEqual(["Present Simple"]);
  });

  it("wraps a multi-word title onto two lines", () => {
    expect(wrapTitle("Present Simple Tense")).toEqual(["Present Simple", "Tense"]);
  });

  it("truncates a single word longer than maxChars instead of overflowing (invalid case)", () => {
    const result = wrapTitle("supercalifragilistic", 14); // one 20-char word

    expect(result).toHaveLength(1);
    expect(result[0]).toBe("supercalifrag…");
    expect(result[0]?.length).toBeLessThanOrEqual(14);
  });
});
