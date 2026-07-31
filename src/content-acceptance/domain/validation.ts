import type { Area, Item, ItemId, RequirementId } from "../../knowledge-space/index.js";
import { descendants, isActive } from "../../knowledge-space/index.js";
import type { Clock } from "../../shared/clock.js";
import { ACCEPTANCE_CATEGORIES, type AcceptanceCode } from "./codes.js";
import { severityAt } from "./severity.js";
import type {
  AcceptanceManifest,
  AcceptanceReport,
  AcceptanceSource,
  ContentIssue,
  ContentPolicy,
  ContentTrust,
  ItemAcceptance,
  PhaseDimensionMeasure,
} from "./types.js";

const activeItems = (area: Area): readonly Item[] => area.items.filter(isActive);
const byId = <T extends { readonly id: string }>(values: readonly T[]): ReadonlyMap<string, T> =>
  new Map(values.map((value) => [value.id, value]));
const acceptedByItem = (manifest: AcceptanceManifest): ReadonlyMap<ItemId, ItemAcceptance> =>
  new Map(manifest.acceptance.map((acceptance) => [acceptance.itemId, acceptance]));
const resolveSources = (
  ids: readonly string[],
  sources: ReadonlyMap<string, AcceptanceSource>,
): readonly AcceptanceSource[] =>
  ids
    .map((id) => sources.get(id))
    .filter((source): source is AcceptanceSource => source !== undefined);
const sortedIds = (ids: readonly string[]): readonly string[] =>
  [...new Set(ids)].sort((left, right) => (left < right ? -1 : left > right ? 1 : 0));
const sortedDimensionIds = (ids: readonly Item["dimensionId"][]): readonly Item["dimensionId"][] =>
  [...new Set(ids)].sort((left, right) => (left < right ? -1 : left > right ? 1 : 0));
const NON_SPECIFIC_VALUES = new Set([
  "",
  "artifact",
  "evidence",
  "exercise",
  "exercise set",
  "generic",
  "generic artifact",
  "generic evidence",
  "generic review",
  "generic requirement",
  "n/a",
  "none",
  "pass",
  "placeholder",
  "review",
  "same",
  "submission",
  "tbd",
  "todo",
  "unknown",
]);
const isSpecific = (value: unknown): boolean => {
  if (typeof value !== "string") return false;
  const normalized = value.trim().toLowerCase();
  return normalized.length > 0 && !NON_SPECIFIC_VALUES.has(normalized);
};
const verifierKind = (verifier: unknown): string | undefined => {
  if (typeof verifier !== "object" || verifier === null || !("kind" in verifier)) return undefined;
  const kind = verifier.kind;
  return typeof kind === "string" ? kind : undefined;
};
const ACCEPTABLE_EXTERNAL_VERIFIERS = new Set(["answerKey", "pastExam", "person", "service"]);
const duplicateRequirementIds = (items: readonly Item[]): readonly string[] => {
  const owners = new Map<string, string[]>();
  for (const item of items) {
    for (const requirement of item.evidenceRequirements) {
      const itemIds = owners.get(requirement.description) ?? [];
      itemIds.push(item.id);
      owners.set(requirement.description, itemIds);
    }
  }
  return [...owners.values()].filter((ids) => new Set(ids).size > 1).flat();
};
const hasSpecificEvidenceMetadata = (acceptance: ItemAcceptance): boolean =>
  isSpecific(acceptance.requirementArtifact) &&
  Number.isInteger(acceptance.quantity) &&
  acceptance.quantity > 0 &&
  isSpecific(acceptance.passThreshold) &&
  isSpecific(acceptance.evidenceLocator);
const hasVerifierDefect = (area: Area, item: Item): boolean => {
  const verifierKinds = item.evidenceRequirements.map((requirement) =>
    verifierKind(requirement.verifier),
  );
  const missingVerifier = verifierKinds.some((kind) => kind === undefined);
  const critical = descendants(area, item.id).size >= 10;
  const onlySelfAssessed = verifierKinds.every((kind) => kind === "selfAssessed");
  const requiresExternal = item.kind === "milestone" || item.kind === "phaseChallenge";
  const lacksExternalVerifier =
    requiresExternal &&
    !verifierKinds.some((kind) => kind !== undefined && ACCEPTABLE_EXTERNAL_VERIFIERS.has(kind));
  return missingVerifier || (critical && onlySelfAssessed) || lacksExternalVerifier;
};
const hasC6Defect = (area: Area, item: Item, acceptance: ItemAcceptance | undefined): boolean => {
  if (acceptance === undefined) return true;
  return !hasSpecificEvidenceMetadata(acceptance) || hasVerifierDefect(area, item);
};
const hasC10Defect = (acceptance: ItemAcceptance | undefined): boolean =>
  acceptance === undefined ||
  !isSpecific(acceptance.evidenceLocator) ||
  !isSpecific(acceptance.reviewSignal);

export const validateAcceptance = (
  area: Area,
  policy: ContentPolicy,
  manifest: AcceptanceManifest,
  clock: Clock,
): AcceptanceReport => {
  const severity = severityAt(clock, policy.migrationDeadlineUtc);
  const active = activeItems(area);
  const acceptances = acceptedByItem(manifest);
  const sources = byId(manifest.sources);
  const issues: ContentIssue[] = [];
  const addIssue = (code: AcceptanceCode, message: string, ids: readonly string[]): void => {
    if (ids.length === 0) return;
    issues.push({
      code,
      category: ACCEPTANCE_CATEGORIES[code],
      severity,
      message,
      affectedIds: sortedIds(ids),
    });
  };

  const mismatchedAreaIds = [policy.areaId, manifest.areaId].filter((id) => id !== area.id);
  addIssue("C1", "Policy and manifest area IDs must match the validated area.", mismatchedAreaIds);
  const canonicalIds = new Set(policy.canonicalSources.map((source) => source.id));
  const corroboratingIds = new Set(policy.corroboration.map((source) => source.id));
  const canonicalAuthorities = new Set(policy.canonicalSources.map((source) => source.authority));
  addIssue(
    "C1",
    "Active items require canonical provenance and independent corroboration.",
    active
      .filter((item) => {
        const acceptance = acceptances.get(item.id);
        if (acceptance === undefined) return true;
        const resolved = resolveSources(acceptance.sourceIds, sources);
        return (
          resolved.length !== acceptance.sourceIds.length ||
          !resolved.some((source) => canonicalIds.has(source.id)) ||
          !resolved.some(
            (source) =>
              corroboratingIds.has(source.id) && !canonicalAuthorities.has(source.authority),
          )
        );
      })
      .map((item) => item.id),
  );

  const activeIds = new Set(active.map((item) => item.id));
  const invalidInventoryIds = manifest.inventory
    .filter((entry) => {
      const items = entry.itemIds.map((id) => active.find((item) => item.id === id));
      return (
        entry.itemIds.length === 0 ||
        !area.phases.some((phase) => phase.id === entry.phaseId) ||
        items.some(
          (item) =>
            item === undefined ||
            item.phaseId !== entry.phaseId ||
            !entry.dimensionIds.includes(item.dimensionId),
        ) ||
        entry.dimensionIds.some(
          (id) =>
            !area.dimensions.some((dimension) => dimension.id === id) ||
            !items.some((item) => item?.dimensionId === id),
        ) ||
        entry.sourceIds.some((id) => !sources.has(id))
      );
    })
    .map((entry) => entry.id);
  const referenced = new Set(
    manifest.inventory.flatMap((entry) => entry.itemIds.filter((id) => activeIds.has(id))),
  );
  addIssue("C2", "Active items and inventory entries require bidirectional traceability.", [
    ...invalidInventoryIds,
    ...active.filter((item) => !referenced.has(item.id)).map((item) => item.id),
  ]);

  const edges = active.flatMap((item) => {
    const evidence = acceptances.get(item.id)?.orderingEvidence ?? [];
    const resolved = resolveSources(
      evidence.map((reference) => reference.id),
      sources,
    );
    const critical = descendants(area, item.id).size >= 10;
    const sufficient =
      resolved.length > 0 &&
      (!critical || new Set(resolved.map((source) => source.authority)).size >= 2);
    return sufficient ? [] : item.directPrerequisiteIds.map((id) => `${id}->${item.id}`);
  });
  addIssue(
    "C3",
    "Prerequisite edges require evidence; critical edges require two independent references.",
    edges,
  );

  addIssue(
    "C4",
    "Statements must start with `Puedo ` and differ from the title.",
    active
      .filter((item) => !item.statement.startsWith("Puedo ") || item.statement === item.title)
      .map((item) => item.id),
  );

  const requiredDimensions = [...new Set(policy.requiredDimensionIds)];
  const declaredDimensions = new Set(area.dimensions.map((dimension) => dimension.id));
  addIssue("C5", "Required dimensions must be declared and covered by active phase Items.", [
    ...requiredDimensions.filter((id) => !declaredDimensions.has(id)),
    ...area.phases.flatMap((phase) =>
      requiredDimensions.filter(
        (id) => !active.some((item) => item.phaseId === phase.id && item.dimensionId === id),
      ),
    ),
  ]);

  addIssue(
    "C6",
    "Evidence requires specific artifacts, thresholds, locators, and suitable verifiers.",
    [
      ...active
        .filter((item) => hasC6Defect(area, item, acceptances.get(item.id)))
        .map((item) => item.id),
      ...duplicateRequirementIds(active),
    ],
  );

  const c7AffectedIds: string[] = [];
  const phases: readonly PhaseDimensionMeasure[] = area.phases.map((phase) => {
    const phaseItems = active.filter((item) => item.phaseId === phase.id);
    const coveredDimensionIds = sortedDimensionIds(
      phaseItems.map((item) => item.dimensionId).filter((id) => requiredDimensions.includes(id)),
    );
    const missingDimensionIds = requiredDimensions.filter(
      (id) => !coveredDimensionIds.includes(id),
    );
    const untrustedItemIds = phaseItems
      .filter((item) => {
        const acceptance = acceptances.get(item.id);
        return acceptance?.trust !== "trusted" || acceptance.accepted !== true;
      })
      .map((item) => item.id);
    const challengeAcceptance = acceptances.get(phase.challengeItemId);
    const challengeCoverage =
      challengeAcceptance?.itemKind === "phaseChallenge"
        ? challengeAcceptance.coveredDimensionIds
        : [];
    const missingChallengeDimensions = requiredDimensions.filter(
      (id) => !challengeCoverage.includes(id),
    );
    const challengeItem = area.items.find((item) => item.id === phase.challengeItemId);
    const challengeInvalid =
      challengeItem?.kind !== "phaseChallenge" ||
      challengeAcceptance?.itemKind !== "phaseChallenge" ||
      challengeAcceptance.trust !== "trusted" ||
      challengeAcceptance.accepted !== true;
    const failures = [
      ...untrustedItemIds,
      ...missingDimensionIds,
      ...(challengeInvalid || missingChallengeDimensions.length > 0 ? [phase.challengeItemId] : []),
      ...missingChallengeDimensions,
    ];
    const trust: ContentTrust = failures.length === 0 ? "trusted" : "provisional";
    if (trust === "provisional") c7AffectedIds.push(...failures);
    return { phaseId: phase.id, coveredDimensionIds, trust };
  });
  addIssue(
    "C7",
    "Phase trust requires trusted accepted Items and complete challenge coverage.",
    c7AffectedIds,
  );

  addIssue(
    "C10",
    "Evidence artifacts must be retrievable and have a repeatable review signal.",
    active.filter((item) => hasC10Defect(acceptances.get(item.id))).map((item) => item.id),
  );

  const currentItems = new Set(area.items.map((item) => item.id));
  const currentRequirements = new Set<RequirementId>(
    area.items.flatMap((item) => item.evidenceRequirements.map((requirement) => requirement.id)),
  );
  const retired = new Set(
    manifest.supersessions
      .filter(
        (record) =>
          record.supersededBy !== undefined &&
          record.supersededBy !== record.retiredItemId &&
          currentItems.has(record.supersededBy),
      )
      .map((record) => record.retiredItemId),
  );
  addIssue("C11", "Published IDs require current content or explicit retirement history.", [
    ...manifest.publishedItemIds.filter((id) => !currentItems.has(id) && !retired.has(id)),
    ...manifest.publishedRequirementIds.filter((id) => !currentRequirements.has(id)),
  ]);

  const errors = issues.filter((entry) => entry.severity === "error");
  const warnings = issues.filter((entry) => entry.severity === "warning");
  return { errors, warnings, phases, ok: errors.length === 0 };
};
