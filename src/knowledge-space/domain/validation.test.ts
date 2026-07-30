import { describe, expect, it } from "vitest";
import { challenge, id, makeArea, PHASE_1, PHASE_2, skill } from "./fixture.js";
import { itemId } from "./identifiers.js";
import type { Area, Item } from "./types.js";
import { validateArea } from "./validation.js";

const codesOf = (area: Area): readonly string[] =>
  validateArea(area)
    .errors.concat(validateArea(area).warnings)
    .map((issue) => issue.code);

const withItems = (...items: readonly Item[]): Area =>
  makeArea([
    ...items,
    challenge("challenge-1", PHASE_1, 9, 9),
    challenge("challenge-2", PHASE_2, 9, 8),
  ]);

describe("valid area", () => {
  it("passes with no errors", () => {
    const report = validateArea(makeArea());
    expect(report.errors).toEqual([]);
    expect(report.ok).toBe(true);
  });
});

describe("E1 acyclicity", () => {
  it("rejects a cycle", () => {
    const area = withItems(
      skill("a", { prerequisites: [id("b")] }),
      skill("b", { prerequisites: [id("a")], y: 1 }),
    );
    expect(codesOf(area)).toContain("E1");
  });
});

describe("E2 dangling references", () => {
  it("rejects a prerequisite that does not exist", () => {
    const area = withItems(skill("a", { prerequisites: [id("ghost")] }));
    expect(codesOf(area)).toContain("E2");
  });
});

describe("E3 duplicate identifiers", () => {
  it("rejects two items sharing an id", () => {
    const area = withItems(skill("a"), skill("a", { y: 1 }));
    expect(codesOf(area)).toContain("E3");
  });
});

describe("E5 cross-area prerequisites", () => {
  it("rejects a direct prerequisite from another area", () => {
    const area = withItems(skill("a", { prerequisites: [itemId("japanese.grammar.te-form")] }));
    expect(codesOf(area)).toContain("E5");
  });
});

describe("E6 phase order", () => {
  it("rejects a prerequisite living in a later phase", () => {
    const area = withItems(
      skill("early", { phase: PHASE_1, prerequisites: [id("late")] }),
      skill("late", { phase: PHASE_2, y: 1 }),
    );
    expect(codesOf(area)).toContain("E6");
  });
});

describe("E7 source", () => {
  it("rejects an item without a source reference", () => {
    const base = skill("a");
    const area = withItems({ ...base, source: { kind: "testEnglish", reference: "  " } });
    expect(codesOf(area)).toContain("E7");
  });

  it("rejects source kind other without justification", () => {
    const base = skill("a");
    const area = withItems({
      ...base,
      source: { kind: "other", reference: "algo", note: "" },
    });
    expect(codesOf(area)).toContain("E7");
  });
});

describe("E12 statement", () => {
  it("rejects an empty statement", () => {
    const base = skill("a");
    const area = withItems({ ...base, statement: "   " });
    expect(codesOf(area)).toContain("E12");
  });
});

describe("E13 grid collisions", () => {
  it("rejects two active items in the same cell", () => {
    const area = withItems(skill("a", { x: 3, y: 3 }), skill("b", { x: 3, y: 3 }));
    expect(codesOf(area)).toContain("E13");
  });
});

describe("E14 retired dependencies", () => {
  it("rejects an active item depending on a retired one", () => {
    const area = withItems(
      skill("gone", { retired: true }),
      skill("a", { prerequisites: [id("gone")], y: 1 }),
    );
    expect(codesOf(area)).toContain("E14");
  });
});

describe("E16 registry", () => {
  it("rejects a source kind outside the area registry", () => {
    const base = skill("a");
    const area = withItems({ ...base, source: { kind: "inventado", reference: "x" } });
    expect(codesOf(area)).toContain("E16");
  });
});

describe("A4 self-assessed verifier", () => {
  it("warns without blocking", () => {
    const area = withItems(
      skill("a", { verifier: { kind: "selfAssessed", justification: "no hay corrector" } }),
    );
    const report = validateArea(area);
    expect(report.warnings.map((issue) => issue.code)).toContain("A4");
    expect(report.ok).toBe(true);
  });
});

describe("A2 unexpected root", () => {
  it("warns about a rootless item outside the first phase", () => {
    const area = withItems(skill("floating", { phase: PHASE_2, y: 4 }));
    expect(codesOf(area)).toContain("A2");
  });
});
