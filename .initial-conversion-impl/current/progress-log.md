# Progress Log

## Completed
- [x] (Phase 1, Turn 11) Stage 2A skeleton: StaticAnalyzer, check-pack stubs, static submodule stubs already scaffolded
- [x] (Phase 2, Turn 1) Stage 2A tests (Red): ported hidden-file and new-detection coverage into `test/core/analyzers/hidden-files.test.ts` and `test/core/analyzers/static-new-detections.test.ts`

## In Progress
- [ ] Stage 2A implementation: make new static analyzer tests pass by implementing analyzer orchestration + core check packs

## Up Next
- [ ] Stage 2A implementation: wire check packs into StaticAnalyzer.analyze(), YARA matching, signature matching, deduplication
- [ ] Stage 2A implementation: implement `checkHiddenFiles`, `checkFileInventory`, `checkBinaryFiles`, `checkManifest`
- [ ] Stage 2A implementation: implement reference scanning (`_scanReferencedFiles`) and unreferenced script enrichment (`getUnreferencedScripts`)
- [ ] Stage 2B skeleton: BytecodeAnalyzer, file-magic, content-extractor, remaining check packs
- [ ] Stage 2B tests: port test_file_magic.py, test_extractors.py, test_bytecode_analyzer.py, test_analyzability.py
- [ ] Stage 2B implementation: fill in file magic, content extraction, bytecode verification, remaining check packs
- [ ] Stage 2C skeleton: PipelineAnalyzer, CommandSafety, BashTaintTracker
- [ ] Stage 2C tests: port test_pipeline_analyzer.py, test_command_safety.py, test_bash_taint_tracker.py, test_compound_sequences.py
- [ ] Stage 2C implementation: fill in pipeline analysis, command classification, bash taint tracking

## Notes to Self
- Stage 2A skeleton was already completed in Phase 1 Turn 11. StaticAnalyzer, check-pack modules (helpers, manifest, hidden-files, binary-files, file-inventory), and static submodules (yara-matching, signature-matching, reference-scanner, deduplication) are all scaffolded with NotImplementedError stubs.
- YARA test suite is slow (~60s) — each test recompiles all 14 rules. Consider a shared scanner fixture.
- Q-001 resolved in Phase 1: test_markdown_code_blocks.py deferred to Phase 3 (BehavioralAnalyzer ownership).
- D-014: YARA loader uses `create().addRuleFile()` API (not Python-style namespace compiler).
- D-015: BaseAnalyzer defaults to `ScanPolicy.default()`.
- `bun run typecheck` passes after test additions.
- `bun run verify` fails only at `test` stage: 22 expected Red-phase failures from `StaticAnalyzer.analyze` / `_scanReferencedFiles` stubs throwing `NotImplementedError`.
- `biome lint` reports 2 pre-existing warnings (`noStaticOnlyClass`) in `src/config/constants.ts` and `src/threats/threat-mapping.ts`; warnings do not fail verify.
- `test_new_detections.py` coverage ported for Stage 2A static-surface cases; scanner/analyzability-specific cases were not added yet because `SkillScanner` and analyzability modules are not in place for this stage.
- Commit attempt blocked by sandbox/git permissions: `fatal: Unable to create '.git/index.lock': Operation not permitted` (could not stage/commit from this session).

## Next Turn Goal
Stage 2A implementation (Green): implement `StaticAnalyzer` orchestration + referenced-file scanning + hidden/file-inventory/binary/manifest checks so the new Stage 2A tests move from NotImplemented failures to behavioral assertions.

## Guardrails (written by orchestrator — do not modify)
<!-- orchestrator writes course corrections here -->
