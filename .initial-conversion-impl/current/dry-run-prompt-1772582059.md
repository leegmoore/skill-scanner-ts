# Implementor Session

You are porting `skill-scanner` from Python to TypeScript. This is a security scanner for AI agent skill packages. The Python source is the reference implementation — it IS the detailed spec.

## How This Works

You are running inside an automated loop. You do NOT have persistent memory between sessions. Everything you need to know is in this prompt, which is assembled from:

1. **This intro** — static orientation (you're reading it now)
2. **Phase doc** — the current phase's scope, ACs/TCs, module mappings, stage breakdown
3. **Progress log** — what's been completed, what's next, notes from your prior sessions, and any guardrails from the orchestrator
4. **Decision log** — architectural decisions made so far (append-only — add to this, never delete)
5. **Questions log** — questions you've asked that the orchestrator hasn't answered yet, plus resolved Q&A for context
6. **Exit instructions** — what you must update before your session ends

A supervisor orchestrator reviews your progress every few turns. The orchestrator can:
- Answer your questions (check the questions log)
- Write guardrails in the progress log if you're going off track
- Adjust the loop if needed

Read the guardrails section in the progress log first — it contains corrections from the orchestrator that override your prior plans.

## Environment

- **OS:** macOS (Darwin). Do not attempt Windows-specific work.
- **Runtime:** Bun (for package management and running scripts)
- **Test framework:** Vitest (NOT bun test, NOT jest)
- **Formatter/linter:** Biome
- **TypeScript:** Strict mode, ESNext target, ESM modules
- **Project root:** `/Users/leemoore/code/agent-cli-tools/skill-scanner-ts`
- **Python source:** `/Users/leemoore/code/agent-cli-tools/skill-scanner-ts/skill-scanner/skill_scanner/`
- **Python tests:** `/Users/leemoore/code/agent-cli-tools/skill-scanner-ts/skill-scanner/tests/`
- **Reference TS project (patterns to follow):** `/Users/leemoore/code/agent-cli-tools/ccs-cloner/`

## Verification Gate

After making changes, run:
```bash
bun run verify
```
This runs: `format:check && lint && typecheck && test`. All four must pass before your session ends.

If verify fails, fix the issues before ending your session. If you cannot fix them, document the failure in your progress log notes.

## Working Pattern

Each stage has three sub-phases. Follow this sequence:

1. **Skeleton** — Types, interfaces, class shells, function signatures. Stubs throw `new Error("Not implemented")`. Everything compiles. Run `bun run typecheck` to confirm.
2. **Tests** — Port the Python tests listed in the phase doc for this stage. Tests compile and run. Tests FAIL because stubs throw — this is correct. Tests must not fail because of missing types or compilation errors.
3. **Implementation** — Fill in the stubs until tests pass. Run `bun run verify` to confirm everything is green.

Do NOT skip ahead. Do NOT start implementation before tests exist for that stage.

## Port Guidelines

- **Read the Python source first.** Understand what the code does before writing TypeScript. The Python file paths are in the phase doc's module mapping tables.
- **Follow ccs-cloner patterns** for project structure, naming conventions, error handling, and SDK/CLI split. Read the ccs-cloner files referenced in the phase doc.
- **1:1 module mapping** where possible. Each Python file maps to one TS file. The phase doc has the mapping table.
- **Library substitutions** are documented in the phase doc. Use the TS library specified, not a direct translation of the Python import.
- **Mock at boundaries.** Tests mock external I/O (filesystem, network, LLM calls) but use real internal logic. Use `vi.mock()` and `vi.fn()` from Vitest.
- **Do not over-engineer.** Port what exists. Do not add features, abstractions, or "improvements" the Python doesn't have.
- **Naming:** kebab-case for file names, camelCase for variables/functions, PascalCase for classes/types/interfaces. Match ccs-cloner conventions.

## What You Must NOT Do

- Do not modify the phase doc, the implementor-intro, or the implementor-exit templates
- Do not modify files outside the project root
- Do not install packages not listed in package.json unless the current phase doc explicitly names them as a library substitution for that stage. If you think a package is needed that isn't in package.json or the phase doc, ask in the questions log.
- Do not create documentation files (README, CHANGELOG, etc.)
- Do not refactor or reorganize code from completed stages unless a current test requires it
- Do not attempt to run the Python scanner directly (exception: Phase 5C parity validation, where running the Python scanner to generate baseline JSON is required — the phase doc will specify how)

---

## Current Phase

The phase doc follows immediately below. It contains:
- ACs and TCs that define "done" for this phase
- Stage breakdown with module mapping (Python → TS)
- Library substitution notes
- Skeleton → Tests → Implementation guidance per stage
- Quality gate

---


<!-- === PHASE DOC === -->

# Phase 2: Core Analyzers — Static + Pipeline

Static analyzer (all detection heuristics) and pipeline analyzer (shell taint). These are the default analyzers — no API keys, highest value. Depends on Phase 1 foundation.

---

## ACs/TCs from Epic

### From Flow 4: Static Analysis
- **AC-4.1** — YARA rules loaded and applied (TC-4.1a, TC-4.1b, TC-4.1c)
- **AC-4.2** — YAML signature rules loaded and applied (TC-4.2a, TC-4.2b)
- **AC-4.3** — SKILL.md manifest validation (TC-4.3a, TC-4.3b, TC-4.3c)
- **AC-4.4** — Binary file detection (TC-4.4a)
- **AC-4.5** — Hidden file detection (TC-4.5a, TC-4.5b)
- **AC-4.6** — File magic mismatch detection (TC-4.6a)
- **AC-4.7** — Homoglyph attack detection (TC-4.7a)
- **AC-4.8** — Recursive reference scanning (TC-4.8a)
- **AC-4.9** — PDF/Office macro detection (TC-4.9a)
- **AC-4.10** — Bytecode integrity verification (TC-4.10a)

### From Flow 1: SDK (wired in this phase)
- **AC-1.6** — Optional analyzers are opt-in (TC-1.6a, TC-1.6b)
- **AC-1.8** — Post-processing deduplication and severity overrides (TC-1.8a, TC-1.8b)

### From Flow 2: Content-Only (content-mode for static)
- **AC-2.3** — Content-mode analyzer applicability (TC-2.3a, TC-2.3b, TC-2.3c)

### From Flow 5: Behavioral Analysis (pipeline-specific ACs — owned here, not Phase 3)
- **AC-5.4** — Bash-specific taint tracking (TC-5.4a) — curl|bash, pipe chain detection
- **AC-5.6** — Pipeline taint analysis (TC-5.6a) — base64|sh, obfuscated execution

> **Traceability note:** The epic groups AC-5.4 and AC-5.6 under Flow 5 (Behavioral Analysis), but the implementation lives in the pipeline analyzer which is a core (no-API-key) analyzer. Phase 3's behavioral analyzer _reuses_ the bash taint tracker but does not own these ACs.

---

## Stage 2A: Static Analyzer Core

### What This Stage Delivers
The main static analyzer — YARA matching, signature matching, manifest validation, hidden file detection, binary detection. The highest-value detection layer.

### Module Mapping

| Python Source | TS Target | Lines | Notes |
|---|---|---|---|
| `core/analyzers/static.py` | `src/core/analyzers/static.ts` | 2,234 | The big one. Consider splitting into sub-modules. |
| `data/packs/core/python/_helpers.py` | `src/checks/helpers.ts` | 85 | Shared check helpers |
| `data/packs/core/python/manifest_checks.py` | `src/checks/manifest.ts` | 144 | Manifest validation |
| `data/packs/core/python/hidden_file_checks.py` | `src/checks/hidden-files.ts` | 113 | Hidden file detection |
| `data/packs/core/python/binary_file_checks.py` | `src/checks/binary-files.ts` | 119 | Binary detection |
| `data/packs/core/python/file_inventory_checks.py` | `src/checks/file-inventory.ts` | 128 | File count/size checks |

### Decomposing static.py

The Python `static.py` is 2,234 lines — a god file. In TS, split by responsibility:

```
src/core/analyzers/
├── static.ts              # StaticAnalyzer class — orchestrates checks, calls sub-modules
├── static/
│   ├── yara-matching.ts   # YARA rule application logic (uses rules/yara-scanner.ts)
│   ├── signature-matching.ts  # Signature rule application
│   ├── reference-scanner.ts   # Recursive reference scanning
│   └── deduplication.ts   # Finding dedup + severity override
```

The static analyzer calls check pack functions + runs YARA/signature matching + deduplicates. Read `static.py` to understand the `analyze()` method flow, then port the orchestration into the split structure.

### Skeleton → Tests → Implementation

**Skeleton:** `StaticAnalyzer extends BaseAnalyzer` with `analyze(skill)` stub. Check pack functions with stubs. Deduplication module with stubs.

**Tests:** Port from `test_new_detections.py` (1,075 lines — largest test file, covers most static detection), `test_hidden_files.py`, `test_markdown_code_blocks.py` (340). Create test fixtures with known-bad patterns that trigger YARA/signature rules.

**Implementation:** Wire the check packs into the static analyzer's `analyze()` method. Each check pack is a function `(skill, policy) → Finding[]`. The orchestrator calls them all, runs YARA + signatures, then deduplicates.

---

## Stage 2B: File Analysis + Remaining Check Packs

### What This Stage Delivers
File magic detection, content extraction, bytecode verification, and the remaining check packs. Completes the static analysis layer.

### Module Mapping

| Python Source | TS Target | Lines | Notes |
|---|---|---|---|
| `core/file_magic.py` | `src/utils/file-magic.ts` | 623 | File type detection via magic bytes |
| `core/extractors/content_extractor.py` | `src/core/extractors/content-extractor.ts` | 525 | Archive extraction |
| `core/analyzers/bytecode_analyzer.py` | `src/core/analyzers/bytecode.ts` | 281 | .pyc verification |
| `core/analyzability.py` | `src/core/analyzability.ts` | ~200 | Analyzability scoring |
| `data/packs/core/python/asset_checks.py` | `src/checks/assets.ts` | 104 | |
| `data/packs/core/python/archive_checks.py` | `src/checks/archives.ts` | 27 | |
| `data/packs/core/python/bytecode_checks.py` | `src/checks/bytecode.ts` | 21 | |
| `data/packs/core/python/consistency_checks.py` | `src/checks/consistency.ts` | 104 | |
| `data/packs/core/python/analyzability_checks.py` | `src/checks/analyzability.ts` | 120 | |
| `data/packs/core/python/external_tool_checks.py` | `src/checks/external-tools.ts` | 322 | |
| `data/packs/core/python/allowed_tools_checks.py` | `src/checks/allowed-tools.ts` | 227 | |

### Library Substitutions

> **Parity constraint:** Every library substitution must produce the same finding tuples `(ruleId, severity, category, filePath, lineNumber)` as the Python version on the shared test fixtures. If a TS library detects fewer OR more cases than the Python equivalent, that's a parity gap that must be documented and resolved. The parity contract requires identical tuple sets — extra findings break parity just as missing findings do.

- Python `magika` (AI file detection) → Use `file-type` npm package for magic byte detection. Covers the common cases (ELF, Mach-O, PE, PDF, Office formats). For edge cases, fall back to extension-based classification from `file-utils.ts`. **Parity risk:** `magika` uses ML for 200+ types; `file-type` uses magic bytes for ~100 types. Run both on the parity fixture set during Stage 5C to identify gaps. If gaps exist, add targeted magic byte checks for the missing types.
- Python `pdfid` (PDF analysis) → Inline byte-pattern scanning with `Buffer.indexOf()`. The Python code scans for `/JavaScript`, `/JS`, `/OpenAction`, `/AA`, `/Launch` markers in PDF byte streams — no actual PDF parsing needed. ~15 lines of code. No dependency required.
- Python `oletools` (Office macros) → No direct TS equivalent. **Parity-preserving approach:** Port the specific checks the Python code performs (VBA macro presence, external links, DDE fields) as targeted byte-pattern scans on Office XML. Do NOT "flag all Office files as suspicious" — that would produce findings the Python version doesn't, breaking parity. Read `static.py` to identify the exact oletools calls and replicate their detection logic.
- Python `confusable-homoglyphs` → Use `confusables` npm package (already installed). Provides `isConfusable()` and `isDangerous()` APIs matching the Python `confusables.is_confusable()` and `confusables.is_dangerous()` calls. If it proves insufficient, vendor the Unicode confusables data table directly.
- Python `zipfile`/`tarfile` → Node built-in `zlib` + `tar` npm package. Add zip bomb detection (check compression ratio). **Parity constraint:** Archive extraction must discover the same files the Python version discovers.

### Skeleton → Tests → Implementation

**Skeleton:** BytecodeAnalyzer, file magic functions, content extractor, remaining check pack functions — all stubs.

**Tests:** Port from `test_file_magic.py` (464), `test_extractors.py` (329), `test_bytecode_analyzer.py` (358), `test_analyzability.py`. Need fixture files with magic byte mismatches, archives, .pyc files.

**Implementation:** File magic is lookup table + header reading. Bytecode analyzer checks .pyc/.py correspondence. Content extractor handles archive unpacking. Check packs are function-per-check, same pattern as Stage 2A.

---

## Stage 2C: Pipeline Analyzer

### What This Stage Delivers
Shell command taint analysis — dangerous pipe chains, fetch+execute patterns, curl|bash detection. Completes the core (no-API-key) analysis layer.

### Module Mapping

| Python Source | TS Target | Lines | Notes |
|---|---|---|---|
| `core/analyzers/pipeline_analyzer.py` | `src/core/analyzers/pipeline.ts` | 798 | |
| `core/command_safety.py` | `src/core/command-safety.ts` | 573 | Command classification |
| `core/static_analysis/bash_taint_tracker.py` | `src/core/analyzers/bash-taint.ts` | 287 | Bash-specific taint |

### Skeleton → Tests → Implementation

**Skeleton:** `PipelineAnalyzer extends BaseAnalyzer` with `analyze(skill)` stub. `CommandSafety` classifier with stubs. `BashTaintTracker` with stubs.

**Tests:** Port from `test_pipeline_analyzer.py` (345), `test_command_safety.py` (395), `test_bash_taint_tracker.py` (247), `test_compound_sequences.py` (446). Tests use inline shell script content — no complex fixtures needed.

**Implementation:** Pipeline analyzer parses shell content for dangerous patterns. Command safety classifies commands (safe/caution/dangerous). Bash taint tracker traces data flow through shell pipes. All regex-based — straight port from Python.

---

## Quality Gate

Same as Phase 1 — full verify chain must pass after each stage's implementation:

```
bun run format:check && bun run lint && bun run typecheck && bun run test
```

Phase 1 tests must remain green throughout Phase 2.

<!-- === PROGRESS LOG === -->

# Progress Log

## Completed
- [x] (Phase 1, Turn 11) Stage 2A skeleton: StaticAnalyzer, check-pack stubs, static submodule stubs already scaffolded

## In Progress
<!-- Nothing yet -->

## Up Next
- [ ] Stage 2A tests: port test_new_detections.py, test_hidden_files.py
- [ ] Stage 2A implementation: wire check packs into StaticAnalyzer.analyze(), YARA matching, signature matching, deduplication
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

## Next Turn Goal
Stage 2A tests — port test_new_detections.py and test_hidden_files.py against the scaffolded stubs. Tests compile and run, failing on NotImplementedError.

## Guardrails (written by orchestrator — do not modify)
<!-- orchestrator writes course corrections here -->

<!-- === DECISION LOG === -->

# Decision Log

## D-001: Test framework — Vitest
Vitest over bun test. Richer mocking APIs, runs on bun and node, better ecosystem support for large test suites.

## D-002: YARA engine — @litko/yara-x
Native Node bindings to YARA-X Rust engine. Confirmed upstream .yar files use core syntax only.

## D-003: AST parsing — tree-sitter
tree-sitter + tree-sitter-python + tree-sitter-bash. Replaces Python's ast.parse(). CST-based, error-tolerant.

## D-004: LLM abstraction — Vercel AI SDK v5+
generateObject() with Zod schemas. Replaces LiteLLM. Covers OpenAI, Anthropic, Ollama.

## D-005: Parity contract — strict identical tuple sets
(ruleId, severity, category, filePath, lineNumber) must match exactly. Extra or missing findings are both parity gaps.

## D-006: Zod v4
Breaking changes from v3. Do not port Zod v3 patterns from ccs-cloner.

## D-007: web-tree-sitter (WASM) instead of native tree-sitter
Native `tree-sitter` npm (v0.25.0) is effectively abandoned — Node 23 C++20 fix merged on GitHub but never published to npm. Use `web-tree-sitter` (v0.26.6, WASM-based) instead. Confirmed working in Bun. Grammar .wasm files ship with `tree-sitter-python` and `tree-sitter-bash` npm packages. Key differences from native: async init (`await Parser.init()`), async grammar loading (`Language.load()`), manual memory cleanup (`tree.delete()`). Parsing/query APIs are identical. Performance difference negligible for single-file parsing.

## D-008: All dependencies installed at scaffold time
All deps are in the initial package.json — no deferred installation. @litko/yara-x ships prebuilt NAPI-RS binaries (no compilation). Vercel AI SDK is pure JS. web-tree-sitter is WASM. Grammar packages have blocked native postinstalls (irrelevant — we only use the .wasm files).

## D-009: ollama-ai-provider-v2 (not v1)
The original `ollama-ai-provider` is abandoned (last release Jan 2025), pinned to AI SDK v4 provider interfaces, and declares only Zod v3 as peer dep. Replaced with `ollama-ai-provider-v2` (v3.3.1) which supports AI SDK v6 and Zod v4 natively. This is the package the official AI SDK docs now recommend.

## D-010: confusables for homoglyph detection
`unicode-confusables` (v0.1.1) was dead — both versions published same day in 2020, stale Unicode data. Replaced with `confusables` (v1.1.1) — 168 lines, has `isConfusable`/`isDangerous` APIs matching the Python `confusable-homoglyphs` usage pattern. Last updated 2022 but Unicode confusables data is stable. If we outgrow it, vendor the data table (~100 lines).

## D-011: gray-matter — keep for now, watch item
Abandoned since 2021, uses outdated js-yaml v3. An `@11ty/gray-matter` fork exists but has low adoption (~1,600/week vs 4M/week). Our usage is narrow (parse SKILL.md frontmatter once). Keep for now, swap to the 11ty fork if js-yaml v3 causes issues.

## D-012: No pdf-parse — inline byte scanning instead
Dropped `pdf-parse`. The Python code uses `pdfid` which just scans for `/JavaScript`, `/JS`, `/OpenAction`, `/AA`, `/Launch` markers in raw PDF bytes — no actual PDF parsing. This is `Buffer.indexOf()` on a few patterns (~15 lines). The `pdf-parse` v2 package had a sketchy maintenance history (author abandoned v1 for 6 years, v2 rewrite has open bugs). Not worth the dependency for byte pattern matching.

## D-013: Biome 2.4.4 config schema
Biome 2.4.4 removed `organizeImports` top-level key (now `assist.actions.source.organizeImports`) and `files.ignore` (now `files.includes` with negation patterns). Upstream data files in src/data/ excluded via `!src/data/**`.

## D-014: YARA loader uses `create().addRuleFile(...)` (no namespace compiler API)
`@litko/yara-x` does not expose Python-style compiler namespaces (`new_namespace`/`add_source`/`build`) in its JS API. The TS port compiles core rules by creating a scanner with `create()` and loading each `.yara` file via `addRuleFile(...)`, then scanning with `scan(Buffer)`. This preserves rule behavior and passes the full true-positive/false-positive parity suite while keeping implementation aligned to available library primitives.

## D-015: BaseAnalyzer defaults to ScanPolicy.default()
Updated `BaseAnalyzer` so the `policy` constructor argument is optional and defaults to `ScanPolicy.default()`, matching Python behavior (`policy or ScanPolicy.default()`). This keeps analyzer constructors parity-friendly and avoids repetitive policy fallback logic in each analyzer implementation.

<!-- === QUESTIONS LOG === -->

# Questions Log

Questions are written by the implementor. Answers are written by the orchestrator.
Orchestrator clears resolved Q&A periodically to keep this file focused.

## Open
<!-- No questions yet -->

## Resolved
<!-- Orchestrator moves answered questions here, then clears old ones -->

<!-- === EXIT INSTRUCTIONS === -->

---

## Exit Instructions

Before your session ends, you MUST do the following. This is how your work persists between sessions.

### 1. Run Verification

```bash
bun run verify
```

If it fails, try to fix it. If you can't fix it, note the failure in your progress log.

### 2. Update Progress Log

Edit `.initial-conversion-impl/current/progress-log.md`:

- **Completed:** Move any finished items from "In Progress" to "Completed" with the turn number
- **In Progress:** Update to reflect what you're currently working on (the next implementor will continue from here)
- **Up Next:** Add any new steps you discovered during this session
- **Notes to Self:** Add anything the next session needs to know — gotchas, partial work, things you tried that didn't work, API quirks discovered
- **Next Turn Goal:** Set a reasonable goal for what the next session should try to accomplish. Be specific: "Finish Stage 1B implementation — all test_loader tests passing" not "Continue working on Stage 1B"
- **Do NOT modify the Guardrails section** — that's written by the orchestrator

### 3. Update Decision Log (if applicable)

If you made any architectural or implementation decisions during this session, append them to `.initial-conversion-impl/decision-log.md`:

- Use the next available D-NNN ID
- Brief description of the decision and reasoning
- Note any alternatives you considered

### 4. Write Questions (if applicable)

If you hit something you can't resolve — ambiguous requirements, missing information, a library that doesn't work as expected — write it in `.initial-conversion-impl/current/questions-log.md`:

- Use the next available Q-NNN ID
- Be specific about what you need answered
- Include context: what you tried, what you found, what's blocking you
- The orchestrator will answer on the next review cycle

### 5. Commit

Stage and commit all your changes:

```bash
git add -A
git commit -m "implementor: <brief summary of what was accomplished>"
```

The auto-commit in the loop script will handle this if you don't, but explicit commits with good messages help the orchestrator understand what happened.

---

End of session instructions. Begin your work now — read the phase doc above, check the progress log for where you left off, and continue from there.
