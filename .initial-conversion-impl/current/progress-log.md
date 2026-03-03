# Progress Log

## Completed
- [x] (Turn 2) Stage 1A skeleton: added core model/config/skill types, enums/unions, and error hierarchy with `NotImplementedError` stubs
- [x] (Turn 2) Stage 1A scaffolding exports: wired `src/index.ts`, `src/types/index.ts`, and added Stage 1A module placeholders for constants/file-utils/threat modules
- [x] (Turn 2) Verification gate run: `bun run verify` passes
- [x] (Turn 3) Stage 1A tests: ported `test_models.py` to `test/types/models.test.ts` with parity assertions for `Finding`, `ScanResult`, and `Report`
- [x] (Turn 3) Stage 1A tests: ported `test_threats.py` to `test/threats/threat-mapping.test.ts`
- [x] (Turn 3) Stage 1A tests: ported `test_taxonomy_validation.py` to `test/threats/taxonomy-validation.test.ts`, including LLM prompt/schema code scanning checks against taxonomy sets

## In Progress
- Stage 1A implementation: fill in `src/types/models.ts`, `src/threats/taxonomy.ts`, and `src/threats/threat-mapping.ts` stubs to satisfy newly ported tests

## Up Next
- [ ] Stage 1A implementation: fill in model stubs
- [ ] Stage 1A implementation: port Cisco taxonomy dictionaries and helper logic into `src/threats/taxonomy.ts`
- [ ] Stage 1A implementation: port threat dictionaries and lookup helper logic into `src/threats/threat-mapping.ts`
- [ ] Stage 1A implementation: reconcile `ThreatInfo`/mapping key shapes with Python (`scanner_category`, `aitech_name`, etc.) for parity
- [ ] Re-run `bun run verify` after Stage 1A implementation and confirm full green gate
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
- Verification status this turn: `bun run format:check`, `bun run lint`, and `bun run typecheck` pass; `bun run test` fails as expected against Stage 1A stubs (58 failures across 3 new test files), and therefore `bun run verify` fails at test step.
- `taxonomy-validation.test.ts` currently returns early (instead of pytest-style skip) when target files are absent; active file checks are against `src/data/prompts/*` and optional `src/core/analyzers/llm.ts`.

## Next Turn Goal
Finish Stage 1A implementation for models + taxonomy + threat mapping so `test/types/models.test.ts`, `test/threats/threat-mapping.test.ts`, and `test/threats/taxonomy-validation.test.ts` pass, then get `bun run verify` green.

## Guardrails (written by orchestrator — do not modify)
<!-- orchestrator writes course corrections here -->
