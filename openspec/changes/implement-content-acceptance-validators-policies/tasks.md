# Tasks: Implement Content Acceptance Validators and Policies

## Review Workload Forecast

| Field | Value |
|---|---|
| Estimated changed lines | ~1,670 total |
| 400-line budget risk | High |
| Chained PRs recommended | Yes |
| Suggested split | U1 → U6; six autonomous PRs |
| Delivery strategy | ask-on-risk |
| Chain strategy | feature-branch-chain |

Decision needed before apply: No
Chained PRs recommended: Yes
Chain strategy: feature-branch-chain
400-line budget risk: High

### Suggested Work Units

Feature Branch Chain: U1 base = feature/tracker branch; U2 = U1 branch; U3 = U2 branch; U4 = U3 branch; U5 = U4 branch; U6 = U5 branch. Only tracker merges to main.

| Unit | Deliverable | PR base | Focused test command | Runtime harness | Rollback boundary |
|---|---|---|---|---|---|
| U1 | Contracts, codes, severity, fixtures (~330) | feature/tracker branch | `bunx vitest run src/content-acceptance/domain` | N/A—pure unit | `src/content-acceptance/` foundation |
| U2 | C1–C4/C11 (~340) | U1 branch | `bunx vitest run src/content-acceptance/domain -t 'C1|C2|C3|C4|C11'` | N/A—pure unit | C1–C4/C11 checks/tests |
| U3 | C5–C7/C10 (~360) | U2 branch | `bunx vitest run src/content-acceptance/domain -t 'C5|C6|C7|C10'` | N/A—pure unit | C5–C7/C10 checks/tests |
| U4 | English bundle/23 records (~300) | U3 branch | `bunx vitest run src/areas/english/acceptance` | N/A—offline data | `src/areas/english/acceptance/` |
| U5 | CLI, integration, three docs (~240) | U4 branch | `bunx vitest run scripts/content-validation-report.test.ts` | `bun run gate` | report adapter, CLI, three docs |
| U6 | Biome boundaries (~100) | U5 branch | `bun run check` | N/A—lint config | `biome.json` and boundary fixture |

## Guardrails

- Never rebuild `src/areas/english/content/phase-01.ts`, edit `src/knowledge-space/**`, automate C8/C9, or fetch network data.
- Preserve E/A/P output bytes/order; clock cutoff is deterministic (`now >= deadline`).
- Policy data records documented facts and visible mismatches; never fabricates silence.

## Phase 1: Foundation (U1)

- [x] 1.1 **RED:** Add `src/content-acceptance/domain/validation.test.ts` registry/disposition and fixed-clock −1/equal/+1 failures.
- [x] 1.2 **GREEN:** Create `types.ts`, `codes.ts`, `severity.ts`, `fixture.ts`, and `index.ts`, including mandatory challenge coverage.
- [x] 1.3 **REFACTOR:** Centralize time in `severityAt`; retain public imports only and untouched core/content.

## Phase 2: Provenance and Lifecycle Controls (U2)

- [x] 2.1 **RED:** Add valid/invalid C1–C4/C11 fixtures asserting codes and affected IDs.
- [x] 2.2 **GREEN:** Implement C1–C4/C11 in `src/content-acceptance/domain/validation.ts`.
- [x] 2.3 **REFACTOR:** Deduplicate helpers; keep C8/C9 exhaustive external-only dispositions.

## Phase 3: Trust and Evidence Controls (U3)

- [ ] 3.1 **RED:** Add C5–C7/C6/C10 defects, including missing challenge coverage producing a provisional Phase.
- [ ] 3.2 **GREEN:** Require all active Items, accepted evidence, six dimensions, and trusted challenge coverage.
- [ ] 3.3 **REFACTOR:** Preserve pure offline validation and deterministic issue ordering.

## Phase 4: English Policy Data (U4)

- [ ] 4.1 **RED:** Add `acceptance.test.ts` for five sources, six dimensions, 23 provisional IDs, and real mismatches.
- [ ] 4.2 **GREEN:** Create `sources.ts`, `policy.ts`, `phase-01.ts`, `index.ts` with 18 inventory entries and baselines.
- [ ] 4.3 **REFACTOR:** Retain documented 18↔22/four-dimension debt; never fabricate records or rebuild content.

## Phase 5: CLI and Documentation (U5)

- [ ] 5.1 **RED:** Add report tests proving E/A/P unchanged and C warning/error/exit behavior at fixed clocks.
- [ ] 5.2 **GREEN:** Create report adapter, wire `scripts/validate-content.ts`, and amend `docs/arquitectura/estructura.md`, `docs/spec/validacion-arbol.md`, `docs/contexto/glosario.md`.
- [ ] 5.3 **REFACTOR:** Group C output while retaining totals/all affected IDs; inject `systemClock` only at CLI.

## Phase 6: Boundary Enforcement (U6)

- [ ] 6.1 **RED:** Add a boundary lint fixture/test rejecting forbidden content-acceptance domain imports.
- [ ] 6.2 **GREEN:** Add focused `content-acceptance` boundary rules to `biome.json`.
- [ ] 6.3 **REFACTOR:** Limit rules to the new boundary; pass `bun run check` and final `bun run gate`.
