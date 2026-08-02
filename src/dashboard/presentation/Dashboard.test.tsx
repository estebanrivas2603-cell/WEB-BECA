import "fake-indexeddb/auto";
import { render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { AREAS } from "../../areas/registry.js";
import type { AreaId } from "../../knowledge-space/index.js";
import { makeIndexedDbProgressRepository } from "../../progress/data/indexeddb-repository.js";
import { Dashboard } from "./Dashboard.js";

const resolveArea = (areaId: AreaId) => AREAS.find((entry) => entry.area.id === areaId)?.area;

describe("Dashboard", () => {
  it("shows a card with the current-phase progress for each registered area", async () => {
    const repository = makeIndexedDbProgressRepository(resolveArea);

    render(<Dashboard repository={repository} />);

    await waitFor(() =>
      expect(screen.getByRole("heading", { name: "Inglés" })).toBeInTheDocument(),
    );
    // One progressbar per registered area — assert on the count instead of expecting one,
    // so registering a second area (tree-v1, japanese, math…) does not break this test.
    expect(screen.getAllByRole("progressbar")).toHaveLength(AREAS.length);
  });
});
