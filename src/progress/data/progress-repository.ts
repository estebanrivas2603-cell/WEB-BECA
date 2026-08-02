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

export type ProgressRepository = {
  readonly load: (areaId: AreaId) => Promise<Result<Progress, LoadError>>;
  readonly save: (progress: Progress) => Promise<Result<void, SaveError>>;
  readonly export: () => Promise<Blob>;
  readonly import: (file: Blob) => Promise<Result<Progress, LoadError>>;
};
