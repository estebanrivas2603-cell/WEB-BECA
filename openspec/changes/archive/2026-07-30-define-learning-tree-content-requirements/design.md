# Design: Define Learning Tree Content Requirements

## Technical Approach

This requirements-only change defines the target; it implements no validator, manifest, policy, or content. A future `content-acceptance` feature evaluates each area's policy and offline manifests beside structural validation. `knowledge-space/domain` stays dependency-free, content stays typed data in git, and learner progress stays separate from editorial trust.

## Architecture Decisions

| Decision | Choice | Alternatives / trade-off | Rationale and reversal cost |
|---|---|---|---|
| Acceptance boundary | New `src/content-acceptance/domain/` consuming public knowledge-space types | Extending `knowledge-space/domain/validation.ts` mixes structural and editorial checks | Preserves dependency and E/A semantics. Reversal is medium. |
| Editorial trust | `provisional` or `trusted` in an Item acceptance manifest; Phase trust is derived | Reusing `Lifecycle` or learner state would be smaller but semantically false | Trust is editorial; `Lifecycle` remains `active/retired`. Reversal is low because metadata is git-owned. |
| Per-area policy | Each area supplies sources, corroboration, dimensions, dispositions, and a UTC deadline | One global two-source rule is wrong for Japanese and Mathematics | English uses EGP/EVP/CEFR plus corroboration; Japanese uses WaniKani and Bunpro/Genki; Mathematics uses ALEKS plus MEXT exams/keys. Reversal is low per policy. |
| Deterministic enforcement | Offline manifests, stable `C1`–`C11`, and injected Clock | Live URLs drift; renumbering E/A/P breaks contracts | Offline, deterministic gates. Reversal is high after codes publish. |

## Data Flow

```text
Area content ─┐
Policy ───────┼─> content-acceptance validator + Clock ─> C issues ─┐
Offline manifests ─┘                                                ├─> validate-content gate
Area content ─────────> existing structural validator ─> E/A issues ┘
External review references ─> committed acceptance records
```

## File Changes

| File | Action | Description |
|---|---|---|
| `openspec/changes/define-learning-tree-content-requirements/design.md` | Create now | Target design. |
| `src/content-acceptance/domain/types.ts` | Future create | Policy, trust, manifest, disposition, measurement, and Clock contracts. |
| `src/content-acceptance/domain/validation.ts` | Future create | C checks and deadline severity. |
| `src/content-acceptance/domain/validation.test.ts` | Future create | RED fixtures per code and deadline. |
| `src/areas/english/acceptance/policy.ts` | Future create | English sources, corroboration, dimensions, dispositions, deadline. |
| `src/areas/english/acceptance/sources.ts` | Future create | Versioned offline source inventory and locators. |
| `src/areas/english/acceptance/phase-01.ts` | Future create | Mappings, reviews, trust, supersessions. |
| `src/areas/english/content/phase-01.ts` | Future modify | Atomic rebuild preserving valid IDs. |
| `scripts/validate-content.ts` | Future modify | Combine E/A and C reports; inject `systemClock`. |
| `docs/contexto/glosario.md`, `docs/spec/validacion-arbol.md` | Future modify | Define editorial trust and document C codes without changing E1–E16/A1–A5/P1–P5. |

## Interfaces / Contracts

```typescript
const CONTENT_TRUST = { PROVISIONAL: "provisional", TRUSTED: "trusted" } as const;
type ContentTrust = (typeof CONTENT_TRUST)[keyof typeof CONTENT_TRUST];

interface ContentPolicy {
  readonly canonicalSourceIds: readonly string[];
  readonly corroboration: CorroborationRule;
  readonly requiredDimensionIds: readonly DimensionId[];
  readonly dispositions: Readonly<Record<AcceptanceCategory, AcceptanceDisposition>>;
  readonly migrationDeadlineUtc: Timestamp;
}

interface ItemAcceptance {
  readonly itemId: ItemId;
  readonly trust: ContentTrust;
  readonly sourceIds: readonly string[];
  readonly inventoryRefs: readonly string[];
  readonly orderingEvidenceRefs: readonly string[];
}

interface PhaseDimensionMeasure {
  readonly dimensionId: DimensionId;
  readonly activeItems: number;
  readonly trustedItems: number;
  readonly itemsWithAcceptedEvidence: number;
}
```

`AcceptanceCategory` is a const-derived 11-key set: source/provenance, traceability/coverage, prerequisite evidence, granularity/statement, dimension completeness, evidence/verifier quality, Phase exit, milestone alignment, prior-knowledge diagnosis, retention suitability, and lifecycle/versioning. `Record` makes an omitted disposition invalid. Each disposition names either one stable C code or an external verifier reference.

The validator derives inventory→Items from `inventoryRefs` and requires every in-scope inventory entry and active Item to participate, without network fetches.

For language policies, Phase measurement covers grammar, vocabulary, listening, speaking, reading, and writing. A Phase is trusted only when every dimension has active Items, all active Items and evidence are trusted, and the trusted integrated challenge declares coverage of all six dimensions.

## Testing Strategy

| Layer | What to Test | Approach |
|---|---|---|
| Unit | C1–C11, policy completeness, two-way traceability, six-dimension measurement, trust/lifecycle separation | Start with one failing valid/invalid fixture per rule. Inject fixed clocks before, exactly at, and after the deadline; the boundary is `now >= deadline`. |
| Integration | Combined CLI report and offline-only resolution | RED fixture proves E/A codes remain unchanged, provisional Phase 1 emits C warnings before the deadline, and the same defects block afterward without network access. |
| E2E | N/A | No UI or runtime learner behavior changes. |

## Threat Matrix

N/A — no routing, shell, subprocess, VCS/PR automation, executable-file classification, or process-integration boundary is introduced.

## Migration / Rollout

No runtime migration occurs in this change. The first implementation follow-up enumerates all current 23 English Phase 1 ItemIds as `provisional`. C findings warn until `2026-10-01T00:00:00Z`, then become errors. A later single rebuild changes all 23 together: one-to-one corrections retain ItemIds and RequirementIds; splits/merges create new IDs, retire old Items, and add committed supersession records (one-to-many supported). Trust changes to `trusted` only after all dispositions pass.

## Open Questions

None.
