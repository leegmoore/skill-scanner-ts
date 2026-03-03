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

# Phase 1: Foundation

Types, models, errors, skill loader, policy engine, rule system, threat taxonomy, project scaffolding. Everything downstream depends on this phase.

---

## ACs/TCs from Epic

### From Flow 1: SDK Single Skill Scan
- **AC-1.1** — SkillScanner class accepts policy and analyzer config (TC-1.1a, TC-1.1b, TC-1.1c)
- **AC-1.2** — `scanSkill(path)` accepts path, returns ScanResult (TC-1.2a, TC-1.2b, TC-1.2c, TC-1.2d)
- **AC-1.3** — Finding shape: severity, category, title, description, ruleId, location (TC-1.3a, TC-1.3b, TC-1.3c, TC-1.3d)
- **AC-1.4** — ScanResult metadata: analyzers used/failed, duration, analyzability, timestamp (TC-1.4a, TC-1.4b)
- **AC-1.5** — Default scan requires no API keys (TC-1.5a)

### From Flow 2: SDK Content-Only Scan
- **AC-2.1** — Accept skill content as strings (TC-2.1a, TC-2.1b, TC-2.1c)
- **AC-2.2** — Result shape parity with filesystem scan (TC-2.2a)

### From Flow 8: Policy Engine
- **AC-8.1** — Three presets: strict, balanced, permissive (TC-8.1a, TC-8.1b)
- **AC-8.2** — Custom YAML policy with deep merge (TC-8.2a, TC-8.2b)
- **AC-8.3** — Per-rule disable (TC-8.3a)
- **AC-8.4** — Severity overrides per rule (TC-8.4a)
- **AC-8.5** — Custom YARA rules directory (TC-8.5a)
- **AC-8.6** — Custom signature rules directory (TC-8.6a)
- **AC-8.7** — Policy subsections control analyzer behavior (TC-8.7a, TC-8.7b, TC-8.7c)

### Data Contracts (from Epic)
- `SkillScannerConfig`, `ScanSkillOptions`, `ScanDirectoryOptions`, `SkillContent`
- `Finding`, `Severity`, `ThreatCategory`, `ScanResult`, `Report`
- `SkillScannerError`, `SkillLoadError`, `SkillAnalysisError`, `SkillValidationError`, `ConfigurationError`

---

## Stage 1A: Project Setup + Core Types

### What This Stage Delivers
Project scaffolding and all core type definitions. After this stage, every downstream module has types to import. Nothing is implemented — just shapes that compile.

### Project Scaffolding

Follow ccs-cloner patterns exactly:
- `package.json` — `"type": "module"`, `"main"` for SDK, `"bin"` for CLI, dual entry points. Dependencies: `citty`, `c12`, `zod`, `consola`, `pathe`, `yaml`, `gray-matter`, `@litko/yara-x`. Dev: `@biomejs/biome`, `typescript`, `vitest`.
- `tsconfig.json` — Match ccs-cloner: `target: ESNext`, `module: ESNext`, `moduleResolution: bundler`, `strict: true`, full strict flags.
- `biome.json` — Copy from ccs-cloner, adjust globals/overrides.
- `vitest.config.ts` — Standard Vitest setup.
- Scripts: `format`, `format:check`, `lint`, `typecheck`, `test`, `build`, `verify` (all gates chained).

### Directory Structure

```
src/
├── index.ts                     # SDK public exports
├── cli.ts                       # CLI entry (Phase 5)
├── types/
│   ├── models.ts                # Severity, ThreatCategory, Finding, ScanResult, Report, etc.
│   ├── skill.ts                 # SkillManifest, SkillFile, Skill
│   ├── config.ts                # SkillScannerConfig, ScanSkillOptions, etc.
│   └── index.ts                 # Re-exports
├── errors/
│   └── index.ts                 # Error hierarchy
├── core/
│   ├── loader.ts                # SkillLoader
│   ├── validator.ts             # Structural validation
│   ├── scanner.ts               # SkillScanner orchestrator (Phase 4)
│   ├── analyzer-factory.ts      # (Phase 4)
│   ├── analyzability.ts         # Analyzability scoring
│   └── analyzers/
│       ├── base.ts              # BaseAnalyzer interface
│       ├── static.ts            # (Phase 2)
│       └── ...                  # Other analyzers in later phases
├── rules/
│   ├── yara-scanner.ts          # YARA rule loading/scanning
│   ├── patterns.ts              # YAML signature rules
│   └── rule-registry.ts         # Rule management
├── policy/
│   ├── scan-policy.ts           # ScanPolicy + 13 subsection types
│   ├── yara-modes.ts            # YARA mode config
│   └── presets.ts               # Preset loading
├── threats/
│   ├── taxonomy.ts              # AITech taxonomy
│   └── threat-mapping.ts        # ThreatMapping
├── utils/
│   └── file-utils.ts            # File type detection
├── config/
│   └── constants.ts             # Constants
├── data/                        # Copied from upstream (not compiled)
│   ├── packs/core/signatures/   # 9 YAML signature files
│   ├── packs/core/yara/         # 14 YARA rule files
│   ├── prompts/                 # LLM prompt templates
│   ├── default_policy.yaml
│   ├── strict_policy.yaml
│   └── permissive_policy.yaml
├── commands/                    # CLI commands (Phase 5)
└── output/                      # Formatters (Phase 5)
test/
├── fixtures/                    # Shared test fixtures
│   ├── skills/                  # Test skill directories
│   └── data.ts                  # Factory functions
├── types/
│   └── models.test.ts
├── core/
│   └── loader.test.ts
├── policy/
│   └── scan-policy.test.ts
├── rules/
│   ├── patterns.test.ts
│   └── yara-scanner.test.ts
└── threats/
    └── taxonomy.test.ts
```

### Module Mapping

| Python Source | TS Target | Lines | Notes |
|---|---|---|---|
| `core/models.py` | `src/types/models.ts` + `src/types/skill.ts` | 338 | Split: SDK-public types vs internal Skill model |
| `core/exceptions.py` | `src/errors/index.ts` | 78 | Add `ConfigurationError` (from epic, not in Python) |
| `threats/cisco_ai_taxonomy.py` | `src/threats/taxonomy.ts` | 546 | Mostly data, straight port |
| `threats/threats.py` | `src/threats/threat-mapping.ts` | 562 | ThreatMapping class |
| `utils/file_utils.py` | `src/utils/file-utils.ts` | 164 | File type detection by extension |
| `config/config.py` | `src/types/config.ts` | — | Merge into config types |
| `config/constants.py` | `src/config/constants.ts` | — | Constants |

### Library Substitutions
- Python `dataclass` → TypeScript `interface` + Zod schemas for runtime validation where needed
- Python `enum.Enum` → TypeScript string literal unions (as defined in epic data contracts)
- Python `datetime` → ISO 8601 strings (as defined in epic)
- Python `Path` → `string` paths (using `pathe` for cross-platform operations)

### Skeleton → Tests → Implementation

**Skeleton:** Define all interfaces, types, enums, and error classes. `ScanResult.toDict()`, `Report.addScanResult()`, etc. as method stubs throwing `NotImplementedError`. Everything compiles.

**Tests:** Port from `test_models.py` (309 lines), `test_threats.py` (320 lines), `test_taxonomy_validation.py` (358 lines). Tests assert on shapes, enum values, method behavior. Tests run but fail (stubs throw).

**Implementation:** Fill in the stubs. `ScanResult.isSafe`, `ScanResult.maxSeverity`, `Report.addScanResult`, `ThreatMapping` lookups, etc.

---

## Stage 1B: Skill Loader

### What This Stage Delivers
SKILL.md parsing, frontmatter extraction, file discovery, structural validation. After this stage, the system can load a skill directory into the `Skill` model.

### Module Mapping

| Python Source | TS Target | Lines | Notes |
|---|---|---|---|
| `core/loader.py` | `src/core/loader.ts` | 431 | SkillLoader class |
| `core/strict_structure.py` | `src/core/validator.ts` | 401 | Structural validation |

### Library Substitutions
- Python `frontmatter` (python-frontmatter) → `gray-matter` (npm). Same concept: parse YAML frontmatter from markdown. API differs — `gray-matter(content)` returns `{ data, content }`.
- Python `Path.rglob("*")` → Node `fs.readdirSync` recursive or `glob` package.
- Python `re` → JS `RegExp`. Patterns port directly in most cases.

### Skeleton → Tests → Implementation

**Skeleton:** `SkillLoader` class with `loadSkill(path)` and private methods `_parseSkillMd`, `_discoverFiles`, `_extractReferencedFiles` — all throwing `NotImplementedError`. `StructuralValidator` with `validate(path)`.

**Tests:** Port from `test_loader.py` (239 lines), `test_strict_structure.py` (389 lines). Need test fixture skill directories — create minimal ones under `test/fixtures/skills/`.

**Implementation:** Follow Python loader closely. The `_parseSkillMd` method is the most complex — frontmatter parsing with lenient mode fallback. `_discoverFiles` is filesystem traversal. `_extractReferencedFiles` is regex matching on markdown content.

### Test Fixtures Needed
- `test/fixtures/skills/valid-skill/SKILL.md` — Well-formed skill
- `test/fixtures/skills/malformed-skill/SKILL.md` — Bad frontmatter
- `test/fixtures/skills/no-skill-md/` — Directory without SKILL.md
- `test/fixtures/skills/with-scripts/` — Skill with .py and .sh files

---

## Stage 1C: Policy Engine + Rule System

### What This Stage Delivers
Policy loading (presets, custom YAML, deep merge), YARA rule compilation and scanning, YAML signature rule loading and matching, rule registry, base analyzer interface. After this stage, the system can load policies and match rules against content.

### Module Mapping

| Python Source | TS Target | Lines | Notes |
|---|---|---|---|
| `core/scan_policy.py` | `src/policy/scan-policy.ts` | 781 | ScanPolicy + 13 subsection dataclasses |
| `core/rules/patterns.py` | `src/rules/patterns.ts` | 230 | SecurityRule, RuleLoader |
| `core/rules/yara_scanner.py` | `src/rules/yara-scanner.ts` | 262 | YaraScanner via `@litko/yara-x` |
| `core/rule_registry.py` | `src/rules/rule-registry.ts` | 355 | Rule management |
| `config/yara_modes.py` | `src/policy/yara-modes.ts` | 278 | YARA mode config |
| `core/analyzers/base.py` | `src/core/analyzers/base.ts` | 60 | BaseAnalyzer abstract class |

### Library Substitutions
- Python `yara_x` → `@litko/yara-x`. API mapping:
  - `yara_x.Compiler()` → `yaraX.Compiler()` or equivalent
  - `compiler.new_namespace(ns)` → check `@litko/yara-x` API
  - `compiler.add_source(src)` → check API
  - `compiler.build()` → returns compiled rules
  - `rules.scan(bytes)` → scan buffer
  - The research confirmed core syntax compatibility. First task in this stage: validate `@litko/yara-x` can load the upstream `.yara` files.
- Python `yaml.safe_load` → `yaml` npm package (`import yaml from 'yaml'`)
- Python `re.compile` → `new RegExp()`. Most patterns port directly. Watch for Python-specific regex features (lookbehind support varies).
- Python `dataclass` for policy subsections → TypeScript interfaces + factory functions

### Data Files
Copy these from `skill-scanner/skill_scanner/data/` into `src/data/`:
- `packs/core/signatures/*.yaml` (9 files)
- `packs/core/yara/*.yara` (14 files)
- `packs/core/pack.yaml`
- `prompts/*.md` + `*.json` (6 files)
- `default_policy.yaml`, `strict_policy.yaml`, `permissive_policy.yaml`

These files are language-agnostic and copy without modification. They represent the bulk of upstream updates.

### Skeleton → Tests → Implementation

**Skeleton:** `ScanPolicy` class with `static default()`, `static fromPreset(name)`, `static fromYaml(path)`, `toYaml(path)` — all stubs. 13 subsection interfaces (HiddenFilePolicy, PipelinePolicy, RuleScopingPolicy, etc.). `SecurityRule` class with `matchesFileType()`, `scanContent()` — stubs. `YaraScanner` with `scanContent()`, `scanFile()` — stubs. `BaseAnalyzer` abstract class with `analyze(skill)`.

**Tests:** Port from `test_scan_policy.py` (474), `test_rule_registry.py` (550), `test_yara_true_positives.py` (402), `test_policy_knobs.py` (501), `test_taxonomy_customization.py` (358). The YARA true positives test is critical — it validates that upstream `.yara` files load and match correctly via `@litko/yara-x`.

**Implementation:** Policy loading is the most complex piece — YAML parsing with deep merge. The `_deep_merge` function in Python's `scan_policy.py` needs careful porting. YARA scanner implementation is the highest-risk item — first confirm `@litko/yara-x` API works, then port. SecurityRule pattern matching is straightforward regex.

### YARA Validation Gate
Before proceeding past this stage, confirm:
1. `@litko/yara-x` installs cleanly in the project
2. All 14 upstream `.yara` files compile without error
3. A known malicious pattern is matched correctly
4. A clean file produces no matches

If `@litko/yara-x` fails, fallback options in priority order:
1. Shell out to `yr` CLI binary
2. Port YARA rules to regex-based SecurityRule format
3. Use `@nicolo-ribaudo/yara-wasm` (if it exists and works)

---

## Quality Gate

Each stage must pass before proceeding to the next:

```
bun run format:check && bun run lint && bun run typecheck && bun run test
```

- After skeleton: `format + lint + typecheck` pass (no tests yet)
- After tests: `format + lint + typecheck` pass, tests run but fail (NotImplementedError)
- After implementation: full gate passes, all tests green

<!-- === PROGRESS LOG === -->

# Progress Log

## Completed
<!-- Nothing yet — Phase 1 has not started -->

## In Progress
<!-- Nothing yet -->

## Up Next
- [ ] Stage 1A skeleton: types, enums, error classes
- [ ] Stage 1A tests: port test_models.py, test_threats.py, test_taxonomy_validation.py
- [ ] Stage 1A implementation: fill in model stubs
- [ ] Stage 1B skeleton: SkillLoader, StructuralValidator
- [ ] Stage 1B tests: port test_loader.py, test_strict_structure.py
- [ ] Stage 1B implementation: fill in loader stubs
- [ ] Stage 1C skeleton: ScanPolicy, SecurityRule, YaraScanner, BaseAnalyzer
- [ ] Stage 1C tests: port test_scan_policy.py, test_rule_registry.py, test_yara_true_positives.py, test_policy_knobs.py, test_taxonomy_customization.py
- [ ] Stage 1C implementation: fill in policy/rule stubs

## Notes to Self
<!-- Add notes here as you work -->

## Next Turn Goal
Stage 1A skeleton — define all core types, enums, and error classes. Everything compiles.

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
