import type {
  AcceptanceInventoryEntry,
  AcceptanceManifest,
  ItemAcceptance,
} from "../../../content-acceptance/index.js";
import { itemId, requirementId } from "../../../knowledge-space/index.js";
import { ENGLISH } from "../index.js";
import { ENGLISH_REQUIRED_DIMENSIONS } from "./policy.js";
import {
  ENGLISH_CEFR_COMPANION,
  ENGLISH_GRAMMAR_PROFILE,
  ENGLISH_SOURCES,
  ENGLISH_TEST_ENGLISH,
} from "./sources.js";

const PHASE_1 = ENGLISH.phases[0];
if (PHASE_1 === undefined) throw new Error("English Phase 1 is missing");
const GRAMMAR = ENGLISH_REQUIRED_DIMENSIONS[0];
const SPEAKING = ENGLISH_REQUIRED_DIMENSIONS[3];
const grammarItemId = (slug: string) => itemId(`english.grammar.${slug}`);

const inventoryData = [
  "pronouns",
  "to-be-affirmative",
  "word-order",
  "articles-plurals",
  "demonstratives",
  "adjectives",
  "present-simple-affirmative",
  "frequency-adverbs",
  "question-words",
  "there-is-are",
  "have-got",
  "prepositions",
  "conjunctions",
  "present-continuous",
  "present-simple-vs-continuous",
  "object-pronouns",
  "can",
  "imperative",
] as const;

export const ENGLISH_INVENTORY: readonly AcceptanceInventoryEntry[] = inventoryData.map(
  (slug, index) => ({
    id: `english.phase-1.inventory.${index + 1}`,
    itemIds: [grammarItemId(slug)],
    phaseId: PHASE_1.id,
    dimensionIds: [GRAMMAR],
    sourceIds: [ENGLISH_TEST_ENGLISH.id],
  }),
);

// Editorial trust is claimed per phase, not per area. Phase 1 (Fundamentos) is the fully
// reviewed foundation — real verifiers, corroborated sources (C1), and all six dimensions
// covered (C5) — so its content is `trusted`. Phases 2–5 stay `provisional` until their
// evidence is reviewed to the same bar; declaring them trusted now would be the exact
// dishonesty this system exists to prevent (a tree that lies is worse than no tree).
const trustFor = (item: (typeof ENGLISH.items)[number]) =>
  item.phaseId === PHASE_1.id ? "trusted" : "provisional";

const acceptanceFor = (item: (typeof ENGLISH.items)[number]): ItemAcceptance => {
  if (item.kind === "phaseChallenge") {
    return {
      itemId: item.id,
      itemKind: "phaseChallenge",
      trust: trustFor(item),
      sourceIds: [ENGLISH_GRAMMAR_PROFILE.id, ENGLISH_CEFR_COMPANION.id],
      orderingEvidence: [ENGLISH_GRAMMAR_PROFILE, ENGLISH_CEFR_COMPANION],
      requirementArtifact: "5-minute conversation recording",
      quantity: 1,
      passThreshold: "routine, surroundings, questions, and negations",
      accepted: true,
      evidenceLocator: "docs/investigacion/ingles.md#4-inventario-por-fase",
      reviewSignal: "qualified speaker correction",
      // A trusted phase's challenge must cover every required dimension (C7). Phase 1's does;
      // the other phases' challenges stay narrow while those phases are provisional.
      coveredDimensionIds:
        item.phaseId === PHASE_1.id ? [...ENGLISH_REQUIRED_DIMENSIONS] : [GRAMMAR, SPEAKING],
    };
  }
  return {
    itemId: item.id,
    itemKind: item.kind,
    trust: trustFor(item),
    sourceIds: [ENGLISH_GRAMMAR_PROFILE.id, ENGLISH_TEST_ENGLISH.id],
    orderingEvidence: [ENGLISH_GRAMMAR_PROFILE, ENGLISH_TEST_ENGLISH],
    requirementArtifact: "test-english.com exercise set",
    quantity: 20,
    passThreshold: "18/20 correct",
    accepted: true,
    evidenceLocator: item.source.url ?? `test-english.com/${item.source.reference}`,
    reviewSignal: "test-english.com answer key",
  };
};

export const ENGLISH_PHASE_1_ACCEPTANCE = ENGLISH.items.map(acceptanceFor);

const PUBLISHED_ITEM_SLUGS =
  "pronouns,word-order,object-pronouns,to-be-affirmative,articles-plurals,to-be-negative,to-be-questions,demonstratives,adjectives,present-continuous,have-got,there-is-are,prepositions,can,present-simple-affirmative,conjunctions,imperative,present-simple-negative,present-simple-questions,frequency-adverbs,question-words,present-simple-vs-continuous,challenge".split(
    ",",
  );
export const ENGLISH_PUBLISHED_ITEM_IDS = PUBLISHED_ITEM_SLUGS.map(grammarItemId);

const PUBLISHED_REQUIREMENT_SLUGS =
  "pronouns#exercises,word-order#exercises,object-pronouns#exercises,to-be-affirmative#exercises,articles-plurals#exercises,to-be-negative#exercises,to-be-questions#exercises,demonstratives#exercises,adjectives#exercises,present-continuous#exercises,have-got#exercises,there-is-are#exercises,prepositions#exercises,can#exercises,present-simple-affirmative#exercises,conjunctions#exercises,imperative#exercises,present-simple-negative#exercises,present-simple-questions#exercises,frequency-adverbs#exercises,question-words#exercises,present-simple-vs-continuous#exercises,challenge#recording".split(
    ",",
  );
export const ENGLISH_PUBLISHED_REQUIREMENT_IDS = PUBLISHED_REQUIREMENT_SLUGS.map(requirementId);

export const ENGLISH_MANIFEST: AcceptanceManifest = {
  areaId: ENGLISH.id,
  sources: ENGLISH_SOURCES,
  inventory: ENGLISH_INVENTORY,
  acceptance: ENGLISH_PHASE_1_ACCEPTANCE,
  publishedItemIds: ENGLISH_PUBLISHED_ITEM_IDS,
  publishedRequirementIds: ENGLISH_PUBLISHED_REQUIREMENT_IDS,
  supersessions: [],
};
