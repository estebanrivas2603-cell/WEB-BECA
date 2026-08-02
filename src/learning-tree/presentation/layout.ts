/**
 * Edge-through-node collision detection over authored positions. Pure; no CLI, no I/O.
 *
 * Extracted from scripts/check-layout.ts so the collision algorithm can be unit-tested
 * and reused across areas. An edge is routed down–across–down (V–H–V); a collision is any
 * active node, other than the two endpoints, that one of those three segments crosses.
 */

import type { Area, Item } from "../../knowledge-space/index.js";
import { effectivePrerequisites, isActive } from "../../knowledge-space/index.js";
import { GRID_X, GRID_Y, NODE_H, NODE_W, nodeBottom, nodeTop } from "./geometry.js";
import { visibleItems } from "./selectors.js";

type Box = {
  readonly id: string;
  readonly x1: number;
  readonly y1: number;
  readonly x2: number;
  readonly y2: number;
};

const boxesOf = (items: readonly Item[]): readonly Box[] =>
  items.filter(isActive).map((item) => ({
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

/**
 * Phase-scoped: the tree renders one phase at a time (its items plus earlier-phase
 * prerequisite anchors), so a crossing only matters when the edge and the crossed node are
 * drawn together. Checking the global layout would flag cross-phase edges that no learner
 * ever co-renders — a false positive the moment the tree grows past one phase.
 */
export const check = (area: Area): readonly string[] => {
  const gutter = (GRID_Y - NODE_H) / 2;
  const problems = new Set<string>();

  for (const phase of area.phases) {
    const shown = visibleItems(area, phase.id);
    const shownIds = new Set(shown.map((item) => item.id));
    const boxes = boxesOf(shown);

    for (const item of shown) {
      if (!isActive(item) || item.kind === "phaseChallenge") continue;

      for (const prerequisiteId of effectivePrerequisites(item, area)) {
        // Only edges whose endpoints are both on screen in this phase are drawn.
        if (!shownIds.has(prerequisiteId)) continue;
        const from = shown.find((candidate) => candidate.id === prerequisiteId);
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
          problems.add(`[${phase.id}] ${from.id} → ${item.id} atraviesa ${hit}`);
        }
      }
    }
  }
  return [...problems];
};
