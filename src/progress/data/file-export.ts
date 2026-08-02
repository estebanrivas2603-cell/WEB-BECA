/**
 * Signed progress backup — the only defence for the one irrecoverable datum. The signature
 * is an FNV-1a integrity checksum (guards against silent corruption on disk / transfer),
 * not cryptographic authentication; a single-learner local backup needs the former.
 *
 * The active goal id travels alongside the progress: without it, restoring on another
 * machine loses the objective that shapes recommendations. The signature covers both.
 * Legacy backups (progress-only, no goalId) still verify — the checksum was computed the
 * same way when goalId is absent, so the format extends without a schema bump.
 */

import { err, ok, type Result } from "../../shared/result/index.js";
import { PROGRESS_SCHEMA_VERSION, type Progress } from "../domain/types.js";

export type ExportError =
  | { readonly kind: "invalidSignature" }
  | { readonly kind: "malformed"; readonly detail: string };

export type SignedBackup = {
  readonly schemaVersion: number;
  readonly progress: readonly Progress[];
  readonly goalId?: string;
  readonly signature: string;
};

export type ImportedBackup = {
  readonly progress: readonly Progress[];
  readonly goalId?: string;
};

const checksum = (text: string): string => {
  let hash = 0x811c9dc5;
  for (let index = 0; index < text.length; index++) {
    hash ^= text.charCodeAt(index);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(16);
};

/**
 * Sign progress plus the optional goalId. The signed payload is the JSON of `progress`
 * concatenated with the JSON of `goalId`, which for `undefined` collapses to the empty
 * string — so a backup without a goalId hashes exactly the same as one produced before
 * this field existed. That is what keeps legacy files verifying.
 */
const sign = (progress: readonly Progress[], goalId: string | undefined): string =>
  checksum(JSON.stringify(progress) + (goalId === undefined ? "" : JSON.stringify(goalId)));

export const exportProgress = (
  progress: readonly Progress[],
  extras: { readonly goalId?: string } = {},
): Blob => {
  const backup: SignedBackup =
    extras.goalId === undefined
      ? {
          schemaVersion: PROGRESS_SCHEMA_VERSION,
          progress,
          signature: sign(progress, undefined),
        }
      : {
          schemaVersion: PROGRESS_SCHEMA_VERSION,
          progress,
          goalId: extras.goalId,
          signature: sign(progress, extras.goalId),
        };
  return new Blob([JSON.stringify(backup)], { type: "application/json" });
};

export const importProgress = (text: string): Result<ImportedBackup, ExportError> => {
  let backup: SignedBackup;
  try {
    backup = JSON.parse(text) as SignedBackup;
  } catch (error) {
    return err({ kind: "malformed", detail: String(error) });
  }
  if (sign(backup.progress, backup.goalId) !== backup.signature) {
    return err({ kind: "invalidSignature" });
  }
  return ok(
    backup.goalId === undefined
      ? { progress: backup.progress }
      : { progress: backup.progress, goalId: backup.goalId },
  );
};
