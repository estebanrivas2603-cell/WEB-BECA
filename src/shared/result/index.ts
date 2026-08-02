/**
 * Result<T, E> for expected errors — missing file, corrupt progress, storage failure.
 * Exceptions are reserved for bugs; anything the system anticipates flows through Result
 * so the caller must handle it. See docs/arquitectura/estructura.md §4.
 */

export type Result<T, E> =
  | { readonly ok: true; readonly value: T }
  | { readonly ok: false; readonly error: E };

export const ok = <T>(value: T): Result<T, never> => ({ ok: true, value });

export const err = <E>(error: E): Result<never, E> => ({ ok: false, error });
