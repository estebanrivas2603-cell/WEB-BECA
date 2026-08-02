/**
 * IndexedDB adapter for ArtifactStore. Keeps evidence blobs under their relative path.
 * Absolute paths (and parent-escaping ones) are rejected so nothing that cannot travel
 * with the backup ever gets stored.
 */

import { err, ok, type Result } from "../../shared/result/index.js";
import type { ArtifactReference } from "../domain/types.js";
import type { ArtifactStore, StoreError } from "./artifact-store.js";

const DB_NAME = "learning-os-artifacts";
const STORE = "artifacts";
const DB_VERSION = 1;

const isUnsafePath = (path: string): boolean =>
  path.length === 0 ||
  path.startsWith("/") ||
  /^[a-zA-Z]:/.test(path) ||
  path.split("/").includes("..");

const openDb = (): Promise<IDBDatabase> =>
  new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      if (!request.result.objectStoreNames.contains(STORE)) request.result.createObjectStore(STORE);
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });

const withDb = async <T>(fn: (db: IDBDatabase) => Promise<T>): Promise<T> => {
  const db = await openDb();
  try {
    return await fn(db);
  } finally {
    db.close();
  }
};

// Stored as ArrayBuffer + type, not as a Blob: a Blob does not survive the structured
// clone in every IndexedDB implementation, but an ArrayBuffer does.
type StoredArtifact = { readonly type: string; readonly buffer: ArrayBuffer };

const write = (db: IDBDatabase, key: string, value: StoredArtifact): Promise<void> =>
  new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE, "readwrite");
    transaction.objectStore(STORE).put(value, key);
    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(transaction.error);
  });

const read = (db: IDBDatabase, key: string): Promise<StoredArtifact | undefined> =>
  new Promise((resolve, reject) => {
    const request = db.transaction(STORE, "readonly").objectStore(STORE).get(key);
    request.onsuccess = () => resolve(request.result as StoredArtifact | undefined);
    request.onerror = () => reject(request.error);
  });

export const makeIndexedDbArtifactStore = (): ArtifactStore => {
  const put = async (ref: ArtifactReference, data: Blob): Promise<Result<string, StoreError>> => {
    if (ref.kind !== "file") {
      return err({
        kind: "invalidPath",
        detail: `solo se almacenan artefactos de archivo, no "${ref.kind}"`,
      });
    }
    if (isUnsafePath(ref.relativePath)) {
      return err({ kind: "invalidPath", detail: `ruta no relativa: "${ref.relativePath}"` });
    }
    try {
      const buffer = await data.arrayBuffer();
      await withDb((db) => write(db, ref.relativePath, { type: data.type, buffer }));
      return ok(ref.relativePath);
    } catch (error) {
      return err({ kind: "storageUnavailable", detail: String(error) });
    }
  };

  const get = async (relativePath: string): Promise<Result<Blob, StoreError>> => {
    if (isUnsafePath(relativePath)) {
      return err({ kind: "invalidPath", detail: `ruta no relativa: "${relativePath}"` });
    }
    try {
      return await withDb(async (db): Promise<Result<Blob, StoreError>> => {
        const record = await read(db, relativePath);
        return record === undefined
          ? err({ kind: "notFound" })
          : ok(new Blob([record.buffer], { type: record.type }));
      });
    } catch (error) {
      return err({ kind: "storageUnavailable", detail: String(error) });
    }
  };

  return { put, get };
};
