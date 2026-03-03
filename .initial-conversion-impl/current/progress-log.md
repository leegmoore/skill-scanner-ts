# Progress Log

## Completed
- [x] (Turn 2) Stage 1A skeleton: added core model/config/skill types, enums/unions, and error hierarchy with `NotImplementedError` stubs
- [x] (Turn 2) Stage 1A scaffolding exports: wired `src/index.ts`, `src/types/index.ts`, and added Stage 1A module placeholders for constants/file-utils/threat modules
- [x] (Turn 2) Verification gate run: `bun run verify` passes
- [x] (Turn 3) Stage 1A tests: ported `test_models.py` to `test/types/models.test.ts` with parity assertions for `Finding`, `ScanResult`, and `Report`
- [x] (Turn 3) Stage 1A tests: ported `test_threats.py` to `test/threats/threat-mapping.test.ts`
- [x] (Turn 3) Stage 1A tests: ported `test_taxonomy_validation.py` to `test/threats/taxonomy-validation.test.ts`, including LLM prompt/schema code scanning checks against taxonomy sets
- [x] (Turn 4) Stage 1A implementation: completed `Finding`, `ScanResult`, and `Report` behavior in `src/types/models.ts` (`toDict`, filtering, severity/isSafe, report aggregation/counters)
- [x] (Turn 4) Stage 1A implementation: ported Cisco taxonomy dictionaries + reload/validation/helper logic into `src/threats/taxonomy.ts` (including built-in initialization)
- [x] (Turn 4) Stage 1A implementation: ported threat dictionaries + lookup/configuration/helper logic into `src/threats/threat-mapping.ts` with Python-parity key shapes (`scanner_category`, `aitech_name`, etc.)
- [x] (Turn 4) Verification gate run: `bun run verify` passes with all tests green
- [x] (Turn 5) Stage 1B skeleton: added `src/core/loader.ts` + `src/core/validator.ts` API scaffolding and wired SDK exports in `src/index.ts`
- [x] (Turn 5) Stage 1B tests: ported `test_loader.py` to `test/core/loader.test.ts` and `test_strict_structure.py` to `test/core/validator.test.ts`
- [x] (Turn 5) Stage 1B fixtures: added `test/fixtures/skills/{valid-skill,malformed-skill,no-skill-md,with-scripts}` with representative SKILL/package layouts
- [x] (Turn 5) Stage 1B implementation: completed `SkillLoader` parsing/discovery/reference extraction and `StructuralValidator`/`ValidationResult` behavior with parity convenience functions
- [x] (Turn 5) Stage 1B implementation support: completed `src/types/skill.ts` behavior (`shortDescription`, content helpers, script/markdown selectors) and `src/utils/file-utils.ts` file type/read helpers
- [x] (Turn 5) Verification gate run: `bun run verify` passes with all tests green (138 tests)
- [x] (Turn 6) Stage 1C skeleton: added policy/rules/analyzer scaffolding with compile-safe stubs in `src/policy/{scan-policy,yara-modes,presets}.ts`, `src/rules/{patterns,yara-scanner,rule-registry}.ts`, and `src/core/analyzers/base.ts`
- [x] (Turn 6) Stage 1C skeleton exports: wired new Stage 1C SDK exports/types in `src/index.ts`
- [x] (Turn 6) Verification gate run: `bun run verify` passes with all tests green (138 tests)

## In Progress
- Stage 1C tests: port policy/rule/yara tests and ensure they compile against stubs (expected runtime failures from `NotImplementedError`)

## Up Next
- [ ] Stage 1C tests: port test_scan_policy.py, test_rule_registry.py, test_yara_true_positives.py, test_policy_knobs.py, test_taxonomy_customization.py
- [ ] Stage 1C implementation: fill in policy/rule stubs

## Notes to Self
- Stage 1C skeleton is now in place with stubbed class/method signatures and policy subsection types; no Stage 1C runtime behavior is implemented yet.
- `ScanPolicy` currently includes all top-level sections and helper signatures (`default`, `fromPreset`, `fromYaml`, `toYaml`, `_deepMerge`, etc.) but these methods intentionally throw `NotImplementedError`.
- `YaraModeConfig`, `SecurityRule`/`RuleLoader`, `YaraScanner`, `RuleRegistry`/`PackLoader`, and `BaseAnalyzer` are all scaffolded and exported for next-turn test porting.
- `src/index.ts` now exports the new Stage 1C modules and associated option/result types so test imports can target SDK entrypoints.
- `biome lint` still reports static-only class warnings for `SkillScannerConstants` and `ThreatMapping`, but they are warnings only and do not fail `verify`.
- Verification status this turn: `bun run verify` passes (`format:check`, `lint`, `typecheck`, and `test`; 138 tests passing).
- Commit is still blocked in this sandbox: `git add -A && git commit` fails with `Unable to create '.git/index.lock': Operation not permitted`.

## Next Turn Goal
Start Stage 1C tests: port `test_scan_policy.py` and `test_rule_registry.py` first (compile + run), keeping assertions behavioral and letting stubs fail at runtime.

## Guardrails (written by orchestrator — do not modify)
<!-- orchestrator writes course corrections here -->
