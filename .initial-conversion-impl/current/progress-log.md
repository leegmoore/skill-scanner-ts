# Progress Log

## Completed
- [x] (Phase 1, Turn 11) Stage 2A skeleton: StaticAnalyzer, check-pack stubs, static submodule stubs already scaffolded
- [x] (Phase 2, Turn 1) Stage 2A tests (Red): ported hidden-file and new-detection coverage into `test/core/analyzers/hidden-files.test.ts` and `test/core/analyzers/static-new-detections.test.ts`
- [x] (Phase 2, Turn 2) Stage 2A implementation (Green): implemented `StaticAnalyzer.analyze()` orchestration and `_scanReferencedFiles()` recursive scanning
- [x] (Phase 2, Turn 2) Stage 2A implementation (Green): implemented check packs `checkManifest`, `checkHiddenFiles`, `checkBinaryFiles`, `checkFileInventory`, plus helper functions (`generateFindingId`, `isDocFile`)
- [x] (Phase 2, Turn 2) Stage 2A implementation (Green): implemented static submodules (`signature-matching`, `reference-scanner`, `deduplication`, `yara-matching`) and unreferenced-script enrichment state via `getUnreferencedScripts()`
- [x] (Phase 2, Turn 2) Verification: `bun run verify` passes (format, lint, typecheck, test)
- [x] (Phase 2, Turn 3) Stage 2B skeleton (compile green): added module shells for `file-magic`, `content-extractor`, `bytecode` analyzer, and `analyzability` with stubbed APIs and type scaffolding
- [x] (Phase 2, Turn 3) Stage 2B skeleton (compile green): added remaining check-pack shells `assets`, `archives`, `bytecode`, `consistency`, `analyzability`, `external-tools`, and `allowed-tools`
- [x] (Phase 2, Turn 3) Verification: `bun run typecheck` and `bun run verify` pass after Stage 2B skeleton scaffolding

## In Progress
- [ ] Stage 2B tests (Red): port `test_file_magic.py`, `test_extractors.py`, `test_bytecode_analyzer.py`, and `test_analyzability.py` into Vitest suites that fail on current stubs

## Up Next
- [ ] Stage 2B tests: port test_file_magic.py, test_extractors.py, test_bytecode_analyzer.py, test_analyzability.py
- [ ] Stage 2B implementation: fill in file magic, content extraction, bytecode verification, remaining check packs
- [ ] Stage 2C skeleton: PipelineAnalyzer, CommandSafety, BashTaintTracker
- [ ] Stage 2C tests: port test_pipeline_analyzer.py, test_command_safety.py, test_bash_taint_tracker.py, test_compound_sequences.py
- [ ] Stage 2C implementation: fill in pipeline analysis, command classification, bash taint tracking

## Notes to Self
- YARA test suite is slow (~60s) — each test recompiles all 14 rules. Consider a shared scanner fixture.
- Q-001 resolved in Phase 1: test_markdown_code_blocks.py deferred to Phase 3 (BehavioralAnalyzer ownership).
- D-014: YARA loader uses `create().addRuleFile()` API (not Python-style namespace compiler).
- D-015: BaseAnalyzer defaults to `ScanPolicy.default()`.
- Stage 2A implementation now green: hidden-files + static-new-detections suites pass with analyzer orchestration, check packs, reference recursion, dedupe, severity overrides, and unreferenced script enrichment.
- Added Python-regex inline flag compatibility in `RuleLoader` (`(?i)` etc.) so JS regex compilation preserves patterns like `DATA_EXFIL_HTTP_POST`.
- Added `runSignatureMatching()` fallback: if `instructionBody` is empty, scan SKILL.md content with frontmatter stripped. This handles fixture edge cases where naive `split('---', 3)` extraction drops body content beginning with `-----`.
- `biome lint` reports 2 pre-existing warnings (`noStaticOnlyClass`) in `src/config/constants.ts` and `src/threats/threat-mapping.ts`; warnings do not fail verify.
- `test/core/analyzers/static-new-detections.test.ts` private key fixture was aligned to Python parity (`test_full_private_key_block_still_flagged`) by including a second base64 body line.
- Commit attempt still blocked by sandbox/git permissions in this turn: `fatal: Unable to create '.git/index.lock': Operation not permitted` (could not stage/commit from this session).
- Commit attempt remains blocked this turn as well: `fatal: Unable to create '/Users/leemoore/code/agent-cli-tools/skill-scanner-ts/.git/index.lock': Operation not permitted`.
- Stage 2B skeleton files added: `src/core/file-magic.ts`, `src/core/extractors/content-extractor.ts`, `src/core/analyzers/bytecode.ts`, `src/core/analyzability.ts`, and seven new check-pack modules under `src/checks/`.
- New skeleton methods currently throw `new Error("Not implemented")`, including `ContentExtractor.cleanup()`; when porting extractor tests, keep cleanup callable in `finally` blocks (convert to non-throwing implementation early in Stage 2B Green).

## Next Turn Goal
Stage 2B tests (Red): port `test_file_magic.py`, `test_extractors.py`, `test_bytecode_analyzer.py`, and `test_analyzability.py` into TS/Vitest with fixtures and helpers so tests compile and run, failing only because Stage 2B stubs are not implemented.

## Guardrails (written by orchestrator — do not modify)
<!-- orchestrator writes course corrections here -->
