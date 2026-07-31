import type { AcceptanceSource } from "../../../content-acceptance/index.js";

const source = (
  id: string,
  authority: string,
  locator: string,
  version: string,
): AcceptanceSource => ({
  id,
  authority,
  locator,
  version,
});

export const ENGLISH_GRAMMAR_PROFILE = source(
  "english-grammar-profile@2015",
  "Cambridge English Profile",
  "https://www.englishprofile.org/english-grammar-profile",
  "2015",
);
export const ENGLISH_VOCABULARY_PROFILE = source(
  "english-vocabulary-profile@2015",
  "Cambridge English Profile",
  "https://www.englishprofile.org/wordlists/evp",
  "2015",
);
export const ENGLISH_TEST_ENGLISH = source(
  "test-english@2026-07",
  "Test-English",
  "https://test-english.com/grammar-points/a1/",
  "2026-07",
);
export const ENGLISH_CEFR_COMPANION = source(
  "cefr-companion@2020",
  "Council of Europe",
  "https://www.coe.int/en/web/common-european-framework-reference-languages",
  "2020",
);
export const ENGLISH_MEXT_EXAM = source(
  "mext-exam@documented",
  "MEXT",
  "docs/investigacion/ingles.md#6-hitos",
  "ingles.md@1",
);
export const ENGLISH_SOURCES = [
  ENGLISH_GRAMMAR_PROFILE,
  ENGLISH_VOCABULARY_PROFILE,
  ENGLISH_TEST_ENGLISH,
  ENGLISH_CEFR_COMPANION,
  ENGLISH_MEXT_EXAM,
] as const satisfies readonly [
  AcceptanceSource,
  AcceptanceSource,
  AcceptanceSource,
  AcceptanceSource,
  AcceptanceSource,
];
