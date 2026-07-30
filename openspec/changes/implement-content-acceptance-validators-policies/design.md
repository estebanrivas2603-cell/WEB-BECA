# Design: Implement Content Acceptance Validators and Policies

## Technical Approach

Add pure `src/content-acceptance/domain`, dependent only on the `knowledge-space` public API and
the `Clock` type. It evaluates area, policy, manifest, clock. C1–C7/C10/C11 run beside
unchanged E/A; C8/C9 stay external. English owns five sources, 18 inventory entries, and 23
`provisional` records. No network, content rebuild, or Item/EvidenceRequirement schema change.

## Architecture Decisions

| Decision | Choice | Alternative / rationale / reversal cost |
|---|---|---|
| Boundary | Pure sibling; excludes `systemClock`, progress, recommendation, React, and deep imports | Extending `knowledge-space` couples structural/editorial validity. Medium reversal. |
| Controls | Const-derived C1–C11 registry and exhaustive dispositions | C8: published MEXT exam/key. C9: external MEXT-based prior-knowledge diagnostic. Free strings drift; high reversal. |
| Time/trust | Required, non-optional `migrationDeadlineUtc`; omission is a compile-time error. `severityAt` owns `now >= deadline`. Phase trust needs every active Item trusted with accepted evidence plus a trusted challenge covering all required dimensions | Prevents competing truths. Trust remains `provisional | trusted`. Low reversal. |
| Challenge coverage | Dedicated `ChallengeAcceptance` with mandatory `coveredDimensionIds` | An optional field allows absence or misuse on ordinary Items; the variant forbids both. Low reversal. |
| CLI | Preserve E/A bytes/order; append C block | Unified validation risks contracts. P stays untouched. Low reversal. |
| Migration data | Preserve documented mismatches | Invented records counterfeit acceptance. Low reversal. |

## Data Flow

```text
ENGLISH ──> validateArea ──> E/A report ─┐
ENGLISH + acceptance bundle + Clock ──> validateAcceptance ──> C report ─┼─> CLI/exit
offline external-review references ──────────────────────────────────────┘
```

## File Changes

| File | Action | Description |
|---|---|---|
| `src/content-acceptance/domain/types.ts`, `codes.ts`, `severity.ts` | Create | Contracts, registry, severity. |
| `src/content-acceptance/domain/validation.ts`, `fixture.ts`, `validation.test.ts` | Create | Checks, builders, RED tests. |
| `src/content-acceptance/index.ts` | Create | Public entrypoint. |
| `src/areas/english/acceptance/sources.ts`, `policy.ts`, `phase-01.ts`, `index.ts` | Create | Offline sources/inventory, policy, 23 records, bundle. |
| `src/areas/english/acceptance/acceptance.test.ts` | Create | Data checks. |
| `scripts/content-validation-report.ts`, `scripts/content-validation-report.test.ts` | Create | Merge/format adapter and ENGLISH test. |
| `scripts/validate-content.ts` | Modify | Inject `systemClock`; fail on E/C errors. |
| `docs/arquitectura/estructura.md`, `docs/spec/validacion-arbol.md`, `docs/contexto/glosario.md` | Modify | Boundary, automated codes/deadline authority, provisional terminology. |
| `biome.json` | Modify | Add NEW boundary rules; none exist today. Proposal authorization is its dependency-drift lint-rule mitigation. |

## Interfaces / Contracts

```typescript
type AcceptanceDisposition =
  | { readonly kind: "automated"; readonly code: AutomatedAcceptanceCode }
  | { readonly kind: "external"; readonly code: "C8" | "C9"; readonly verifier: string; readonly reference: string };

type ChallengeAcceptance = ItemAcceptanceBase & {
  readonly itemKind: "phaseChallenge";
  readonly coveredDimensionIds: readonly DimensionId[];
};
type ItemAcceptance =
  | (ItemAcceptanceBase & { readonly itemKind: "skill" | "milestone" })
  | ChallengeAcceptance;
type AcceptanceBundle = { readonly policy: ContentPolicy; readonly manifest: AcceptanceManifest };
type ContentIssue = { readonly code: AcceptanceCode; readonly category: AcceptanceCategory; readonly severity: Severity; readonly message: string; readonly affectedIds: readonly string[] };
type AcceptanceReport = { readonly errors: readonly ContentIssue[]; readonly warnings: readonly ContentIssue[]; readonly phases: readonly PhaseDimensionMeasure[]; readonly ok: boolean };

severityAt(clock: Clock, deadline: Timestamp): Severity;
validateAcceptance(area: Area, policy: ContentPolicy, manifest: AcceptanceManifest, clock: Clock): AcceptanceReport;
```

`ContentPolicy.migrationDeadlineUtc: Timestamp` is required; policy also holds canonical sources,
corroboration, six dimensions, and dispositions. The manifest holds sources, inventory,
acceptance, published baselines, and supersessions. `ItemAcceptanceBase` holds ordering sources
and requirement artifact, quantity, threshold, acceptance, locator, and review signal. Only the
challenge variant declares coverage.

The CLI groups C issues by severity then C-code, prints the exact total, at most five detail
messages, and one uncapped `affected IDs` line containing every ID; E/A formatting is unchanged.

## Testing Strategy

| Layer | RED proof | Approach |
|---|---|---|
| Unit | Valid/invalid C1–C7/C10/C11; C8/C9 exhaustiveness | Assert codes, IDs, counts; no network. |
| C7 | Trusted challenge missing one required dimension keeps Phase `provisional` | Dedicated challenge fixture. |
| Boundary | Deadline−1/equal/+1 | `fixedClock`: warning/error/error. |
| Combined | Real `ENGLISH` + bundle | Exact E/A multiset unchanged; pre/post-deadline C severity and exit semantics. |
| E2E | N/A | No UI behavior. |

Six autonomous work units (<400 lines each): (1) foundation (~330), `bunx vitest run src/content-acceptance/domain`; (2) C1–C4/C11 (~340), add `-t 'C1|C2|C3|C4|C11'`; (3) C5–C7/C10 plus missing-dimension challenge RED test (~360), add `-t 'C5|C6|C7|C10'`; (4) English bundle (~300), `bunx vitest run src/areas/english/acceptance`; (5) CLI, integration, three docs (~240), `bunx vitest run scripts/content-validation-report.test.ts`; (6) new Biome boundaries (~100), `bun run check`. Final proof: `bun run gate`. Delivery strategy remains for the tasks workload guard.

## Threat Matrix

N/A — no routing, shell, subprocess, VCS/PR automation, executable-file classification, or new
process boundary; only the existing CLI command is extended.

## Migration / Rollout

No persisted-data migration. C findings warn before `2026-10-01T00:00:00Z`, then error. Rollback
removes C wiring, module/bundle, and matching docs/new Biome rules; E/A remains intact. Scheduled
gate breakage and warning volume stay visible.

## Open Questions

None.
