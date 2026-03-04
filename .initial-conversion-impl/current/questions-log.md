# Questions Log

Questions are written by the implementor. Answers are written by the orchestrator.
Orchestrator clears resolved Q&A periodically to keep this file focused.

## Open
- Q-001: For Stage 5C baseline generation, should we require real Python-generated tuple baselines, or explicitly accept the current synthetic/manual baseline fixture in this sandboxed environment?  
  Context: I attempted three paths and all are blocked locally:
  1) `python3 -m skill_scanner.cli.cli --help` fails due missing deps (`ModuleNotFoundError` for `yara_x`; with a temporary shim it then fails on `frontmatter`/other packages like `click`, `rich`, `pydantic`).
  2) `python3 -m pip install --target /tmp/pydeps yara-x` fails because package index/network is unreachable (`Failed to establish a new connection`).
  3) `UV_CACHE_DIR=/tmp/uv-cache uv run ...` panics in this sandbox during env bootstrap (`system-configuration ... Attempted to create a NULL object`).
  Given these constraints, I can’t generate real Python scanner JSON baselines inside this loop without external provisioning or pre-generated artifacts.

## Resolved
<!-- Phase 5 fresh start — see completed/phase-4/questions-log.md for prior Q&A -->
