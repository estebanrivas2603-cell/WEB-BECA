import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { makeArea } from "../../knowledge-space/domain/fixture.js";
import { emptyProgress } from "../../progress/index.js";
import { systemClock } from "../../shared/clock.js";
import { useAreaView } from "./useAreaView.js";

describe("useAreaView", () => {
  const area = makeArea();

  it("derives a retention entry for every item, not an empty map", () => {
    const { result } = renderHook(() =>
      useAreaView(area, emptyProgress(area.id, "english@0.1.0"), systemClock),
    );

    expect(result.current.retention.size).toBe(area.items.length);
  });

  it("reports notApplicable retention for items that are not mastered yet", () => {
    const { result } = renderHook(() =>
      useAreaView(area, emptyProgress(area.id, "english@0.1.0"), systemClock),
    );

    expect(
      [...result.current.retention.values()].every((status) => status === "notApplicable"),
    ).toBe(true);
    expect(result.current.progressRatios.size).toBe(0);
  });
});
