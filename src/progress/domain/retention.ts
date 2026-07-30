/**
 * Retention: exponential decay with growing stability.
 *
 *     R(t) = exp(-t / S)
 *
 * The constants below are starting points borrowed from the SM-2 family, NOT values
 * derived from this learner's data. That is why review events are stored in full
 * rather than summarised: with the history intact, everything can be recomputed under
 * a better-calibrated model later.
 *
 * See docs/spec/repaso-retencion.md.
 */

import type { ItemId, Timestamp } from "../../knowledge-space/index.js";
import { timestamp } from "../../knowledge-space/index.js";
import { type Clock, daysBetween } from "../../shared/clock.js";
import type { Progress, RetentionState, RetentionStatus, ReviewEvent } from "./types.js";

export type RetentionConfig = {
  /** Initial stability in days, before adjusting for past failures. */
  readonly baseStability: number;
  readonly solidMultiplier: number;
  readonly shakyMultiplier: number;
  /** Each prior failed attempt shortens the first interval. */
  readonly failurePenalty: number;
  readonly freshAbove: number;
  readonly reviewAtOrBelow: number;
};

export const DEFAULT_RETENTION: RetentionConfig = {
  baseStability: 7,
  solidMultiplier: 2.5,
  shakyMultiplier: 1.2,
  failurePenalty: 0.3,
  freshAbove: 0.85,
  reviewAtOrBelow: 0.7,
};

export const initialStability = (
  failures: number,
  config: RetentionConfig = DEFAULT_RETENTION,
): number => config.baseStability / (1 + failures * config.failurePenalty);

const applyReview = (
  stability: number,
  outcome: ReviewEvent["outcome"],
  initial: number,
  config: RetentionConfig,
): number => {
  switch (outcome) {
    case "solid":
      return stability * config.solidMultiplier;
    case "shaky":
      return stability * config.shakyMultiplier;
    case "failed":
      return initial;
  }
};

/**
 * Folds the review history into current stability. Reviews accumulate rather than
 * overwrite: with a single timestamp there are no growing intervals, and without
 * growing intervals the fifth review decays exactly like the first — a timer, not
 * spaced repetition.
 */
export const computeRetentionState = (
  id: ItemId,
  masteredAtMs: number,
  reviews: readonly ReviewEvent[],
  failures: number,
  config: RetentionConfig = DEFAULT_RETENTION,
): RetentionState => {
  const initial = initialStability(failures, config);
  const ordered = [...reviews]
    .filter((review) => review.itemId === id)
    .sort((a, b) => a.reviewedAt - b.reviewedAt);

  let stability = initial;
  let repetitions = 0;
  let lastReviewedAt = masteredAtMs;

  for (const review of ordered) {
    stability = applyReview(stability, review.outcome, initial, config);
    repetitions = review.outcome === "failed" ? 0 : repetitions + 1;
    lastReviewedAt = review.reviewedAt;
  }

  return { itemId: id, repetitions, stability, lastReviewedAt: timestamp(lastReviewedAt) };
};

export const retentionAt = (state: RetentionState, now: Timestamp): number => {
  const elapsed = daysBetween(state.lastReviewedAt, now);
  if (elapsed <= 0) return 1;
  return Math.exp(-elapsed / state.stability);
};

export const retentionStatus = (
  retention: number,
  config: RetentionConfig = DEFAULT_RETENTION,
): Exclude<RetentionStatus, "notApplicable"> => {
  if (retention > config.freshAbove) return "fresh";
  if (retention > config.reviewAtOrBelow) return "fading";
  return "needsReview";
};

export type RetentionReading = {
  readonly itemId: ItemId;
  readonly retention: number;
  readonly status: RetentionStatus;
  readonly daysSinceReview: number;
};

export const readRetention = (
  id: ItemId,
  masteredAtMs: number | undefined,
  progress: Progress,
  failures: number,
  clock: Clock,
  config: RetentionConfig = DEFAULT_RETENTION,
): RetentionReading => {
  if (masteredAtMs === undefined) {
    return { itemId: id, retention: 0, status: "notApplicable", daysSinceReview: 0 };
  }

  const state = computeRetentionState(id, masteredAtMs, progress.reviews, failures, config);
  const now = clock.now();
  const retention = retentionAt(state, now);

  return {
    itemId: id,
    retention,
    status: retentionStatus(retention, config),
    daysSinceReview: Math.max(0, daysBetween(state.lastReviewedAt, now)),
  };
};
