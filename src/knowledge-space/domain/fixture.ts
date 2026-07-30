/**
 * Test fixtures. Small hand-built areas used across the domain test suite.
 */

import {
  type AreaId,
  areaId,
  type DimensionId,
  dimensionId,
  gridUnit,
  type ItemId,
  itemId,
  type PhaseId,
  phaseId,
  requirementId,
} from "./identifiers.js";
import type { Area, EvidenceRequirement, Item, Verifier } from "./types.js";

export const AREA: AreaId = areaId("english");
export const GRAMMAR: DimensionId = dimensionId("grammar");
export const PHASE_1: PhaseId = phaseId("english.phase-1");
export const PHASE_2: PhaseId = phaseId("english.phase-2");

export const id = (suffix: string): ItemId => itemId(`english.grammar.${suffix}`);

const answerKey: Verifier = { kind: "answerKey", reference: "test-english.com" };

const requirement = (name: string, verifier: Verifier = answerKey): EvidenceRequirement => ({
  id: requirementId(`${name}#exercises`),
  type: "exerciseSet",
  description: "Resolver 20 ejercicios con al menos 18 correctas",
  verifier,
});

type ItemOptions = {
  readonly phase?: PhaseId;
  readonly prerequisites?: readonly ItemId[];
  readonly x?: number;
  readonly y?: number;
  readonly verifier?: Verifier;
  readonly retired?: boolean;
};

export const skill = (name: string, options: ItemOptions = {}): Item => ({
  id: id(name),
  dimensionId: GRAMMAR,
  phaseId: options.phase ?? PHASE_1,
  kind: "skill",
  title: name,
  statement: `Puedo usar ${name} correctamente`,
  directPrerequisiteIds: options.prerequisites ?? [],
  softPrerequisiteIds: [],
  subSkills: [],
  evidenceRequirements: [requirement(name, options.verifier ?? answerKey)],
  source: { kind: "testEnglish", reference: `grammar-points/${name}` },
  position: { x: gridUnit(options.x ?? 0), y: gridUnit(options.y ?? 0) },
  lifecycle: options.retired
    ? { state: "retired", since: 0 as never, reason: "obsoleto" }
    : { state: "active" },
});

export const challenge = (name: string, phase: PhaseId, x: number, y: number): Item => ({
  id: id(name),
  dimensionId: GRAMMAR,
  phaseId: phase,
  kind: "phaseChallenge",
  challengedPhaseId: phase,
  title: name,
  statement: "Puedo sostener una conversación usando todo lo de la fase",
  directPrerequisiteIds: [],
  softPrerequisiteIds: [],
  subSkills: [],
  evidenceRequirements: [requirement(name, { kind: "person", who: "tutor" })],
  source: { kind: "testEnglish", reference: "phase-challenge" },
  position: { x: gridUnit(x), y: gridUnit(y) },
  lifecycle: { state: "active" },
});

/**
 * Phase 1: pronouns -> to-be -> present-simple, plus a challenge.
 * Phase 2: past-simple (depends on to-be), plus a challenge.
 */
export const makeArea = (items?: readonly Item[]): Area => ({
  id: AREA,
  name: "Inglés",
  dimensions: [{ id: GRAMMAR, name: "Gramática" }],
  phases: [
    {
      id: PHASE_1,
      name: "Fundamentos",
      goal: "Oraciones simples",
      challengeItemId: id("challenge-1"),
    },
    {
      id: PHASE_2,
      name: "Comunicación básica",
      goal: "Narrar",
      challengeItemId: id("challenge-2"),
    },
  ],
  items: items ?? [
    skill("pronouns", { x: 0, y: 0 }),
    skill("to-be", { prerequisites: [id("pronouns")], x: 0, y: 1 }),
    skill("present-simple", { prerequisites: [id("to-be")], x: 1, y: 2 }),
    challenge("challenge-1", PHASE_1, 0, 3),
    skill("past-simple", { phase: PHASE_2, prerequisites: [id("to-be")], x: 2, y: 4 }),
    challenge("challenge-2", PHASE_2, 0, 5),
  ],
  registry: {
    sourceKinds: ["testEnglish", "englishGrammarProfile", "mextExam"],
    evidenceTypes: ["exerciseSet", "writtenProduction", "audioProduction"],
  },
});

export const stateOf = (...names: readonly string[]): ReadonlySet<ItemId> => new Set(names.map(id));
