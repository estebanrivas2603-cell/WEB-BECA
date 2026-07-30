/**
 * Clock port.
 *
 * Retention depends on elapsed time, which is neither content nor progress. Reading
 * the system clock inside the domain would make tests non-deterministic: a test that
 * passes today would fail in three months.
 *
 * See docs/arquitectura/estructura.md §4.
 */

import { type Timestamp, timestamp } from "../knowledge-space/index.js";

export type Clock = {
  readonly now: () => Timestamp;
};

export const systemClock: Clock = {
  now: () => timestamp(Date.now()),
};

/** Deterministic clock for tests. */
export const fixedClock = (at: Timestamp): Clock => ({ now: () => at });

export const DAY_MS = 86_400_000;

export const daysBetween = (from: Timestamp, to: Timestamp): number => (to - from) / DAY_MS;

export const addDays = (at: Timestamp, days: number): Timestamp =>
  timestamp(at + Math.round(days * DAY_MS));
