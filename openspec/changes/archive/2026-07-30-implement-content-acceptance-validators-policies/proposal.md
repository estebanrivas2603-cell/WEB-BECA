# Proposal: Implement Content Acceptance Validators and Policies

## Intent

The published content-acceptance standard has no runtime enforcement: `bun run gate` accepts structurally valid English Phase 1 content with no declared trust, provenance, or acceptance evidence. Make that editorial debt visible and time-bound without rebuilding Phase 1.

## Scope

### In Scope
- Pure `content-acceptance` domain types and automated C1–C7, C10, and C11 checks; C8/C9 remain named external-verifier dispositions.
- Offline English policy, source/inventory manifest, and 23 provisional Phase 1 acceptance records using English Grammar Profile, English Vocabulary Profile, Test-English, CEFR Companion, and published MEXT examinations/answer keys.
- Injected `Clock` cutoff, combined CLI reporting, and unit plus combined-report integration tests.
- Minimal architecture, validation, and glossary amendments resolving deadline precedence, Phase trust, terminology, and dependency-rule warnings.

### Out of Scope
- Rebuilding English Phase 1; Japanese or Mathematics content; diagnostics; automatic MEXT alignment; UI trust badges; progress or persistence changes.

## Capabilities

### New Capabilities
- None.

### Modified Capabilities
- `learning-tree-content-acceptance`: automated enforcement, policies, manifests, trust classification, and deterministic migration.

## Approach

Add a pure `src/content-acceptance/domain` validator receiving `(area, policy, manifest, clock)` and reuse the existing structural validator unchanged. English owns its typed acceptance bundle. `ContentPolicy.migrationDeadlineUtc` is the sole runtime deadline; the CLI injects `systemClock`, while tests use `fixedClock`. C findings join CLI output without network access; published IDs are baseline-protected.

## Affected Areas

| Area | Impact | Description |
|---|---|---|
| `src/content-acceptance/` | New | Types, code registry, severity, validator, fixtures, tests, public API. |
| `src/areas/english/acceptance/` | New | Policy, offline manifest, and provisional records. |
| `scripts/validate-content.ts` | Modified | Merge E/A and C reports with injected clock. |
| `docs/{arquitectura,spec,contexto}/` | Modified | Dependency, cutoff, and vocabulary resolutions. |

## Risks

| Risk | Likelihood | Mitigation |
|---|---|---|
| ~1,670 lines | High | Keep `ask-on-risk`; split into six sub-400-line work units at the tasks workload guard. |
| Scheduled gate break | High | Surface debt as warnings before the cutoff; require deliberate policy change or rebuild before it. |
| Warning noise | High | Keep C4 narrow; group/cap repeated C6 output. |
| Fabricated policy data | Med | Record only documented sources and real mismatches. |
| Dependency-rule drift | Med | Amend architecture documentation and lint rules together. |

## Rollback Plan

Remove the content-acceptance module, English acceptance bundle, and CLI wiring; revert the three documentation amendments. Structural E/A validation remains unchanged.

## Dependencies

- Archived `learning-tree-content-acceptance` standard and existing `Clock` port.
- The later English Phase 1 rebuild must resolve recorded debt before the policy deadline.

## Success Criteria

- [ ] C1–C7, C10, and C11 are deterministic, tested, and every C1–C11 category has an explicit disposition.
- [ ] English validation reads only typed offline policy/manifest data; all 23 records are `provisional` and published IDs are protected.
- [ ] Pre-deadline C failures are warnings; at/after `2026-10-01T00:00:00Z` the same failures are errors.
- [ ] E/A codes and exit semantics remain unchanged; C errors alone make the combined CLI fail.
