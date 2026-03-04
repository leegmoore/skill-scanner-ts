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

# Phase 4: LLM Analyzer + Scanner Orchestrator

LLM-as-a-Judge analyzer, meta-analyzer, and the SkillScanner orchestrator that wires everything together. Two-phase execution, enrichment pipeline, deduplication, content-only path, directory scan, cross-skill analysis, report aggregation. Depends on Phases 1-3.

---

## ACs/TCs from Epic

### From Flow 7: LLM-as-a-Judge
- **AC-7.1** — Anti-injection prompt building (TC-7.1a, TC-7.1b)
- **AC-7.2** — Structured response parsing (TC-7.2a, TC-7.2b)
- **AC-7.3** — Budget gating (TC-7.3a)
- **AC-7.4** — Consensus mode (TC-7.4a, TC-7.4b)
- **AC-7.5** — Meta-analyzer cross-engine correlation (TC-7.5a)
- **AC-7.6** — Multiple LLM providers (TC-7.6a, TC-7.6b, TC-7.6c)

### From Flow 1: SDK Orchestration
- **AC-1.7** — LLM enrichment from static phase (TC-1.7a)

### From Flow 3: Directory Scan
- **AC-3.1** — Directory discovery and scan (TC-3.1a, TC-3.1b, TC-3.1c, TC-3.1d)
- **AC-3.2** — Cross-skill analysis (TC-3.2a, TC-3.2b)
- **AC-3.3** — Aggregated report (TC-3.3a, TC-3.3b)

---

## Stage 4A: LLM Analyzer

### What This Stage Delivers
Prompt building with anti-injection protections, LLM response parsing, provider integration via Vercel AI SDK, consensus mode, budget gating. After this stage, the LLM analyzer can send skills to an LLM and get structured findings back.

### Module Mapping

| Python Source | TS Target | Lines | Notes |
|---|---|---|---|
| `core/analyzers/llm_prompt_builder.py` | `src/core/analyzers/llm/prompt-builder.ts` | 380 | Prompt construction |
| `core/analyzers/llm_response_parser.py` | `src/core/analyzers/llm/response-parser.ts` | 83 | JSON response parsing |
| `core/analyzers/llm_request_handler.py` | `src/core/analyzers/llm/request-handler.ts` | 338 | API calls, retries |
| `core/analyzers/llm_provider_config.py` | `src/core/analyzers/llm/provider-config.ts` | 272 | **Rewrite** — replace LiteLLM with Vercel AI SDK |
| `core/analyzers/llm_analyzer.py` | `src/core/analyzers/llm/analyzer.ts` | 707 | Main LLM analyzer |
| `data/prompts/*.md` + `*.json` | `src/data/prompts/` | — | Already copied in Phase 1 |

### Library Substitution: LiteLLM → Vercel AI SDK

This is the biggest divergence from the Python code. Python uses LiteLLM for 100+ provider abstraction. In TS, use Vercel AI SDK v6:

```typescript
import { generateText, Output } from "ai";
import { openai } from "@ai-sdk/openai";
import { anthropic } from "@ai-sdk/anthropic";
import { createOllama } from "ollama-ai-provider-v2";
```

Key API mapping:
- Python `litellm.completion(model, messages)` → `generateText({ model, prompt, output: Output.object({ schema }) })`
- **Note:** `generateObject()` is deprecated in AI SDK v6. Use `generateText` with `Output.object()` instead — same structured output, unified API that also supports tool calling in the same loop.
- Provider switching is model string: `openai("gpt-4o")`, `anthropic("claude-sonnet-4-20250514")`, `createOllama()("llama3")`.

The `provider-config.ts` module maps `SkillScannerConfig.llmProvider` + `llmModel` to the appropriate AI SDK model instance.

### Prompt Builder Notes

The Python prompt builder uses randomized delimiters and untrusted content markers. Read `llm_prompt_builder.py` carefully — the anti-injection patterns are security-critical and must be ported exactly. The prompt templates in `data/prompts/` are loaded and interpolated at runtime.

### Skeleton → Tests → Implementation

**Skeleton:** LLM sub-module structure. `PromptBuilder` with `buildPrompt(skill, enrichment)` stub. `ResponseParser` with `parse(response)` stub. `RequestHandler` with `send(prompt, config)` stub. `LLMAnalyzer extends BaseAnalyzer` with `analyze(skill)` stub. `ProviderConfig` with `getModel(config)` stub.

**Tests:** Port from `test_llm_analyzer.py` (773 lines), `test_llm_request_handler.py`. Mock the AI SDK calls — tests should not make real LLM requests. Test prompt building (verify delimiters, untrusted markers), response parsing (valid JSON, malformed JSON, empty response), budget gating (oversized content), consensus (majority agreement).

**Implementation:** Port prompt builder and response parser first (deterministic, no network). Then provider config (thin adapter). Then request handler (with mocked AI SDK). Then the analyzer orchestration (consensus, budget, error handling).

---

## Stage 4B: Meta + Cross-Skill + Cloud Analyzers

### What This Stage Delivers
Meta-analyzer for cross-engine finding correlation, cross-skill analysis for multi-skill attack patterns, and the optional cloud analyzers (VirusTotal, AI Defense).

### Module Mapping

| Python Source | TS Target | Lines | Notes |
|---|---|---|---|
| `core/analyzers/meta_analyzer.py` | `src/core/analyzers/meta.ts` | 1,101 | Largest analyzer — correlation, dedup, prioritization |
| `core/analyzers/cross_skill_scanner.py` | `src/core/analyzers/cross-skill.ts` | 490 | Description overlap, complementary patterns |
| `core/analyzers/virustotal_analyzer.py` | `src/core/analyzers/virustotal.ts` | 463 | Hash/upload checks |
| `core/analyzers/aidefense_analyzer.py` | `src/core/analyzers/aidefense.ts` | 881 | Cisco cloud API (optional) |
| `core/analyzers/behavioral/alignment/*` | `src/core/analyzers/alignment/*` | ~1,500 | LLM alignment sub-system |

### Meta-Analyzer Notes

The meta-analyzer at 1,101 lines is the second-largest file. It does:
1. Cross-engine correlation (same file flagged by static + LLM)
2. False positive filtering
3. Finding prioritization
4. Attack pattern grouping
5. Deduplication across analyzers

Read `meta_analyzer.py` to understand the correlation logic before porting. It depends on findings from multiple analyzers, so it runs after all others.

### Cross-Skill Scanner Notes

Jaccard similarity for description overlap detection. Complementary pattern detection (collector in skill A + exfiltrator in skill B). Read `cross_skill_scanner.py` — the Jaccard implementation and the complementary pattern lists are the key logic.

### Skeleton → Tests → Implementation

**Skeleton:** All analyzer classes extending BaseAnalyzer with stubs.

**Tests:** Port from `test_meta_analyzer.py` (583), `test_cross_skill_scanner.py` (264), `test_virustotal_analyzer.py` (267). Mock HTTP calls for VirusTotal/AI Defense.

**Implementation:** Meta-analyzer is the most complex — port the correlation logic carefully. Cross-skill is algorithmic (Jaccard, pattern matching). VirusTotal/AI Defense are HTTP client wrappers — straightforward with `fetch()`.

---

## Stage 4C: Scanner Orchestrator

### What This Stage Delivers
The `SkillScanner` class — the main SDK entry point. Two-phase execution, enrichment pipeline, analyzer factory, deduplication, content-only path, directory scan, report aggregation. After this stage, the full SDK works.

### Module Mapping

| Python Source | TS Target | Lines | Notes |
|---|---|---|---|
| `core/scanner.py` | `src/core/scanner.ts` | 923 | Main orchestrator |
| `core/analyzer_factory.py` | `src/core/analyzer-factory.ts` | ~200 | Analyzer construction |

### Two-Phase Execution

Read `scanner.py` for the execution flow:

1. Load skill (via SkillLoader from Phase 1)
2. Build analyzer list (via AnalyzerFactory)
3. **Phase 1:** Run non-LLM analyzers (static, pipeline, behavioral, trigger, bytecode)
4. Collect enrichment context: unreferenced scripts, magic mismatches, high-severity findings
5. **Phase 2:** Run LLM analyzers with enrichment context
6. Run meta-analyzer across all findings
7. Deduplicate findings, apply severity overrides from policy
8. Compute analyzability score
9. Build ScanResult

For directory scan: discover skill subdirectories, scan each, run cross-skill analysis, build Report.

For content-only: construct a virtual Skill from content strings, skip filesystem-dependent analyzers.

### Skeleton → Tests → Implementation

**Skeleton:** `SkillScanner` class with `scanSkill(pathOrContent)`, `scanDirectory(path)` stubs. `AnalyzerFactory` with `buildCoreAnalyzers(config)`, `buildOptionalAnalyzers(config)` stubs.

**Tests:** Port from `test_scanner.py` (638), `test_integration.py` (262), `test_policy_integration.py` (549), `test_static_policy_integration.py` (226). These are integration-level tests — they exercise the full pipeline. Mock LLM/network calls but use real analyzers.

**Implementation:** Wire everything together. The scanner is mostly orchestration — calling analyzers in order, collecting results, deduplicating. The complexity is in the enrichment pipeline and the content-only branching.

---

## Quality Gate

```
bun run format:check && bun run lint && bun run typecheck && bun run test
```

All Phase 1-3 tests must remain green. After Stage 4C, the full SDK is functional — `SkillScanner.scanSkill()` works end-to-end.

<!-- === PROGRESS LOG === -->

# Progress Log

## Completed
<!-- Phase 4 fresh start — see completed/phase-3/ for prior progress -->

## In Progress
- [ ] Stage 4A skeleton: LLM sub-module structure (prompt-builder, response-parser, request-handler, provider-config, analyzer)

## Up Next
- [ ] Stage 4A skeleton (compile green): create `src/core/analyzers/llm/` sub-modules with stubs
- [ ] Stage 4A tests (Red): port from `test_llm_analyzer.py`, `test_llm_request_handler.py` with mocked AI SDK
- [ ] Stage 4A implementation (Green): prompt builder, response parser, provider config, request handler, LLM analyzer
- [ ] Stage 4B skeleton: meta-analyzer, cross-skill, virustotal, aidefense, alignment modules
- [ ] Stage 4B tests (Red): port from `test_meta_analyzer.py`, `test_cross_skill_scanner.py`, `test_virustotal_analyzer.py`
- [ ] Stage 4B implementation (Green): meta-analyzer correlation, cross-skill Jaccard/patterns, cloud analyzers
- [ ] Stage 4C skeleton: SkillScanner orchestrator, AnalyzerFactory
- [ ] Stage 4C tests (Red): port from `test_scanner.py`, `test_integration.py`, `test_policy_integration.py`
- [ ] Stage 4C implementation (Green): two-phase execution, enrichment pipeline, directory scan, content-only path

## Notes to Self
- D-004: LLM abstraction uses Vercel AI SDK v6+ with `generateText` + `Output.object()` (not deprecated `generateObject()`)
- D-009: Use `ollama-ai-provider-v2` (not v1) for Ollama support
- Prompt builder anti-injection patterns are security-critical — port exactly from Python
- Mock all AI SDK calls in tests — no real LLM requests
- Meta-analyzer (1,101 lines) is the second-largest file — read carefully before porting
- Keep Phase 1 + Phase 2 + Phase 3 tests green throughout Phase 4

## Guardrails (written by orchestrator — do not modify)
<!-- orchestrator writes course corrections here -->
- STOP after completing all Phase 4 steps. Do NOT begin Phase 5.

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

## D-023: Stage 3A parser treats any tree-sitter syntax-error tree as parse failure
`PythonParser.parse()` now returns `false` whenever tree-sitter produces a tree whose root has errors (`rootNode.hasError`), instead of trying to salvage partial CST output. This preserves Python parity with `ast.parse()` semantics used by downstream analyzer code paths (parseable script required before context extraction). Alternative considered: best-effort extraction from error-tolerant trees, rejected for Stage 3 parity because it would diverge from Python behavior and make parse-failure tests nondeterministic.

## D-024: Stage 3B introduces a shared analysis IR module as the contract between parser output and dataflow/interprocedural layers
Added `src/analysis/ir.ts` with explicit types (`FunctionContext`, `CallSite`, `DataFlowNode`, taint labels, source ranges, flow operations) and wired Stage 3B skeleton modules to this contract. This replaces Python's implicit `ast`-node coupling with typed TS interfaces so dataflow/taint/interprocedural ports can evolve independently from tree-sitter node traversal details. Alternative considered: passing raw parser/CST nodes directly through all Stage 3B modules, rejected because it would tightly couple every analyzer layer to tree-sitter-specific node shape and make parity-driven tests brittle.

## D-025: Stage 3B call-graph extraction is line/regex-based with late import resolution
Implemented `CallGraphAnalyzer` using deterministic line/regex parsing for function defs, imports, and in-function call sites rather than adding another AST walk layer. Import resolution is recomputed in `buildCallGraph()` (after all `addFile()` calls) so cross-file links are not sensitive to file-add order. Alternative considered: re-parsing each file with tree-sitter for full interprocedural extraction, rejected for Stage 3B scope because the current Red/Green coverage needs lighter-weight call-edge extraction and order-independent import mapping first.

## D-026: Stage 3C behavioral analyzer remains synchronous with internal Python-context heuristics
`BaseAnalyzer` contract is synchronous (`analyze(skill): Finding[]`) while Stage 3A parser/context APIs are async-first (`web-tree-sitter` init/WASM load). For Stage 3C we implemented `BehavioralAnalyzer` as a synchronous orchestrator using internal regex/line-based Python context extraction, plus existing synchronous bash taint and cross-file correlation modules, to preserve analyzer interface stability and keep full verify green. Alternative considered: making analyzer APIs async or adding blocking async bridges for tree-sitter calls; rejected for this phase to avoid cross-cutting API churn and brittle runtime behavior.

<!-- === QUESTIONS LOG === -->

# Questions Log

Questions are written by the implementor. Answers are written by the orchestrator.
Orchestrator clears resolved Q&A periodically to keep this file focused.

## Open
<!-- No open questions -->

## Resolved
<!-- Phase 4 fresh start — see completed/phase-3/questions-log.md for prior Q&A -->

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
