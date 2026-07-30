/**
 * English area.
 *
 * Phases follow docs/investigacion/ingles.md §3. Only phase 1 is populated so far;
 * later phases exist so the reveal rule has somewhere to point.
 */

import type { Area } from "../../knowledge-space/index.js";
import { areaId } from "../../knowledge-space/index.js";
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
  dimensions: [
    { id: GRAMMAR, name: "Gramática" },
    { id: SPEAKING, name: "Expresión oral" },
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
