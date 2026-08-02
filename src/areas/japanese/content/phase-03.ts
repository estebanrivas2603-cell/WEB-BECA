/**
 * Japanese — Phase 3: Sistema verbal (N5 completo → N4).
 *
 * The greatest single unlock of the language (docs/investigacion/japones.md §4): the
 * te-form. From it depend the progressive, permissions, prohibitions, requests, action
 * chaining and half a dozen more structures. Its criticality is the highest in the whole
 * area, tied to knowing which verb group a verb belongs to.
 *
 * Phase 3 carries the JLPT N5 milestone (§7). Verifiers still follow §8: srsAccuracy for
 * kanji/vocab, answerKey for grammar/listening/reading, pastExam for the JLPT section,
 * and PERSON for speaking — selfAssessed remains forbidden.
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
import { PHASE_2_CHALLENGE_ID } from "./phase-02.js";

export const PHASE_3 = phaseId("japanese.phase-3");
export const PHASE_3_CHALLENGE_ID = itemId("japanese.n5n4.challenge-3");
export const JLPT_N5_MILESTONE_ID = itemId("japanese.n5n4.jlpt-n5-milestone");

const GRAMMAR = dimensionId("grammar");
const VOCABULARY = dimensionId("vocabulary");
const LISTENING = dimensionId("listening");
const SPEAKING = dimensionId("speaking");
const READING = dimensionId("reading");

const ref = (suffix: string): ItemId => itemId(`japanese.n5n4.${suffix}`);

const answerKey: Verifier = { kind: "answerKey", reference: "clave de ejercicios de Genki I/II" };
const bunpro: Verifier = { kind: "answerKey", reference: "clave de Bunpro (paths N5/N4)" };
const wanikaniKanji: Verifier = {
  kind: "srsAccuracy",
  deck: "WaniKani niveles 4–10 (kanji N5 restante y N4)",
  minRate: 0.9,
};
const ankiVocab: Verifier = {
  kind: "srsAccuracy",
  deck: "Anki: Core 2K/6K subset N5–N4",
  minRate: 0.9,
};
const competentSpeaker: Verifier = { kind: "person", who: "hablante nativo o tutor competente" };
const jlptListening: Verifier = {
  kind: "pastExam",
  reference: "JLPT N4 — sección de comprensión auditiva",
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
  phaseId: PHASE_3,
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
  // The verb-group node — §6's second most critical node in the whole area. Everything from
  // conjugation onwards depends on knowing which group (godan / ichidan / irregular) a verb
  // belongs to.
  {
    slug: "verb-groups",
    dim: GRAMMAR,
    type: "exerciseSet",
    title: "Grupos verbales",
    statement:
      "Puedo clasificar cualquier verbo en godan (u), ichidan (ru) o irregular (する / くる) con precisión",
    prerequisites: [PHASE_2_CHALLENGE_ID],
    x: 10,
    y: 22,
    source: "Genki I lección 3 — clasificación verbal",
    evidence:
      "Clasificar 40 verbos en godan / ichidan / irregular contra la clave (≥ 95%, es prerrequisito duro)",
    verifier: answerKey,
  },
  // Te-form: the great unlock.
  {
    slug: "te-form",
    dim: GRAMMAR,
    type: "exerciseSet",
    title: "Forma-te",
    statement:
      "Puedo conjugar la forma-te de cualquier verbo aplicando la regla de sonorización correcta a su grupo",
    prerequisites: [ref("verb-groups")],
    x: 10,
    y: 24,
    source: "Genki I lección 6 — te-form",
    evidence:
      "Conjugar 30 verbos en forma-te (mixto godan/ichidan/irregular) y contrastarlos con la clave",
    verifier: answerKey,
  },
  // Structures that depend directly on te-form.
  {
    slug: "te-iru-progressive",
    dim: GRAMMAR,
    type: "exerciseSet",
    title: "Progresivo -te iru",
    statement:
      "Puedo expresar acción en curso y estado resultante con -て いる distinguiendo ambos usos",
    prerequisites: [ref("te-form")],
    x: 10,
    y: 26,
    source: "Genki I lección 7 — te iru",
    evidence: "Resolver 20 ejercicios de -て いる (curso vs estado) y contrastarlos con la clave",
    verifier: answerKey,
  },
  {
    slug: "te-requests-chaining",
    dim: GRAMMAR,
    type: "exerciseSet",
    title: "Peticiones y encadenar",
    statement:
      "Puedo pedir cosas con -て ください y encadenar acciones consecutivas con -て entre cláusulas",
    prerequisites: [ref("te-form")],
    x: 20,
    y: 26,
    source: "Genki I lección 6 — requests / chaining",
    evidence: "Resolver 20 ejercicios mixtos de -て ください y encadenamiento -て contra la clave",
    verifier: answerKey,
  },
  {
    slug: "te-permission-prohibition",
    dim: GRAMMAR,
    type: "exerciseSet",
    title: "Permiso y prohibición",
    statement: "Puedo pedir/dar permiso con -ても いい y prohibir con -ては いけない sin errores",
    prerequisites: [ref("te-form")],
    x: 15,
    y: 26,
    source: "Genki I lección 6 — permission/prohibition",
    evidence: "Resolver 20 ejercicios de -ても いい y -ては いけない contra la clave",
    verifier: bunpro,
  },
  // Plain form: introduces the second grammatical layer.
  {
    slug: "plain-form",
    dim: GRAMMAR,
    type: "exerciseSet",
    title: "Forma llana",
    statement:
      "Puedo conjugar cualquier verbo en forma llana (afirmativo, negativo, presente y pasado)",
    prerequisites: [ref("te-form")],
    // (3,14) instead of (4,14) so the vertical te-form → plain-form clears te-requests-chaining
    // at (4,13). Layout.ts.
    x: 5,
    y: 26,
    source: "Genki I lección 8 — plain form",
    evidence:
      "Conjugar 30 verbos en forma llana con las cuatro combinaciones aff/neg × presente/pasado contra la clave",
    verifier: answerKey,
  },
  // Kanji and vocabulary keep growing.
  {
    slug: "kanji-n4",
    dim: WRITING_SYSTEM,
    type: "srsDeck",
    title: "Kanji N4",
    statement: "Puedo leer y escribir los ~200 kanji restantes de N5 y los ~150 nuevos del N4",
    prerequisites: [PHASE_2_CHALLENGE_ID],
    x: 5,
    y: 22,
    source: "WaniKani — niveles 4–10",
    evidence: "Sostener ≥90% de acierto durante 21 días en los kanji WaniKani niveles 4–10",
    verifier: wanikaniKanji,
  },
  {
    slug: "vocab-n5n4",
    dim: VOCABULARY,
    type: "srsDeck",
    title: "Vocabulario N5→N4",
    statement:
      "Puedo reconocer y usar ~1500 palabras acumuladas entre N5 y N4 en contexto cotidiano y descriptivo",
    prerequisites: [PHASE_2_CHALLENGE_ID],
    x: 15,
    y: 22,
    source: "Anki Core 2K/6K subset N5–N4",
    evidence: "Sostener ≥90% de acierto durante 21 días en un mazo Anki de vocabulario N5+N4",
    verifier: ankiVocab,
  },
  // Receptive and productive skills at the growing level.
  {
    slug: "listening-n4",
    dim: LISTENING,
    type: "comprehension",
    title: "Escuchar N4",
    statement: "Puedo entender conversaciones cotidianas habladas a velocidad natural del nivel N4",
    // te-form is the honest root prerequisite for N4 listening — te-iru is one derivative
    // among many, and switching to te-form both matches §4 ("the great unlock") and keeps
    // the diagonal from crossing intermediate hex.
    prerequisites: [ref("te-form")],
    x: 0,
    y: 26,
    source: "JLPT N4 — sección de comprensión auditiva (materiales oficiales)",
    evidence:
      "Aprobar la sección de comprensión auditiva de un examen JLPT N4 publicado con ≥ 60% contra la clave",
    verifier: jlptListening,
  },
  {
    slug: "reading-n4",
    dim: READING,
    type: "comprehension",
    title: "Leer N4",
    statement: "Puedo leer y entender pasajes descriptivos y narrativos cortos con kanji N5+N4",
    prerequisites: [ref("kanji-n4"), ref("plain-form")],
    x: 8,
    y: 28,
    source: "Genki II — lecturas de las primeras lecciones + JLPT N4 reading practice",
    evidence:
      "Contestar 20 preguntas de comprensión sobre pasajes de Genki II y JLPT N4 contra la clave",
    verifier: answerKey,
  },
  {
    slug: "conversation-n4",
    dim: SPEAKING,
    type: "audioProduction",
    title: "Conversación N4",
    statement:
      "Puedo mantener una conversación cotidiana de 5 minutos usando forma cortés y forma llana según el interlocutor",
    prerequisites: [ref("plain-form"), ref("te-requests-chaining")],
    x: 14,
    y: 28,
    source: "Genki II — objetivos comunicativos de las primeras lecciones",
    evidence:
      "Grabar una conversación de 5 minutos usando ambas formas, corregida por un hablante nativo o tutor",
    verifier: competentSpeaker,
  },
];

// External milestone: JLPT N5 official exam or a published mock (§7). The first exam-level
// external check of the area, produced by an authority the design doc lists.
const JLPT_N5_CHECK: ExternalCheck = {
  name: "JLPT N5",
  description:
    "Examen JLPT N5 oficial (o simulacro publicado por la Japan Foundation), aprobado con puntaje suficiente.",
};

const JLPT_N5_MILESTONE: Item = {
  id: JLPT_N5_MILESTONE_ID,
  dimensionId: GRAMMAR,
  phaseId: PHASE_3,
  kind: "milestone",
  externalCheck: JLPT_N5_CHECK,
  title: "Hito: JLPT N5",
  statement:
    "Puedo aprobar el examen JLPT N5 en sus cuatro secciones con el puntaje mínimo oficial",
  directPrerequisiteIds: [
    ref("te-permission-prohibition"),
    ref("te-iru-progressive"),
    ref("listening-n4"),
    ref("reading-n4"),
  ],
  softPrerequisiteIds: [],
  subSkills: [],
  evidenceRequirements: [
    {
      id: requirementId("jlpt-n5-milestone#exam"),
      type: "exerciseSet",
      description:
        "Aprobar un examen JLPT N5 (oficial o simulacro publicado) con el puntaje mínimo oficial (≥ 80/180)",
      verifier: {
        kind: "pastExam",
        reference: "JLPT N5 — examen oficial o simulacro publicado por la Japan Foundation",
        minScore: 80,
      },
    },
  ],
  source: { kind: "jlpt", reference: "JLPT N5 — Japan Foundation" },
  position: { x: gridUnit(10), y: gridUnit(30) },
  lifecycle: { state: "active" },
};

const CHALLENGE: Item = {
  id: PHASE_3_CHALLENGE_ID,
  dimensionId: SPEAKING,
  phaseId: PHASE_3,
  kind: "phaseChallenge",
  challengedPhaseId: PHASE_3,
  title: "Desafío: sistema verbal",
  statement:
    "Puedo narrar una experiencia pasada de 5 minutos combinando forma-te, forma llana y peticiones con precisión",
  directPrerequisiteIds: [],
  softPrerequisiteIds: [],
  subSkills: [
    { id: "te", description: "Usar forma-te sin errores de sonorización" },
    { id: "plain", description: "Cambiar entre forma cortés y forma llana según el contexto" },
    { id: "narrate", description: "Encadenar acciones consecutivas de forma coherente" },
  ],
  evidenceRequirements: [
    {
      id: requirementId("challenge-3#assessment"),
      type: "audioProduction",
      description:
        "Narración grabada de 5 minutos usando forma-te y forma llana, corregida por un hablante nativo o tutor",
      verifier: competentSpeaker,
    },
  ],
  source: { kind: "jlpt", reference: "JLPT N4 — objetivos comunicativos" },
  position: { x: gridUnit(12), y: gridUnit(32) },
  lifecycle: { state: "active" },
};

export const PHASE_3_ITEMS: readonly Item[] = [...SPECS.map(build), JLPT_N5_MILESTONE, CHALLENGE];
