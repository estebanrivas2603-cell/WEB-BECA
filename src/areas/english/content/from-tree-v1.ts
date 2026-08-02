/**
 * Data contract: tree-v1/english-tree.json → readonly Item[].
 *
 * The external payload authored in tree-v1/ is the curated curriculum. This contract
 * translates it into the domain model, refusing anything malformed and being explicit
 * about what it fills in.
 *
 * Two honesty rules govern the translation:
 *
 * 1. **Evidence debt is declared, not invented.** The payload deliberately ships
 *    without EvidenceRequirements (its top-level status is
 *    "curriculum-approved-with-evidence-debt"). Rather than fabricate a passing
 *    verifier — which would let the tree lie — every translated item receives a single
 *    placeholder requirement whose verifier is `selfAssessed` and whose justification
 *    begins with `"evidence-debt:"`. Downstream, the acceptance codes C6/C7 will flag
 *    those items and phase trust (Slice 3.3) will report `provisional`. That is the
 *    truth.
 *
 * 2. **Structural defects fail explicitly.** Missing `nodes[]`, missing required
 *    fields on a node, or a `prerequisites[]` entry pointing at an unknown id all
 *    return ContractError[] instead of a silently degraded Item[]. A tree that lies
 *    is worse than not having one.
 *
 * Positions are not authored in the JSON; they are assigned (0, 0) here and left for
 * the layout pass to place. Lifecycle is `active` for every translated node.
 */

import type {
  EvidenceRequirement,
  Item,
  ItemId,
  Verifier,
} from "../../../knowledge-space/index.js";
import {
  dimensionId,
  gridUnit,
  itemId,
  phaseId,
  requirementId,
} from "../../../knowledge-space/index.js";
import { err, ok, type Result } from "../../../shared/result/index.js";

export type ContractError = {
  readonly path: string;
  readonly message: string;
};

type RawNode = {
  readonly id: string;
  readonly phase: string;
  readonly dimension: string;
  readonly title: string;
  readonly observableCapability: string;
  // Always initialised by parseNode — [] when the payload omits the field — so
  // downstream code never has to guard against undefined.
  readonly subskills: readonly string[];
  readonly prerequisites: readonly string[];
  readonly sources: readonly string[];
  readonly status?: string;
  // `undefined` = author chose to leave this node in evidence-debt (falls back to
  // placeholder). Non-empty array = real verifiers were authored.
  readonly evidenceRequirements?: readonly EvidenceRequirement[];
};

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const requireString = (value: unknown, path: string): Result<string, ContractError> =>
  typeof value === "string" && value.length > 0
    ? ok(value)
    : err({ path, message: `campo obligatorio ausente o no es string: ${path}` });

const requireStringArray = (
  value: unknown,
  path: string,
): Result<readonly string[], ContractError> => {
  if (value === undefined) return ok([]);
  if (!Array.isArray(value)) {
    return err({ path, message: `campo debe ser un array de strings: ${path}` });
  }
  const items = value.filter((entry): entry is string => typeof entry === "string");
  if (items.length !== value.length) {
    return err({ path, message: `array contiene valores no-string: ${path}` });
  }
  return ok(items);
};

const requireNumber = (value: unknown, path: string): Result<number, ContractError> =>
  typeof value === "number" && Number.isFinite(value)
    ? ok(value)
    : err({ path, message: `campo obligatorio ausente o no es número: ${path}` });

/**
 * One parser per Verifier variant, in a lookup table. Every variant is enumerated so a
 * misspelled `kind` fails loudly (not silently coerced to `selfAssessed`), and each parser
 * checks the exact fields its variant needs — no extra, no missing.
 */
type VerifierParser = (
  raw: Record<string, unknown>,
  path: string,
) => Result<Verifier, ContractError>;

const VERIFIER_PARSERS: Record<string, VerifierParser> = {
  answerKey: (raw, path) => {
    const ref = requireString(raw.reference, `${path}.reference`);
    return ref.ok ? ok({ kind: "answerKey", reference: ref.value }) : err(ref.error);
  },
  pastExam: (raw, path) => {
    const ref = requireString(raw.reference, `${path}.reference`);
    const min = requireNumber(raw.minScore, `${path}.minScore`);
    if (!ref.ok) return err(ref.error);
    if (!min.ok) return err(min.error);
    return ok({ kind: "pastExam", reference: ref.value, minScore: min.value });
  },
  srsAccuracy: (raw, path) => {
    const deck = requireString(raw.deck, `${path}.deck`);
    const min = requireNumber(raw.minRate, `${path}.minRate`);
    if (!deck.ok) return err(deck.error);
    if (!min.ok) return err(min.error);
    return ok({ kind: "srsAccuracy", deck: deck.value, minRate: min.value });
  },
  person: (raw, path) => {
    const who = requireString(raw.who, `${path}.who`);
    return who.ok ? ok({ kind: "person", who: who.value }) : err(who.error);
  },
  service: (raw, path) => {
    const name = requireString(raw.name, `${path}.name`);
    if (!name.ok) return err(name.error);
    const url = typeof raw.url === "string" && raw.url.length > 0 ? raw.url : undefined;
    return ok(
      url === undefined
        ? { kind: "service", name: name.value }
        : { kind: "service", name: name.value, url },
    );
  },
  selfAssessed: (raw, path) => {
    const just = requireString(raw.justification, `${path}.justification`);
    return just.ok ? ok({ kind: "selfAssessed", justification: just.value }) : err(just.error);
  },
};

const parseVerifier = (raw: unknown, path: string): Result<Verifier, ContractError> => {
  if (!isRecord(raw)) return err({ path, message: `${path}: verifier no es un objeto` });
  const kind = raw.kind;
  if (typeof kind !== "string") {
    return err({ path, message: `${path}: verifier.kind ausente o no es string` });
  }
  const parser = VERIFIER_PARSERS[kind];
  return parser === undefined
    ? err({
        path,
        message: `${path}: verifier.kind desconocido "${kind}" — variantes válidas: ${Object.keys(VERIFIER_PARSERS).join(", ")}`,
      })
    : parser(raw, path);
};

/** Parses the optional evidenceRequirements array; undefined when the field is absent. */
const parseNodeRequirements = (
  raw: Record<string, unknown>,
  index: number,
): Result<readonly EvidenceRequirement[] | undefined, readonly ContractError[]> => {
  if (raw.evidenceRequirements === undefined) return ok(undefined);
  if (!Array.isArray(raw.evidenceRequirements)) {
    return err([
      {
        path: `nodes[${index}].evidenceRequirements`,
        message: "evidenceRequirements debe ser un array",
      },
    ]);
  }
  const errors: ContractError[] = [];
  const parsed: EvidenceRequirement[] = [];
  for (const [ri, req] of raw.evidenceRequirements.entries()) {
    const result = parseRequirement(req, `nodes[${index}].evidenceRequirements[${ri}]`);
    if (result.ok) parsed.push(result.value);
    else errors.push(...result.error);
  }
  return errors.length > 0 ? err(errors) : ok(parsed);
};

const parseRequirement = (
  raw: unknown,
  path: string,
): Result<EvidenceRequirement, readonly ContractError[]> => {
  if (!isRecord(raw)) {
    return err([{ path, message: `${path}: no es un objeto` }]);
  }
  const errors: ContractError[] = [];
  const id = requireString(raw.id, `${path}.id`);
  const type = requireString(raw.type, `${path}.type`);
  const description = requireString(raw.description, `${path}.description`);
  const verifier = parseVerifier(raw.verifier, `${path}.verifier`);
  if (!id.ok) errors.push(id.error);
  if (!type.ok) errors.push(type.error);
  if (!description.ok) errors.push(description.error);
  if (!verifier.ok) errors.push(verifier.error);
  if (errors.length > 0) return err(errors);
  // Non-null after the check above.
  return ok({
    id: requirementId((id as { ok: true; value: string }).value),
    type: (type as { ok: true; value: string }).value,
    description: (description as { ok: true; value: string }).value,
    verifier: (verifier as { ok: true; value: Verifier }).value,
  });
};

const parseNode = (raw: unknown, index: number): Result<RawNode, readonly ContractError[]> => {
  if (!isRecord(raw)) {
    return err([{ path: `nodes[${index}]`, message: "el nodo no es un objeto" }]);
  }
  const errors: ContractError[] = [];
  const collect = <T>(result: Result<T, ContractError>): T | undefined => {
    if (result.ok) return result.value;
    errors.push(result.error);
    return undefined;
  };

  const id = collect(requireString(raw.id, `nodes[${index}].id`));
  const phase = collect(requireString(raw.phase, `nodes[${index}].phase`));
  const dimension = collect(requireString(raw.dimension, `nodes[${index}].dimension`));
  const title = collect(requireString(raw.title, `nodes[${index}].title`));
  const observableCapability = collect(
    requireString(raw.observableCapability, `nodes[${index}].observableCapability`),
  );
  const subskills = collect(requireStringArray(raw.subskills, `nodes[${index}].subskills`));
  const prerequisites = collect(
    requireStringArray(raw.prerequisites, `nodes[${index}].prerequisites`),
  );
  const sources = collect(requireStringArray(raw.sources, `nodes[${index}].sources`));

  const reqResult = parseNodeRequirements(raw, index);
  const requirements = reqResult.ok ? reqResult.value : undefined;
  if (!reqResult.ok) errors.push(...reqResult.error);

  if (errors.length > 0) return err(errors);
  // Non-null after the check above — TypeScript needs the assertions.
  const rawStatus = typeof raw.status === "string" ? raw.status : undefined;
  return ok({
    id: id as string,
    phase: phase as string,
    dimension: dimension as string,
    title: title as string,
    observableCapability: observableCapability as string,
    subskills: subskills ?? [],
    prerequisites: prerequisites ?? [],
    sources: sources ?? [],
    // `exactOptionalPropertyTypes` treats `status?: string` and `status: string | undefined`
    // as different types; spreading conditionally keeps the field absent when unknown.
    ...(rawStatus === undefined ? {} : { status: rawStatus }),
    ...(requirements === undefined ? {} : { evidenceRequirements: requirements }),
  });
};

const evidenceDebtVerifier = (nodeId: string): Verifier => ({
  kind: "selfAssessed",
  justification: `evidence-debt: el nodo ${nodeId} carece de EvidenceRequirement autorado en tree-v1; la fase queda provisional hasta que se declare un Verifier real.`,
});

const toItem = (raw: RawNode): Item => ({
  id: itemId(raw.id),
  dimensionId: dimensionId(raw.dimension),
  phaseId: phaseId(raw.phase),
  kind: "skill",
  title: raw.title,
  statement: raw.observableCapability,
  directPrerequisiteIds: raw.prerequisites.map((id) => itemId(id)),
  softPrerequisiteIds: [],
  subSkills: raw.subskills.map((description, index) => ({
    id: `${raw.id}#sub-${index + 1}`,
    description,
  })),
  evidenceRequirements:
    raw.evidenceRequirements !== undefined && raw.evidenceRequirements.length > 0
      ? // NonEmpty<EvidenceRequirement>: the parser guaranteed length > 0 when present.
        (raw.evidenceRequirements as unknown as Item["evidenceRequirements"])
      : [
          {
            id: requirementId(`${raw.id}#evidence-debt`),
            type: "placeholder",
            description:
              "Requisito placeholder mientras el nodo se encuentra en evidence-debt del contrato tree-v1.",
            verifier: evidenceDebtVerifier(raw.id),
          },
        ],
  source: {
    kind: "treeV1",
    reference: raw.sources.length > 0 ? raw.sources.join(",") : raw.id,
  },
  position: { x: gridUnit(0), y: gridUnit(0) },
  lifecycle: { state: "active" },
});

export const fromTreeV1 = (raw: unknown): Result<readonly Item[], readonly ContractError[]> => {
  if (!isRecord(raw)) {
    return err([{ path: "$", message: "el payload no es un objeto" }]);
  }
  if (!Array.isArray(raw.nodes)) {
    return err([{ path: "nodes", message: "campo obligatorio ausente o no es array" }]);
  }

  const errors: ContractError[] = [];
  const parsed: RawNode[] = [];
  for (const [index, node] of raw.nodes.entries()) {
    const result = parseNode(node, index);
    if (result.ok) parsed.push(result.value);
    else errors.push(...result.error);
  }

  if (errors.length > 0) return err(errors);

  // Structural closure check: every prerequisite must reference a known node id.
  const knownIds = new Set(parsed.map((node) => node.id));
  const orphans: ContractError[] = parsed.flatMap((node, index) =>
    node.prerequisites
      .filter((prerequisiteId) => !knownIds.has(prerequisiteId))
      .map((prerequisiteId) => ({
        path: `nodes[${index}].prerequisites`,
        message: `prerrequisito referencia un id inexistente: ${prerequisiteId}`,
      })),
  );
  if (orphans.length > 0) return err(orphans);

  return ok(parsed.map(toItem));
};

// Type-only helper: satisfies the exhaustive requirement without leaking runtime code.
export type __ItemId = ItemId;
