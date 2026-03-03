# run-implementor — Script Reference

The actual executable script is `run-implementor` (no extension) in this same directory. This doc describes its behavior.

---

## Usage

```bash
# Default: 5 turns
./docs/project/o1-initial-build/run-implementor

# Override turn count
./docs/project/o1-initial-build/run-implementor --turns-override 3

# Dry run: assemble prompt, write to file, don't run Codex
./docs/project/o1-initial-build/run-implementor --dry-run
```

---

## What It Does

For each turn (1 to N):

1. **Assemble prompt** — Concatenate these files in order:
   - `templates/implementor-intro.md` (static)
   - Current phase doc from `loop-config.env` PHASE_DOC setting
   - `logs/progress-log.md`
   - `logs/decision-log.md`
   - `logs/questions-log.md`
   - `templates/implementor-exit.md` (static)

2. **Run Codex** — Pipe the assembled prompt to Codex via stdin:
   ```bash
   echo "$PROMPT" | codex exec --model "$CODEX_MODEL" --full-auto -C "$PROJECT_ROOT" - 2>&1 | tee "$SESSION_LOG"
   ```
   The trailing `-` tells Codex to read the prompt from stdin (required for large prompts that exceed shell arg limits). Exit code is captured via zsh `pipestatus[2]` (the codex process in the pipe chain).

3. **Capture output** — Stream session output to `logs/sessions/NN-<timestamp>.log`

4. **Handle failure** — If Codex exits non-zero, log a warning and continue to the next turn. The script does NOT use `set -e`, so one failed turn doesn't kill the batch.

5. **Auto-commit** — After each session:
   ```bash
   git add -A && git commit -m "implementor turn $GLOBAL_TURN" --allow-empty
   ```

6. **Next turn** — Re-assemble prompt (logs may have been updated by the prior turn) and repeat.

---

## Dry Run Mode

`--dry-run` assembles the full prompt and writes it to `logs/dry-run-prompt-<timestamp>.md` without running Codex. Use this to:

- QA the prompt before kicking off a real batch
- Verify all template files and logs exist and concatenate correctly
- Check prompt size (reported in bytes and lines)
- Inspect the exact content the implementor will receive

The orchestrator should run `--dry-run` before the very first batch and after any log rewrites to confirm the prompt is well-formed.

---

## Configuration

`loop-config.env` in this directory:

| Variable | Purpose | Changed by |
|---|---|---|
| `PHASE_DOC` | Path to current phase doc (relative to PROJECT_ROOT) | Orchestrator at phase transitions |
| `CODEX_MODEL` | Model for implementor sessions | Human (if needed) |
| `DEFAULT_TURNS` | Default batch size | Human (if needed) |
| `PROJECT_ROOT` | Absolute path to project root | Set once at scaffolding |

---

## Notes

- The orchestrator calls this via `Bash` tool with `run_in_background: true` so it gets notified on completion.
- The global turn counter persists in `logs/.turn-counter` across batches.
- Session logs are numbered within the batch (01, 02, ...) and timestamped for uniqueness.
- Prompt is re-assembled each turn, picking up the implementor's log updates from the prior turn.
