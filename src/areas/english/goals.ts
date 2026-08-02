/**
 * English learning goals.
 *
 * Goals name the objective the learner is aiming at, and re-weight the recommendation:
 * everything that leads to the target rises, everything outside falls (out-of-scope factor).
 * Without a goal, areas and phases are symmetric — which is honest when there is no
 * deadline, and misleading when there is one.
 */

import type { Goal } from "../../knowledge-space/index.js";
import { areaId, goalId, itemId, timestamp } from "../../knowledge-space/index.js";

/**
 * MEXT 2028. Deadline set on 2028-04-01 UTC (Japanese academic year start). The target is
 * the last authored phaseChallenge for now; when phases 2–5 come online, the target moves
 * to the C1 challenge (per docs/investigacion/ingles.md §6).
 */
export const MEXT_2028: Goal = {
  id: goalId("english.mext-2028"),
  name: "MEXT 2028",
  deadline: timestamp(Date.UTC(2028, 3, 1)),
  weights: { [areaId("english")]: 1 },
  targetItems: [itemId("english.grammar.challenge")],
};

export const ENGLISH_GOALS: readonly Goal[] = [MEXT_2028];
