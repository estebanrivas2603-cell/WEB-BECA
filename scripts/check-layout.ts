/**
 * Layout check: does any edge run through a node?
 *
 * Positions are authored by hand, and hand-authored layouts collide. Eyeballing a
 * 23-item tree already misses cases; at 700 items it is hopeless. So the collision is
 * detected the same way every other content defect is — by a program.
 */

import { ENGLISH } from "../src/areas/english/index.js";
import { type Area, effectivePrerequisites, isActive } from "../src/knowledge-space/index.js";
import {
  GRID_X,
  GRID_Y,
  NODE_H,
  NODE_W,
  nodeBottom,
  nodeTop,
} from "../src/learning-tree/presentation/geometry.js";

type Box = {
  readonly id: string;
  readonly x1: number;
  readonly y1: number;
  readonly x2: number;
  readonly y2: number;
};

const boxesOf = (area: Area): readonly Box[] =>
  area.items.filter(isActive).map((item) => ({
    id: item.id,
    x1: item.position.x * GRID_X,
    y1: item.position.y * GRID_Y,
    x2: item.position.x * GRID_X + NODE_W,
    y2: item.position.y * GRID_Y + NODE_H,
  }));

const verticalHits = (
  x: number,
  yFrom: number,
  yTo: number,
  boxes: readonly Box[],
  skip: readonly string[],
) =>
  boxes.filter(
    (box) =>
      !skip.includes(box.id) &&
      x > box.x1 &&
      x < box.x2 &&
      Math.min(yFrom, yTo) < box.y2 &&
      Math.max(yFrom, yTo) > box.y1,
  );

const horizontalHits = (
  y: number,
  xFrom: number,
  xTo: number,
  boxes: readonly Box[],
  skip: readonly string[],
) =>
  boxes.filter(
    (box) =>
      !skip.includes(box.id) &&
      y > box.y1 &&
      y < box.y2 &&
      Math.min(xFrom, xTo) < box.x2 &&
      Math.max(xFrom, xTo) > box.x1,
  );

const check = (area: Area): readonly string[] => {
  const boxes = boxesOf(area);
  const gutter = (GRID_Y - NODE_H) / 2;
  const problems: string[] = [];

  for (const item of area.items) {
    if (!isActive(item) || item.kind === "phaseChallenge") continue;

    for (const prerequisiteId of effectivePrerequisites(item, area)) {
      const from = area.items.find((candidate) => candidate.id === prerequisiteId);
      if (from === undefined) continue;

      const start = nodeBottom(from.position);
      const end = nodeTop(item.position);
      const skip = [from.id, item.id];
      const midY = start.y + gutter;

      const hits = [
        ...verticalHits(start.x, start.y, midY, boxes, skip),
        ...horizontalHits(midY, start.x, end.x, boxes, skip),
        ...verticalHits(end.x, midY, end.y, boxes, skip),
      ];

      for (const hit of new Set(hits.map((h) => h.id))) {
        problems.push(`${from.id} → ${item.id} atraviesa ${hit}`);
      }
    }
  }
  return [...new Set(problems)];
};

const problems = check(ENGLISH);
console.log(`\n${ENGLISH.name} — cruces de arista sobre nodo: ${problems.length}`);
for (const problem of problems) console.log(`  ✗ ${problem}`);
console.log("");
process.exit(problems.length > 0 ? 1 : 0);
