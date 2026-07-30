/**
 * Ranking and recommendation.
 *
 * Three separate lists rather than one merged feed: reinforcing, advancing and
 * reviewing are different decisions. Merging them forces the learner to infer why an
 * item is near the top, and that inference is exactly what the system should spare them.
 *
 * See docs/spec/recomendacion.md §5 and §6.
 */

import type { Area, Gate, Goal, ItemId, KnowledgeState } from "../../knowledge-space/index.js";
import { gate, isActive } from "../../knowledge-space/index.js";
import type { RetentionReading } from "../../progress/index.js";
import { effectiveCriticalityOf, normalise } from "./criticality.js";
import { areaWeight, goalScope } from "./goal.js";

export type RankingConfig = {
  readonly criticalityWeight: number;
  readonly weaknessWeight: number;
  readonly availabilityWeight: number;
  /** Multiplier applied to items outside the active goal's scope. */
  readonly outOfScopeFactor: number;
  /** Effective criticality at or above which an item can be a bottleneck. */
  readonly bottleneckThreshold: number;
  readonly reinforceLimit: number;
  readonly advanceLimit: number;
  readonly reviewLimit: number;
};

export const DEFAULT_RANKING: RankingConfig = {
  criticalityWeight: 0.4,
  weaknessWeight: 0.4,
  availabilityWeight: 0.2,
  outOfScopeFactor: 0.2,
  bottleneckThreshold: 10,
  reinforceLimit: 3,
  advanceLimit: 5,
  reviewLimit: 10,
};

export type Reason =
  | { readonly kind: "unblocks"; readonly count: number }
  | { readonly kind: "weakBottleneck"; readonly retention: number; readonly blocks: number }
  | { readonly kind: "goalCritical"; readonly goalName: string }
  | { readonly kind: "decaying"; readonly retention: number; readonly daysSinceReview: number }
  | { readonly kind: "inProgress" };

export type Recommendation = {
  readonly itemId: ItemId;
  readonly score: number;
  readonly reasons: readonly Reason[];
};

export type RecommendationInput = {
  readonly area: Area;
  readonly state: KnowledgeState;
  readonly partial: ReadonlySet<ItemId>;
  readonly retention: ReadonlyMap<ItemId, RetentionReading>;
  readonly goal?: Goal;
  readonly config?: RankingConfig;
};

const availabilityScore = (value: Gate): number => {
  switch (value) {
    case "available":
      return 1;
    case "inProgress":
      return 0.8;
    default:
      return 0;
  }
};

/**
 * How much an item is slipping away. A mastered item decays; an item being worked on
 * that already failed once counts as partially weak.
 */
const weakness = (
  id: ItemId,
  value: Gate,
  retention: ReadonlyMap<ItemId, RetentionReading>,
): number => {
  const reading = retention.get(id);
  if (value === "mastered" && reading !== undefined && reading.status !== "notApplicable") {
    return 1 - reading.retention;
  }
  if (value === "inProgress") return 0.5;
  return 0;
};

type Scored = {
  readonly itemId: ItemId;
  readonly gate: Gate;
  readonly score: number;
  readonly criticality: number;
  readonly normalisedCriticality: number;
  readonly weakness: number;
  readonly inScope: boolean;
};

const scoreAll = (input: RecommendationInput): readonly Scored[] => {
  const config = input.config ?? DEFAULT_RANKING;
  const criticality = effectiveCriticalityOf(input.area, input.state);
  const normalised = normalise(criticality);
  const weight = areaWeight(input.goal, input.area);
  const scope = input.goal === undefined ? undefined : goalScope(input.area, input.goal);

  return input.area.items.filter(isActive).map((item) => {
    const itemGate = gate(item, input.area, input.state, input.partial);
    const normalisedCriticality = normalised.get(item.id) ?? 0;
    const itemWeakness = weakness(item.id, itemGate, input.retention);
    const inScope = scope === undefined || scope.has(item.id);
    const goalFactor = inScope ? 1 : config.outOfScopeFactor;

    const base =
      config.criticalityWeight * normalisedCriticality +
      config.weaknessWeight * itemWeakness +
      config.availabilityWeight * availabilityScore(itemGate);

    return {
      itemId: item.id,
      gate: itemGate,
      score: weight * goalFactor * base,
      criticality: criticality.get(item.id) ?? 0,
      normalisedCriticality,
      weakness: itemWeakness,
      inScope,
    };
  });
};

/**
 * Reasons are derived from the very terms that produced the score. If a term carried
 * weight it appears; if it did not, it does not. They are never written separately.
 *
 * A score without a reason is an oracle, and an oracle cannot be argued with — so when
 * it is wrong it gets ignored instead of corrected.
 */
const reasonsFor = (
  scored: Scored,
  input: RecommendationInput,
  config: RankingConfig,
): readonly Reason[] => {
  const reasons: Reason[] = [];
  const reading = input.retention.get(scored.itemId);

  if (scored.weakness > 0 && scored.criticality >= config.bottleneckThreshold) {
    reasons.push({
      kind: "weakBottleneck",
      retention: reading?.retention ?? 0,
      blocks: scored.criticality,
    });
  } else if (reading !== undefined && reading.status === "needsReview") {
    reasons.push({
      kind: "decaying",
      retention: reading.retention,
      daysSinceReview: reading.daysSinceReview,
    });
  }

  if (scored.criticality > 0) reasons.push({ kind: "unblocks", count: scored.criticality });
  if (scored.gate === "inProgress") reasons.push({ kind: "inProgress" });
  if (input.goal !== undefined && scored.inScope) {
    reasons.push({ kind: "goalCritical", goalName: input.goal.name });
  }
  return reasons;
};

const toRecommendation = (
  scored: Scored,
  input: RecommendationInput,
  config: RankingConfig,
): Recommendation => ({
  itemId: scored.itemId,
  score: scored.score,
  reasons: reasonsFor(scored, input, config),
});

export type Recommendations = {
  readonly reinforce: readonly Recommendation[];
  readonly advance: readonly Recommendation[];
  readonly review: readonly Recommendation[];
};

export const recommend = (input: RecommendationInput): Recommendations => {
  const config = input.config ?? DEFAULT_RANKING;
  const scored = scoreAll(input);
  const byScore = (a: Scored, b: Scored): number => b.score - a.score;

  const reinforce = scored
    .filter(
      (item) =>
        item.gate === "mastered" &&
        item.weakness > 0 &&
        item.criticality >= config.bottleneckThreshold,
    )
    .sort(byScore)
    .slice(0, config.reinforceLimit);

  const advance = scored
    .filter((item) => item.gate === "available" || item.gate === "inProgress")
    .sort(byScore)
    .slice(0, config.advanceLimit);

  const review = scored
    .filter((item) => {
      if (item.gate !== "mastered") return false;
      const status = input.retention.get(item.itemId)?.status;
      return status === "needsReview" || status === "fading";
    })
    .sort((a, b) => {
      if (b.criticality !== a.criticality) return b.criticality - a.criticality;
      const left = input.retention.get(a.itemId)?.retention ?? 1;
      const right = input.retention.get(b.itemId)?.retention ?? 1;
      return left - right;
    })
    .slice(0, config.reviewLimit);

  return {
    reinforce: reinforce.map((item) => toRecommendation(item, input, config)),
    advance: advance.map((item) => toRecommendation(item, input, config)),
    review: review.map((item) => toRecommendation(item, input, config)),
  };
};
