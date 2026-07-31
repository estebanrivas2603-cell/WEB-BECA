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
  ItemAcceptance,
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
  const referenced = new Set(
    manifest.inventory.flatMap((entry) => entry.itemIds.filter((id) => activeIds.has(id))),
  );
  addIssue("C2", "Active items and inventory entries require bidirectional traceability.", [
    ...manifest.inventory
      .filter((entry) => !entry.itemIds.some((id) => activeIds.has(id)))
      .map((entry) => entry.id),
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
  return { errors, warnings, phases: [], ok: errors.length === 0 };
};
