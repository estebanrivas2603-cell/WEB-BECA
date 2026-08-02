import "fake-indexeddb/auto";
import { beforeEach, describe, expect, it } from "vitest";
import type { ArtifactReference } from "../domain/types.js";
import { makeIndexedDbArtifactStore } from "./indexeddb-artifact-store.js";

describe("IndexedDB artifact store", () => {
  beforeEach(async () => {
    await new Promise<void>((resolve) => {
      const request = indexedDB.deleteDatabase("learning-os-artifacts");
      request.onsuccess = () => resolve();
      request.onblocked = () => resolve();
      request.onerror = () => resolve();
    });
  });

  it("stores and retrieves a file artifact by its relative path", async () => {
    const store = makeIndexedDbArtifactStore();
    const ref: ArtifactReference = { kind: "file", relativePath: "english/pronouns/essay.txt" };

    const put = await store.put(ref, new Blob(["mi ensayo"]));
    expect(put.ok).toBe(true);
    if (!put.ok) return;

    const got = await store.get(put.value);
    expect(got.ok).toBe(true);
    if (got.ok) expect(await got.value.text()).toBe("mi ensayo");
  });

  it("rejects an absolute path (it would not travel with the backup)", async () => {
    const store = makeIndexedDbArtifactStore();
    const ref: ArtifactReference = { kind: "file", relativePath: "/etc/passwd" };

    const put = await store.put(ref, new Blob(["x"]));

    expect(put.ok).toBe(false);
    if (!put.ok) expect(put.error.kind).toBe("invalidPath");
  });
});
