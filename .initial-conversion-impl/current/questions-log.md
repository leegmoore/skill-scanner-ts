# Questions Log

Questions are written by the implementor. Answers are written by the orchestrator.
Orchestrator clears resolved Q&A periodically to keep this file focused.

## Open
- [Q-002] Git write permissions in implementor sandbox
  - Context: this session can edit workspace files, but any `git add`/`git commit` fails with `fatal: Unable to create '.git/index.lock': Operation not permitted`.
  - Tried: verified no existing `.git/index.lock`; repeated `git add` still fails with same permission error.
  - Need: guidance on whether commit should be skipped in this environment (and rely on outer loop auto-commit), or if there is a required workaround.

## Resolved
<!-- Orchestrator moves answered questions here, then clears old ones -->
