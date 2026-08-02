/**
 * Public API of the recommendation module.
 *
 * Depends on knowledge-space and progress. Deterministic graph arithmetic — no model
 * calls at runtime. Language models generate the tree's content; they do not operate it.
 */

export type { Bottleneck } from "./domain/bottleneck.js";
export { bottlenecks } from "./domain/bottleneck.js";
export type { CriticalityMap } from "./domain/criticality.js";

export {
  criticalityOf,
  effectiveCriticality,
  effectiveCriticalityOf,
  normalise,
} from "./domain/criticality.js";

export type { Pace } from "./domain/goal.js";

export { areaWeight, goalScope, isInScope, pace } from "./domain/goal.js";

export type {
  RankingConfig,
  Reason,
  Recommendation,
  RecommendationInput,
  Recommendations,
} from "./domain/ranking.js";

export { DEFAULT_RANKING, recommend } from "./domain/ranking.js";

export { describeReason } from "./domain/reasons.js";
