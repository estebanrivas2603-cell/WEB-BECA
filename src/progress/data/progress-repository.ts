/**
 * Progress persistence port. Firma alineada con docs/arquitectura/estructura.md §4, más
 * `import` (RF-2.3 exige reimportar el respaldo firmado). Expected errors flow through
 * Result; exceptions are reserved for bugs.
 */

import type { AreaId } from "../../knowledge-space/index.js";
import type { Result } from "../../shared/result/index.js";
import type { IntegrityReport } from "../domain/integrity.js";
import type { Progress } from "../domain/types.js";

export type LoadError =
  | { readonly kind: "notFound" }
  // A P4 schema mismatch is the only integrity issue that blocks loading; the report
  // carries the detail so the caller can surface it without guessing.
  | { readonly kind: "schemaMismatch"; readonly report: IntegrityReport }
  // A restored backup whose integrity signature does not verify.
  | { readonly kind: "corruptBackup"; readonly detail: string }
  | { readonly kind: "storageUnavailable"; readonly detail: string };

export type SaveError =
  | { readonly kind: "quotaExceeded" }
  | { readonly kind: "storageUnavailable"; readonly detail: string };

/**
 * A restored backup: the Progress of the first area (so callers can drop into that area) plus
 * the active goal id when the backup was signed with one. The goal id belongs to App state,
 * not persisted domain, so it is returned to the caller instead of stored in the repo.
 */
export type RestoredBackup = {
  readonly progress: Progress;
  readonly goalId?: string;
};

export type ProgressRepository = {
  readonly load: (areaId: AreaId) => Promise<Result<Progress, LoadError>>;
  readonly save: (progress: Progress) => Promise<Result<void, SaveError>>;
  /**
   * Sign and export every area's progress alongside the optional active goal id. The signature
   * covers both — a tampered goal in a backup fails to verify (see file-export.test.ts).
   */
  readonly export: (extras?: { readonly goalId?: string }) => Promise<Blob>;
  readonly import: (file: Blob) => Promise<Result<RestoredBackup, LoadError>>;
};
