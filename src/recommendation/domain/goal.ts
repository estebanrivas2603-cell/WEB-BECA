/**
 * Goals.
 *
 * Without this, areas and phases are symmetric: nothing expresses that an exam has
 * three subjects with different yield per hour, or that there is a date. The system
 * would split attention evenly between subjects that are not worth the same — blind to
 * the objective it was built for.
 *
 * See docs/spec/recomendacion.md §4.
 */

import type { Area, Goal, ItemId, KnowledgeState } from "../../knowledge-space/index.js";
import { ancestors, isActive } from "../../knowledge-space/index.js";
import { type Clock, daysBetween } from "../../shared/clock.js";

/**
 * Everything that precedes a target milestone, plus the targets themselves.
 *
 * An item outside the scope is legitimate — the tree deliberately outgrows the goal —
 * but it sinks in the ranking while the goal is active.
 */
export const goalScope = (area: Area, goal: Goal): ReadonlySet<ItemId> => {
  const scope = new Set<ItemId>();
  for (const targetId of goal.targetItems) {
    scope.add(targetId);
    for (const requiredId of ancestors(area, targetId)) scope.add(requiredId);
  }
  return scope;
};

export const isInScope = (scope: ReadonlySet<ItemId>, id: ItemId): boolean => scope.has(id);

export type Pace = {
  readonly remaining: number;
  readonly daysLeft: number;
  /** Items per day needed to arrive on time. */
  readonly requiredPerDay: number;
  /** Items per day actually achieved over the sample window. */
  readonly actualPerDay: number;
  readonly onTrack: boolean;
};

/**
 * The most uncomfortable number in the system, and the reason it belongs on the first
 * screen rather than behind a tab: a tree that shows progress without showing whether
 * it is enough is a tree that consoles.
 */
export const pace = (
  area: Area,
  goal: Goal,
  state: KnowledgeState,
  masteredInWindow: number,
  windowDays: number,
  clock: Clock,
): Pace => {
  const scope = goalScope(area, goal);
  const remaining = area.items.filter(
    (item) => isActive(item) && scope.has(item.id) && !state.has(item.id),
  ).length;

  const daysLeft = Math.max(0, daysBetween(clock.now(), goal.deadline));
  const requiredPerDay = daysLeft === 0 ? Number.POSITIVE_INFINITY : remaining / daysLeft;
  const actualPerDay = windowDays === 0 ? 0 : masteredInWindow / windowDays;

  return {
    remaining,
    daysLeft,
    requiredPerDay,
    actualPerDay,
    onTrack: remaining === 0 || actualPerDay >= requiredPerDay,
  };
};

/** Weight of an area for this goal. Absent areas contribute nothing to the goal. */
export const areaWeight = (goal: Goal | undefined, area: Area): number => {
  if (goal === undefined) return 1;
  return goal.weights[area.id] ?? 0;
};
