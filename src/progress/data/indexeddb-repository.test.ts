import "fake-indexeddb/auto";
import { beforeEach, describe, expect, it } from "vitest";
import { makeArea } from "../../knowledge-space/domain/fixture.js";
import { type AreaId, areaId } from "../../knowledge-space/index.js";
import { emptyProgress } from "../domain/types.js";
import { makeIndexedDbProgressRepository } from "./indexeddb-repository.js";

const area = makeArea();
const resolveArea = (id: AreaId) => (id === area.id ? area : undefined);

describe("IndexedDB progress repository", () => {
  beforeEach(async () => {
    await new Promise<void>((resolve) => {
      const request = indexedDB.deleteDatabase("learning-os");
      request.onsuccess = () => resolve();
      request.onerror = () => resolve();
    });
  });

  it("saves and loads progress round-trip (arrays survive IndexedDB)", async () => {
    const repo = makeIndexedDbProgressRepository(resolveArea);
    const progress = emptyProgress(area.id, "english@0.1.0");

    const saved = await repo.save(progress);
    const loaded = await repo.load(area.id);

    expect(saved.ok).toBe(true);
    expect(loaded.ok).toBe(true);
    if (loaded.ok) expect(loaded.value).toEqual(progress);
  });

  it("returns notFound for an area with no stored progress", async () => {
    const repo = makeIndexedDbProgressRepository(resolveArea);

    const loaded = await repo.load(areaId("japanese"));

    expect(loaded.ok).toBe(false);
    if (!loaded.ok) expect(loaded.error.kind).toBe("notFound");
  });

  it("exports and re-imports progress through the signed backup", async () => {
    const repo = makeIndexedDbProgressRepository(resolveArea);
    await repo.save(emptyProgress(area.id, "english@0.1.0"));

    const restored = await repo.import(await repo.export());

    expect(restored.ok).toBe(true);
    if (restored.ok) {
      expect(restored.value.progress.areaId).toBe(area.id);
      expect(restored.value.goalId).toBeUndefined();
    }
  });

  it("carries the active goal id through the signed round-trip", async () => {
    const repo = makeIndexedDbProgressRepository(resolveArea);
    await repo.save(emptyProgress(area.id, "english@0.1.0"));

    const restored = await repo.import(await repo.export({ goalId: "english.mext-2028" }));

    expect(restored.ok).toBe(true);
    if (restored.ok) expect(restored.value.goalId).toBe("english.mext-2028");
  });
});
