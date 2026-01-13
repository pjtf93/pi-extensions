# Solved Problems

- 2026-01-13 — Task metrics extension
  - Problem: Need per-task timing plus tool usage counts at task end.
  - Root cause: No extension collecting agent lifecycle/tool data.
  - Solution: Added `agent_start`, `tool_call`, `agent_end` handlers to track duration and counts, emit a `task-metrics` message. Documented usage in `time-tracker-extension/README.md`.
