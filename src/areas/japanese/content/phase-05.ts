/**
 * Japanese — Phase 5: Nivel académico (N3 → N2).
 *
 * The register cut (docs/investigacion/japones.md §4): "N3 a N2 no agrega mucha estructura
 * nueva: agrega vocabulario, kanji y formalidad. Es donde vive el japonés académico". This
 * phase widens the lexical and formal range enough to read unadapted text and understand
 * academic material — the honest floor for a law degree in Japanese (§7 note on the real goal).
 *
 * Phase 5 carries the JLPT N3 milestone (§7). Verifiers still follow §8 — selfAssessed is
 * still forbidden, especially for the productive dimensions (speaking).
 */

import type { ExternalCheck, Item, ItemId, Verifier } from "../../../knowledge-space/index.js";
import {
  dimensionId,
  gridUnit,
  itemId,
  phaseId,
  requirementId,
} from "../../../knowledge-space/index.js";
import { WRITING_SYSTEM } from "./phase-01.js";
import { PHASE_4_CHALLENGE_ID } from "./phase-04.js";

export const PHASE_5 = phaseId("japanese.phase-5");
export const PHASE_5_CHALLENGE_ID = itemId("japanese.n3n2.challenge-5");
export const JLPT_N3_MILESTONE_ID = itemId("japanese.n3n2.jlpt-n3-milestone");

const GRAMMAR = dimensionId("grammar");
const VOCABULARY = dimensionId("vocabulary");
const LISTENING = dimensionId("listening");
const SPEAKING = dimensionId("speaking");
const READING = dimensionId("reading");

const ref = (suffix: string): ItemId => itemId(`japanese.n3n2.${suffix}`);

const answerKey: Verifier = {
  kind: "answerKey",
  reference: "clave de ejercicios de Tobira / Shin Kanzen",
};
const bunproN2: Verifier = { kind: "answerKey", reference: "clave de Bunpro (path N2)" };
const wanikaniKanji: Verifier = {
  kind: "srsAccuracy",
  deck: "WaniKani niveles 26–45 (kanji N2)",
  minRate: 0.9,
};
const ankiN2Vocab: Verifier = {
  kind: "srsAccuracy",
  deck: "Anki: Core 10K subset N2 (léxico académico y abstracto)",
  minRate: 0.9,
};
const competentSpeaker: Verifier = { kind: "person", who: "hablante nativo o tutor competente" };
const jlptN2Listening: Verifier = {
  kind: "pastExam",
  reference: "JLPT N2 — sección de comprensión auditiva",
  minScore: 60,
};

type Spec = {
  readonly slug: string;
  readonly dim: ReturnType<typeof dimensionId>;
  readonly type: string;
  readonly title: string;
  readonly statement: string;
  readonly prerequisites: readonly ItemId[];
  readonly x: number;
  readonly y: number;
  readonly source: string;
  readonly evidence: string;
  readonly verifier: Verifier;
};

const build = (spec: Spec): Item => ({
  id: ref(spec.slug),
  dimensionId: spec.dim,
  phaseId: PHASE_5,
  kind: "skill",
  title: spec.title,
  statement: spec.statement,
  directPrerequisiteIds: spec.prerequisites,
  softPrerequisiteIds: [],
  subSkills: [],
  evidenceRequirements: [
    {
      id: requirementId(`${spec.slug}#evidence`),
      type: spec.type,
      description: spec.evidence,
      verifier: spec.verifier,
    },
  ],
  source: { kind: "genki", reference: spec.source },
  position: { x: gridUnit(spec.x), y: gridUnit(spec.y) },
  lifecycle: { state: "active" },
});

const SPECS: readonly Spec[] = [
  // Kanji and vocabulary at N2 level — the two channels that widen the most.
  {
    slug: "kanji-n2",
    dim: WRITING_SYSTEM,
    type: "srsDeck",
    title: "Kanji N2",
    statement: "Puedo leer y escribir los ~370 kanji del N2 para un total acumulado de ~1000 kanji",
    prerequisites: [PHASE_4_CHALLENGE_ID],
    x: 6,
    y: 50,
    source: "WaniKani — niveles 26–45",
    evidence: "Sostener ≥90% de acierto durante 45 días en los kanji WaniKani niveles 26–45",
    verifier: wanikaniKanji,
  },
  {
    slug: "vocab-n2",
    dim: VOCABULARY,
    type: "srsDeck",
    title: "Vocabulario N2",
    statement:
      "Puedo reconocer y usar ~6000 palabras acumuladas hasta N2 con foco en léxico académico y abstracto",
    prerequisites: [PHASE_4_CHALLENGE_ID],
    x: 16,
    y: 50,
    source: "Anki Core 10K subset N2",
    evidence: "Sostener ≥90% de acierto durante 45 días en un mazo Anki de vocabulario N2",
    verifier: ankiN2Vocab,
  },
  // Grammar of formal/academic register.
  {
    slug: "keigo-sonkeigo",
    dim: GRAMMAR,
    type: "exerciseSet",
    title: "尊敬語 (sonkeigo)",
    statement:
      "Puedo usar el lenguaje respetuoso (sonkeigo) hacia el interlocutor superior en la jerarquía social",
    prerequisites: [PHASE_4_CHALLENGE_ID],
    x: 11,
    y: 50,
    source: "Tobira lección 8 — sonkeigo",
    evidence:
      "Resolver 20 ejercicios de sonkeigo (verbos irregulares y forma general) contra la clave",
    verifier: answerKey,
  },
  {
    slug: "keigo-kenjougo",
    dim: GRAMMAR,
    type: "exerciseSet",
    title: "謙譲語 (kenjougo)",
    statement:
      "Puedo usar el lenguaje humilde (kenjougo) para referirme a mí mismo y a mi grupo frente a un superior",
    prerequisites: [ref("keigo-sonkeigo")],
    x: 13,
    y: 52,
    source: "Tobira lección 8 — kenjougo",
    evidence:
      "Resolver 20 ejercicios de kenjougo (verbos irregulares y forma general) contra la clave",
    verifier: answerKey,
  },
  {
    slug: "grammar-n2-constructions",
    dim: GRAMMAR,
    type: "exerciseSet",
    title: "Estructuras N2",
    statement:
      "Puedo usar las estructuras específicas del N2 (〜わけだ, 〜せいで, 〜どころか, 〜からには, etc.) con el matiz correcto",
    prerequisites: [PHASE_4_CHALLENGE_ID],
    x: 1,
    y: 50,
    source: "Bunpro — path N2 completo",
    evidence: "Resolver 30 ejercicios de estructuras N2 seleccionadas en Bunpro contra la clave",
    verifier: bunproN2,
  },
  // Receptive and productive at N2.
  {
    slug: "reading-n2-authentic",
    dim: READING,
    type: "comprehension",
    title: "Lectura auténtica",
    statement:
      "Puedo leer textos no adaptados (artículos periodísticos, ensayos cortos) del nivel N2",
    prerequisites: [ref("kanji-n2"), ref("grammar-n2-constructions")],
    x: 8,
    y: 52,
    source: "JLPT N2 reading + artículos de periódico adaptados",
    evidence:
      "Contestar 20 preguntas de comprensión sobre artículos y ensayos de nivel N2 contra la clave",
    verifier: answerKey,
  },
  {
    slug: "listening-n2",
    dim: LISTENING,
    type: "comprehension",
    title: "Escuchar N2",
    statement:
      "Puedo entender monólogos y conversaciones formales del nivel N2 sobre temas académicos y abstractos",
    prerequisites: [ref("grammar-n2-constructions")],
    x: 3,
    y: 52,
    source: "JLPT N2 — sección de comprensión auditiva (materiales oficiales)",
    evidence:
      "Aprobar la sección de comprensión auditiva de un examen JLPT N2 publicado con ≥ 60% contra la clave",
    verifier: jlptN2Listening,
  },
  {
    slug: "formal-writing",
    dim: GRAMMAR,
    type: "writtenProduction",
    title: "Escritura formal",
    statement:
      "Puedo escribir un texto formal de 400 caracteres sobre un tema descriptivo con estructuras N2 y keigo",
    prerequisites: [ref("keigo-kenjougo"), ref("grammar-n2-constructions")],
    x: 3,
    y: 54,
    source: "Tobira — ejercicios de composición formal",
    evidence:
      "Escribir un texto formal de ~400 caracteres, corregido por un hablante nativo o tutor",
    verifier: competentSpeaker,
  },
  {
    slug: "formal-speaking",
    dim: SPEAKING,
    type: "audioProduction",
    title: "Discurso formal",
    statement:
      "Puedo dar una presentación formal de 5 minutos sobre un tema descriptivo con keigo y estructuras N2",
    prerequisites: [ref("keigo-kenjougo")],
    x: 13,
    y: 54,
    source: "Tobira — objetivos de presentación formal",
    evidence:
      "Grabar una presentación formal de 5 minutos con keigo, corregida por un hablante nativo o tutor",
    verifier: competentSpeaker,
  },
  {
    slug: "academic-reading",
    dim: READING,
    type: "comprehension",
    title: "Lectura académica",
    statement:
      "Puedo leer y entender textos académicos cortos (introducciones, resúmenes) en registro formal",
    prerequisites: [ref("reading-n2-authentic")],
    x: 9,
    y: 54,
    source: "Textos académicos introductorios (adaptados de universidades japonesas)",
    evidence:
      "Contestar 15 preguntas de comprensión sobre introducciones y resúmenes académicos contra la clave",
    verifier: answerKey,
  },
];

// External milestone: JLPT N3 (§7). The doc places N3 in Phase 5; N2 is the practical target
// beyond the tree's terminal, since the real goal is a law degree in Japanese (§7 note).
const JLPT_N3_CHECK: ExternalCheck = {
  name: "JLPT N3",
  description:
    "Examen JLPT N3 oficial o simulacro publicado por la Japan Foundation, aprobado con el puntaje mínimo oficial.",
};

const JLPT_N3_MILESTONE: Item = {
  id: JLPT_N3_MILESTONE_ID,
  dimensionId: GRAMMAR,
  phaseId: PHASE_5,
  kind: "milestone",
  externalCheck: JLPT_N3_CHECK,
  title: "Hito: JLPT N3",
  statement: "Puedo aprobar el examen JLPT N3 en sus tres secciones con el puntaje mínimo oficial",
  directPrerequisiteIds: [ref("reading-n2-authentic"), ref("listening-n2")],
  softPrerequisiteIds: [],
  subSkills: [],
  evidenceRequirements: [
    {
      id: requirementId("jlpt-n3-milestone#exam"),
      type: "exerciseSet",
      description:
        "Aprobar un examen JLPT N3 (oficial o simulacro publicado) con el puntaje mínimo oficial (≥ 95/180)",
      verifier: {
        kind: "pastExam",
        reference: "JLPT N3 — examen oficial o simulacro publicado por la Japan Foundation",
        minScore: 95,
      },
    },
  ],
  source: { kind: "jlpt", reference: "JLPT N3 — Japan Foundation" },
  position: { x: gridUnit(8), y: gridUnit(56) },
  lifecycle: { state: "active" },
};

const CHALLENGE: Item = {
  id: PHASE_5_CHALLENGE_ID,
  dimensionId: SPEAKING,
  phaseId: PHASE_5,
  kind: "phaseChallenge",
  challengedPhaseId: PHASE_5,
  title: "Desafío: nivel académico",
  statement:
    "Puedo sostener una discusión formal de 10 minutos sobre un tema académico usando keigo, estructuras N2 y kanji hasta N2",
  directPrerequisiteIds: [],
  softPrerequisiteIds: [],
  subSkills: [
    {
      id: "register",
      description: "Mantener el registro formal (sonkeigo/kenjougo) de principio a fin",
    },
    {
      id: "abstract",
      description: "Sostener discusión abstracta con léxico N2 sin caer al cotidiano",
    },
    {
      id: "read-aloud",
      description: "Leer en voz alta un pasaje académico con pronunciación de kanji correcta",
    },
  ],
  evidenceRequirements: [
    {
      id: requirementId("challenge-5#assessment"),
      type: "audioProduction",
      description:
        "Discusión académica grabada de 10 minutos usando keigo y estructuras N2, corregida por un hablante nativo o tutor",
      verifier: competentSpeaker,
    },
  ],
  source: { kind: "jlpt", reference: "JLPT N2 — objetivos comunicativos académicos" },
  position: { x: gridUnit(10), y: gridUnit(58) },
  lifecycle: { state: "active" },
};

export const PHASE_5_ITEMS: readonly Item[] = [...SPECS.map(build), JLPT_N3_MILESTONE, CHALLENGE];
