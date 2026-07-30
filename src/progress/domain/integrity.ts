/**
 * Progress integrity: P1–P5.
 *
 * Separate from content validation, and for a reason the spec got wrong in v1:
 * theorems T1 and T2 are properties of the *graph*, not of *stored progress*. A freshly
 * authored tree satisfies them; a tree that evolved underneath existing progress may
 * have quietly stopped doing so.
 *
 * This validator reports. It never deletes: destroying a real achievement because of a
 * content edit is worse than tolerating the inconsistency.
 *
 * See docs/spec/validacion-arbol.md §6.
 */

import type { Area, ItemId } from "../../knowledge-space/index.js";
import { effectivePrerequisites, isActive, isRetired } from "../../knowledge-space/index.js";
import { deriveMastery } from "./mastery.js";
import { PROGRESS_SCHEMA_VERSION, type Progress } from "./types.js";

export type IntegrityIssue = {
  readonly code: "P1" | "P2" | "P3" | "P4" | "P5";
  readonly message: string;
  readonly itemId?: ItemId;
};

const issue = (code: IntegrityIssue["code"], message: string, itemId?: ItemId): IntegrityIssue =>
  itemId === undefined ? { code, message } : { code, message, itemId };

const p1UnknownItems = (area: Area, progress: Progress): readonly IntegrityIssue[] => {
  const known = new Set(area.items.map((item) => item.id));
  const reported = new Set<ItemId>();

  return progress.submissions.flatMap((submission) => {
    if (known.has(submission.itemId) || reported.has(submission.itemId)) return [];
    reported.add(submission.itemId);
    return [
      issue(
        "P1",
        `Presentación contra el ítem inexistente "${submission.itemId}"`,
        submission.itemId,
      ),
    ];
  });
};

const p2UnknownRequirements = (area: Area, progress: Progress): readonly IntegrityIssue[] => {
  const byItem = new Map(
    area.items.map((item) => [item.id, new Set(item.evidenceRequirements.map((r) => r.id))]),
  );

  return progress.submissions.flatMap((submission) => {
    const requirements = byItem.get(submission.itemId);
    if (requirements === undefined || requirements.has(submission.requirementId)) return [];
    return [
      issue(
        "P2",
        `Presentación contra el requisito inexistente "${submission.requirementId}" de "${submission.itemId}"`,
        submission.itemId,
      ),
    ];
  });
};

/**
 * The knowledge state must stay downward closed. It stops being so when an already
 * mastered item gains a new prerequisite — which is legitimate, so the mastery is kept
 * and merely flagged.
 */
const p3DownwardClosure = (area: Area, progress: Progress): readonly IntegrityIssue[] => {
  const { mastered } = deriveMastery(area, progress);

  return area.items.flatMap((item) => {
    if (!mastered.has(item.id)) return [];
    const missing = effectivePrerequisites(item, area).filter((id) => !mastered.has(id));
    if (missing.length === 0) return [];
    return [
      issue(
        "P3",
        `El ítem dominado "${item.id}" tiene prerrequisitos sin dominar: ${missing.join(", ")} (masteredUnderRelaxedPrereqs)`,
        item.id,
      ),
    ];
  });
};

const p4SchemaVersion = (progress: Progress): readonly IntegrityIssue[] =>
  progress.schemaVersion === PROGRESS_SCHEMA_VERSION
    ? []
    : [
        issue(
          "P4",
          `Versión de esquema ${progress.schemaVersion}; se esperaba ${PROGRESS_SCHEMA_VERSION}`,
        ),
      ];

const p5RetiredItems = (area: Area, progress: Progress): readonly IntegrityIssue[] => {
  const retired = new Set(area.items.filter(isRetired).map((item) => item.id));
  const reported = new Set<ItemId>();

  return progress.submissions.flatMap((submission) => {
    if (!retired.has(submission.itemId) || reported.has(submission.itemId)) return [];
    reported.add(submission.itemId);
    return [
      issue(
        "P5",
        `Progreso contra el ítem retirado "${submission.itemId}": se conserva en el historial`,
        submission.itemId,
      ),
    ];
  });
};

export type IntegrityReport = {
  readonly issues: readonly IntegrityIssue[];
  /** Mastery kept despite missing prerequisites, per P3. */
  readonly relaxed: readonly ItemId[];
  readonly loadable: boolean;
};

export const checkIntegrity = (area: Area, progress: Progress): IntegrityReport => {
  const issues = [
    ...p1UnknownItems(area, progress),
    ...p2UnknownRequirements(area, progress),
    ...p3DownwardClosure(area, progress),
    ...p4SchemaVersion(progress),
    ...p5RetiredItems(area, progress),
  ];

  return {
    issues,
    relaxed: issues.filter((i) => i.code === "P3").flatMap((i) => (i.itemId ? [i.itemId] : [])),
    // Only a schema mismatch prevents loading; everything else is reported and kept.
    loadable: !issues.some((i) => i.code === "P4"),
  };
};

/** Items whose mastery still counts even though the content moved underneath. */
export const activeMastered = (area: Area, progress: Progress): readonly ItemId[] => {
  const { mastered } = deriveMastery(area, progress);
  return area.items
    .filter((item) => isActive(item) && mastered.has(item.id))
    .map((item) => item.id);
};
