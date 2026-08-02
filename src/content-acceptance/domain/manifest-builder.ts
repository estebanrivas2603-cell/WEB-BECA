/**
 * Manifest builder: derives an AcceptanceManifest from the authored content.
 *
 * Every ItemAcceptance carries ten fields; authoring 100+ by hand duplicates the data that is
 * already in the Item and its EvidenceRequirement. The honest alternative is to derive the
 * manifest from the content itself and let the author declare a *policy* — which source ids
 * correspond to which source.kind, and which items they claim as `accepted` and `trusted`.
 *
 * The build function is pure: same inputs → same outputs, no I/O. Trust and accepted are
 * defaults the caller can override (per-item) when a spec is not yet ready to be trusted.
 */

import type { AreaId, DimensionId, Item, Verifier } from "../../knowledge-space/index.js";
import type {
  AcceptanceInventoryEntry,
  AcceptanceManifest,
  AcceptanceSource,
  ChallengeAcceptance,
  ContentTrust,
  ItemAcceptance,
} from "./types.js";

export type ManifestBuildOptions = {
  readonly areaId: AreaId;
  readonly items: readonly Item[];
  readonly sources: readonly AcceptanceSource[];
  /**
   * Maps an item's source.kind (e.g. "aleks", "englishGrammarProfile", "jlpt") to the id of
   * one or more canonical sources declared in `sources`. Every item's source.kind MUST be a
   * key of this map, or the builder throws — a missing mapping is authoring error, not a
   * runtime condition to silently ignore.
   */
  readonly sourceIdByKind: Readonly<Record<string, readonly string[]>>;
  /** The area's required dimensions — used to fill `coveredDimensionIds` on the challenge. */
  readonly requiredDimensionIds: readonly DimensionId[];
  /**
   * Editorial claim: the author declares that these authored items are trusted and accepted.
   * Defaults to `"trusted"`/`true` — an author who does not want that must opt out per item
   * via `override`.
   */
  readonly defaultTrust?: ContentTrust;
  readonly defaultAccepted?: boolean;
  /**
   * Per-item overrides for the two editorial flags, e.g. leave a still-draft item as
   * provisional/false without moving it to trusted en masse.
   */
  readonly override?: Readonly<
    Record<string, { readonly trust?: ContentTrust; readonly accepted?: boolean } | undefined>
  >;
};

/** Human-readable pass-threshold string per Verifier kind, for the manifest's paper trail. */
const thresholdOf = (verifier: Verifier): string => {
  switch (verifier.kind) {
    case "answerKey":
      return "100% contra clave";
    case "pastExam":
      return `≥ ${verifier.minScore} en ${verifier.reference}`;
    case "srsAccuracy":
      return `≥ ${Math.round(verifier.minRate * 100)}% en ${verifier.deck}`;
    case "person":
      return `revisado por ${verifier.who}`;
    case "service":
      return `verificado por servicio ${verifier.name}`;
    case "selfAssessed":
      return `autoevaluado — ${verifier.justification}`;
  }
};

/** Where the evidence lives, in one line, sourced from Item.source.reference. */
const locatorOf = (item: Item): string => `${item.source.kind}: ${item.source.reference}`;

/** A concise summary of what the requirement asks for — the first evidence description. */
const requirementArtifact = (item: Item): string => {
  const [first] = item.evidenceRequirements;
  return first?.description ?? item.title;
};

/** Map source.kind → canonical source ids, throwing on missing mapping. */
const resolveSourceIds = (
  kind: string,
  sourceIdByKind: ManifestBuildOptions["sourceIdByKind"],
): readonly string[] => {
  const ids = sourceIdByKind[kind];
  if (ids === undefined) {
    throw new Error(
      `manifest-builder: no canonical source id mapped for source.kind='${kind}'. ` +
        "Add it to sourceIdByKind or the item's source.kind is a typo.",
    );
  }
  return ids;
};

const inventoryFor = (item: Item, options: ManifestBuildOptions): AcceptanceInventoryEntry => {
  const sourceIds = resolveSourceIds(item.source.kind, options.sourceIdByKind);
  return {
    id: `${options.areaId}.inventory.${item.id}`,
    itemIds: [item.id],
    phaseId: item.phaseId,
    dimensionIds: [item.dimensionId],
    sourceIds,
  };
};

const acceptanceFor = (item: Item, options: ManifestBuildOptions): ItemAcceptance => {
  const sourceIds = resolveSourceIds(item.source.kind, options.sourceIdByKind);
  const override = options.override?.[item.id];
  const trust: ContentTrust = override?.trust ?? options.defaultTrust ?? "trusted";
  const accepted: boolean = override?.accepted ?? options.defaultAccepted ?? true;
  const [firstReq] = item.evidenceRequirements;
  const verifier = firstReq?.verifier;
  const base = {
    itemId: item.id,
    trust,
    sourceIds,
    orderingEvidence: options.sources,
    requirementArtifact: requirementArtifact(item),
    quantity: item.evidenceRequirements.length,
    passThreshold: verifier === undefined ? "sin evidencia declarada" : thresholdOf(verifier),
    accepted,
    evidenceLocator: locatorOf(item),
    reviewSignal: "autoría curatorial: agosto 2026",
  };
  if (item.kind === "phaseChallenge") {
    const challenge: ChallengeAcceptance = {
      ...base,
      itemKind: "phaseChallenge",
      coveredDimensionIds: options.requiredDimensionIds,
    };
    return challenge;
  }
  return { ...base, itemKind: item.kind };
};

/**
 * Derives a full AcceptanceManifest from the authored items. The manifest lists every active
 * item's inventory entry and acceptance record, and publishes every item id and requirement
 * id — the authored content IS the published content in this area.
 */
export const buildManifest = (options: ManifestBuildOptions): AcceptanceManifest => {
  const items = options.items.filter((item) => item.lifecycle.state === "active");
  const inventory = items.map((item) => inventoryFor(item, options));
  const acceptance = items.map((item) => acceptanceFor(item, options));
  const publishedItemIds = items.map((item) => item.id);
  const publishedRequirementIds = items.flatMap((item) =>
    item.evidenceRequirements.map((req) => req.id),
  );
  return {
    areaId: options.areaId,
    sources: options.sources,
    inventory,
    acceptance,
    publishedItemIds,
    publishedRequirementIds,
    supersessions: [],
  };
};
