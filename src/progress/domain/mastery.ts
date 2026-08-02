/**
 * Mastery derivation.
 *
 * An item is mastered when every one of its evidence requirements has a submission
 * whose verifier passed. Nothing about mastery is stored.
 *
 * See docs/spec/completado-evidencia.md §4.
 */

import type { Area, ItemId, KnowledgeState } from "../../knowledge-space/index.js";
import { isActive } from "../../knowledge-space/index.js";
import type { EvidenceSubmission, Progress } from "./types.js";

type PerItem = ReadonlyMap<ItemId, readonly EvidenceSubmission[]>;

const groupByItem = (submissions: readonly EvidenceSubmission[]): PerItem => {
  const grouped = new Map<ItemId, EvidenceSubmission[]>();
  for (const submission of submissions) {
    const existing = grouped.get(submission.itemId);
    if (existing) existing.push(submission);
    else grouped.set(submission.itemId, [submission]);
  }
  return grouped;
};

const passedRequirements = (submissions: readonly EvidenceSubmission[]): ReadonlySet<string> =>
  new Set(
    submissions
      .filter((submission) => submission.verification.outcome === "passed")
      .map((submission) => submission.requirementId),
  );

export type MasterySnapshot = {
  readonly mastered: KnowledgeState;
  /** Items with some evidence submitted, but not all requirements passed. */
  readonly partial: ReadonlySet<ItemId>;
};

export const deriveMastery = (area: Area, progress: Progress): MasterySnapshot => {
  const byItem = groupByItem(progress.submissions);
  const mastered = new Set<ItemId>();
  const partial = new Set<ItemId>();

  for (const item of area.items) {
    const submissions = byItem.get(item.id);
    if (submissions === undefined || submissions.length === 0) continue;

    const passed = passedRequirements(submissions);
    const complete = item.evidenceRequirements.every((requirement) => passed.has(requirement.id));

    if (complete) mastered.add(item.id);
    else partial.add(item.id);
  }
  return { mastered, partial };
};

/**
 * When every requirement first held a passing submission. Undefined while the item is
 * not mastered.
 */
export const masteredAt = (area: Area, progress: Progress, id: ItemId): number | undefined => {
  const item = area.items.find((candidate) => candidate.id === id);
  if (item === undefined) return undefined;

  const submissions = progress.submissions.filter((s) => s.itemId === id);
  const firstPass = new Map<string, number>();

  for (const submission of submissions) {
    if (submission.verification.outcome !== "passed") continue;
    const previous = firstPass.get(submission.requirementId);
    if (previous === undefined || submission.submittedAt < previous) {
      firstPass.set(submission.requirementId, submission.submittedAt);
    }
  }

  const times = item.evidenceRequirements.map((requirement) => firstPass.get(requirement.id));
  if (times.some((time) => time === undefined)) return undefined;
  return Math.max(...times.filter((time): time is number => time !== undefined));
};

/**
 * Failed submissions are never discarded: they are the only signal the system has that
 * an item was hard, and they shorten its initial retention interval.
 */
export const failedAttempts = (progress: Progress, id: ItemId): number =>
  progress.submissions.filter(
    (submission) => submission.itemId === id && submission.verification.outcome === "failed",
  ).length;

/** Active items of the area that carry no submission at all. */
export const untouched = (area: Area, progress: Progress): readonly ItemId[] => {
  const touched = new Set(progress.submissions.map((submission) => submission.itemId));
  return area.items
    .filter((item) => isActive(item) && !touched.has(item.id))
    .map((item) => item.id);
};

/**
 * Fraction of each touched item's evidence requirements that have an accepted submission
 * (0..1). Feeds the in-node progress bar; items with no submission are omitted, not zero.
 */
export const evidenceRatio = (area: Area, progress: Progress): ReadonlyMap<ItemId, number> => {
  const byItem = groupByItem(progress.submissions);
  const ratios = new Map<ItemId, number>();

  for (const item of area.items) {
    const submissions = byItem.get(item.id);
    if (submissions === undefined || submissions.length === 0) continue;

    const total = item.evidenceRequirements.length;
    ratios.set(item.id, total === 0 ? 0 : passedRequirements(submissions).size / total);
  }
  return ratios;
};
