# Initial Conversion Implementation

Runtime infrastructure for the automated Python → TypeScript port of skill-scanner. This directory contains everything needed to run the implementor loop: the script, templates, phase plans, working logs, and archived phase outputs.

---

## Directory Structure

```
.initial-conversion-impl/
│
├── run-implementor              # Executable script — runs N Codex sessions sequentially
├── loop-config.env              # Runtime config — current phase pointer, model, project root
├── decision-log.md              # PROJECT-SCOPED — persists across all phases, never reset
├── .turn-counter                # Global turn number, incremented each session
├── README.md                    # This file
│
├── templates/                   # Static prompt templates — never modified during the loop
│   ├── implementor-intro.md     # Injected at the start of every implementor prompt
│   ├── implementor-exit.md      # Injected at the end of every implementor prompt
│   └── orchestrator-seed.md     # First prompt for the orchestrator session (used once)
│
├── plans/                       # Read-only reference material
│   ├── PRD.md                   # Product requirements
│   ├── EPIC.md                  # Full epic with all ACs/TCs
│   ├── scaffolding-spec.md      # Project setup spec (completed)
│   ├── loop-design.md           # How the loop works (architecture doc)
│   ├── run-implementor.md       # Script behavior reference
│   └── phases/                  # Phase planning docs — one per phase
│       ├── phase-1-foundation.md
│       ├── phase-2-static-analysis.md
│       ├── phase-3-behavioral-trigger.md
│       ├── phase-4-llm-orchestrator.md
│       └── phase-5-cli-parity.md
│
├── current/                     # PHASE-SCOPED — reset at each phase transition
│   ├── progress-log.md          # What's done, what's next, notes to self, next turn goal
│   ├── questions-log.md         # Implementor asks, orchestrator answers
│   ├── supervisor-log.md        # Orchestrator's review notes for this phase
│   └── sessions/                # Raw Codex session output (one file per turn)
│
└── completed/                   # Archived phase logs — one subdirectory per finished phase
    ├── phase-1/                 # Created when phase 1 completes
    │   ├── progress-log.md
    │   ├── questions-log.md
    │   ├── supervisor-log.md
    │   └── sessions/
    ├── phase-2/
    └── ...
```

---

## What's Project-Scoped vs Phase-Scoped

| Artifact | Scope | What happens at phase transition |
|---|---|---|
| `decision-log.md` | Project | Stays in place. Accumulated decisions carry forward. |
| `templates/` | Project | Static. Never changes. |
| `plans/` | Project | Read-only reference. Never changes. |
| `.turn-counter` | Project | Keeps incrementing across phases. |
| `loop-config.env` | Project | `PHASE_DOC` updated to point to next phase. |
| `current/progress-log.md` | Phase | Archived to `completed/phase-N/`, fresh copy created with new phase's step list. |
| `current/questions-log.md` | Phase | Archived, fresh empty copy created. |
| `current/supervisor-log.md` | Phase | Archived, fresh empty copy created. |
| `current/sessions/` | Phase | Archived with the phase. |

---

## How the Prompt Is Assembled

The `run-implementor` script concatenates these files in order to build each implementor prompt:

1. `templates/implementor-intro.md` — static orientation, environment, working pattern
2. `plans/phases/<current phase>.md` — ACs/TCs, module mappings, stage breakdown (from `PHASE_DOC` in config)
3. `current/progress-log.md` — what's done, what's next, guardrails from orchestrator
4. `decision-log.md` — accumulated architectural decisions (project-scoped)
5. `current/questions-log.md` — open and resolved Q&A
6. `templates/implementor-exit.md` — log update instructions, verification gate

Section markers (`<!-- === PHASE DOC === -->` etc.) separate each piece in the assembled prompt.

---

## How to Run

### First time (orchestrator launch)
```bash
# Verify prompt assembles correctly
./.initial-conversion-impl/run-implementor --dry-run

# Inspect the output
cat .initial-conversion-impl/current/dry-run-prompt-*.md

# Start the first batch
./.initial-conversion-impl/run-implementor
```

### Normal operation (orchestrator kicks off batches)
```bash
# Default 5 turns
./.initial-conversion-impl/run-implementor

# Shorter leash after a correction
./.initial-conversion-impl/run-implementor --turns-override 3
```

### Phase transition (orchestrator does this)
1. `mv current/progress-log.md current/questions-log.md current/supervisor-log.md current/sessions/ completed/phase-N/`
2. Create fresh `current/progress-log.md` with new phase's step list
3. Create empty `current/questions-log.md` and `current/supervisor-log.md`
4. `mkdir -p current/sessions`
5. Edit `loop-config.env`: set `PHASE_DOC="plans/phases/phase-N-name.md"`
6. Stop and report to human for review

---

## Actors

**Orchestrator** (Claude Opus — persistent session per phase): Reads logs directly, kicks off `run-implementor` batches, reviews progress, writes guardrails, answers questions, decides when to involve the human.

**Implementor** (Codex — cold-start every turn): Gets the assembled prompt, does the porting work, updates logs before ending each turn. No persistent memory — all state lives in the log files.

---

## Key Files the Implementor Reads and Writes

| File | Implementor reads | Implementor writes |
|---|---|---|
| Phase doc | Yes (in prompt) | Never |
| `current/progress-log.md` | Yes (in prompt) | Yes — marks steps done, adds notes, sets next goal |
| `decision-log.md` | Yes (in prompt) | Yes — appends new decisions |
| `current/questions-log.md` | Yes (in prompt) | Yes — writes new questions |
| `current/supervisor-log.md` | No | No — orchestrator only |
| Templates | Yes (in prompt) | Never |

---

## Configuration Reference

`loop-config.env`:

| Variable | Value | Changed by |
|---|---|---|
| `PHASE_DOC` | `plans/phases/phase-1-foundation.md` | Orchestrator at phase transitions |
| `CODEX_MODEL` | `gpt-5.3-codex` | Human if needed |
| `DEFAULT_TURNS` | `5` | Human if needed |
| `PROJECT_ROOT` | `/Users/leemoore/code/agent-cli-tools/skill-scanner-ts` | Set once |
