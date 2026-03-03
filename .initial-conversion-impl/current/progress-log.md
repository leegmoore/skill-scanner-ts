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

## In Progress
- Stage 1B skeleton: add `SkillLoader` and `StructuralValidator` class/function scaffolding with `NotImplementedError` stubs that compile

## Up Next
- [ ] Stage 1B skeleton: SkillLoader, StructuralValidator
- [ ] Stage 1B tests: port test_loader.py, test_strict_structure.py
- [ ] Stage 1B implementation: fill in loader stubs
- [ ] Stage 1C skeleton: ScanPolicy, SecurityRule, YaraScanner, BaseAnalyzer
- [ ] Stage 1C tests: port test_scan_policy.py, test_rule_registry.py, test_yara_true_positives.py, test_policy_knobs.py, test_taxonomy_customization.py
- [ ] Stage 1C implementation: fill in policy/rule stubs

## Notes to Self
- `src/threats/taxonomy.ts` now includes full built-in Cisco AITech/AISubtech dictionaries and parity helpers for reload, format parsing, and framework mappings.
- `src/threats/threat-mapping.ts` now uses snake_case threat info fields for Python parity; tests rely on this exact field shape.
- `biome lint` still reports static-only class warnings for `SkillScannerConstants` and `ThreatMapping`, but they are warnings only and do not fail `verify`.
- Verification status this turn: `bun run verify` passes (`format:check`, `lint`, `typecheck`, and `test`; 90 tests passing).
- Commit is still blocked in this sandbox: `git add -A && git commit` fails with `Unable to create '.git/index.lock': Operation not permitted`.

## Next Turn Goal
Complete Stage 1B skeleton by adding `src/core/loader.ts` and `src/core/validator.ts` class/method stubs (plus exports) that compile cleanly, then run `bun run typecheck`.

## Guardrails (written by orchestrator — do not modify)
<!-- orchestrator writes course corrections here -->
