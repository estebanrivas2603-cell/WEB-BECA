import type {
  AreaId,
  DimensionId,
  ItemId,
  PhaseId,
  RequirementId,
  Timestamp,
} from "../../knowledge-space/index.js";
import type {
  AcceptanceCategory,
  AcceptanceCode,
  AutomatedAcceptanceCode,
  ExternalAcceptanceCode,
} from "./codes.js";

export type ContentTrust = "provisional" | "trusted";

export type AcceptanceSource = {
  readonly id: string;
  readonly authority: string;
  readonly locator: string;
  readonly version: string;
};

export type AcceptanceInventoryEntry = {
  readonly id: string;
  readonly itemIds: readonly ItemId[];
  readonly phaseId: PhaseId;
  readonly dimensionIds: readonly DimensionId[];
  readonly sourceIds: readonly string[];
};

export type ItemAcceptanceBase = {
  readonly itemId: ItemId;
  readonly trust: ContentTrust;
  readonly sourceIds: readonly string[];
  readonly orderingEvidence: readonly AcceptanceSource[];
  readonly requirementArtifact: string;
  readonly quantity: number;
  readonly passThreshold: string;
  readonly accepted: boolean;
  readonly evidenceLocator: string;
  readonly reviewSignal: string;
};

export type ChallengeAcceptance = ItemAcceptanceBase & {
  readonly itemKind: "phaseChallenge";
  readonly coveredDimensionIds: readonly DimensionId[];
};

export type ItemAcceptance =
  | (ItemAcceptanceBase & { readonly itemKind: "skill" | "milestone" })
  | ChallengeAcceptance;

export type AcceptanceDisposition =
  | { readonly kind: "automated"; readonly code: AutomatedAcceptanceCode }
  | {
      readonly kind: "external";
      readonly code: ExternalAcceptanceCode;
      readonly verifier: string;
      readonly reference: string;
    };

type AcceptanceDispositionFor<C extends AcceptanceCode> = C extends AutomatedAcceptanceCode
  ? { readonly kind: "automated"; readonly code: C }
  : C extends ExternalAcceptanceCode
    ? {
        readonly kind: "external";
        readonly code: C;
        readonly verifier: string;
        readonly reference: string;
      }
    : never;

export type AcceptanceDispositionMap = {
  readonly [C in AcceptanceCode]: AcceptanceDispositionFor<C>;
};

export type ContentPolicy = {
  readonly areaId: AreaId;
  readonly migrationDeadlineUtc: Timestamp;
  readonly canonicalSources: readonly AcceptanceSource[];
  readonly corroboration: readonly AcceptanceSource[];
  readonly requiredDimensionIds: readonly DimensionId[];
  readonly dispositions: AcceptanceDispositionMap;
};

export type SupersessionRecord = {
  readonly retiredItemId: ItemId;
  readonly reason: string;
  readonly supersededBy?: ItemId;
};

export type AcceptanceManifest = {
  readonly areaId: AreaId;
  readonly sources: readonly AcceptanceSource[];
  readonly inventory: readonly AcceptanceInventoryEntry[];
  readonly acceptance: readonly ItemAcceptance[];
  readonly publishedItemIds: readonly ItemId[];
  readonly publishedRequirementIds: readonly RequirementId[];
  readonly supersessions: readonly SupersessionRecord[];
};

export type AcceptanceBundle = {
  readonly policy: ContentPolicy;
  readonly manifest: AcceptanceManifest;
};

export type PhaseDimensionMeasure = {
  readonly phaseId: PhaseId;
  readonly coveredDimensionIds: readonly DimensionId[];
  readonly trust: ContentTrust;
};

export type ContentIssue = {
  readonly code: AcceptanceCode;
  readonly category: AcceptanceCategory;
  readonly severity: "warning" | "error";
  readonly message: string;
  readonly affectedIds: readonly string[];
};

export type AcceptanceReport = {
  readonly errors: readonly ContentIssue[];
  readonly warnings: readonly ContentIssue[];
  readonly phases: readonly PhaseDimensionMeasure[];
  readonly ok: boolean;
};
