export const ACCEPTANCE_CODES = [
  "C1",
  "C2",
  "C3",
  "C4",
  "C5",
  "C6",
  "C7",
  "C8",
  "C9",
  "C10",
  "C11",
] as const;

export type AcceptanceCode = (typeof ACCEPTANCE_CODES)[number];
export type AutomatedAcceptanceCode = Exclude<AcceptanceCode, "C8" | "C9">;
export type ExternalAcceptanceCode = "C8" | "C9";

export type AcceptanceCategory =
  | "provenance"
  | "coverage"
  | "prerequisites"
  | "statements"
  | "dimensions"
  | "evidence"
  | "phaseExit"
  | "milestoneAlignment"
  | "priorKnowledge"
  | "retention"
  | "lifecycle";

export type AcceptanceDispositionMode = "automated" | "external";

export type AcceptanceControl = {
  readonly category: AcceptanceCategory;
  readonly mode: AcceptanceDispositionMode;
};

export const ACCEPTANCE_CONTROL_REGISTRY = {
  C1: { category: "provenance", mode: "automated" },
  C2: { category: "coverage", mode: "automated" },
  C3: { category: "prerequisites", mode: "automated" },
  C4: { category: "statements", mode: "automated" },
  C5: { category: "dimensions", mode: "automated" },
  C6: { category: "evidence", mode: "automated" },
  C7: { category: "phaseExit", mode: "automated" },
  C8: { category: "milestoneAlignment", mode: "external" },
  C9: { category: "priorKnowledge", mode: "external" },
  C10: { category: "retention", mode: "automated" },
  C11: { category: "lifecycle", mode: "automated" },
} as const satisfies Readonly<Record<AcceptanceCode, AcceptanceControl>>;

export const ACCEPTANCE_CATEGORIES = {
  C1: "provenance",
  C2: "coverage",
  C3: "prerequisites",
  C4: "statements",
  C5: "dimensions",
  C6: "evidence",
  C7: "phaseExit",
  C8: "milestoneAlignment",
  C9: "priorKnowledge",
  C10: "retention",
  C11: "lifecycle",
} as const satisfies Readonly<Record<AcceptanceCode, AcceptanceCategory>>;

export const AUTOMATED_ACCEPTANCE_CODES = [
  "C1",
  "C2",
  "C3",
  "C4",
  "C5",
  "C6",
  "C7",
  "C10",
  "C11",
] as const satisfies readonly AutomatedAcceptanceCode[];

export const EXTERNAL_ACCEPTANCE_CODES = [
  "C8",
  "C9",
] as const satisfies readonly ExternalAcceptanceCode[];
