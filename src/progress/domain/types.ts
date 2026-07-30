/**
 * Progress entities.
 *
 * Mastery is never stored: it is derived from evidence submissions. Storing it would
 * allow an item marked mastered without the evidence backing it — the incoherent state
 * the whole model exists to prevent.
 *
 * See docs/spec/modelo-dominio.md §4.
 */

import type { AreaId, ItemId, RequirementId, Timestamp } from "../../knowledge-space/index.js";

export type ArtifactReference =
  | { readonly kind: "text"; readonly content: string }
  /** Relative to the declared artifact root. Absolute paths break on another machine. */
  | { readonly kind: "file"; readonly relativePath: string }
  | { readonly kind: "link"; readonly url: string };

export type VerificationResult =
  | { readonly outcome: "passed"; readonly detail?: string }
  | { readonly outcome: "failed"; readonly detail: string }
  | { readonly outcome: "pending" };

export type EvidenceSubmission = {
  readonly itemId: ItemId;
  readonly requirementId: RequirementId;
  readonly submittedAt: Timestamp;
  readonly artifact: ArtifactReference;
  readonly verification: VerificationResult;
  readonly note?: string;
};

export type ReviewOutcome = "solid" | "shaky" | "failed";

export type ReviewEvent = {
  readonly itemId: ItemId;
  readonly reviewedAt: Timestamp;
  readonly outcome: ReviewOutcome;
};

export const PROGRESS_SCHEMA_VERSION = 2;

/**
 * Arrays rather than Map: `JSON.stringify(new Map())` yields `{}` with no error, which
 * is silent data loss on the one structure that cannot be reconstructed.
 */
export type Progress = {
  readonly schemaVersion: typeof PROGRESS_SCHEMA_VERSION;
  /** Which content version this progress was recorded against. */
  readonly contentVersion: string;
  readonly areaId: AreaId;
  readonly submissions: readonly EvidenceSubmission[];
  readonly reviews: readonly ReviewEvent[];
};

export const emptyProgress = (areaId: AreaId, contentVersion: string): Progress => ({
  schemaVersion: PROGRESS_SCHEMA_VERSION,
  contentVersion,
  areaId,
  submissions: [],
  reviews: [],
});

/**
 * Persisted, not derived: stability and repetition count cannot be recomputed from
 * content plus progress alone. The "derive what you can" rule applies to the status
 * label, not to the parameters that produce it.
 */
export type RetentionState = {
  readonly itemId: ItemId;
  readonly repetitions: number;
  readonly stability: number;
  readonly lastReviewedAt: Timestamp;
};

export type RetentionStatus = "notApplicable" | "fresh" | "fading" | "needsReview";
