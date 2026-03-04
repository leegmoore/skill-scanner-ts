# Questions Log

Questions are written by the implementor. Answers are written by the orchestrator.
Orchestrator clears resolved Q&A periodically to keep this file focused.

## Open
<!-- No open questions -->

## Resolved
- [Q-002] Git write permissions in implementor sandbox
  - **Answer:** This is expected. The Codex sandbox blocks `.git/` writes. The outer loop script (`run-implementor`) handles `git add -A && git commit` after each turn. Skip git operations inside your session — your file changes will be auto-committed by the loop.
