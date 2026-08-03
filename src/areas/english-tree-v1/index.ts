/**
 * English tree-v1 area — construida en tiempo de módulo desde tree-v1/english-tree.json.
 *
 * Corre en paralelo con `ENGLISH` (que sostiene la Fase 1 curada a mano). Ambas áreas
 * conviven por diseño: los ítems del JSON externo llevan IDs `EN-P0-GR-01` y los curados
 * `english.grammar.pronouns`. Renombrar cualquiera destruye historial de progreso (regla
 * irreversible del glosario), así que se mantienen separadas.
 *
 * Dos síntesis honestas ocurren acá porque el JSON no las trae:
 * 1. **`phaseChallenge` por cada fase.** E11 exige que toda fase apunte a un ítem
 *    `kind: "phaseChallenge"`. El JSON declara las 8 fases (P0, A1.1–A1.6, A1Y) pero no
 *    sus desafíos, así que se sintetizan con evidence-debt explícita y verifier
 *    `selfAssessed`. La confianza queda `provisional`, que es la verdad.
 * 2. **Manifiesto y política mínimos.** La aceptación editorial C1–C11 mide contra una
 *    política; sin ella no hay `AcceptanceBundle`, y sin bundle no se registra en `AREAS`.
 *    Se construye uno mínimo (fuentes que el JSON declara, dimensiones requeridas = las
 *    que el JSON usa, disposiciones automáticas por defecto).
 */

import treeV1 from "../../../tree-v1/english-tree.json" with { type: "json" };
import type {
  AcceptanceBundle,
  AcceptanceDispositionMap,
  AcceptanceSource,
} from "../../content-acceptance/index.js";
import type { Area, Item } from "../../knowledge-space/index.js";
import {
  areaId,
  dimensionId,
  gridUnit,
  itemId,
  phaseId,
  requirementId,
  timestamp,
} from "../../knowledge-space/index.js";
import { fromTreeV1 } from "../english/content/from-tree-v1.js";
import { TREE_V1_NUDGES } from "./nudges.js";

const CORE_DIMENSION_IDS = [
  "grammar",
  "vocabulary",
  "listening",
  "speaking",
  "reading",
  "writing",
] as const;

const contractResult = fromTreeV1(treeV1);
if (!contractResult.ok) {
  // Fail-fast at module load: an unparsable tree-v1 is a build-time bug, not a runtime state.
  throw new Error(
    `tree-v1/english-tree.json malformado: ${contractResult.error.map((e) => `${e.path}: ${e.message}`).join(" | ")}`,
  );
}
/**
 * Transitive reduction of the prerequisite graph.
 *
 * The JSON declares 45 edges that are already implied by a longer path — A requires C while
 * also requiring B, which requires C. Those edges gate nothing extra: reachability, and so
 * every gate decision, is identical without them. What they do change is the drawing, where
 * each one is a line the reader has to follow before discovering it said nothing.
 *
 * Dropping them is safe precisely because it is a no-op on reachability. This is a
 * presentation-motivated cleanup of derived content, so it happens here on import rather
 * than by editing the source JSON, which stays the record of what the curriculum declared.
 */
const reduceTransitively = (items: readonly Item[]): readonly Item[] => {
  const direct = new Map(
    items.map((item) => [String(item.id), item.directPrerequisiteIds.map(String)]),
  );
  const reachable = new Map<string, ReadonlySet<string>>();
  const ancestorsOf = (id: string, visiting: ReadonlySet<string>): ReadonlySet<string> => {
    const cached = reachable.get(id);
    if (cached !== undefined) return cached;
    if (visiting.has(id)) return new Set();
    const next = new Set(visiting).add(id);
    const all = new Set<string>();
    for (const parent of direct.get(id) ?? []) {
      all.add(parent);
      for (const grand of ancestorsOf(parent, next)) all.add(grand);
    }
    reachable.set(id, all);
    return all;
  };

  return items.map((item) => {
    const parents = direct.get(String(item.id)) ?? [];
    if (parents.length < 2) return item;
    const kept = item.directPrerequisiteIds.filter((candidate) =>
      // Redundant when some OTHER declared parent already reaches it.
      parents.every(
        (other) =>
          other === String(candidate) || !ancestorsOf(other, new Set()).has(String(candidate)),
      ),
    );
    return kept.length === item.directPrerequisiteIds.length
      ? item
      : { ...item, directPrerequisiteIds: kept };
  });
};

const skillItems = reduceTransitively(contractResult.value);

type RawPhase = {
  readonly id: string;
  readonly title: string;
  readonly nodeIds: readonly string[];
};

const rawPhases = treeV1.phases as readonly RawPhase[];

const synthesiseChallenge = (raw: RawPhase, prerequisiteIds: readonly Item["id"][]): Item => {
  const id = itemId(`${raw.id}-CHALLENGE`);
  const pid = phaseId(raw.id);
  return {
    id,
    dimensionId: dimensionId("grammar"),
    phaseId: pid,
    kind: "phaseChallenge",
    challengedPhaseId: pid,
    title: `Desafío ${raw.title}`,
    statement: `Puedo demostrar todas las capacidades de la fase ${raw.title} en una interacción sostenida.`,
    directPrerequisiteIds: prerequisiteIds,
    softPrerequisiteIds: [],
    subSkills: [],
    evidenceRequirements: [
      {
        id: requirementId(`${id}#evidence-debt`),
        type: "placeholder",
        description:
          "Desafío sintético de fase mientras el árbol tree-v1 se autoraba con evidence-debt; verificador real pendiente.",
        verifier: {
          kind: "selfAssessed",
          justification: `evidence-debt: el desafío de la fase ${raw.id} carece de verificador autorado; la fase queda provisional hasta que se declare uno real.`,
        },
      },
    ],
    source: { kind: "treeV1", reference: `${raw.id}#challenge` },
    position: { x: gridUnit(0), y: gridUnit(0) },
    lifecycle: { state: "active" },
  };
};

const challengesByPhase: readonly Item[] = rawPhases.map((phase) => {
  const inPhase = skillItems.filter((item) => item.phaseId === phase.id).map((item) => item.id);
  return synthesiseChallenge(phase, inPhase);
});

/**
 * Layout: tiers derived from the graph, the same shape the hand-authored areas use.
 *
 * The previous pass placed items on a (phase row, dimension column) grid and pushed
 * overflow sideways by the dimension count. That is legible as a table and illegible as a
 * tree: it ignores prerequisites entirely, so edges ran wherever the grid happened to put
 * their endpoints, and the area had to be exempted from the crossing check to ship at all.
 *
 * Here the row is the item's longest prerequisite path inside its phase and the column is a
 * slot within that tier, ordered by the average column of its parents so edges stay short.
 * These positions are still synthesised rather than authored — the JSON carries none — but
 * they are now derived from the same thing the edges are, which is what lets this area meet
 * the same zero-crossing guarantee as the rest.
 */
const SIBLING_SPACING = 3;

/**
 * Column band per dimension, ordered by the JSON's own declaration.
 *
 * Deliberately NOT CORE_DIMENSION_IDS: that list is the acceptance manifest's required set
 * and omits `pronunciation`, so using it for layout sent every pronunciation item to
 * `indexOf === -1` and, after the clamp, into grammar's column. Two dimensions sharing one
 * band was a quarter of the crossings on its own.
 */
const BAND_ORDER: readonly string[] = treeV1.dimensions.map((dim) => String(dim.id));
const bandOf = (dimension: string): number => {
  const index = BAND_ORDER.indexOf(dimension);
  return index === -1 ? BAND_ORDER.length : index;
};

const tierOf = (items: readonly Item[]): ReadonlyMap<string, number> => {
  const byId = new Map(items.map((item) => [String(item.id), item]));
  const depth = new Map<string, number>();
  const walk = (id: string, seen: ReadonlySet<string>): number => {
    const cached = depth.get(id);
    if (cached !== undefined) return cached;
    if (seen.has(id)) return 0;
    const next = new Set(seen).add(id);
    const parents = (byId.get(id)?.directPrerequisiteIds ?? [])
      .map(String)
      .filter((parentId) => byId.has(parentId));
    const value = parents.length === 0 ? 0 : 1 + Math.max(...parents.map((p) => walk(p, next)));
    depth.set(id, value);
    return value;
  };
  for (const item of items) walk(String(item.id), new Set());
  return depth;
};

/** Rows consumed by a phase, so the next one can start below it instead of overlapping. */
const phaseHeights = new Map<string, number>();
const placements = new Map<string, { x: number; y: number }>();
/** Dimension per item id, so a chain only inherits a column from its own dimension. */
const byDimension = new Map<string, string>(
  skillItems.map((item) => [String(item.id), String(item.dimensionId)]),
);

for (const phase of rawPhases) {
  const inPhase = skillItems.filter((item) => String(item.phaseId) === String(phase.id));
  if (inPhase.length === 0) {
    phaseHeights.set(String(phase.id), 2);
    continue;
  }
  const depth = tierOf(inPhase);
  const tiers = new Map<number, Item[]>();
  for (const item of inPhase) {
    const d = depth.get(String(item.id)) ?? 0;
    const row = tiers.get(d);
    if (row) row.push(item);
    else tiers.set(d, [item]);
  }
  // X is the item's DIMENSION, not a slot within the tier.
  //
  // tree-v1's real structure is six near-independent chains, one per dimension, stepping
  // forward together phase by phase: EN-P0-LI-01 leads to EN-A11-LI-01, and so on. Ordering
  // each tier by parent barycentre scattered those chains sideways, so every cross-phase
  // edge had to cut across the rows in between — 77 crossings, all of that one shape.
  // Giving each dimension its own column makes each chain vertical, which is both the honest
  // picture of this content and the reason the crossings go away.
  for (const d of [...tiers.keys()].sort((a, b) => a - b)) {
    const row = tiers.get(d) ?? [];
    const takenInBand = new Map<string, Set<number>>();
    for (const item of row) {
      const dim = String(item.dimensionId);
      const used = takenInBand.get(dim) ?? new Set<number>();
      takenInBand.set(dim, used);
      const band = bandOf(dim) * SIBLING_SPACING;
      // A chain keeps its sub-column. Assigning by tier occupancy instead let a chain that
      // skips a tier land back on the column an unrelated sibling was already holding, and
      // the edge then ran straight through that sibling — over half the crossings.
      const inherited = item.directPrerequisiteIds
        .map((id) => ({ slot: placements.get(String(id)), parent: byDimension.get(String(id)) }))
        .filter((entry) => entry.slot !== undefined && entry.parent === dim)
        .map((entry) => (entry.slot as { x: number }).x - band)
        .find((offset) => offset >= 0 && !used.has(offset));
      let offset = inherited ?? 0;
      while (used.has(offset)) offset += 1;
      used.add(offset);
      placements.set(String(item.id), { x: band + offset, y: d * 2 });
    }
  }
  // One row for the phase gate below the deepest tier, then a blank row before the next phase.
  phaseHeights.set(String(phase.id), (Math.max(...tiers.keys()) + 1) * 2 + 2);
}

/** Absolute row where each phase starts, stacked in declared order. */
const phaseBase = new Map<string, number>();
let cursor = 0;
for (const phase of rawPhases) {
  phaseBase.set(String(phase.id), cursor);
  cursor += (phaseHeights.get(String(phase.id)) ?? 2) + 2;
}

const laidOutSkills: readonly Item[] = skillItems.map((item) => {
  const slot = placements.get(String(item.id)) ?? { x: 0, y: 0 };
  const base = phaseBase.get(String(item.phaseId)) ?? 0;
  // Nudges are generated offline by scripts/layout-tree-v1.ts, which can measure crossings;
  // this module cannot, because the checker lives in the presentation layer.
  const nudge = TREE_V1_NUDGES[String(item.id)] ?? 0;
  return {
    ...item,
    position: { x: gridUnit(Math.max(0, slot.x + nudge)), y: gridUnit(base + slot.y) },
  };
});

const laidOutChallenges: readonly Item[] = challengesByPhase.map((item) => {
  const base = phaseBase.get(String(item.phaseId)) ?? 0;
  const height = phaseHeights.get(String(item.phaseId)) ?? 2;
  const inPhase = skillItems.filter((i) => String(i.phaseId) === String(item.phaseId));
  const xs = inPhase.map((i) => placements.get(String(i.id))?.x ?? 0);
  const centre = xs.length === 0 ? 0 : Math.round((Math.min(...xs) + Math.max(...xs)) / 2);
  return {
    ...item,
    // The gate sits on the row the phase reserved for it, centred on the phase's own span.
    position: { x: gridUnit(centre), y: gridUnit(base + height - 2) },
  };
});

export const ENGLISH_TREE_V1: Area = {
  id: areaId("english-tree-v1"),
  name: "Inglés · tree-v1",
  dimensions: [
    { id: dimensionId("grammar"), name: "Gramática" },
    { id: dimensionId("vocabulary"), name: "Vocabulario" },
    { id: dimensionId("listening"), name: "Comprensión auditiva" },
    { id: dimensionId("speaking"), name: "Expresión oral" },
    { id: dimensionId("reading"), name: "Comprensión lectora" },
    { id: dimensionId("writing"), name: "Expresión escrita" },
    { id: dimensionId("pronunciation"), name: "Pronunciación" },
  ],
  // NonEmpty is guaranteed at module load: the JSON declares 8 phases and fromTreeV1
  // would have thrown above if the payload was empty. TypeScript can't see that through
  // the JSON module, hence the double cast.
  phases: rawPhases.map((phase, index) => ({
    id: phaseId(phase.id),
    name: phase.title,
    goal: `Fase ${index + 1} del currículum tree-v1.`,
    challengeItemId: itemId(`${phase.id}-CHALLENGE`),
  })) as unknown as Area["phases"],
  items: [...laidOutSkills, ...laidOutChallenges],
  registry: {
    sourceKinds: ["treeV1", "englishGrammarProfile", "englishVocabularyProfile", "cefr"],
    // Vocabulary lives in SRS decks (srsDeck); listening/reading live in comprehension
    // tasks (comprehension). Written/audio production covers speaking, writing and
    // pronunciation. Placeholder stays for any node that returns to evidence-debt.
    evidenceTypes: [
      "placeholder",
      "exerciseSet",
      "srsDeck",
      "comprehension",
      "writtenProduction",
      "audioProduction",
    ],
  },
};

const canonicalSources: readonly AcceptanceSource[] = [
  {
    id: "EGP",
    authority: "Cambridge English Grammar Profile",
    locator: "https://www.englishprofile.org/english-grammar-profile",
    version: "2016",
  },
  {
    id: "EVP",
    authority: "Cambridge English Vocabulary Profile",
    locator: "https://www.englishprofile.org/english-vocabulary-profile",
    version: "2015",
  },
];

const dispositions: AcceptanceDispositionMap = {
  C1: { kind: "automated", code: "C1" },
  C2: { kind: "automated", code: "C2" },
  C3: { kind: "automated", code: "C3" },
  C4: { kind: "automated", code: "C4" },
  C5: { kind: "automated", code: "C5" },
  C6: { kind: "automated", code: "C6" },
  C7: { kind: "automated", code: "C7" },
  C8: {
    kind: "external",
    code: "C8",
    verifier: "MEXT examination reviewer",
    reference: "docs/investigacion/ingles.md#6-hitos",
  },
  C9: {
    kind: "external",
    code: "C9",
    verifier: "MEXT prior-knowledge diagnostic",
    reference: "docs/investigacion/ingles.md#8-qué-falta-verificar",
  },
  C10: { kind: "automated", code: "C10" },
  C11: { kind: "automated", code: "C11" },
};

export const ENGLISH_TREE_V1_ACCEPTANCE: AcceptanceBundle = {
  policy: {
    areaId: areaId("english-tree-v1"),
    migrationDeadlineUtc: timestamp(Date.UTC(2027, 0, 1)),
    canonicalSources,
    corroboration: [],
    requiredDimensionIds: CORE_DIMENSION_IDS.map((id) => dimensionId(id)),
    dispositions,
  },
  manifest: {
    areaId: areaId("english-tree-v1"),
    sources: canonicalSources,
    inventory: [],
    acceptance: [],
    publishedItemIds: [],
    publishedRequirementIds: [],
    supersessions: [],
  },
};

export const ENGLISH_TREE_V1_CONTENT_VERSION = `${treeV1.treeId}@${treeV1.schemaVersion}`;
