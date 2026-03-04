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

# Phase 3: Advanced Analyzers — Behavioral + Trigger

Behavioral analysis (tree-sitter + dataflow + taint) and trigger analysis. The hardest engineering in the port — the Python dataflow engine has no off-the-shelf TS equivalent. Depends on Phase 1 foundation + Phase 2 base analyzer pattern.

---

## ACs/TCs from Epic

### From Flow 5: Behavioral Analysis
- **AC-5.1** — Behavioral analyzer detects issues in Python and Bash (TC-5.1a, TC-5.1b)
- **AC-5.2** — Forward dataflow traces sources to sinks (TC-5.2a, TC-5.2b)
- **AC-5.3** — Taint tracking through assignments and calls (TC-5.3a, TC-5.3b)
- **AC-5.5** — Cross-file correlation (TC-5.5a)

> **Traceability note:** AC-5.4 (bash-specific taint) and AC-5.6 (pipeline taint) are owned by Phase 2 Stage 2C (pipeline analyzer). The behavioral analyzer in this phase _reuses_ the bash taint tracker from Phase 2 but does not own those ACs.

### From Flow 6: Trigger Analysis
- **AC-6.1** — Detect overly generic descriptions (TC-6.1a, TC-6.1b, TC-6.1c)
- **AC-6.2** — Detect keyword baiting (TC-6.2a)
- **AC-6.3** — Trigger analyzer is opt-in (TC-6.3a, TC-6.3b)

---

## Stage 3A: tree-sitter + Python Parser

### What This Stage Delivers
tree-sitter integration with Python and Bash grammars. AST parsing of Python source files. Function context extraction, name resolution, basic type analysis. After this stage, the system can parse Python/Bash files into ASTs and extract structural information.

### Module Mapping

| Python Source | TS Target | Lines | Notes |
|---|---|---|---|
| `core/static_analysis/parser/python_parser.py` | `src/analysis/parser/python-parser.ts` | 383 | Replace `ast.parse()` with tree-sitter |
| `core/static_analysis/context_extractor.py` | `src/analysis/context-extractor.ts` | 818 | Function-level context extraction |
| `core/static_analysis/semantic/name_resolver.py` | `src/analysis/semantic/name-resolver.ts` | 206 | Scope/name resolution |
| `core/static_analysis/semantic/type_analyzer.py` | `src/analysis/semantic/type-analyzer.ts` | 200 | Basic type analysis |
| (new) | `src/analysis/parser/tree-sitter-setup.ts` | — | tree-sitter initialization, grammar loading |

### Library Setup
- `web-tree-sitter` (v0.26.6) — WASM-based tree-sitter. Already installed. Works in Bun (confirmed). The native `tree-sitter` npm is abandoned — do NOT use it.
- `tree-sitter-python` — Ships `tree-sitter-python.wasm` file. Already installed.
- `tree-sitter-bash` — Ships `tree-sitter-bash.wasm` file. Already installed.

**Initialization pattern** (async, must happen once at startup):
```typescript
import { Parser, Language } from "web-tree-sitter";

await Parser.init();
const parser = new Parser();
const pythonLang = await Language.load(
  "node_modules/tree-sitter-python/tree-sitter-python.wasm"
);
parser.setLanguage(pythonLang);
const tree = parser.parse(sourceCode);
// IMPORTANT: call tree.delete() and parser.delete() when done (manual WASM memory cleanup)
```

**Key differences from native tree-sitter:** Async init (`await Parser.init()`), async grammar loading (`Language.load()`), manual memory management (`tree.delete()`, `parser.delete()`). Parsing and query APIs are identical to native.

### AST Mapping: Python ast → tree-sitter

The Python code uses `ast.parse()` which produces `ast.FunctionDef`, `ast.Call`, `ast.Name`, `ast.Import`, etc. tree-sitter-python produces a CST with named nodes. Key mappings:

| Python ast node | tree-sitter-python node type |
|---|---|
| `ast.FunctionDef` | `function_definition` |
| `ast.AsyncFunctionDef` | `function_definition` (with `async` keyword child) |
| `ast.Call` | `call` |
| `ast.Name` | `identifier` |
| `ast.Import` | `import_statement` |
| `ast.ImportFrom` | `import_from_statement` |
| `ast.Assign` | `assignment` |
| `ast.Return` | `return_statement` |
| `ast.If` | `if_statement` |
| `ast.For` | `for_statement` |
| `ast.While` | `while_statement` |
| `ast.Try` | `try_statement` |
| `ast.With` | `with_statement` |
| `ast.Attribute` | `attribute` |
| `ast.Subscript` | `subscript` |

Use `node.namedChildren` (not `node.children`) for AST-like traversal. tree-sitter includes whitespace/punctuation in `children` but not in `namedChildren`.

### tree-sitter Query Patterns

tree-sitter's S-expression query language can replace some of the manual AST walking:

```scheme
;; Find all function calls
(call function: (identifier) @fn-name)

;; Find subprocess.run() style calls
(call function: (attribute object: (identifier) @mod attribute: (identifier) @fn))

;; Find imports
(import_from_statement module_name: (dotted_name) @module)
```

### Skeleton → Tests → Implementation

**Skeleton:** `TreeSitterSetup` (singleton parser initialization), `PythonParser` class with `parse(content) → AST`, `ContextExtractor` with `extractFunctions(ast)`, `NameResolver` with `resolve(ast)`, `TypeAnalyzer` with `analyze(ast)` — all stubs.

**Tests:** Port parsing-related tests from `behavioral/test_behavioral_analyzer.py`. Create targeted tests: parse a Python file, verify function definitions are extracted, verify imports are found, verify call sites are identified.

**Implementation:** Build the parser layer bottom-up. tree-sitter setup → parse content → walk AST to extract functions → resolve names within scopes → basic type inference. The context extractor is the most complex — 818 lines of Python that extracts function-level "what does this function do" context.

---

## Stage 3B: Dataflow + Taint Engine

### What This Stage Delivers
Forward dataflow analysis, taint tracking, control flow graph construction, cross-function and cross-file analysis. The core security analysis engine.

### Module Mapping

| Python Source | TS Target | Lines | Notes |
|---|---|---|---|
| `core/static_analysis/taint/tracker.py` | `src/analysis/taint/tracker.ts` | 252 | Taint label propagation |
| `core/static_analysis/dataflow/forward_analysis.py` | `src/analysis/dataflow/forward-analysis.ts` | 717 | Main dataflow engine |
| `core/static_analysis/cfg/builder.py` | `src/analysis/cfg/builder.ts` | 439 | Control flow graph |
| `core/static_analysis/interprocedural/call_graph_analyzer.py` | `src/analysis/interprocedural/call-graph.ts` | 408 | Cross-function analysis |
| `core/static_analysis/interprocedural/cross_file_analyzer.py` | `src/analysis/interprocedural/cross-file.ts` | 190 | Cross-file patterns |

### Port Strategy

This is the hardest engineering work. The Python code uses its own `ast` module output as input to the dataflow engine. We've replaced the parser with tree-sitter in Stage 3A, so the dataflow engine's input format changes. Strategy:

1. **Define an intermediate representation** that both the tree-sitter parser output and the dataflow engine understand. The Python code implicitly uses `ast` node types as this IR. In TS, define explicit types: `FunctionContext`, `CallSite`, `DataFlowNode`, `TaintLabel`, etc.
2. **Port the taint tracker first** — it's the simplest (252 lines) and defines the taint label types the rest depends on.
3. **Port the CFG builder** — it constructs control flow from AST, needed by forward analysis.
4. **Port forward analysis** — the main dataflow engine (717 lines). Sources → propagation → sinks.
5. **Port interprocedural** — cross-function and cross-file last, as they layer on top.

### Sources and Sinks (from Python code)

The Python defines sources (where tainted data enters) and sinks (where it's dangerous). Read `forward_analysis.py` for the full lists. Key examples:

**Sources:** `os.environ`, `input()`, `sys.argv`, file reads, network responses
**Sinks:** `subprocess.run()`, `os.system()`, `exec()`, `eval()`, network sends, file writes

### Skeleton → Tests → Implementation

**Skeleton:** All classes/functions with type signatures, throwing `NotImplementedError`. Define the IR types.

**Tests:** Port from `behavioral/test_enhanced_behavioral.py` (226 lines). Create targeted dataflow tests: "given this Python code, the taint engine should flag variable X reaching sink Y."

**Implementation:** Follow the port strategy above — taint tracker → CFG → forward analysis → interprocedural. Each module is independently testable once its input types exist.

---

## Stage 3C: Behavioral + Trigger Analyzers

### What This Stage Delivers
The behavioral analyzer that orchestrates the Stage 3A/3B subsystems, and the trigger analyzer for description quality. After this stage, all non-LLM analyzers are functional.

### Module Mapping

| Python Source | TS Target | Lines | Notes |
|---|---|---|---|
| `core/analyzers/behavioral_analyzer.py` | `src/core/analyzers/behavioral.ts` | 663 | Orchestrates the analysis subsystem |
| `core/analyzers/trigger_analyzer.py` | `src/core/analyzers/trigger.ts` | 341 | Description quality analysis |
| `data/packs/core/python/trigger_checks.py` | `src/checks/trigger.ts` | 261 | Trigger check functions |

### Skeleton → Tests → Implementation

**Skeleton:** `BehavioralAnalyzer extends BaseAnalyzer` with `analyze(skill)` stub. `TriggerAnalyzer extends BaseAnalyzer` with `analyze(skill)` stub. Trigger check functions.

**Tests:** Port from `behavioral/test_behavioral_analyzer.py` (451 lines — the full file, beyond what was used in 3A). Trigger tests are self-contained — test skills with generic/stuffed descriptions.

**Implementation:** Behavioral analyzer wires together parser → context extraction → dataflow → taint → cross-file into the `analyze()` method. Trigger analyzer is simpler — regex and word frequency analysis on SKILL.md descriptions.

---

## Quality Gate

```
bun run format:check && bun run lint && bun run typecheck && bun run test
```

Phase 1 + Phase 2 tests must remain green throughout Phase 3.

<!-- === PROGRESS LOG === -->

# Progress Log

## Completed
- [x] (Phase 3, Turn 20) Stage 3A skeleton (compile green): added `src/analysis/parser/tree-sitter-setup.ts`, `src/analysis/parser/python-parser.ts`, `src/analysis/context-extractor.ts`, `src/analysis/semantic/name-resolver.ts`, `src/analysis/semantic/type-analyzer.ts` with parity-oriented interfaces and `Not implemented` stubs
- [x] (Phase 3, Turn 20) Stage 3A skeleton wiring: exported new analysis classes/types from `src/index.ts`
- [x] (Phase 3, Turn 20) Verification: `bun run verify` passes (format:check, lint, typecheck, test)
- [x] (Phase 3, Turn 21) Stage 3A tests (Red): ported parser/setup/context suites into `test/analysis/parser/tree-sitter-setup.test.ts`, `test/analysis/parser/python-parser.test.ts`, and `test/analysis/context-extractor.test.ts`
- [x] (Phase 3, Turn 21) Stage 3A Red coverage: added behavior assertions for parse success, import/function extraction, call-site capture, security/tool indicators, script context extraction, function-context extraction, and context serialization

## In Progress
- [ ] Stage 3A implementation (Green): implement `TreeSitterSetup`, `PythonParser`, and `ContextExtractor` to satisfy new Red suites

## Up Next
- [ ] Stage 3A: implement `SkillScriptContext.toDict()` parity structure and `ContextExtractor.extractContext()` parse-failure fallback path
- [ ] Stage 3A: implement `PythonParser.parse()/getFunctions()/hasSecurityIndicators()/getInferredTools()/getDetectedToolsList()` with tree-sitter-backed extraction
- [ ] Stage 3A: implement `TreeSitterSetup.initialize()/loadLanguage()/createParser()` with runtime/language caching and parser disposal
- [ ] Stage 3B skeleton: taint tracker, forward analysis, CFG builder, call-graph, cross-file modules
- [ ] Stage 3B tests (Red): port from `behavioral/test_enhanced_behavioral.py` and create targeted dataflow tests
- [ ] Stage 3B implementation (Green): taint tracker → CFG → forward analysis → interprocedural
- [ ] Stage 3C skeleton: behavioral analyzer, trigger analyzer, trigger check functions
- [ ] Stage 3C tests (Red): port from `behavioral/test_behavioral_analyzer.py` (full), trigger tests
- [ ] Stage 3C implementation (Green): behavioral analyzer orchestration + trigger analyzer

## Notes to Self
- YARA test suite is slow (~60s) — each test recompiles all 14 rules.
- D-007: Use `web-tree-sitter` (WASM), NOT native `tree-sitter`.
- D-022: Parser/context APIs are async-first for web-tree-sitter init and WASM loading.
- Stage 3A Red suites add 13 tests that currently fail on `Not implemented` stubs.
- Keep Phase 1 + Phase 2 tests green throughout Phase 3.

## Guardrails (written by orchestrator — do not modify)
<!-- orchestrator writes course corrections here -->
- STOP after completing all Phase 3 steps. Do NOT begin Phase 4.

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

## D-016: RuleLoader compiles Python-style inline regex flags (`(?i)`) into JS flags
Python signature YAML uses inline flag prefixes (for example `(?i)` in `DATA_EXFIL_HTTP_POST`). JS `RegExp` does not support those prefixes directly, so rule compilation now strips the inline prefix and maps it to JS flags before compiling. Multi-line full-content scanning also preserves original regex flags when adding global matching. This restores parity for case-insensitive signature rules without changing rule data files.

## D-017: Stage 2B extractor tests use in-repo ZIP/TAR fixture builders (no external archive CLI dependencies)
Added `test/helpers/archive-builders.ts` with minimal ZIP (store/deflate, symlink attrs) and TAR/TAR.GZ builders for Red tests. This avoids relying on platform tools like `zip`/`tar` binaries during Vitest runs and keeps archive fixtures deterministic across environments. Alternative considered: shelling out to system tools, rejected due portability and CI variability risk.

## D-018: ContentExtractor uses synchronous in-process ZIP/TAR parsing
Implemented archive extraction with a custom ZIP central-directory parser and TAR block parser in `content-extractor.ts` to preserve the existing synchronous analyzer API and avoid introducing additional async/decompression dependencies. This supports Stage 2B parity/test needs (ZIP store/deflate, TAR, TAR.GZ, traversal/symlink checks, nested extraction, Office entry scans). Alternatives considered: async `tar`/stream-based extraction or adding a ZIP library; both were rejected for now because they would require API shape changes or extra dependency surface during the core parity port.

## D-019: Homoglyph detection uses `confusables.remove()` normalization + context filters
The installed `confusables` package in this repo does not provide the `isConfusable`/`isDangerous` API assumed earlier in D-010. For Stage 2B, homoglyph detection is implemented by comparing each code-like non-ASCII line with `remove()`-normalized output, then applying policy-driven guards (`min_dangerous_lines`) plus math/docstring/string-literal context filters to reduce false positives. Alternative considered: introducing a new confusable-detection dependency, rejected to avoid dependency churn mid-phase.

## D-020: Static analyzer now applies known-test credential suppression pre-dedupe
Added static post-filtering for `hardcoded_secrets` findings whose snippets match `policy.credentials.known_test_values` before severity overrides and deduplication. This mirrors Python static analyzer behavior and prevents placeholder/test credentials from surfacing as real secret findings. Alternative considered: leave suppression to signature quality tuning only, rejected because Python already enforces explicit post-filtering.

## D-021: Pipeline execution-step parsing uses lightweight in-module shell tokenization (no new dependency)
For Stage 2C `PipelineAnalyzer._isExecutionStep`, implemented shell-like token splitting with a regex tokenizer + wrapper-prefix stripping (`sudo`, `env`, `time`, etc.) instead of adding a JS shlex dependency. This keeps parity with Python behavior needed by the compound fetch/execute tests while avoiding dependency expansion mid-phase. Alternative considered: introducing a full shell parser library, rejected due unnecessary dependency surface for the current parity scope.

## D-022: Stage 3 parser/context APIs are async-first around web-tree-sitter initialization
Stage 3A skeleton uses async method signatures for parser setup and parsing entry points (`TreeSitterSetup.initialize/loadLanguage/createParser`, `PythonParser.parse`, `ContextExtractor.extractContext/extractFunctionContexts`) so we can model `web-tree-sitter`'s required async startup and WASM grammar loading without later API churn. Alternative considered: preserving purely synchronous parser interfaces and hiding async setup internally, rejected because it would require unsafe global side effects or blocking patterns that are brittle in Bun/ESM.

<!-- === QUESTIONS LOG === -->

# Questions Log

Questions are written by the implementor. Answers are written by the orchestrator.
Orchestrator clears resolved Q&A periodically to keep this file focused.

## Open
<!-- No open questions -->

## Resolved
<!-- Phase 3 fresh start — see completed/phase-2/questions-log.md for prior Q&A -->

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
