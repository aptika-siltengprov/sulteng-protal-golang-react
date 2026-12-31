---
name: implement-issue
description: Implement a spec and its child issues one by one using TDD subagent workers and a single code review per issue. Use ONLY when the user says "implement issue".
---

# Implement Issue

Sequential, subagent-driven implementation of one or more issues tied to a spec.

## Process

### 1. Gather spec and issues

Fetch the spec and every target issue using the project's issue tracker workflow (`docs/agents/issue-tracker.md`). Confirm the exact ordered list of issues to implement.

### 2. Plan first (no code changes)

Present a plan to the user before editing any code:
- Ordered list of issues and a brief scope summary for each.
- Proposed test **seams** for each issue (per the `tdd` skill), with a one-line note on what each seam catches and misses.

Wait for the user to approve the plan and seams. Do not write code or dispatch implementation workers until approved.

### 3. Execute issues one by one

Process each issue in order. Complete every sub-step for the current issue before starting the next.

1. **Record base commit**: Note the current `HEAD` SHA as the fixed point for this issue's review.
2. **Implement in a subagent worker**: Launch a fresh subagent worker with the spec context, issue details, and pre-agreed seams. The worker must:
   - Follow the `tdd` skill using only the pre-agreed seams.
   - Fulfill all acceptance criteria and pass all required lint/test checks.
   - Commit the completed work with the issue ID in the commit message.
3. **Review once**: When the worker finishes and all acceptance criteria are met, run the `code-review` skill **once** using the base commit recorded in step 1 as the fixed point.
4. **Fix findings in a new subagent worker**: If `code-review` reports any findings, launch a new fresh subagent worker to resolve every finding, verify checks pass, and commit the fixes with the issue ID in the commit message. Do not run `code-review` a second time.

### 4. Finish

After the last issue's review (and any fix commit) is complete, report a concise summary of all issues implemented, commits created, and review findings resolved.
