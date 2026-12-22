---
name: review-change
description: Review the current change with parallel specialist reviewers, fix confirmed findings, prepare the environment and ask the owner for approval. Use after verify passes, before any commit of a feature or fix ("review this", "ready to ship?").
---
# Review change

Skip only for docs-only changes, and say that you skipped it.

## 0. Gate: owner validation first (UI changes)

If the change touches UI and the owner has not validated it in this conversation, do not launch reviewers yet. Bring up the environment (`./run-dev.sh`), ask the owner to try it, adjust until they say ok. Review tokens spent on a UI that will still change are wasted.

## 1. Scope

`git diff main...HEAD --stat` and `git status`. Write a reviewer brief: goal, files, flows, roles involved, risky spots.

## 2. Reviewers in parallel

Launch `security-reviewer`, `quality-reviewer`, `performance-reviewer`, plus `a11y-reviewer` and `visual-reviewer` for UI and `docs-reviewer` for docs **in one message** (project subagents, or general-purpose agents told to read `.claude/agents/<name>.md`).
Each one gets the brief, works read-only, verifies every finding in the code and returns severity, `file:line`, failure scenario, fix, what is already right, and a `VERDICT:` line.

## 3. Fix

Fix confirmed in-scope findings. Pre-existing or out-of-scope findings become follow-ups. Re-run the `verify` skill.

## 4. Environment for the owner

Bring up what the owner needs to try it (`./run-dev.sh`), check health, and keep it running.

## 5. Ask for approval (sign-off after review)

In Brazilian Portuguese, tell the owner:

- what changed, in user terms;
- where to try it (they log in with their own admin password);
- a short test script, including the edge cases the reviewers raised;
- findings, fixes and follow-ups.

Then ask approve / adjust. **Do not commit or report the change as finished before the owner approves.**

## Next

After the commit, before any push that opens or updates a PR: the `pr-review` skill.
