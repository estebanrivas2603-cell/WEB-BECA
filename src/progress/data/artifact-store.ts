/**
 * Artifact storage port. Holds the concrete evidence bytes (a text, an audio, a set of
 * solved exercises) addressed by a path relative to a declared root — never absolute, since
 * an absolute path breaks the moment the backup moves to another machine (RF-2.2).
 */

import type { Result } from "../../shared/result/index.js";
import type { ArtifactReference } from "../domain/types.js";

export type StoreError =
  | { readonly kind: "notFound" }
  | { readonly kind: "invalidPath"; readonly detail: string }
  | { readonly kind: "storageUnavailable"; readonly detail: string };

export type ArtifactStore = {
  /** Persists the bytes and returns the relative path they were stored under. */
  readonly put: (ref: ArtifactReference, data: Blob) => Promise<Result<string, StoreError>>;
  readonly get: (relativePath: string) => Promise<Result<Blob, StoreError>>;
};
