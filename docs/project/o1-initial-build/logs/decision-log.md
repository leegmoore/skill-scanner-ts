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

## D-007: Deferred heavy dependencies
tree-sitter (native bindings fail on Node 23 — C++20 requirement), @litko/yara-x, and Vercel AI SDK are NOT in the initial package.json. They get added when their phases need them:
- @litko/yara-x → Phase 1C (rule system)
- tree-sitter + grammars → Phase 3A (investigate WASM alternative `web-tree-sitter` if native bindings remain broken)
- ai + @ai-sdk/* → Phase 4A (LLM analyzer)

## D-008: Biome 2.4.4 config schema
Biome 2.4.4 removed `organizeImports` top-level key (now `assist.actions.source.organizeImports`) and `files.ignore` (now `files.includes` with negation patterns). Upstream data files in src/data/ excluded via `!src/data/**`.
