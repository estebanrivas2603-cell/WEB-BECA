/**
 * Japanese — Phase 2: Estructura básica (N5 parcial).
 *
 * Kana was Phase 1; without it nothing else exists (docs/investigacion/japones.md §4). Phase 2
 * builds the first sentence: particles, the polite forms desu/masu, i- and na-adjectives, and
 * enough vocabulary and kanji to read simple text. All six required dimensions are covered
 * here (§3), because a phase that misses one of them cannot cross the C5 check.
 *
 * Verifiers follow §8: srsAccuracy for kana/kanji/vocab (WaniKani/Anki, ≥90%), answerKey for
 * grammar/listening/reading (Bunpro/Genki), and PERSON for speaking/writing — never
 * selfAssessed, "porque acá el costo de equivocarse sin darse cuenta es acumulativo e
 * invisible" (§8).
 */

import type { DimensionId, Item, ItemId, Verifier } from "../../../knowledge-space/index.js";
import {
  dimensionId,
  gridUnit,
  itemId,
  phaseId,
  requirementId,
} from "../../../knowledge-space/index.js";
import { PHASE_1_CHALLENGE_ID, WRITING_SYSTEM } from "./phase-01.js";

export const PHASE_2 = phaseId("japanese.phase-2");
export const PHASE_2_CHALLENGE_ID = itemId("japanese.n5.challenge-2");

const GRAMMAR = dimensionId("grammar");
const VOCABULARY = dimensionId("vocabulary");
const LISTENING = dimensionId("listening");
const SPEAKING = dimensionId("speaking");
const READING = dimensionId("reading");

const ref = (suffix: string): ItemId => itemId(`japanese.n5.${suffix}`);

// Verifiers per §8. Speaking/writing MUST go through a competent speaker; selfAssessed is
// explicitly forbidden by the design doc for productive skills in Japanese.
const answerKey: Verifier = { kind: "answerKey", reference: "clave de ejercicios de Genki I" };
const bunpro: Verifier = { kind: "answerKey", reference: "clave de Bunpro (JLPT N5)" };
const wanikaniKanji: Verifier = {
  kind: "srsAccuracy",
  deck: "WaniKani niveles 1–3 (kanji N5 iniciales)",
  minRate: 0.9,
};
const ankiVocab: Verifier = {
  kind: "srsAccuracy",
  deck: "Anki: Core 2K N5 (vocabulario cotidiano)",
  minRate: 0.9,
};
const competentSpeaker: Verifier = { kind: "person", who: "hablante nativo o tutor competente" };
const jlptListening: Verifier = {
  kind: "pastExam",
  reference: "JLPT N5 — sección de comprensión auditiva",
  minScore: 60,
};

type Spec = {
  readonly slug: string;
  readonly dim: DimensionId;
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
  phaseId: PHASE_2,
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
  // Writing system: the first hundred N5 kanji come after kana.
  {
    slug: "kanji-n5-basic",
    dim: WRITING_SYSTEM,
    type: "srsDeck",
    title: "Kanji N5 básicos",
    statement:
      "Puedo leer y escribir los primeros 100 kanji del N5 (números, tiempo, personas, direcciones)",
    prerequisites: [PHASE_1_CHALLENGE_ID],
    x: 3,
    y: 10,
    source: "WaniKani — niveles 1–3",
    evidence: "Sostener ≥90% de acierto durante 14 días en los kanji WaniKani niveles 1–3",
    verifier: wanikaniKanji,
  },
  // Vocabulary: enough to read simple text and hold basic conversations.
  {
    slug: "vocab-n5-daily",
    dim: VOCABULARY,
    type: "srsDeck",
    title: "Vocabulario N5",
    statement: "Puedo reconocer y usar unas 300 palabras de vocabulario N5 sobre vida cotidiana",
    prerequisites: [PHASE_1_CHALLENGE_ID],
    x: 8,
    y: 10,
    source: "Anki Core 2K — subset N5",
    evidence: "Sostener ≥90% de acierto durante 14 días en un mazo Core 2K de vocabulario N5",
    verifier: ankiVocab,
  },
  // Grammar: the four foundational structural pieces of any sentence.
  {
    slug: "particles-basic",
    dim: GRAMMAR,
    type: "exerciseSet",
    title: "Partículas",
    statement:
      "Puedo usar は, が, を, に, で, と, から y まで en el rol correcto dentro de la oración",
    prerequisites: [ref("vocab-n5-daily")],
    x: 8,
    y: 12,
    source: "Genki I lecciones 1–4 — partículas",
    evidence:
      "Resolver 30 ejercicios de partículas de Genki I lecciones 1–4 y contrastarlos con la clave",
    verifier: answerKey,
  },
  {
    slug: "desu-masu",
    dim: GRAMMAR,
    type: "exerciseSet",
    title: "です / ます",
    statement:
      "Puedo usar la forma cortés です y la forma verbal ます en afirmativo, negativo, presente y pasado",
    prerequisites: [ref("particles-basic")],
    x: 5,
    y: 14,
    source: "Bunpro — decks N5 desu/masu",
    evidence:
      "Resolver 30 ejercicios de です/ます (aff/neg × presente/pasado) en Bunpro contra la clave",
    verifier: bunpro,
  },
  {
    slug: "i-na-adjectives",
    dim: GRAMMAR,
    type: "exerciseSet",
    title: "Adjetivos i / na",
    statement: "Puedo conjugar y usar adjetivos い y な en afirmativo, negativo, presente y pasado",
    prerequisites: [ref("desu-masu")],
    x: 0,
    y: 16,
    source: "Genki I lecciones 5 — adjetivos",
    evidence:
      "Resolver 30 ejercicios de adjetivos い y な (aff/neg × presente/pasado) contra la clave",
    verifier: answerKey,
  },
  // Listening / reading receptive skills.
  {
    slug: "listening-basic",
    dim: LISTENING,
    type: "comprehension",
    title: "Escuchar N5",
    statement:
      "Puedo entender diálogos cortos hablados despacio sobre situaciones cotidianas del nivel N5",
    prerequisites: [ref("desu-masu")],
    x: 5,
    y: 16,
    source: "JLPT N5 — sección de comprensión auditiva (materiales oficiales)",
    evidence:
      "Aprobar la sección de comprensión auditiva de un examen JLPT N5 publicado con ≥ 60% contra la clave",
    verifier: jlptListening,
  },
  {
    slug: "reading-basic",
    dim: READING,
    type: "comprehension",
    title: "Leer N5",
    statement:
      "Puedo entender textos simples con kana y los kanji N5 iniciales sobre temas familiares",
    prerequisites: [ref("kanji-n5-basic"), ref("i-na-adjectives")],
    x: 8,
    y: 18,
    source: "Genki I — lecturas de las lecciones 1–5",
    evidence:
      "Contestar 20 preguntas de comprensión sobre lecturas cortas de Genki I lecciones 1–5 contra la clave",
    verifier: answerKey,
  },
  // Productive skills — PERSON verifier only, per §8 (nunca selfAssessed).
  {
    slug: "self-intro-speaking",
    dim: SPEAKING,
    type: "audioProduction",
    title: "Auto-presentación",
    statement:
      "Puedo presentarme oralmente en japonés cortés (nombre, procedencia, ocupación) con pronunciación inteligible",
    prerequisites: [ref("desu-masu")],
    x: 10,
    y: 16,
    source: "Genki I lección 1 — self-introduction",
    evidence:
      "Grabar una auto-presentación de 1 minuto en japonés cortés, corregida por un hablante nativo o tutor",
    verifier: competentSpeaker,
  },
  {
    slug: "daily-writing",
    // Japonés no declara una dimensión "writing" aparte (§3): la producción escrita cae bajo
    // grammar en este árbol, porque escribir una oración es aplicar la gramática que estudia
    // la fase. El tipo de evidencia (writtenProduction) sigue diferenciando la producción.
    dim: GRAMMAR,
    type: "writtenProduction",
    title: "Escribir N5",
    statement:
      "Puedo escribir 5–8 oraciones simples con です/ます, partículas correctas y kanji N5 básicos",
    prerequisites: [ref("i-na-adjectives"), ref("kanji-n5-basic")],
    x: 3,
    y: 18,
    source: "Genki I — ejercicios de composición de las lecciones 1–5",
    evidence:
      "Escribir un texto de 5–8 oraciones sobre tu rutina, corregido por un hablante nativo o tutor",
    verifier: competentSpeaker,
  },
  {
    slug: "numbers-counters",
    dim: VOCABULARY,
    type: "srsDeck",
    title: "Números y contadores",
    statement:
      "Puedo usar los números japoneses y los contadores más frecuentes (人, つ, 個, 時, 分, 円)",
    prerequisites: [ref("vocab-n5-daily")],
    // (3,7) instead of (2,7) so the diagonal kanji-n5-basic (0,6) → reading-basic (6,8)
    // clears this hex — layout.ts.
    x: 2,
    y: 12,
    source: "Genki I lección 3 — números y contadores",
    evidence: "Sostener ≥90% de acierto durante 7 días en un mazo Anki de números y contadores N5",
    verifier: ankiVocab,
  },
];

const CHALLENGE: Item = {
  id: PHASE_2_CHALLENGE_ID,
  dimensionId: SPEAKING,
  phaseId: PHASE_2,
  kind: "phaseChallenge",
  challengedPhaseId: PHASE_2,
  title: "Desafío: japonés cortés",
  statement:
    "Puedo sostener una conversación de 3 minutos en japonés cortés sobre mi rutina, usando partículas y adjetivos correctamente",
  directPrerequisiteIds: [],
  softPrerequisiteIds: [],
  subSkills: [
    { id: "speak", description: "Hablar con pronunciación inteligible y ritmo natural" },
    { id: "particles", description: "Usar las partículas correctas sin dudar" },
    { id: "polite", description: "Mantener el registro cortés durante toda la conversación" },
  ],
  evidenceRequirements: [
    {
      id: requirementId("challenge-2#assessment"),
      type: "audioProduction",
      description:
        "Conversación grabada de 3 minutos sobre rutina y preferencias, corregida por un hablante nativo o tutor",
      verifier: competentSpeaker,
    },
  ],
  source: { kind: "jlpt", reference: "JLPT N5 — objetivos comunicativos" },
  position: { x: gridUnit(5), y: gridUnit(20) },
  lifecycle: { state: "active" },
};

export const PHASE_2_ITEMS: readonly Item[] = [...SPECS.map(build), CHALLENGE];
