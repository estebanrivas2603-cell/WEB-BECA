/**
 * English area.
 *
 * Phases follow docs/investigacion/ingles.md §3. All five phases are authored (A1→C1),
 * grammar dimension; the other five dimensions are the remaining authoring work.
 */

import type { Area } from "../../knowledge-space/index.js";
import { areaId, dimensionId } from "../../knowledge-space/index.js";
import {
  GRAMMAR,
  PHASE_1,
  PHASE_1_CHALLENGE_ID,
  PHASE_1_ITEMS,
  SPEAKING,
} from "./content/phase-01.js";
import { PHASE_1_DIMENSION_ITEMS } from "./content/phase-01-dimensions.js";
import { PHASE_2, PHASE_2_CHALLENGE_ID, PHASE_2_ITEMS } from "./content/phase-02.js";
import { PHASE_3, PHASE_3_CHALLENGE_ID, PHASE_3_ITEMS } from "./content/phase-03.js";
import { PHASE_4, PHASE_4_CHALLENGE_ID, PHASE_4_ITEMS } from "./content/phase-04.js";
import { PHASE_5, PHASE_5_CHALLENGE_ID, PHASE_5_ITEMS } from "./content/phase-05.js";
import { PHASE_2_5_DIMENSION_ITEMS } from "./content/phase-dimensions-2-5.js";

export const ENGLISH: Area = {
  id: areaId("english"),
  name: "Inglés",
  // Six CEFR dimensions, per acceptance policy §requiredDimensionIds. Cobertura de cada
  // dimensión por fase la termina la autoría A2→C1 (Slice 3.4); declararlas acá cierra
  // la mitad de C5 que depende de que el área las nombre.
  dimensions: [
    { id: GRAMMAR, name: "Gramática" },
    { id: dimensionId("vocabulary"), name: "Vocabulario" },
    { id: dimensionId("listening"), name: "Comprensión auditiva" },
    { id: SPEAKING, name: "Expresión oral" },
    { id: dimensionId("reading"), name: "Comprensión lectora" },
    { id: dimensionId("writing"), name: "Expresión escrita" },
  ],
  phases: [
    {
      id: PHASE_1,
      name: "Fundamentos",
      goal: "Formar oraciones simples correctas en presente y hacer preguntas",
      challengeItemId: PHASE_1_CHALLENGE_ID,
    },
    {
      id: PHASE_2,
      name: "Comunicación básica",
      goal: "Narrar en pasado, hablar de planes, comparar y describir",
      challengeItemId: PHASE_2_CHALLENGE_ID,
    },
    {
      id: PHASE_3,
      name: "Comprensión independiente",
      goal: "Entender material no adaptado y usar perfectos, condicionales y pasiva",
      challengeItemId: PHASE_3_CHALLENGE_ID,
    },
    {
      id: PHASE_4,
      name: "Comunicación avanzada",
      goal: "Argumentar, matizar y reportar con patrones verbales complejos",
      challengeItemId: PHASE_4_CHALLENGE_ID,
    },
    {
      id: PHASE_5,
      name: "Nivel académico",
      goal: "Escribir y hablar con precisión y registro académico",
      challengeItemId: PHASE_5_CHALLENGE_ID,
    },
  ],
  items: [
    ...PHASE_1_ITEMS,
    ...PHASE_1_DIMENSION_ITEMS,
    ...PHASE_2_ITEMS,
    ...PHASE_3_ITEMS,
    ...PHASE_4_ITEMS,
    ...PHASE_5_ITEMS,
    ...PHASE_2_5_DIMENSION_ITEMS,
  ],
  registry: {
    sourceKinds: [
      "testEnglish",
      "englishGrammarProfile",
      "englishVocabularyProfile",
      "mextExam",
      "cefr",
    ],
    evidenceTypes: [
      "exerciseSet",
      "srsDeck",
      "comprehension",
      "writtenProduction",
      "audioProduction",
      "explanation",
    ],
  },
};

export const CONTENT_VERSION = "english@0.1.0";
