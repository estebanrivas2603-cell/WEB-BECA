/**
 * Signed progress backup — the only defence for the one irrecoverable datum. The signature
 * is an FNV-1a integrity checksum (guards against silent corruption on disk / transfer),
 * not cryptographic authentication; a single-learner local backup needs the former.
 */

import { err, ok, type Result } from "../../shared/result/index.js";
import { PROGRESS_SCHEMA_VERSION, type Progress } from "../domain/types.js";

export type ExportError =
  | { readonly kind: "invalidSignature" }
  | { readonly kind: "malformed"; readonly detail: string };

export type SignedBackup = {
  readonly schemaVersion: number;
  readonly progress: readonly Progress[];
  readonly signature: string;
};

const checksum = (text: string): string => {
  let hash = 0x811c9dc5;
  for (let index = 0; index < text.length; index++) {
    hash ^= text.charCodeAt(index);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(16);
};

export const exportProgress = (progress: readonly Progress[]): Blob => {
  const backup: SignedBackup = {
    schemaVersion: PROGRESS_SCHEMA_VERSION,
    progress,
    signature: checksum(JSON.stringify(progress)),
  };
  return new Blob([JSON.stringify(backup)], { type: "application/json" });
};

export const importProgress = (text: string): Result<readonly Progress[], ExportError> => {
  let backup: SignedBackup;
  try {
    backup = JSON.parse(text) as SignedBackup;
  } catch (error) {
    return err({ kind: "malformed", detail: String(error) });
  }
  if (checksum(JSON.stringify(backup.progress)) !== backup.signature) {
    return err({ kind: "invalidSignature" });
  }
  return ok(backup.progress);
};
