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

# Phase 5: CLI + Parity Validation

CLI commands, help system, output formatters, configuration, exit codes. Then parity validation against the Python version. Depends on Phases 1-4 (full SDK must work).

---

## ACs/TCs from Epic

### From Flow 9: CLI Scan Command
- **AC-9.1** — `scan <path>` outputs findings (TC-9.1a, TC-9.1b)
- **AC-9.2** — Default human-readable output (TC-9.2a)
- **AC-9.3** — `--json` structured output (TC-9.3a, TC-9.3b)
- **AC-9.4** — `--sarif` SARIF v2.1 output (TC-9.4a)
- **AC-9.5** — `--markdown` report (TC-9.5a)
- **AC-9.6** — `--fail-on` severity threshold (TC-9.6a, TC-9.6b)

### From Flow 10: CLI Scan-All Command
- **AC-10.1** — `scan-all <dir>` discovers and scans (TC-10.1a, TC-10.1b)
- **AC-10.2** — Per-skill + cross-skill output (TC-10.2a)
- **AC-10.3** — Same format options (TC-10.3a)
- **AC-10.4** — `--fail-on` across all skills (TC-10.4a, TC-10.4b, TC-10.4c)

### From Flow 11: CLI Validate Command
- **AC-11.1** — `validate <path>` checks structure (TC-11.1a, TC-11.1b, TC-11.1c)
- **AC-11.2** — No security analyzers run (TC-11.2a)
- **AC-11.3** — `--json` validation output (TC-11.3a)

### From Flow 12: CLI Discovery and Help
- **AC-12.1** — No-args full help (TC-12.1a, TC-12.1b)
- **AC-12.2** — `--quickstart` minimal guide (TC-12.2a)
- **AC-12.3** — Command-specific help (TC-12.3a)
- **AC-12.4** — `--version` (TC-12.4a)
- **AC-12.5** — Clean output, no pager/color/interactive (TC-12.5a)

### From Flow 13: CLI Configuration
- **AC-13.1** — `SKILL_SCANNER_*` env vars (TC-13.1a, TC-13.1b)
- **AC-13.2** — CLI flags override env (TC-13.2a)
- **AC-13.3** — `--policy <preset>` (TC-13.3a)
- **AC-13.4** — `--policy-file <path>` (TC-13.4a)
- **AC-13.5** — `--custom-rules <path>` (TC-13.5a)
- **AC-13.6** — Analyzer enable flags (TC-13.6a)

### From Flow 14: Parity Contract
- **AC-14.1** — YARA rule parity (TC-14.1a)
- **AC-14.2** — Signature rule parity (TC-14.2a)
- **AC-14.3** — End-to-end parity (TC-14.3a, TC-14.3b, TC-14.3c)
- **AC-14.4** — Preset equivalence (TC-14.4a)
- **AC-14.5** — Ported test suite passes (TC-14.5a)

---

## Stage 5A: Output Formatters

### What This Stage Delivers
All output formatters — JSON, SARIF, Markdown, human-readable table. These are CLI-only (not part of the SDK). After this stage, scan results can be formatted in all required output modes.

### Module Mapping

| Python Source | TS Target | Lines | Notes |
|---|---|---|---|
| `core/reporters/json_reporter.py` | `src/output/json-formatter.ts` | 65 | Simplest — JSON.stringify with formatting |
| `core/reporters/markdown_reporter.py` | `src/output/markdown-formatter.ts` | 350 | Markdown table + details |
| `core/reporters/sarif_reporter.py` | `src/output/sarif-formatter.ts` | 237 | SARIF v2.1.0 schema |
| `core/reporters/table_reporter.py` | `src/output/table-formatter.ts` | 213 | Human-readable summary |
| (skip) `core/reporters/html_reporter.py` | — | 477 | Out of scope |

### ccs-cloner Pattern

Follow ccs-cloner's `output/clone-result-formatter.ts` pattern:
- Formatters are pure functions: `format(result, options) → string`
- JSON formatter handles both `ScanResult` (single) and `Report` (multi-skill)
- `--json` flag means no color, no decoration, just the JSON
- Human formatter is the default — table with severity counts and finding summary

### SARIF Notes

SARIF v2.1.0 is a JSON schema for static analysis results. Read `sarif_reporter.py` for the structure. Key elements: `$schema`, `version`, `runs[]` with `tool`, `results[]`, `artifacts[]`. GitHub Code Scanning consumes SARIF directly.

### Skeleton → Tests → Implementation

**Skeleton:** Four formatter functions with stubs.

**Tests:** Port from `test_reporters.py` (241 lines). Tests verify output shape — JSON parses correctly, SARIF validates against schema, markdown has expected sections, table has expected columns.

**Implementation:** JSON is trivial (serialize ScanResult/Report). Table is string formatting. Markdown is template interpolation. SARIF requires conforming to the schema — port from Python carefully.

---

## Stage 5B: CLI

### What This Stage Delivers
The command-line interface — `scan`, `scan-all`, `validate` commands, help system, configuration, exit codes. This is largely a **rewrite** using citty/c12 rather than a port of the argparse-based Python CLI.

### Module Mapping

| Python Source | TS Target | Lines | Notes |
|---|---|---|---|
| `cli/cli.py` | **Rewrite as ccs-cloner pattern:** | 873 | |
| | `src/cli.ts` | — | Thin shell: intercept no-args/help, hand to citty |
| | `src/cli/normalize-args.ts` | — | Arg preprocessing |
| | `src/commands/main-command.ts` | — | Root command, help, version, quickstart |
| | `src/commands/scan-command.ts` | — | `scan <path>` command |
| | `src/commands/scan-all-command.ts` | — | `scan-all <dir>` command |
| | `src/commands/validate-command.ts` | — | `validate <path>` command |
| | `src/config/configuration-loader.ts` | — | c12 config loading |
| | `src/config/configuration-schema.ts` | — | Zod validation schema |
| | `src/config/default-configuration.ts` | — | Defaults + env var reading |

### ccs-cloner Patterns to Follow

Read these files from ccs-cloner as the template:

- `src/cli.ts` — Custom help preprocessing, normalize args, hand to citty. ~30 lines.
- `src/commands/main-command.ts` — `showHelp()` custom function that bypasses citty's default. Shows commands, flags, presets, env vars, examples in one screen.
- `src/commands/clone-command.ts` — Command definition pattern: `defineCommand({ meta, args, run })`. The `run` function parses args → maps to SDK options → calls SDK → formats output → sets exit code.
- `src/config/configuration-loader.ts` — c12 loader with env/file/CLI precedence.
- `src/config/configuration-schema.ts` — Zod schema that validates the merged config.

### Configuration System

Use c12 for config loading with `SKILL_SCANNER_*` env var prefix:

```
CLI flags > Environment variables > Config file > Defaults
```

Complete env var mapping (AC-13.1 requires every config option to have an env var):

| Env Var | CLI Flag | Default | Notes |
|---|---|---|---|
| `SKILL_SCANNER_POLICY` | `--policy` | `balanced` | Preset name: strict/balanced/permissive |
| `SKILL_SCANNER_POLICY_FILE` | `--policy-file` | — | Path to custom YAML policy |
| `SKILL_SCANNER_CUSTOM_RULES` | `--custom-rules` | — | Path to additional YARA/signature rules |
| `SKILL_SCANNER_FAIL_ON` | `--fail-on` | — | Severity threshold: critical/high/medium/low/info |
| `SKILL_SCANNER_FORMAT` | `--json` / `--sarif` / `--markdown` | human | Output format |
| `SKILL_SCANNER_USE_LLM` | `--use-llm` | `false` | Enable LLM analyzer |
| `SKILL_SCANNER_USE_BEHAVIORAL` | `--use-behavioral` | `false` | Enable behavioral analyzer |
| `SKILL_SCANNER_USE_TRIGGER` | `--use-trigger` | `false` | Enable trigger analyzer |
| `SKILL_SCANNER_USE_VIRUSTOTAL` | `--use-virustotal` | `false` | Enable VirusTotal analyzer |
| `SKILL_SCANNER_LLM_PROVIDER` | `--llm-provider` | — | openai/anthropic/ollama |
| `SKILL_SCANNER_LLM_API_KEY` | `--llm-api-key` | — | API key for LLM provider |
| `SKILL_SCANNER_LLM_MODEL` | `--llm-model` | — | Model name |
| `SKILL_SCANNER_VIRUSTOTAL_API_KEY` | `--virustotal-api-key` | — | VirusTotal API key |
| `SKILL_SCANNER_RECURSIVE` | `--recursive` | `false` | Recursive directory scan |
| `SKILL_SCANNER_CHECK_OVERLAP` | `--check-overlap` | `false` | Cross-skill overlap detection |
| `SKILL_SCANNER_LENIENT` | `--lenient` | `false` | Lenient SKILL.md parsing |
| `SKILL_SCANNER_VERBOSE` | `--verbose` / `-v` | `false` | Verbose output |

### Exit Code Logic

From epic data contracts:

| Command | Exit 0 | Exit 1 | Exit 2 |
|---|---|---|---|
| `scan` | No `--fail-on`, or findings below threshold | Findings at/above `--fail-on` threshold | Scan error |
| `scan-all` | Same as scan, across all skills | Any skill has findings at/above threshold | Scan error |
| `validate` | Valid structure | Invalid structure | — |

### Help Text

**No-args (`skill-scanner-ts`):** Full help — all commands, all flags, all presets, env vars, examples. One invocation, full surface. No pager. Agent reads this once and knows everything.

**`--quickstart`:** Under 1,500 characters. Three things: scan a skill, read output, gate CI.

**`<command> --help`:** Command-specific flags and usage.

### Skeleton → Tests → Implementation

**Skeleton:** CLI entry, command definitions with stubs, config loader with stubs.

**Tests:** Port relevant parts of `test_cli_formats.py` (421), `test_cli_custom_rules.py`. Test command output shapes, exit codes, flag parsing, env var precedence. Test help output contains expected sections.

**Implementation:** Config system first (c12 + zod). Then commands one at a time: scan → scan-all → validate. Then help system. Each command is thin: parse args → build SDK config → call SDK → format output → exit code.

---

## Stage 5C: Parity Validation

### What This Stage Delivers
Validation that the TS port matches the Python original's detection behavior. Shared test fixtures, comparison tooling, and the ported Python test suite running in Vitest.

### Parity Contract (from Epic Section 14)

For a given skill and policy preset, Python and TypeScript produce equivalent findings. Equivalence = same set of `(ruleId, severity, category, filePath, lineNumber)` tuples after:

- Normalizing file paths to relative, forward-slash
- Sorting tuples by `(ruleId, category, filePath ?? "", lineNumber ?? 0)`
- Allowing divergence in: `id`, `snippet`, `analyzer` name, `metadata`, timing, error wording

### Test Fixtures

Copy from Python repo:
- `evals/test_skills/safe/simple-formatter/` → `test/fixtures/skills/parity/safe/simple-formatter/`
- `evals/test_skills/malicious/exfiltrator/` → `test/fixtures/skills/parity/malicious/exfiltrator/`
- `evals/test_skills/malicious/prompt-injection/` → `test/fixtures/skills/parity/malicious/prompt-injection/`
- (any additional malicious fixtures) → `test/fixtures/skills/parity/malicious/*/`

### Comparison Tooling

Build a small parity test utility:

```typescript
function compareScanResults(python: NormalizedTuple[], typescript: NormalizedTuple[]): ParityResult {
  // Sort both, compare element-by-element
  // Report: matches, missing from TS, extra in TS
}
```

Run the Python scanner on the fixture skills, capture output as JSON baseline files. TS parity tests load the baselines and compare against TS scanner output.

### Remaining Test Ports

These test files cover cross-cutting behavior, bug fixes, and edge cases:

| Python Test | Lines | Coverage |
|---|---|---|
| `test_e2e.py` | 325 | End-to-end scan flows |
| `test_bug_fixes.py` | 486 | Regression tests for specific bugs |
| `test_issue_fixes.py` | 444 | More regression tests |
| `test_robustness_features.py` | 589 | Edge cases, error handling |
| `test_cli_tui_api_fixes.py` | 571 | CLI-specific fixes (skip TUI/API parts) |

### Skeleton → Tests → Implementation

**Skeleton:** Parity comparison utility.

**Tests:** Parity tests that load Python baseline JSON + run TS scanner on same fixtures. Plus the remaining bug fix / robustness test ports.

**Implementation:** Fix any divergences found by parity tests. This stage is iterative — run parity, find gaps, fix, repeat.

---

## Quality Gate

Full verify chain:
```
bun run format:check && bun run lint && bun run typecheck && bun run test
```

All tests from all phases must pass. After Stage 5C, the project is feature-complete and parity-validated.

### Final Verification
- `skill-scanner-ts scan test/fixtures/skills/parity/malicious/exfiltrator` produces findings
- `skill-scanner-ts scan test/fixtures/skills/parity/safe/simple-formatter` produces no findings
- `skill-scanner-ts scan --json ...` produces valid JSON matching ScanResult shape
- `skill-scanner-ts` (no args) displays full help
- `skill-scanner-ts --quickstart` displays brief guide under 1,500 chars
- Exit codes match spec for `--fail-on` thresholds

<!-- === PROGRESS LOG === -->

# Progress Log

## Completed
<!-- Phase 5 fresh start — see completed/phase-4/ for prior progress -->

## In Progress
- [ ] Stage 5A skeleton: output formatter stubs (JSON, SARIF, markdown, table)

## Up Next
- [ ] Stage 5A skeleton (compile green): create `src/output/` formatter modules with stubs
- [ ] Stage 5A tests (Red): port from `test_reporters.py` — output shape, JSON validity, SARIF schema, markdown sections
- [ ] Stage 5A implementation (Green): JSON (trivial), table (string formatting), markdown (template), SARIF (v2.1.0 schema)
- [ ] Stage 5B skeleton: CLI entry, commands, config system (citty + c12 + Zod)
- [ ] Stage 5B tests (Red): port from `test_cli_formats.py`, `test_cli_custom_rules.py` — command output, exit codes, flag parsing, env vars
- [ ] Stage 5B implementation (Green): config system (c12 + Zod), scan command, scan-all command, validate command, help system
- [ ] Stage 5C skeleton: parity comparison utility
- [ ] Stage 5C tests (Red): parity fixtures, remaining test ports (e2e, bug fixes, robustness)
- [ ] Stage 5C implementation (Green): fix any divergences found by parity tests

## Notes to Self
- IMPORTANT: User wants clean SDK with thin CLI mapped to it (ccs-cloner pattern)
- src/index.ts exports everything, src/cli.ts is a thin shell using citty
- Commands are: arg parsing → SDK call → format output → exit code
- Formatters are pure functions: format(result, options) → string
- Follow ccs-cloner patterns for CLI structure
- c12 for config loading with SKILL_SCANNER_* env var prefix
- CLI flags > Environment variables > Config file > Defaults
- Keep Phase 1–4 tests green throughout Phase 5

## Guardrails (written by orchestrator — do not modify)
<!-- orchestrator writes course corrections here -->
- STOP after completing all Phase 5 steps. This is the FINAL phase.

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

## D-027: Stage 4A structured output uses AI SDK `Output.object` with `jsonSchema(...)` wrapper for runtime JSON schema files
LLM response schema is loaded from `src/data/prompts/llm_response_schema.json`, then runtime AITech enums are injected from taxonomy before request-time use. AI SDK v6 `Output.object()` expects a `FlexibleSchema`, so raw JSON schema objects are wrapped via `jsonSchema(...)` rather than converting to static Zod definitions. This preserves Python-style data-driven schema loading while staying on the v6 structured-output path. Alternative considered: rewriting schema as hardcoded Zod, rejected because it would duplicate/fragment the prompt data contract and complicate runtime taxonomy overrides.

## D-028: Stage 4B meta analyzer keeps sync-safe fallback for `analyzeWithFindings` until async LLM path is fully ported
Implemented `MetaAnalysisResult` conversions, context-budgeting, JSON parsing helpers, and `applyMetaAnalysisToResults` now, but left `MetaAnalyzer.analyzeWithFindings()` on a deterministic preservation fallback (returns original findings as validated with `risk_level: UNKNOWN`) and `_makeLlmRequest()` explicitly unimplemented. This keeps current Stage 4B suites and full verify green without introducing a partial/fragile async LLM orchestration path mid-slice. Alternative considered: porting full meta async request/retry/follow-up flow in this turn, rejected to avoid mixing large unfinished network/provider behavior into the same green step.

## D-029: Stage 4B meta analyzer now uses direct AI SDK `generateText` + ProviderConfig model adapter for async request flow
Completed `MetaAnalyzer` runtime path (`analyzeWithFindings`, `_makeLlmRequest`, `_coverRemainingFindings`) with two-pass classification and retry/backoff semantics while preserving parser fallback behavior. Requests are issued via AI SDK `generateText` using `ProviderConfig.getModel(...)` so meta provider routing stays aligned with the Stage 4A adapter without introducing a second request-handler abstraction layer. Alternative considered: reusing `LLMRequestHandler` directly; rejected here to keep meta prompt/response semantics and retry criteria tightly scoped to the Python meta-analyzer behavior.

## D-030: Stage 4B cloud analyzer sync entrypoints remain fire-and-return wrappers until orchestrator async wiring lands
`AIDefenseAnalyzer.analyze()` is implemented as a sync-compatible wrapper (`void analyzeAsync(skill); return []`) even though real cloud work runs in `analyzeAsync()`. This mirrors current TS LLM/meta analyzer patterns and avoids cross-cutting analyzer-interface changes before Stage 4C orchestrator wiring is ported. Alternative considered: changing `analyze()` to return a Promise directly for cloud analyzers; rejected for now to avoid mixed callsite behavior before scanner orchestration is fully migrated.

## D-031: AlignmentLLMClient treats empty API keys as missing for non-Bedrock models
Updated `AlignmentLLMClient` constructor validation to reject empty/whitespace API keys (not just `null`) unless the model is Bedrock, matching Python's truthiness check (`if not self._api_key and not bedrock`). This closes a parity gap where `SKILL_SCANNER_LLM_API_KEY=""` previously bypassed validation in TS. Alternative considered: allowing empty strings and relying on provider-side auth errors, rejected because Python fails fast at initialization.

## D-032: Stage 4C scanner/factory skeleton is async-first with Python-parity snake_case wrappers
`src/core/scanner.ts` and `src/core/analyzer-factory.ts` were scaffolded with async-oriented public scan entry points (`scanSkill`, `scanDirectory`) and full snake_case aliases (`scan_skill`, `scan_directory`, `build_core_analyzers`, etc.) while orchestration internals remain explicit `new Error("Not implemented")` stubs for the Red phase. This keeps compatibility with existing async analyzer implementations (`analyzeAsync` paths for LLM/meta/cloud) and reduces churn when porting Python tests that reference snake_case helper names. Alternative considered: keeping scanner APIs synchronous in skeleton and adding async methods later, rejected to avoid API churn during Stage 4C implementation.

## D-033: Stage 4C scanner orchestrator dispatches analyzers through async-first runtime hooks while preserving BaseAnalyzer sync compatibility
Implemented scanner execution to prefer analyzer-specific async hooks when present (`analyzeAsync` for LLM/cloud analyzers, `analyzeWithFindings` for meta analyzer) and fall back to the existing `analyze()` contract for sync analyzers. This closes the known gap where some TS analyzers intentionally expose sync wrappers that return `[]` while real work is async. Alternative considered: making `BaseAnalyzer.analyze` fully async and refactoring all analyzers/callers, rejected for Phase 4 to avoid a cross-phase API break and unnecessary churn in stable analyzers/tests.

<!-- === QUESTIONS LOG === -->

# Questions Log

Questions are written by the implementor. Answers are written by the orchestrator.
Orchestrator clears resolved Q&A periodically to keep this file focused.

## Open
<!-- No open questions -->

## Resolved
<!-- Phase 5 fresh start — see completed/phase-4/questions-log.md for prior Q&A -->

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
