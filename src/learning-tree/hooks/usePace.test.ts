import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { MEXT_2028 } from "../../areas/english/goals.js";
import { CONTENT_VERSION, ENGLISH } from "../../areas/english/index.js";
import { timestamp } from "../../knowledge-space/index.js";
import { emptyProgress } from "../../progress/index.js";
import { fixedClock } from "../../shared/clock.js";
import { usePace } from "./usePace.js";

// A day well before the MEXT 2028 deadline, so there is time left on the clock.
const clock = fixedClock(timestamp(Date.UTC(2026, 0, 1)));
const progress = emptyProgress(ENGLISH.id, CONTENT_VERSION);

describe("usePace", () => {
  it("returns undefined without an active goal", () => {
    const { result } = renderHook(() => usePace(ENGLISH, undefined, progress, clock, 30));
    expect(result.current).toBeUndefined();
  });

  it("computes pace against the goal, behind at zero progress", () => {
    const { result } = renderHook(() => usePace(ENGLISH, MEXT_2028, progress, clock, 30));
    expect(result.current).toBeDefined();
    expect(result.current?.actualPerDay).toBe(0);
    expect(result.current?.remaining).toBeGreaterThan(0);
    expect(result.current?.daysLeft).toBeGreaterThan(0);
    expect(result.current?.onTrack).toBe(false);
  });
});
