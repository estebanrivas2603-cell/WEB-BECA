import { describe, expect, it } from "vitest";
import { id, makeArea, PHASE_1, PHASE_2, stateOf } from "../../knowledge-space/domain/fixture.js";
import { edgesFor, visibleItems } from "./selectors.js";

describe("visibleItems", () => {
  it("shows current-phase items plus earlier-phase prerequisites as anchors", () => {
    const area = makeArea();
    const visible = visibleItems(area, PHASE_2).map((item) => item.id);

    expect(visible).toContain(id("past-simple")); // phase-2 item
    expect(visible).toContain(id("challenge-2")); // phase-2 challenge
    expect(visible).toContain(id("to-be")); // phase-1 prerequisite, drawn as an anchor
    expect(visible).not.toContain(id("pronouns")); // phase-1, not a prerequisite here
    expect(visible).not.toContain(id("present-simple"));
  });
});

describe("edgesFor", () => {
  it("marks an edge satisfied only when its prerequisite is mastered", () => {
    const area = makeArea();
    const shown = visibleItems(area, PHASE_1);
    const edges = edgesFor(area, shown, stateOf("pronouns"), undefined);

    const satisfied = edges.find((edge) => edge.key === `${id("pronouns")}->${id("to-be")}`);
    const pending = edges.find((edge) => edge.key === `${id("to-be")}->${id("present-simple")}`);

    expect(satisfied?.satisfied).toBe(true); // pronouns is mastered
    expect(pending?.satisfied).toBe(false); // to-be is not
  });

  it("draws no incoming edges for a phase challenge (its fan-in lives in the panel)", () => {
    const area = makeArea();
    const shown = visibleItems(area, PHASE_1);
    const edges = edgesFor(area, shown, stateOf(), undefined);

    expect(edges.some((edge) => edge.key.endsWith(`->${id("challenge-1")}`))).toBe(false);
  });
});
