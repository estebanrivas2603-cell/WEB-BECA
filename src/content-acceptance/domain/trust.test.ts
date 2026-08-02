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
  it("reports 'provisional' for a phase whose evidence is still in debt", () => {
    const report = validateAcceptance(
      ENGLISH,
      ENGLISH_ACCEPTANCE.policy,
      ENGLISH_ACCEPTANCE.manifest,
      clock,
    );

    // Phase 1 of ENGLISH ships with 22 items in evidence-debt (C6) and only two of six
    // dimensions covered (C5). Anything less than a fully-accepted, fully-covered phase
    // must be reported as provisional — otherwise the tree lies.
    expect(phaseTrust(report, PHASE_1)).toBe("provisional");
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
