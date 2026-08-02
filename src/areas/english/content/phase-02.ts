/**
 * Phase 2 — Comunicación básica (A1 pleno → A2)
 *
 * Objetivo: narrar en pasado, hablar de planes, comparar, describir.
 * Corte pedagógico: el pasado simple (primer sistema con morfología irregular y auxiliar
 * propio `did`). Discontinuidad real, no arbitraria — hasta acá todo se construía sobre
 * `to be` y el presente. Ver docs/investigacion/ingles.md §3.
 *
 * Inventario a autorar (fuente: docs/investigacion/ingles.md §4):
 * - was/were
 * - past simple regular / irregular
 * - past simple negative & interrogative (prereqs: past simple + word order)
 * - will/shall, be going to, will vs be going to
 * - comparatives, superlatives
 * - countables/uncountables (a/some/any)
 * - much/many/a lot/little/few
 * - whose, possessive 's
 * - prepositions of movement
 * - past continuous
 * - have to / must, should
 * - used to, might
 * - present continuous for future
 * - too/enough
 * - something/anything/nothing
 *
 * **Desafío de fase:** narrar una historia en pasado + hablar de planes futuros por 5 min.
 * Verificador: hablante competente que corrige forma y coherencia narrativa.
 *
 * **Fuentes canónicas por dimensión** (docs/investigacion/ingles.md §7):
 * - grammar: English Grammar Profile (EGP) A2 + test-english.com A2 (verifier: answerKey).
 * - vocabulary: English Vocabulary Profile (EVP) A2.
 * - listening/reading: Cambridge A2 Key past papers (verifier: pastExam, minScore).
 * - speaking/writing: hablante competente (verifier: person) o servicio (verifier: service).
 *
 * **Cómo activar la fase cuando el contenido esté autorado:**
 * 1. Descomentar los exports PHASE_2, PHASE_2_CHALLENGE_ID, PHASE_2_ITEMS.
 * 2. Poblar PHASE_2_ITEMS siguiendo el patrón de phase-01.ts (skill + phaseChallenge).
 * 3. En areas/english/index.ts, agregar la Phase a ENGLISH.phases y spread PHASE_2_ITEMS.
 * 4. E11 exige que challengeItemId apunte a un ítem con kind: "phaseChallenge" y
 *    challengedPhaseId igual al de la fase.
 * 5. Correr `bun run gate` — la fase queda `provisional` hasta que la evidencia y la
 *    cobertura de las 6 dimensiones sean reales (C6/C7).
 */

// export const PHASE_2 = phaseId("english.phase-2");
// export const PHASE_2_CHALLENGE_ID = itemId("english.grammar.challenge-2");
// export const PHASE_2_ITEMS: readonly Item[] = [ /* autorar */ ];

export {};
