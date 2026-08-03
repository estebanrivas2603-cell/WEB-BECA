/**
 * Edge-through-node collision detection over authored positions. Pure; no CLI, no I/O.
 *
 * Extracted from scripts/check-layout.ts so the collision algorithm can be unit-tested
 * and reused across areas. An edge is now a single straight segment from source-bottom to
 * target-top (constellation line, see geometry.ts::linePath); a collision is any active node,
 * other than the two endpoints, that segment crosses.
 */

import type { Area, Item } from "../../knowledge-space/index.js";
import { descendants, effectivePrerequisites, isActive } from "../../knowledge-space/index.js";
import {
  CAPSTONE_SCALE,
  GRID_X,
  GRID_Y,
  HEX_R,
  isRank,
  NODE_CX,
  NODE_CY,
  nodeBottom,
  nodeTop,
  plateScale,
  plateThresholds,
} from "./geometry.js";
import { visibleItems } from "./selectors.js";

type Box = {
  readonly id: string;
  readonly x1: number;
  readonly y1: number;
  readonly x2: number;
  readonly y2: number;
};

/** A small padding so a line that just grazes the hex counts as a crossing (visual honesty). */
const HEX_PAD = 2;

/**
 * The measured box is the plate that is actually drawn, which is no longer one size.
 *
 * Plates now scale with how much an item unlocks (geometry.ts::plateScale), so a fixed
 * half-side would let the checker certify a layout while a hub plate — the biggest thing on
 * the chart — sat squarely across an edge. The checker has to measure what the eye sees or it
 * guarantees nothing.
 */
const boxesOf = (area: Area, items: readonly Item[]): readonly Box[] => {
  const active = items.filter(isActive);
  const thresholds = plateThresholds(
    active.filter((i) => !isRank(i.kind)).map((i) => descendants(area, i.id).size),
  );
  return active.map((item) => {
    const ox = item.position.x * GRID_X;
    const oy = item.position.y * GRID_Y;
    const scale = isRank(item.kind)
      ? CAPSTONE_SCALE
      : plateScale(descendants(area, item.id).size, thresholds);
    const half = HEX_R * scale + HEX_PAD;
    return {
      id: item.id,
      x1: ox + NODE_CX - half,
      y1: oy + NODE_CY - half,
      x2: ox + NODE_CX + half,
      y2: oy + NODE_CY + half,
    };
  });
};

/**
 * Liang–Barsky segment/AABB clipping. Returns true iff the segment [(x1,y1)→(x2,y2)] enters
 * the open interior of the box (strict inequalities keep tangent-touches off the report).
 */
const segmentCrossesBox = (x1: number, y1: number, x2: number, y2: number, box: Box): boolean => {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const p = [-dx, dx, -dy, dy];
  const q = [x1 - box.x1, box.x2 - x1, y1 - box.y1, box.y2 - y1];
  let t0 = 0;
  let t1 = 1;
  for (let i = 0; i < 4; i++) {
    const pi = p[i] ?? 0;
    const qi = q[i] ?? 0;
    if (pi === 0) {
      if (qi < 0) return false;
      continue;
    }
    const t = qi / pi;
    if (pi < 0) {
      if (t > t1) return false;
      if (t > t0) t0 = t;
    } else {
      if (t < t0) return false;
      if (t < t1) t1 = t;
    }
  }
  return t1 > t0;
};

const diagonalHits = (
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  boxes: readonly Box[],
  skip: readonly string[],
): readonly Box[] =>
  boxes.filter((box) => !skip.includes(box.id) && segmentCrossesBox(x1, y1, x2, y2, box));

/**
 * Phase-scoped: the tree renders one phase at a time (its items plus earlier-phase
 * prerequisite anchors), so a crossing only matters when the edge and the crossed node are
 * drawn together. Checking the global layout would flag cross-phase edges that no learner
 * ever co-renders — a false positive the moment the tree grows past one phase.
 */
export const check = (area: Area): readonly string[] => {
  const problems = new Set<string>();

  for (const phase of area.phases) {
    const shown = visibleItems(area, phase.id);
    const shownIds = new Set(shown.map((item) => item.id));
    const boxes = boxesOf(area, shown);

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

        const hits = diagonalHits(start.x, start.y, end.x, end.y, boxes, skip);

        for (const hit of new Set(hits.map((h) => h.id))) {
          problems.add(`[${phase.id}] ${from.id} → ${item.id} atraviesa ${hit}`);
        }
      }
    }
  }
  return [...problems];
};
