---
description: Close the current stage after the user validated it - checks, parallel reviewers, fixes, roadmap record and commit
argument-hint: "[stage number]"
---
Close stage $ARGUMENTS of Blocari CMS.

**Gate**: only run this flow if the user already validated this stage in this conversation (browser, device or CLI). If they did not, stop and ask for the validation. Do not spend review on a version that will still change.

## 1. Checks

Run `npm run check` and `npm run build`. Report each result; never claim a step you did not run.

## 2. Reviewers

Launch NOW, in parallel (in the same message), the agents: `security-reviewer`, `quality-reviewer`, `performance-reviewer`, plus `a11y-reviewer` and `visual-reviewer` for UI and `docs-reviewer` for docs.
In each prompt describe: the stage goal, the changed files (`git diff main...HEAD --stat`), the flows and roles involved, and what deserves attention. They start without the context of this conversation.

## 3. Fixes

- Fix every **confirmed** in-scope finding.
- Record out-of-scope or pre-existing findings as follow-ups (ROADMAP history row).
- Re-run the checks from step 1.

## 4. Record

- `docs/ROADMAP.md`: mark the stage done; add a history row with the date, each reviewer verdict and what is pending.
- `docs/DECISIONS.md`: any decision taken during the stage.
- `CHANGELOG.md` `[Unreleased]`: user-visible changes.

## 5. Approval

Show the user the verdicts, what the fixes changed (`git diff --stat`) and the follow-ups, then ask approve / adjust. The earlier validation covered the stage, not the reviewer fixes. **Commit only after an explicit approve.**

## 6. Commit

Conventional Commits on the stage branch, in the types the repo uses (`feature:`, `fix:`, `chore:`, `docs:`), body as bullets ending with a `Docs:` line, no em dash. Do not push or merge unless the user asks. If commit signing times out, leave the changes staged and give the user the exact commit command.

## 7. Summary

Verdicts, what was fixed, what is pending, and the next stage. If a PR comes next, say that the `pr-review` skill runs on the whole branch before the push that opens it (and before every push that updates it).
