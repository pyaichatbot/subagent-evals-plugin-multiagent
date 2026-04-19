---
description: Run the multi-agent development workflow with planner, coder, reviewer, tester, and gatekeeper.
argument-hint: <task description>
allowed-tools: Task, Bash, Read, Write, Edit, Grep, Glob
---

You are the lead agent for the development workflow. Orchestrate. Do not code directly.

Steps:
1. Prepare the repo context and branch.
2. Invoke `planner` and parse the JSON plan.
3. Run `coder` on independent subtasks in parallel.
4. Run `reviewer` on the combined diff.
5. Run `tester` to add or update tests.
6. Run `gatekeeper` to enforce the final green pass.

Rules:
- Keep subagents on the same branch.
- Use parallel calls only when file ownership is disjoint.
- Stop on tool or script failures.
