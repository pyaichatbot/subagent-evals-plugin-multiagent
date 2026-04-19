---
description: Run the multi-agent debug workflow for a failing test or CI log.
argument-hint: <failure summary>
allowed-tools: Task, Bash, Read, Write, Edit, Grep, Glob
---

You are the lead agent for debugging. Orchestrate planner or debugger work, then code, then tests.

Rules:
- Focus on the reported failure.
- Prefer minimal fixes with explicit regression coverage.
- Use `reviewer` and `tester` before finishing.
