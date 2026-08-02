/**
 * English area.
 *
 * Phases follow docs/investigacion/ingles.md §3. Only phase 1 is populated so far;
 * later phases exist so the reveal rule has somewhere to point.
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
    // Phase 2 is declared only once its content exists. A phase without its challenge
    // fails E11 — which is exactly how this was caught on the validator's first run.
  ],
  items: PHASE_1_ITEMS,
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
      "writtenProduction",
      "audioProduction",
      "comprehension",
      "explanation",
    ],
  },
};

export const CONTENT_VERSION = "english@0.1.0";
