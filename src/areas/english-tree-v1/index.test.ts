import { describe, expect, it } from "vitest";
import { isActive, validateArea } from "../../knowledge-space/index.js";
import { ENGLISH_TREE_V1 } from "./index.js";

describe("ENGLISH_TREE_V1", () => {
  it("builds a valid Area from tree-v1/english-tree.json (no structural errors)", () => {
    const report = validateArea(ENGLISH_TREE_V1);

    // ENGLISH_TREE_V1 ships with 70 authored nodes and evidence-debt across the board.
    // The structural validator (E1–E16) must accept it; acceptance codes C6/C7 are a
    // separate axis that surfaces the evidence debt as warnings.
    expect(report.errors).toEqual([]);
  });

  it("declares 7 core phases (P0 + A1.1..A1.6) plus the optional A1Y branch", () => {
    const phaseIds = ENGLISH_TREE_V1.phases.map((phase) => phase.id);

    expect(phaseIds).toEqual(["P0", "A11", "A12", "A13", "A14", "A15", "A16", "A1Y"]);
  });

  it("synthesises a phaseChallenge per phase (E11 requires it)", () => {
    for (const phase of ENGLISH_TREE_V1.phases) {
      const challenge = ENGLISH_TREE_V1.items.find(
        (item) => item.id === phase.challengeItemId && isActive(item),
      );

      expect(challenge).toBeDefined();
      expect(challenge?.kind).toBe("phaseChallenge");
    }
  });

  it("carries all 70 authored skill items alongside the synthetic challenges", () => {
    const skills = ENGLISH_TREE_V1.items.filter((item) => item.kind === "skill");
    const challenges = ENGLISH_TREE_V1.items.filter((item) => item.kind === "phaseChallenge");

    expect(skills).toHaveLength(70);
    expect(challenges).toHaveLength(8);
  });
});
