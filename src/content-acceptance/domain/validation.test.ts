import { describe, expect, it } from "vitest";
import { timestamp } from "../../knowledge-space/index.js";
import { fixedClock } from "../../shared/clock.js";
import {
  ACCEPTANCE_CODES,
  ACCEPTANCE_CONTROL_REGISTRY,
  type AcceptanceCode,
  AUTOMATED_ACCEPTANCE_CODES,
  EXTERNAL_ACCEPTANCE_CODES,
} from "./codes.js";
import { makePolicy } from "./fixture.js";
import { severityAt } from "./severity.js";
import type { AcceptanceDispositionMap } from "./types.js";

const CODES: readonly AcceptanceCode[] = [
  "C1",
  "C2",
  "C3",
  "C4",
  "C5",
  "C6",
  "C7",
  "C8",
  "C9",
  "C10",
  "C11",
];

const dispositions: AcceptanceDispositionMap = {
  C1: { kind: "automated", code: "C1" },
  C2: { kind: "automated", code: "C2" },
  C3: { kind: "automated", code: "C3" },
  C4: { kind: "automated", code: "C4" },
  C5: { kind: "automated", code: "C5" },
  C6: { kind: "automated", code: "C6" },
  C7: { kind: "automated", code: "C7" },
  C8: { kind: "external", code: "C8", verifier: "MEXT examiner", reference: "recorded:mext" },
  C9: {
    kind: "external",
    code: "C9",
    verifier: "MEXT prior-knowledge diagnostic",
    reference: "recorded:diagnostic",
  },
  C10: { kind: "automated", code: "C10" },
  C11: { kind: "automated", code: "C11" },
};

describe("acceptance control registry", () => {
  it("keeps all C codes stable and exhaustive", () => {
    expect(ACCEPTANCE_CODES).toEqual(CODES);
    expect(Object.keys(ACCEPTANCE_CONTROL_REGISTRY)).toEqual(CODES);
    expect(Object.values(ACCEPTANCE_CONTROL_REGISTRY)).toHaveLength(CODES.length);
  });

  it("keeps C8 and C9 external while all other controls are automated", () => {
    expect(AUTOMATED_ACCEPTANCE_CODES).toEqual([
      "C1",
      "C2",
      "C3",
      "C4",
      "C5",
      "C6",
      "C7",
      "C10",
      "C11",
    ]);
    expect(EXTERNAL_ACCEPTANCE_CODES).toEqual(["C8", "C9"]);
    expect(dispositions.C8.kind).toBe("external");
    expect(dispositions.C9.kind).toBe("external");
    expect(dispositions.C1.kind).toBe("automated");
    expect(dispositions.C11.kind).toBe("automated");
  });

  it("requires a migration deadline on the policy fixture", () => {
    const deadline = timestamp(Date.UTC(2026, 9, 1));
    expect(makePolicy(deadline).migrationDeadlineUtc).toBe(deadline);
  });
});

describe("severityAt", () => {
  const deadline = timestamp(1_800_000_000_000);

  it("returns a warning one millisecond before the deadline", () => {
    expect(severityAt(fixedClock(timestamp(deadline - 1)), deadline)).toBe("warning");
  });

  it("returns an error at the exact deadline", () => {
    expect(severityAt(fixedClock(deadline), deadline)).toBe("error");
  });

  it("returns an error one millisecond after the deadline", () => {
    expect(severityAt(fixedClock(timestamp(deadline + 1)), deadline)).toBe("error");
  });
});
