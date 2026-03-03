# Progress Log

## Completed
- [x] (Turn 2) Stage 1A skeleton: added core model/config/skill types, enums/unions, and error hierarchy with `NotImplementedError` stubs
- [x] (Turn 2) Stage 1A scaffolding exports: wired `src/index.ts`, `src/types/index.ts`, and added Stage 1A module placeholders for constants/file-utils/threat modules
- [x] (Turn 2) Verification gate run: `bun run verify` passes

## In Progress
- Stage 1A tests: port `test_models.py`, `test_threats.py`, and `test_taxonomy_validation.py` into Vitest

## Up Next
- [ ] Stage 1A tests: port test_models.py, test_threats.py, test_taxonomy_validation.py
- [ ] Stage 1A implementation: fill in model stubs
- [ ] Stage 1B skeleton: SkillLoader, StructuralValidator
- [ ] Stage 1B tests: port test_loader.py, test_strict_structure.py
- [ ] Stage 1B implementation: fill in loader stubs
- [ ] Stage 1C skeleton: ScanPolicy, SecurityRule, YaraScanner, BaseAnalyzer
- [ ] Stage 1C tests: port test_scan_policy.py, test_rule_registry.py, test_yara_true_positives.py, test_policy_knobs.py, test_taxonomy_customization.py
- [ ] Stage 1C implementation: fill in policy/rule stubs

## Notes to Self
- Kept scope to Stage 1A after initially creating out-of-scope Stage 1B/1C skeleton files; those files were deleted in this turn.
- Threat taxonomy and threat-mapping modules are intentionally skeletal (`NotImplementedError` stubs + placeholder dictionaries) and will fail behavior tests until Stage 1A implementation.
- `biome lint` currently reports warnings (not errors) for static-only classes and `let` values that are not yet reassigned in stubs; verify still passes.
- Git staging/commit is blocked in this sandbox (`Operation not permitted` writing `.git/index.lock`), so changes remain uncommitted in this session.

## Next Turn Goal
Stage 1A tests — port Python model/threat/taxonomy tests to Vitest so they compile and fail on current stubs (not on missing imports/types).

## Guardrails (written by orchestrator — do not modify)
<!-- orchestrator writes course corrections here -->
