# Tasks: Define Learning Tree Content Requirements

## Review Workload Forecast

| Field | Value |
|-------|-------|
| Estimated changed lines | 120–180 authored lines |
| 400-line budget risk | Low |
| Chained PRs recommended | No |
| Suggested split | Single documentation PR |
| Delivery strategy | ask-on-risk |
| Chain strategy | pending |

Decision needed before apply: No
Chained PRs recommended: No
Chain strategy: pending
400-line budget risk: Low

### Suggested Work Units

| Unit | Goal | Likely PR | Focused test command | Runtime harness | Rollback boundary |
|------|------|-----------|----------------------|-----------------|-------------------|
| 1 | Establish normative editorial terms and validation boundary | Single PR | `git diff --check -- docs/contexto/glosario.md docs/spec/validacion-arbol.md` | N/A — passive documentation only | Editorial sections in the two named docs |
| 2 | Preserve traceability, follow-up boundaries, and archive evidence | Single PR | `git diff --check -- openspec/changes/define-learning-tree-content-requirements/` | N/A — no runtime behavior | Readback and handoff entries in this `tasks.md` |

## Phase 1: Normative Documentation

- [x] 1.1 Update `docs/contexto/glosario.md` with Spanish terms for editorial trust, acceptance policy, acceptance disposition, and acceptance manifest; keep trust separate from lifecycle and learner progress.
- [x] 1.2 Update `docs/spec/validacion-arbol.md` to reserve editorial-acceptance dispositions and warning-to-error migration without changing E1–E16, A1–A5, or P1–P5, or implementing C validators.

## Phase 2: Traceability and Follow-up Boundaries

- [x] 2.1 Record in `openspec/changes/define-learning-tree-content-requirements/tasks.md` three separate follow-ups: `implement-content-acceptance-validators-policies`, `rebuild-english-phase-01-all-at-once`, and `author-japanese-mathematics-content-under-policy`.
- [x] 2.2 Record archive readiness in `openspec/changes/define-learning-tree-content-requirements/tasks.md`: this change defines requirements only; no validator, manifest, policy code, gate wiring, or area content is delivered here.

### Explicit Follow-ups

These are separate future changes and are intentionally not implemented in this batch:

1. `implement-content-acceptance-validators-policies` — implement the reserved C controls,
   per-area policies, manifests, and gate integration.
2. `rebuild-english-phase-01-all-at-once` — rebuild all 23 English Phase 1 items together,
   preserving published identifiers where the correction is one-to-one.
3. `author-japanese-mathematics-content-under-policy` — author Japanese and Mathematics
   content under their declared source and acceptance policies.

### Archive Readiness

This change defines requirements only and is ready for archive after verification. It delivers
no validator, acceptance manifest, policy code, gate wiring, source manifest, or area content.

## Phase 3: Structural Verification

- [x] 3.1 Read back all eight requirements and Given/When/Then scenarios in `specs/learning-tree-content-acceptance/spec.md` against `proposal.md`, confirming scope, six dimensions, dispositions, migration, and non-grandfathering.
- [x] 3.2 Structurally read back `proposal.md`, `specs/learning-tree-content-acceptance/spec.md`, `design.md`, and `tasks.md` against Engram topics `sdd/define-learning-tree-content-requirements/{proposal,spec,design,tasks}`; confirm identical Markdown.
- [x] 3.3 Run `git diff --check` for the two normative docs and change artifacts; confirm no `src/`, `scripts/`, source manifest, or English Phase 1 content file changed.

## Apply Evidence

| Task | Structural evidence |
|---|---|
| 1.1 | `docs/contexto/glosario.md` §6 now contains `ContentTrust`, `ContentPolicy`, `AcceptanceDisposition`, and `AcceptanceManifest`; it explicitly separates editorial trust from `active`/`retired` and learner `gate`/`retentionStatus`/`revealed`. The v3 entry is appended to §8. |
| 1.2 | `docs/spec/validacion-arbol.md` §8 adds the eleven reserved C dispositions and the `2026-10-01T00:00:00Z` warning-to-error boundary; the existing E1–E16, A1–A5, and P1–P5 tables remain unchanged and no C implementation was added. |
| 2.1 | This file records the three distinct follow-up identifiers: `implement-content-acceptance-validators-policies`, `rebuild-english-phase-01-all-at-once`, and `author-japanese-mathematics-content-under-policy`. |
| 2.2 | This file records that the change is requirements-only and delivers no validator, manifest, policy code, gate wiring, or area content; the statement is also preserved in the normative validation document. |
| 3.1 | The spec readback covered requirements at §1–§8 and scenarios `Policy-backed source passes`, `Orphan or weak edge fails`, `Title-only content fails`, `Complete Phase exits`, `Weak evidence fails`, `Diagnosis preserves foundations`, `Migration changes severity`, and `Unowned category blocks readiness`, matched to proposal Scope, Approach, and Success Criteria. |
| 3.2 | Final filesystem Markdown was compared with Engram observations #1583 (proposal), #1584 (spec), #1586 (design), and #1587 (tasks) after updating #1587 to this final file; all four matched exactly. |
| 3.3 | Ran `git diff --check -- docs/contexto/glosario.md docs/spec/validacion-arbol.md` and `git diff --check -- openspec/changes/define-learning-tree-content-requirements/`; both exited 0. `git status --short` and the final diff path audit show no `src/`, `scripts/`, source manifest, or `src/areas/english/content/phase-01.ts` change. |

## Archive Readiness

This change is ready for archive after verification: it defines requirements only. No validator,
manifest, policy code, gate wiring, source manifest, or area content is delivered here.
