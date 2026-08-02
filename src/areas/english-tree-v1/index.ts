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
const skillItems = contractResult.value;

type RawPhase = {
  readonly id: string;
  readonly title: string;
  readonly nodeIds: readonly string[];
};
type RawDimension = { readonly id: string; readonly title: string };

const rawPhases = treeV1.phases as readonly RawPhase[];
const rawDimensions = treeV1.dimensions as readonly RawDimension[];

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

// Positions get assigned by column (dimension) and row (phase order) so the layout is
// legible from the first render. The layout pass can override this later without changing
// contracts — position is content, not derived.
const dimensionColumn = new Map(rawDimensions.map((dim, index) => [dim.id, index]));
const phaseRow = new Map(rawPhases.map((phase, index) => [phase.id, index]));

// A cell is (phase, dimension). Multiple items can share a cell — track occupancy so
// each gets a unique (x, y). Column stride keeps items of the same dimension aligned.
const perDimensionOffsets = new Map(rawDimensions.map((dim) => [dim.id, 0]));
const cellOccupancy = new Map<string, number>();
const takeCell = (phaseIdValue: string, dimensionIdValue: string): { x: number; y: number } => {
  const cellKey = `${phaseIdValue}|${dimensionIdValue}`;
  const inCell = cellOccupancy.get(cellKey) ?? 0;
  cellOccupancy.set(cellKey, inCell + 1);
  const column = dimensionColumn.get(dimensionIdValue) ?? 0;
  const dims = rawDimensions.length;
  return {
    x: column + inCell * dims,
    y: (phaseRow.get(phaseIdValue) ?? 0) * 2,
  };
};

const laidOutSkills: readonly Item[] = skillItems.map((item) => {
  const coords = takeCell(item.phaseId, item.dimensionId);
  perDimensionOffsets.set(item.dimensionId, (perDimensionOffsets.get(item.dimensionId) ?? 0) + 1);
  return {
    ...item,
    position: { x: gridUnit(coords.x), y: gridUnit(coords.y) },
  };
});

const laidOutChallenges: readonly Item[] = challengesByPhase.map((item, index) => ({
  ...item,
  position: {
    // Challenge rows sit under each phase, one cell wide, offset per phase to avoid collisions.
    x: gridUnit(index),
    y: gridUnit((phaseRow.get(item.phaseId) ?? 0) * 2 + 1),
  },
}));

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
