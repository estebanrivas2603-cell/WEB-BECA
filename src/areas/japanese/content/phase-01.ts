/**
 * Japanese — Phase 1: Sistema de escritura (kana completo).
 *
 * Nothing can be read in Japanese without the kana, so the whole tree rests on them
 * (docs/investigacion/japones.md §5–6). Phase 1 is the writing-system dimension: the two
 * syllabaries, their extensions, and the external "kana completo" milestone.
 *
 * Content, not code: real Verifiers, item-specific evidence, sources from Genki/WaniKani/JLPT.
 */

import type { ExternalCheck, Item, ItemId, Verifier } from "../../../knowledge-space/index.js";
import {
  dimensionId,
  gridUnit,
  itemId,
  phaseId,
  requirementId,
} from "../../../knowledge-space/index.js";

export const WRITING_SYSTEM = dimensionId("writing-system");
export const PHASE_1 = phaseId("japanese.phase-1");
export const PHASE_1_CHALLENGE_ID = itemId("japanese.writing.challenge-1");

const ref = (suffix: string): ItemId => itemId(`japanese.writing.${suffix}`);

const answerKey: Verifier = { kind: "answerKey", reference: "tabla de kana de referencia" };
const timedProduction: Verifier = { kind: "person", who: "corrector contra tabla cronometrada" };

type Spec = {
  readonly slug: string;
  readonly title: string;
  readonly statement: string;
  readonly prerequisites: readonly ItemId[];
  readonly x: number;
  readonly y: number;
  readonly source: string;
  readonly evidence: string;
};

const build = (spec: Spec): Item => ({
  id: ref(spec.slug),
  dimensionId: WRITING_SYSTEM,
  phaseId: PHASE_1,
  kind: "skill",
  title: spec.title,
  statement: spec.statement,
  directPrerequisiteIds: spec.prerequisites,
  softPrerequisiteIds: [],
  subSkills: [],
  evidenceRequirements: [
    {
      id: requirementId(`${spec.slug}#exercises`),
      type: "exerciseSet",
      description: spec.evidence,
      verifier: answerKey,
    },
  ],
  source: { kind: "genki", reference: spec.source },
  position: { x: gridUnit(spec.x), y: gridUnit(spec.y) },
  lifecycle: { state: "active" },
});

const SPECS: readonly Spec[] = [
  {
    slug: "hiragana-gojuon",
    title: "Hiragana 五十音",
    statement: "Puedo leer y escribir los 46 hiragana básicos sin dudar",
    prerequisites: [],
    x: 3,
    y: 0,
    source: "Genki I — Hiragana",
    evidence: "Leer y escribir los 46 hiragana básicos contra la tabla con 0 errores",
  },
  {
    slug: "hiragana-extended",
    title: "Hiragana +",
    statement: "Puedo leer y escribir dakuten, handakuten, yōon y el sokuon (っ)",
    prerequisites: [ref("hiragana-gojuon")],
    x: 1,
    y: 2,
    source: "Genki I — Hiragana extendido",
    evidence: "Leer y escribir dakuten, combinaciones yōon y sokuon contra la tabla",
  },
  {
    slug: "katakana-gojuon",
    title: "Katakana 五十音",
    statement: "Puedo leer y escribir los 46 katakana básicos sin dudar",
    prerequisites: [ref("hiragana-gojuon")],
    x: 6,
    y: 2,
    source: "Genki I — Katakana",
    evidence: "Leer y escribir los 46 katakana básicos contra la tabla con 0 errores",
  },
  {
    slug: "katakana-extended",
    title: "Katakana +",
    statement: "Puedo leer y escribir katakana extendido y las combinaciones para préstamos",
    prerequisites: [ref("katakana-gojuon")],
    x: 3,
    y: 4,
    source: "Genki I — Katakana extendido",
    evidence: "Leer y escribir katakana extendido y transcribir préstamos contra la tabla",
  },
];

// External milestone: timed production of all 92 kana against the reference table.
const KANA_CHECK: ExternalCheck = {
  name: "Kana completo",
  description: "Producción cronometrada de los 92 caracteres kana contra la tabla de referencia.",
};

const KANA_MILESTONE: Item = {
  id: ref("kana-complete"),
  dimensionId: WRITING_SYSTEM,
  phaseId: PHASE_1,
  kind: "milestone",
  externalCheck: KANA_CHECK,
  title: "Hito: kana completo",
  statement: "Puedo producir los 92 kana de memoria en tiempo, sin consultar la tabla",
  directPrerequisiteIds: [ref("hiragana-extended"), ref("katakana-extended")],
  softPrerequisiteIds: [],
  subSkills: [],
  evidenceRequirements: [
    {
      id: requirementId("kana-complete#timed"),
      type: "audioProduction",
      description: "Producir los 92 kana de memoria en menos de 10 minutos, corregido contra tabla",
      verifier: timedProduction,
    },
  ],
  source: { kind: "jlpt", reference: "JLPT N5 — kana prerequisite" },
  position: { x: gridUnit(3), y: gridUnit(6) },
  lifecycle: { state: "active" },
};

const CHALLENGE: Item = {
  id: PHASE_1_CHALLENGE_ID,
  dimensionId: WRITING_SYSTEM,
  phaseId: PHASE_1,
  kind: "phaseChallenge",
  challengedPhaseId: PHASE_1,
  title: "Desafío: kana fluido",
  statement: "Puedo leer y escribir hiragana y katakana con fluidez en material real",
  directPrerequisiteIds: [],
  softPrerequisiteIds: [],
  subSkills: [
    {
      id: "read-fluent",
      description: "Leer kana en material auténtico sin transcribir mentalmente",
    },
    { id: "write-fluent", description: "Escribir kana con trazo y orden correctos" },
  ],
  evidenceRequirements: [
    {
      id: requirementId("challenge-1#assessment"),
      type: "comprehension",
      description:
        "Leer en voz alta un texto en kana y transcribir un dictado, corregido por un hablante competente",
      verifier: timedProduction,
    },
  ],
  source: { kind: "jlpt", reference: "JLPT N5 — kana fluency" },
  position: { x: gridUnit(5), y: gridUnit(8) },
  lifecycle: { state: "active" },
};

export const PHASE_1_ITEMS: readonly Item[] = [...SPECS.map(build), KANA_MILESTONE, CHALLENGE];
