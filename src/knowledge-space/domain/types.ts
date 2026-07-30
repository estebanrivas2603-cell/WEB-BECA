/**
 * Content entities.
 *
 * Content is versioned in git; progress lives elsewhere. These types describe
 * content only — they never reference a learner's state.
 *
 * See docs/spec/modelo-dominio.md §3.
 */

import type {
  AreaId,
  DimensionId,
  GoalId,
  GridUnit,
  ItemId,
  NonEmpty,
  PhaseId,
  RequirementId,
  Timestamp,
} from "./identifiers.js";

export type Dimension = {
  readonly id: DimensionId;
  readonly name: string;
};

export type Phase = {
  readonly id: PhaseId;
  readonly name: string;
  readonly goal: string;
  readonly challengeItemId: ItemId;
};

export type SubSkill = {
  readonly id: string;
  readonly description: string;
};

/**
 * Who decides an artifact is *correct*, not merely that it exists.
 *
 * Without this, evidence proves production rather than correctness. In a language
 * being learned from zero, unverified production fossilises errors.
 */
export type Verifier =
  | { readonly kind: "answerKey"; readonly reference: string }
  | { readonly kind: "pastExam"; readonly reference: string; readonly minScore: number }
  | { readonly kind: "srsAccuracy"; readonly deck: string; readonly minRate: number }
  | { readonly kind: "person"; readonly who: string }
  | { readonly kind: "service"; readonly name: string; readonly url?: string }
  | { readonly kind: "selfAssessed"; readonly justification: string };

export type EvidenceRequirement = {
  readonly id: RequirementId;
  readonly type: string;
  readonly description: string;
  readonly verifier: Verifier;
};

/**
 * Where an item came from. Required: an item without a source fails validation,
 * which is what turns "nothing is placed arbitrarily" into a structural guarantee
 * rather than a matter of discipline.
 */
export type Source =
  | {
      readonly kind: "other";
      readonly reference: string;
      readonly note: string;
      readonly url?: string;
    }
  | { readonly kind: string; readonly reference: string; readonly url?: string };

export type ExternalCheck = {
  readonly name: string;
  readonly description: string;
  readonly url?: string;
};

export type GridPosition = {
  readonly x: GridUnit;
  readonly y: GridUnit;
};

export type Lifecycle =
  | { readonly state: "active" }
  | {
      readonly state: "retired";
      readonly since: Timestamp;
      readonly reason: string;
      readonly supersededBy?: ItemId;
    };

type ItemBase = {
  readonly id: ItemId;
  readonly dimensionId: DimensionId;
  readonly phaseId: PhaseId;
  readonly title: string;
  /** What mastering this means, phrased as "I can do X". */
  readonly statement: string;
  readonly directPrerequisiteIds: readonly ItemId[];
  /** May cross areas. Never affects availability. */
  readonly softPrerequisiteIds: readonly ItemId[];
  readonly subSkills: readonly SubSkill[];
  readonly evidenceRequirements: NonEmpty<EvidenceRequirement>;
  readonly source: Source;
  readonly position: GridPosition;
  readonly lifecycle: Lifecycle;
};

/**
 * Discriminated union: invalid combinations are unconstructible rather than
 * merely forbidden at runtime.
 */
export type Item = ItemBase &
  (
    | { readonly kind: "skill" }
    | { readonly kind: "milestone"; readonly externalCheck: ExternalCheck }
    | { readonly kind: "phaseChallenge"; readonly challengedPhaseId: PhaseId }
  );

export type Area = {
  readonly id: AreaId;
  readonly name: string;
  readonly dimensions: NonEmpty<Dimension>;
  /** Order is the array index. A separate field would allow two phases to tie. */
  readonly phases: NonEmpty<Phase>;
  readonly items: readonly Item[];
  /** Vocabularies the core must not hardcode, so new areas need no core changes. */
  readonly registry: AreaRegistry;
};

export type AreaRegistry = {
  readonly sourceKinds: readonly string[];
  readonly evidenceTypes: readonly string[];
};

export type Goal = {
  readonly id: GoalId;
  readonly name: string;
  readonly deadline: Timestamp;
  readonly weights: Readonly<Record<string, number>>;
  readonly targetItems: NonEmpty<ItemId>;
};

export const isActive = (item: Item): boolean => item.lifecycle.state === "active";
export const isRetired = (item: Item): boolean => item.lifecycle.state === "retired";
