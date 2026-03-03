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

## D-009: Biome 2.4.4 config schema
Biome 2.4.4 removed `organizeImports` top-level key (now `assist.actions.source.organizeImports`) and `files.ignore` (now `files.includes` with negation patterns). Upstream data files in src/data/ excluded via `!src/data/**`.
