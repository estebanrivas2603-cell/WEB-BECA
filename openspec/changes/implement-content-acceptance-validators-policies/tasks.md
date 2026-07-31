# Tasks: Implement Content Acceptance Validators and Policies

## Review Workload Forecast

| Field | Value |
|---|---|
| Estimated changed lines | ~1,916 total (U2 measured 446) |
| 400-line budget risk | High |
| Chained PRs recommended | Yes |
| Suggested split | U1/U2 complete; U3a → U6; seven autonomous PRs |
| Delivery strategy | ask-on-risk |
| Chain strategy | feature-branch-chain |

Decision needed before apply: No
Chained PRs recommended: Yes
Chain strategy: feature-branch-chain
400-line budget risk: High

### Suggested Work Units

Feature Branch Chain bases: U1 = feature/tracker branch; U2 = U1; U3a = U2; U3b = U3a; U4 = U3b; U5 = U4; U6 = U5. Only tracker merges to main.

| Unit | Deliverable | Base | Test | Runtime | Rollback |
|---|---|---|---|---|---|
| U1 | Foundation (~330) | feature/tracker branch | `bunx vitest run src/content-acceptance/domain` | N/A—pure unit | `src/content-acceptance/` |
| U2 | C1–C4/C11 (446 measured) | U1 | `bunx vitest run src/content-acceptance/domain -t 'C1|C2|C3|C4|C11'` | N/A—pure unit | C1–C4/C11 |
| U3a | C5 dimensions/C7 trust (≤260) | U2 | `bunx vitest run src/content-acceptance/domain -t 'C5|C7'` | N/A—pure unit | C5/C7 |
| U3b | C6 evidence/C10 retention (≤240) | U3a | `bunx vitest run src/content-acceptance/domain -t 'C6|C10'` | N/A—pure unit | C6/C10 |
| U4 | English bundle (~300) | U3b | `bunx vitest run src/areas/english/acceptance` | N/A—offline data | `src/areas/english/acceptance/` |
| U5 | CLI/docs (~240) | U4 | `bunx vitest run scripts/content-validation-report.test.ts` | `bun run gate` | report/CLI/docs |
| U6 | Biome (~100) | U5 | `bun run check` | N/A—lint config | `biome.json` fixture |

## Guardrails

- Never rebuild `src/areas/english/content/phase-01.ts`, edit `src/knowledge-space/**`, automate C8/C9, or use network.
- Keep E/A/P bytes/order; deterministic `now >= deadline`.
- Show documented mismatches; never fabricate silence.

## Phase 1: Foundation (U1)

- [x] 1.1 **RED:** Add `src/content-acceptance/domain/validation.test.ts` registry/disposition and fixed-clock −1/equal/+1 failures.
- [x] 1.2 **GREEN:** Create `types.ts`, `codes.ts`, `severity.ts`, `fixture.ts`, and `index.ts`, including mandatory challenge coverage.
- [x] 1.3 **REFACTOR:** Centralize time in `severityAt`; retain public imports only and untouched core/content.

## Phase 2: Provenance and Lifecycle Controls (U2)

- [x] 2.1 **RED:** Add valid/invalid C1–C4/C11 fixtures asserting codes and affected IDs.
- [x] 2.2 **GREEN:** Implement C1–C4/C11 in `src/content-acceptance/domain/validation.ts`.
- [x] 2.3 **REFACTOR:** Deduplicate helpers; keep C8/C9 exhaustive external-only dispositions.

## Phase 3: U3a Dimensions/Phase Trust; U3b Evidence/Retention

- [x] 3.1 **RED:** Add C5 dimension and C7 phase/challenge-coverage defects; assert a provisional Phase.
- [x] 3.2 **GREEN:** Require six dimensions, all active Items/evidence, and trusted challenge coverage.
- [x] 3.3 **REFACTOR:** Preserve pure offline validation and deterministic issue ordering.
- [x] 3.4 **RED:** Add C6 evidence-quality and C10 artifact/review-signal defects.
- [x] 3.5 **GREEN:** Implement C6 requirement quality and C10 retention checks.
- [x] 3.6 **REFACTOR:** Deduplicate helpers without changing C5/C7 behavior.

## Phase 4: English Policy Data (U4)

- [x] 4.1 **RED:** Test `src/areas/english/acceptance/acceptance.test.ts`: five sources, six dimensions, 23 provisional IDs, real mismatches.
- [x] 4.2 **GREEN:** Create `src/areas/english/acceptance/{sources,policy,phase-01,index}.ts` with 18 entries/baselines.
- [x] 4.3 **REFACTOR:** Retain 18↔22/four-dimension debt; no fabrication/rebuild.

## Phase 5: CLI and Documentation (U5)

- [x] 5.1 **RED:** Test fixed-clock E/A/P compatibility and C severity/exit.
- [x] 5.2 **GREEN:** Create report adapter, wire `scripts/validate-content.ts`, amend `docs/{arquitectura/estructura,spec/validacion-arbol,contexto/glosario}.md`.
- [x] 5.3 **REFACTOR:** Group C; retain totals/IDs; CLI-only clock.

## Phase 6: Boundary Enforcement (U6)

- [x] 6.1 **RED:** Add `biome.json` fixture/test rejecting prohibited domain imports.
- [x] 6.2 **GREEN:** Add focused `biome.json` rules.
- [x] 6.3 **REFACTOR:** Scope rules; pass `bun run check`/`bun run gate`.
