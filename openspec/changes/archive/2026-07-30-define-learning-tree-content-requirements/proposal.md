# Proposal: Define Learning Tree Content Requirements

## Intent

Structural gates are green while untrustworthy content can pass: no standard defines credible sources, prerequisites, coverage, or evidence. The 23 English Phase 1 items can appear valid while undermining learner confidence and MEXT planning.

## Scope

### In Scope
- Define acceptance categories: source authority/provenance; traceability/coverage; prerequisite evidence; item granularity; dimension completeness; evidence/verifier quality; phase exit criteria; milestone alignment; prior-knowledge diagnosis; retention suitability; lifecycle/versioning.
- Require a trusted language phase to cover grammar, vocabulary, listening, speaking, reading, and writing.
- Define per-area source policies and each category's automated validator-code or named external-verifier disposition.
- Define migration: new checks warn first, become gate-blocking errors at a declared deadline; the 23 Phase 1 items are not grandfathered and require one later all-at-once rebuild.

### Out of Scope
- Implementing validator codes, source manifests, or gate wiring.
- Rebuilding Phase 1 or authoring Japanese and Mathematics content.
- Claiming milestone alignment before an external measurement; it remains declared debt.

## Capabilities

### New Capabilities
- `learning-tree-content-acceptance`: Verifiable requirements for trustworthy LearningTree content, its sources, evidence, lifecycle, and phase trust.

### Modified Capabilities
None — `openspec/specs/` has no existing domain capability spec.

## Approach

Use canonical transcription plus independent validation, parameterised per area. English uses English Grammar Profile as a primary grammar authority plus independent corroboration (such as Test-English or CEFR sources); Japanese transcribes canonical WaniKani and Bunpro/Genki sequences; Mathematics uses ALEKS, anchored to published MEXT exams and answer keys. Automatable claims receive future `C` codes; pedagogical claims name an external verifier.

## Affected Areas

| Area | Impact | Description |
|------|--------|-------------|
| `openspec/changes/define-learning-tree-content-requirements/proposal.md` | New | Requirements-only proposal. |
| `openspec/specs/learning-tree-content-acceptance/spec.md` | Planned | New capability specification in the next phase. |
| `src/areas/english/content/phase-01.ts` | Future | Rebuild all 23 items later; no grandfathering. |

## Risks

| Risk | Likelihood | Mitigation |
|------|------------|------------|
| Spec theatre | High | Require validator and rebuild follow-ups. |
| Over-specification | Med | Parameterise policies per area. |
| Verifier availability | Med | Name verifier and migration deadline. |
| Retrofit identifier churn | Med | Retire, never rename, published ItemIds. |

## Rollback Plan

Remove this proposal and any unarchived delta artifacts; retain current runtime behavior unchanged.

## Dependencies

- Canonical inventories/snapshots, external verifiers, and a migration deadline.

## Success Criteria

- [ ] The next spec contains all 11 named acceptance categories and assigns each an automated or external-verifier disposition.
- [ ] Per-area source rules and six-dimension language-phase trust are explicit.
- [ ] Warning-to-error migration and the non-grandfathered, later Phase 1 rebuild are specified; no content or validator is claimed fixed here.
