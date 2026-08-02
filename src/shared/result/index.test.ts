import { describe, expect, it } from "vitest";
import { err, ok, type Result } from "./index.js";

describe("Result", () => {
  it("ok wraps a value in the success variant", () => {
    const result: Result<number, string> = ok(42);

    expect(result.ok).toBe(true);
    if (result.ok) expect(result.value).toBe(42);
  });

  it("err wraps an error in the failure variant", () => {
    const result: Result<number, string> = err("boom");

    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toBe("boom");
  });
});
