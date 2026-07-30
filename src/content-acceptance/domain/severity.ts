import type { Timestamp } from "../../knowledge-space/index.js";
import type { Clock } from "../../shared/clock.js";

export type Severity = "warning" | "error";

export const severityAt = (clock: Clock, deadline: Timestamp): Severity =>
  clock.now() >= deadline ? "error" : "warning";
