/**
 * Content validation: E1–E16 (errors) and A1–A5 (warnings).
 *
 * A pedagogical defect blocks the commit exactly like a type error. Without this,
 * defects surface months later with progress already recorded on top of them.
 *
 * See docs/spec/validacion-arbol.md.
 */

import { buildDependants, descendants, findCycle, redundantEdges } from "./graph.js";
import type { ItemId } from "./identifiers.js";
import { type Area, type Item, isActive } from "./types.js";

export type Severity = "error" | "warning";

export type Issue = {
  readonly code: string;
  readonly severity: Severity;
  readonly message: string;
  readonly itemId?: ItemId;
};

type Check = (area: Area) => readonly Issue[];

const error = (code: string, message: string, itemId?: ItemId): Issue =>
  itemId === undefined
    ? { code, severity: "error", message }
    : { code, severity: "error", message, itemId };

const warning = (code: string, message: string, itemId?: ItemId): Issue =>
  itemId === undefined
    ? { code, severity: "warning", message }
    : { code, severity: "warning", message, itemId };

const activeItems = (area: Area): readonly Item[] => area.items.filter(isActive);

/** Items are addressed `<area>.<dimension>.<...>`; the prefix identifies the owning area. */
const areaPrefixOf = (id: ItemId): string => id.split(".")[0] ?? "";

// ---------------------------------------------------------------- structure

const e1Acyclic: Check = (area) => {
  const cycle = findCycle(area);
  if (cycle === null) return [];
  return [error("E1", `Ciclo de prerrequisitos: ${cycle.join(" → ")}`)];
};

const e2And5References: Check = (area) => {
  const known = new Set(area.items.map((item) => item.id));
  const issues: Issue[] = [];

  for (const item of activeItems(area)) {
    for (const id of item.directPrerequisiteIds) {
      if (known.has(id)) continue;
      if (areaPrefixOf(id) !== areaPrefixOf(item.id)) {
        issues.push(
          error(
            "E5",
            `El ítem "${item.id}" declara prerrequisito directo "${id}" de otra área`,
            item.id,
          ),
        );
      } else {
        issues.push(
          error(
            "E2",
            `El ítem "${item.id}" declara el prerrequisito "${id}", que no existe`,
            item.id,
          ),
        );
      }
    }
  }
  return issues;
};

const e3UniqueIds: Check = (area) => {
  const seen = new Set<ItemId>();
  const issues: Issue[] = [];
  for (const item of area.items) {
    if (seen.has(item.id))
      issues.push(error("E3", `Identificador duplicado: "${item.id}"`, item.id));
    seen.add(item.id);
  }
  return issues;
};

const e4Referential: Check = (area) => {
  const dimensions = new Set(area.dimensions.map((d) => d.id));
  const phases = new Set(area.phases.map((p) => p.id));
  const issues: Issue[] = [];

  for (const item of area.items) {
    if (!dimensions.has(item.dimensionId)) {
      issues.push(
        error(
          "E4",
          `El ítem "${item.id}" referencia la dimensión inexistente "${item.dimensionId}"`,
          item.id,
        ),
      );
    }
    if (!phases.has(item.phaseId)) {
      issues.push(
        error(
          "E4",
          `El ítem "${item.id}" referencia la fase inexistente "${item.phaseId}"`,
          item.id,
        ),
      );
    }
  }
  return issues;
};

const e6PhaseOrder: Check = (area) => {
  const order = new Map(area.phases.map((phase, i) => [phase.id, i]));
  const index = new Map(area.items.map((item) => [item.id, item]));
  const issues: Issue[] = [];

  for (const item of activeItems(area)) {
    const own = order.get(item.phaseId);
    if (own === undefined) continue;
    for (const id of item.directPrerequisiteIds) {
      const prerequisite = index.get(id);
      if (prerequisite === undefined) continue;
      const other = order.get(prerequisite.phaseId);
      if (other !== undefined && other > own) {
        issues.push(
          error(
            "E6",
            `El ítem "${item.id}" (fase ${own + 1}) depende de "${id}" (fase ${other + 1})`,
            item.id,
          ),
        );
      }
    }
  }
  return issues;
};

const e11PhaseChallenge: Check = (area) => {
  const index = new Map(area.items.map((item) => [item.id, item]));
  const issues: Issue[] = [];

  for (const phase of area.phases) {
    const challenge = index.get(phase.challengeItemId);
    if (challenge === undefined) {
      issues.push(
        error(
          "E11",
          `La fase "${phase.id}" apunta al desafío inexistente "${phase.challengeItemId}"`,
        ),
      );
      continue;
    }
    if (challenge.kind !== "phaseChallenge") {
      issues.push(
        error(
          "E11",
          `La fase "${phase.id}" apunta a "${challenge.id}", que no es un desafío de fase`,
          challenge.id,
        ),
      );
      continue;
    }
    if (challenge.challengedPhaseId !== phase.id) {
      issues.push(
        error(
          "E11",
          `El desafío "${challenge.id}" no apunta de vuelta a la fase "${phase.id}"`,
          challenge.id,
        ),
      );
    }
  }
  return issues;
};

const e13Positions: Check = (area) => {
  const occupied = new Map<string, ItemId>();
  const issues: Issue[] = [];

  for (const item of activeItems(area)) {
    const key = `${item.position.x},${item.position.y}`;
    const other = occupied.get(key);
    if (other !== undefined) {
      issues.push(
        error("E13", `Los ítems "${other}" y "${item.id}" ocupan la posición (${key})`, item.id),
      );
    }
    occupied.set(key, item.id);
  }
  return issues;
};

const e14RetiredDependencies: Check = (area) => {
  const index = new Map(area.items.map((item) => [item.id, item]));
  const issues: Issue[] = [];

  for (const item of activeItems(area)) {
    for (const id of item.directPrerequisiteIds) {
      const prerequisite = index.get(id);
      if (prerequisite !== undefined && !isActive(prerequisite)) {
        issues.push(
          error(
            "E14",
            `El ítem activo "${item.id}" depende de "${id}", que está retirado`,
            item.id,
          ),
        );
      }
    }
  }
  return issues;
};

// ---------------------------------------------------------------- content

const e7Source: Check = (area) =>
  activeItems(area).flatMap((item) => {
    if (item.source.reference.trim() === "") {
      return [error("E7", `El ítem "${item.id}" no declara fuente`, item.id)];
    }
    if (
      item.source.kind === "other" &&
      ("note" in item.source ? item.source.note.trim() : "") === ""
    ) {
      return [error("E7", `El ítem "${item.id}" usa fuente "other" sin justificación`, item.id)];
    }
    return [];
  });

const e8And9And15Evidence: Check = (area) =>
  activeItems(area).flatMap((item) => {
    const issues: Issue[] = [];
    if (item.evidenceRequirements.length === 0) {
      issues.push(error("E8", `El ítem "${item.id}" no declara requisitos de evidencia`, item.id));
    }

    const seen = new Set<string>();
    for (const requirement of item.evidenceRequirements) {
      if (seen.has(requirement.id)) {
        issues.push(
          error("E15", `El requisito "${requirement.id}" está duplicado en "${item.id}"`, item.id),
        );
      }
      seen.add(requirement.id);

      if (requirement.verifier === undefined) {
        issues.push(
          error("E9", `El requisito "${requirement.id}" no declara verificador`, item.id),
        );
      }
    }
    return issues;
  });

const e10Milestones: Check = (area) =>
  activeItems(area).flatMap((item) => {
    if (item.kind !== "milestone") return [];
    if (item.externalCheck.name.trim() === "") {
      return [error("E10", `El hito "${item.id}" no declara verificación externa`, item.id)];
    }
    return [];
  });

const e12Statement: Check = (area) =>
  activeItems(area).flatMap((item) =>
    item.statement.trim() === ""
      ? [error("E12", `El ítem "${item.id}" no declara enunciado`, item.id)]
      : [],
  );

const e16Registry: Check = (area) => {
  const sourceKinds = new Set(area.registry.sourceKinds);
  const evidenceTypes = new Set(area.registry.evidenceTypes);
  const issues: Issue[] = [];

  for (const item of activeItems(area)) {
    if (item.source.kind !== "other" && !sourceKinds.has(item.source.kind)) {
      issues.push(
        error(
          "E16",
          `Fuente "${item.source.kind}" de "${item.id}" no está en el registro del área`,
          item.id,
        ),
      );
    }
    for (const requirement of item.evidenceRequirements) {
      if (!evidenceTypes.has(requirement.type)) {
        issues.push(
          error(
            "E16",
            `Tipo de evidencia "${requirement.type}" de "${item.id}" no está en el registro`,
            item.id,
          ),
        );
      }
    }
  }
  return issues;
};

// ---------------------------------------------------------------- warnings

const a1Redundant: Check = (area) =>
  redundantEdges(area).map((edge) =>
    warning(
      "A1",
      `El prerrequisito "${edge.from}" → "${edge.to}" es redundante: ya se alcanza vía "${edge.via}"`,
      edge.to,
    ),
  );

const a2UnexpectedRoot: Check = (area) => {
  const first = area.phases[0];
  return activeItems(area).flatMap((item) => {
    if (item.kind === "phaseChallenge") return [];
    if (item.directPrerequisiteIds.length > 0) return [];
    if (item.phaseId === first.id) return [];
    return [
      warning(
        "A2",
        `El ítem "${item.id}" no tiene prerrequisitos y no está en la primera fase`,
        item.id,
      ),
    ];
  });
};

const a3Isolated: Check = (area) => {
  const dependants = buildDependants(area);
  return activeItems(area).flatMap((item) => {
    if (item.kind !== "skill") return [];
    if ((dependants.get(item.id) ?? []).length > 0) return [];
    return [warning("A3", `El ítem "${item.id}" no habilita nada, no es hito ni desafío`, item.id)];
  });
};

const a4SelfAssessed: Check = (area) =>
  activeItems(area).flatMap((item) =>
    item.evidenceRequirements
      .filter((requirement) => requirement.verifier.kind === "selfAssessed")
      .map((requirement) =>
        warning(
          "A4",
          `El requisito "${requirement.id}" se autoevalúa: sin corrección externa`,
          item.id,
        ),
      ),
  );

const A5_CRITICALITY_THRESHOLD = 10;

const a5WeakBottleneck: Check = (area) =>
  activeItems(area).flatMap((item) => {
    const blocks = descendants(area, item.id).size;
    if (blocks < A5_CRITICALITY_THRESHOLD) return [];
    const weak = item.evidenceRequirements.every((r) => r.verifier.kind === "selfAssessed");
    if (!weak) return [];
    return [
      warning(
        "A5",
        `El ítem "${item.id}" bloquea ${blocks} ítems y solo tiene verificación propia`,
        item.id,
      ),
    ];
  });

// ---------------------------------------------------------------- entry point

const CHECKS: readonly Check[] = [
  e1Acyclic,
  e2And5References,
  e3UniqueIds,
  e4Referential,
  e6PhaseOrder,
  e7Source,
  e8And9And15Evidence,
  e10Milestones,
  e11PhaseChallenge,
  e12Statement,
  e13Positions,
  e14RetiredDependencies,
  e16Registry,
  a1Redundant,
  a2UnexpectedRoot,
  a3Isolated,
  a4SelfAssessed,
  a5WeakBottleneck,
];

export type ValidationReport = {
  readonly errors: readonly Issue[];
  readonly warnings: readonly Issue[];
  readonly ok: boolean;
};

export const validateArea = (area: Area): ValidationReport => {
  const issues = CHECKS.flatMap((check) => check(area));
  const errors = issues.filter((issue) => issue.severity === "error");
  const warnings = issues.filter((issue) => issue.severity === "warning");
  return { errors, warnings, ok: errors.length === 0 };
};
