import { describe, expect, it } from "vitest";
import { areaId } from "../../knowledge-space/index.js";
import { emptyProgress } from "../domain/types.js";
import { exportProgress, importProgress } from "./file-export.js";

const sample = () => [emptyProgress(areaId("english"), "english@0.1.0")];

describe("signed progress backup", () => {
  it("round-trips through export and import", async () => {
    const progress = sample();

    const result = importProgress(await exportProgress(progress).text());

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.progress).toEqual(progress);
      expect(result.value.goalId).toBeUndefined();
    }
  });

  it("carries the schema version and an integrity signature", async () => {
    const parsed = JSON.parse(await exportProgress(sample()).text());

    expect(parsed.schemaVersion).toBe(2);
    expect(typeof parsed.signature).toBe("string");
    expect(parsed.signature.length).toBeGreaterThan(0);
  });

  it("rejects a backup whose contents were tampered with", async () => {
    const parsed = JSON.parse(await exportProgress(sample()).text());
    parsed.progress[0].contentVersion = "tampered@9.9.9";

    const result = importProgress(JSON.stringify(parsed));

    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error.kind).toBe("invalidSignature");
  });

  it("carries the active goal id when supplied and restores it round-trip", async () => {
    const progress = sample();
    const goalId = "english.mext-2028";

    const blob = exportProgress(progress, { goalId });
    const result = importProgress(await blob.text());

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.progress).toEqual(progress);
      expect(result.value.goalId).toBe(goalId);
    }
  });

  it("still accepts legacy backups written before the goal field existed", async () => {
    // Emitted by pre-goal code: no goalId, signature over `progress` alone.
    const progress = sample();
    const legacy = {
      schemaVersion: 2,
      progress,
      signature: JSON.parse(await exportProgress(progress).text()).signature,
    };

    const result = importProgress(JSON.stringify(legacy));

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.progress).toEqual(progress);
      expect(result.value.goalId).toBeUndefined();
    }
  });

  it("rejects a backup whose goalId was tampered with", async () => {
    const parsed = JSON.parse(
      await exportProgress(sample(), { goalId: "english.mext-2028" }).text(),
    );
    parsed.goalId = "attacker.injected";

    const result = importProgress(JSON.stringify(parsed));

    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error.kind).toBe("invalidSignature");
  });
});
