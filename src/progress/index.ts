/**
 * Public API of the progress module.
 *
 * Depends on knowledge-space and on the clock port. Never on presentation.
 */

export type { IntegrityIssue, IntegrityReport } from "./domain/integrity.js";
export { activeMastered, checkIntegrity } from "./domain/integrity.js";

export type { MasterySnapshot } from "./domain/mastery.js";

export {
  deriveMastery,
  evidenceRatio,
  failedAttempts,
  masteredAt,
  untouched,
} from "./domain/mastery.js";

export type { RetentionConfig, RetentionReading } from "./domain/retention.js";

export {
  computeRetentionState,
  DEFAULT_RETENTION,
  initialStability,
  readRetention,
  retentionAt,
  retentionStatus,
} from "./domain/retention.js";
export type {
  ArtifactReference,
  EvidenceSubmission,
  Progress,
  RetentionState,
  RetentionStatus,
  ReviewEvent,
  ReviewOutcome,
  VerificationResult,
} from "./domain/types.js";
export { emptyProgress, PROGRESS_SCHEMA_VERSION } from "./domain/types.js";
