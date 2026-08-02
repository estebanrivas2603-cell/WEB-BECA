/**
 * IndexedDB adapter for ProgressRepository. Progress is the only irrecoverable data, so it
 * lives here keyed by areaId, and every load runs the P1–P5 integrity check — reporting,
 * never deleting. Only a P4 schema mismatch blocks loading. Backups go through the signed
 * file-export so a corrupted restore is rejected, not silently trusted.
 *
 * Dependency rule: imports only progress/domain, shared and public knowledge-space APIs
 * (enforced by the biome override for progress/data).
 */

import type { Area, AreaId } from "../../knowledge-space/index.js";
import { err, ok, type Result } from "../../shared/result/index.js";
import { checkIntegrity } from "../domain/integrity.js";
import type { Progress } from "../domain/types.js";
import { exportProgress, importProgress } from "./file-export.js";
import type {
  LoadError,
  ProgressRepository,
  RestoredBackup,
  SaveError,
} from "./progress-repository.js";
import { deserializeProgress, serializeProgress } from "./serialization.js";

const DB_NAME = "learning-os";
const STORE = "progress";
const DB_VERSION = 1;

type ResolveArea = (areaId: AreaId) => Area | undefined;

const openDb = (): Promise<IDBDatabase> =>
  new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      if (!request.result.objectStoreNames.contains(STORE)) request.result.createObjectStore(STORE);
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });

/** Opens a connection, runs `fn`, and always closes — an open handle blocks deleteDatabase. */
const withDb = async <T>(fn: (db: IDBDatabase) => Promise<T>): Promise<T> => {
  const db = await openDb();
  try {
    return await fn(db);
  } finally {
    db.close();
  }
};

const readValue = (db: IDBDatabase, key: string): Promise<string | undefined> =>
  new Promise((resolve, reject) => {
    const request = db.transaction(STORE, "readonly").objectStore(STORE).get(key);
    request.onsuccess = () => resolve(request.result as string | undefined);
    request.onerror = () => reject(request.error);
  });

const writeValue = (db: IDBDatabase, key: string, value: string): Promise<void> =>
  new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE, "readwrite");
    transaction.objectStore(STORE).put(value, key);
    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(transaction.error);
  });

const readAll = (db: IDBDatabase): Promise<readonly string[]> =>
  new Promise((resolve, reject) => {
    const request = db.transaction(STORE, "readonly").objectStore(STORE).getAll();
    request.onsuccess = () => resolve(request.result as string[]);
    request.onerror = () => reject(request.error);
  });

export const makeIndexedDbProgressRepository = (resolveArea: ResolveArea): ProgressRepository => {
  const load = async (areaId: AreaId): Promise<Result<Progress, LoadError>> => {
    try {
      return await withDb(async (db): Promise<Result<Progress, LoadError>> => {
        const raw = await readValue(db, areaId);
        if (raw === undefined) return err({ kind: "notFound" });

        const progress = deserializeProgress(raw);
        const area = resolveArea(areaId);
        if (area === undefined) {
          return err({ kind: "storageUnavailable", detail: `área no registrada: ${areaId}` });
        }

        const report = checkIntegrity(area, progress);
        // Only a P4 schema mismatch blocks loading; P1–P3/P5 are reported and kept.
        return report.loadable ? ok(progress) : err({ kind: "schemaMismatch", report });
      });
    } catch (error) {
      return err({ kind: "storageUnavailable", detail: String(error) });
    }
  };

  const save = async (progress: Progress): Promise<Result<void, SaveError>> => {
    try {
      return await withDb(async (db): Promise<Result<void, SaveError>> => {
        await writeValue(db, progress.areaId, serializeProgress(progress));
        return ok(undefined);
      });
    } catch (error) {
      return err({ kind: "storageUnavailable", detail: String(error) });
    }
  };

  const exportBackup = (extras: { readonly goalId?: string } = {}): Promise<Blob> =>
    withDb(async (db) => exportProgress((await readAll(db)).map(deserializeProgress), extras));

  const importBackup = async (file: Blob): Promise<Result<RestoredBackup, LoadError>> => {
    try {
      const parsed = importProgress(await file.text());
      if (!parsed.ok) return err({ kind: "corruptBackup", detail: parsed.error.kind });

      const [first] = parsed.value.progress;
      if (first === undefined) return err({ kind: "notFound" });

      return await withDb(async (db): Promise<Result<RestoredBackup, LoadError>> => {
        for (const progress of parsed.value.progress) {
          await writeValue(db, progress.areaId, serializeProgress(progress));
        }
        return ok(
          parsed.value.goalId === undefined
            ? { progress: first }
            : { progress: first, goalId: parsed.value.goalId },
        );
      });
    } catch (error) {
      return err({ kind: "storageUnavailable", detail: String(error) });
    }
  };

  return { load, save, export: exportBackup, import: importBackup };
};
