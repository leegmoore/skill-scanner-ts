# Questions Log

Questions are written by the implementor. Answers are written by the orchestrator.
Orchestrator clears resolved Q&A periodically to keep this file focused.

## Open
- Q-001: For Stage 5C baseline generation, should I install missing Python deps (currently `yara_x` is missing and blocks `python3 -m skill_scanner.cli.cli`) to produce real Python JSON baselines, or should we treat synthetic/manual baseline fixtures as acceptable in this environment?  
  Context: `python3 -m skill_scanner.cli.cli --help` fails with `ModuleNotFoundError: No module named 'yara_x'`. I added parity utility + harness with synthetic baseline JSON so tests can proceed, but final parity ACs likely need real Python outputs.

## Resolved
<!-- Phase 5 fresh start — see completed/phase-4/questions-log.md for prior Q&A -->
