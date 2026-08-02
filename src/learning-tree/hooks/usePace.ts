/**
 * Pace hook. App is the one seam where all of pace()'s inputs converge, so the widget stays
 * dumb: this hook derives the mastered state and the count mastered within the sample window
 * (via masteredAt), then calls the domain pace(). Returns undefined when no goal is active —
 * pace only means something relative to an objective.
 */

import { useMemo } from "react";
import type { Area, Goal } from "../../knowledge-space/index.js";
import { deriveMastery, masteredAt, type Progress } from "../../progress/index.js";
import { goalScope, type Pace, pace } from "../../recommendation/index.js";
import { type Clock, DAY_MS } from "../../shared/clock.js";

export const usePace = (
  area: Area,
  goal: Goal | undefined,
  progress: Progress,
  clock: Clock,
  windowDays: number,
): Pace | undefined =>
  useMemo(() => {
    if (goal === undefined) return undefined;
    // The goal may not reach this area (e.g. a MEXT-English goal on the Maths tree): with an
    // empty scope, remaining is 0 and pace() would wrongly read "Objetivo completo". No scope
    // here → no pace to show.
    if (goalScope(area, goal).size === 0) return undefined;
    const { mastered } = deriveMastery(area, progress);
    const since = clock.now() - windowDays * DAY_MS;
    const masteredInWindow = area.items.filter((item) => {
      const at = masteredAt(area, progress, item.id);
      return at !== undefined && at >= since;
    }).length;
    return pace(area, goal, mastered, masteredInWindow, windowDays, clock);
  }, [area, goal, progress, clock, windowDays]);
