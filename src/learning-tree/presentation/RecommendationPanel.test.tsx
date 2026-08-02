import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { makeArea, stateOf } from "../../knowledge-space/domain/fixture.js";
import type { ItemId } from "../../knowledge-space/index.js";
import type { RetentionReading } from "../../progress/index.js";
import { RecommendationPanel } from "./RecommendationPanel.js";

const fixtureReadings = new Map<ItemId, RetentionReading>();

describe("RecommendationPanel", () => {
  it("shows the top items to advance next, each with a derived Spanish reason", () => {
    const area = makeArea();
    // Learner has mastered "pronouns"; "to-be" (its dependant) is available to advance.
    render(
      <RecommendationPanel
        area={area}
        state={stateOf("pronouns")}
        partial={new Set<ItemId>()}
        retention={fixtureReadings}
      />,
    );

    // The section "Avanzar" (advance) must be present.
    expect(screen.getByRole("heading", { name: /avanzar/i })).toBeInTheDocument();
    // And "to-be" — the only item enabled and not mastered in this fixture — should surface.
    expect(screen.getByText(/to-be/i)).toBeInTheDocument();
  });

  it("renders empty sections without exploding when there is nothing to recommend", () => {
    const area = makeArea();
    render(
      <RecommendationPanel
        area={area}
        state={new Set<ItemId>()}
        partial={new Set<ItemId>()}
        retention={fixtureReadings}
      />,
    );

    expect(screen.getByRole("heading", { name: /reforzar/i })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /repasar/i })).toBeInTheDocument();
  });
});
