import { describe, expect, it } from "vitest";
import { ENGLISH_POLICY } from "../src/areas/english/acceptance/index.js";
import {
  ACCEPTANCE_CODES,
  type AcceptanceReport,
  type ContentIssue,
} from "../src/content-acceptance/index.js";
import {
  type ContentValidationResult,
  formatValidationReport,
  hasValidationErrors,
} from "../src/content-acceptance/report.js";
import { timestamp } from "../src/knowledge-space/index.js";
import { fixedClock } from "../src/shared/clock.js";
import { runValidation } from "./validate-content.js";

const structural = {
  errors: [{ code: "E1", severity: "error" as const, message: "cycle" }],
  warnings: [{ code: "A1", severity: "warning" as const, message: "redundant" }],
  ok: false,
};

const acceptance = (severity: "warning" | "error", count = 7): AcceptanceReport => {
  const issues: ContentIssue[] = Array.from({ length: count }, (_, index) => ({
    code: ACCEPTANCE_CODES[index % 6] ?? "C1",
    category: "coverage" as const,
    severity,
    message: `finding ${(index % 6) + 1}`,
    affectedIds: [`item.${index}`, `item.${index}.extra`],
  }));
  return {
    errors: severity === "error" ? issues : [],
    warnings: severity === "warning" ? issues : [],
    phases: [],
    ok: severity !== "error",
  };
};

const result = (
  acceptanceReport: ContentValidationResult["acceptance"],
  structuralReport: ContentValidationResult["structural"] = structural,
): ContentValidationResult => ({
  area: { name: "Fixture", activeCount: 2 },
  structural: structuralReport,
  acceptance: acceptanceReport,
});

describe("content validation report adapter", () => {
  it("preserves E/A order and caps C details without hiding totals or IDs", () => {
    const output = formatValidationReport([result(acceptance("warning"))]);

    expect(output).toContain("\nFixture — 2 ítems\n  ✗ E1  cycle\n  ! A1  redundant");
    expect(output.indexOf("✗ E1")).toBeLessThan(output.indexOf("! A1"));
    expect(output).toContain("C warnings — 7 findings");
    expect(output).toContain("… 1 more C findings (details capped)");
    expect(output).toContain("C1  finding 1 (4 affected IDs)");
    expect(output).toContain("affected IDs: C1=[item.0, item.0.extra, item.6, item.6.extra]");
    expect(output).toContain("C6=[item.5, item.5.extra]");

    expect(
      formatValidationReport([
        result(acceptance("warning", 0), { errors: [], warnings: [], ok: true }),
      ]),
    ).toBe("\nFixture — 2 ítems\n  ✓ sin problemas\n");
  });

  it("fails only for structural or C errors, not warnings", () => {
    expect(
      hasValidationErrors([result(acceptance("warning"), { ...structural, errors: [], ok: true })]),
    ).toBe(false);
    expect(
      hasValidationErrors([result(acceptance("error"), { ...structural, errors: [], ok: true })]),
    ).toBe(true);
    expect(hasValidationErrors([result(acceptance("warning"))])).toBe(true);
  });

  it("keeps real English C findings as warnings before the deadline", () => {
    const output: string[] = [];
    const status = runValidation(
      fixedClock(timestamp(ENGLISH_POLICY.migrationDeadlineUtc - 1)),
      (text) => output.push(text),
    );

    expect(status).toBe(0);
    // C6 was cleared when every item got an item-specific evidence description; C5 was cleared
    // once every phase covered all six dimensions, leaving C2/C7.
    expect(output[0]).toContain("C warnings — 2 findings");
    expect(output[0]).toContain("english.grammar.present-simple-negative");
  });

  it("makes the same real English C findings errors at the deadline", () => {
    const output: string[] = [];
    const status = runValidation(fixedClock(ENGLISH_POLICY.migrationDeadlineUtc), (text) =>
      output.push(text),
    );

    expect(status).toBe(1);
    expect(output[0]).toContain("C errors — 2 findings");
    expect(output[0]).toContain("english.grammar.present-simple-negative");
  });
});
