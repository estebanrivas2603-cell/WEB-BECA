import { describe, expect, it } from "vitest";
import { ENGLISH_ACCEPTANCE } from "../../areas/english/acceptance/index.js";
import { PHASE_1 } from "../../areas/english/content/phase-01.js";
import { ENGLISH } from "../../areas/english/index.js";
import { phaseId, timestamp } from "../../knowledge-space/index.js";
import { fixedClock } from "../../shared/clock.js";
import { areaTrust, phaseTrust } from "./trust.js";
import { validateAcceptance } from "./validation.js";

const clock = fixedClock(timestamp(0));

describe("phaseTrust", () => {
  it("reports 'trusted' for the reviewed foundation phase and 'provisional' for the rest", () => {
    const report = validateAcceptance(
      ENGLISH,
      ENGLISH_ACCEPTANCE.policy,
      ENGLISH_ACCEPTANCE.manifest,
      clock,
    );

    // Phase 1 is the reviewed foundation: every active item is trusted and accepted, all six
    // dimensions are covered, and its challenge covers them too → trusted.
    expect(phaseTrust(report, PHASE_1)).toBe("trusted");
    // Later phases are not yet reviewed to that bar, so they must read provisional —
    // anything less than a fully-accepted, fully-covered phase would make the tree lie.
    expect(phaseTrust(report, phaseId("english.phase-2"))).toBe("provisional");
  });

  it("defaults to 'provisional' when asked about a phase the report does not know about", () => {
    const report = validateAcceptance(
      ENGLISH,
      ENGLISH_ACCEPTANCE.policy,
      ENGLISH_ACCEPTANCE.manifest,
      clock,
    );

    expect(phaseTrust(report, phaseId("english.phase-999"))).toBe("provisional");
  });
});

describe("areaTrust", () => {
  it("returns one trust entry per phase measured by the acceptance report", () => {
    const report = validateAcceptance(
      ENGLISH,
      ENGLISH_ACCEPTANCE.policy,
      ENGLISH_ACCEPTANCE.manifest,
      clock,
    );

    const map = areaTrust(report);

    expect(map.size).toBe(report.phases.length);
    for (const measure of report.phases) {
      expect(map.get(measure.phaseId)).toBe(measure.trust);
    }
  });
});
