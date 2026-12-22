---
name: pr-review
description: Last pass on the whole branch right before opening or updating a pull request, from a strict reviewer's point of view, so human reviewers and review bots find little left to comment on. Looks only at what tests, CI and the review agents skip (misleading names, unexplained casts, duplicated rules, untested branches and permission paths, fail-open fallbacks, missing limits), reports Warning/Suggestion findings, then fixes the ones the owner approves. Use before every push that opens or updates a PR ("open the PR", "final check", "ready for review"). Not a bug hunt.
---
# PR review: the reviewer's point of view, right before the PR

The goal is a PR that a careful reviewer, human or bot, approves without a round of "please rename this", "this cast hides something", "where is the test for this branch?". Each of those comments costs the reviewer's time and the author a context switch.

This is the **last, light pass**. It runs after `verify` and `review-change` (or `/close-stage`) and after the commit. Do not redo checks, CI or the reviewer lenses, and do not hunt for bugs: look for what those steps filter out as "not a bug", the code that works today but misleads the next reader, drifts, hides a type error or has no test proving it. Read the diff first; open more code only when a check needs it.

## 1. Pin the scope: the whole branch

- Base: the PR's target if one exists (`gh pr view --json baseRefName`), otherwise `main`. Fetch it so the base is current.
- Changes: `git diff --stat origin/<base>...HEAD`, then the diff itself, plus uncommitted work (`git status --short`). Review **everything that will be in the PR**, not only the last commit.
- Skip generated or vendored files (lockfiles, generated clients and types, build output, snapshots). Only check they match the source change: a new field without regenerated types, or a schema change without a migration, is a finding.

## 2. Know the project's rules

Skim `AGENTS.md`, `docs/RULES.md` and `.github/pull_request_template.md`. Project rules win over this skill's defaults: if the project allows something, do not flag it. Do not report what the linter, formatter or type checker enforces.

## 3. Review the diff through the checklist

Go through `references/checklist.md`, lens by lens. It is the core of this skill: read it every time. Open more context only where a check needs it:

- **New helper, constant, role check, URL, regex or type**: grep for an existing one. A duplicate that "matches today" is the classic drift bug.
- **New guard, permission check or early return**: open the whole function and list the states and inputs that reach it. An early return before a guard is the usual hole.
- **New branch or behavior**: open the matching test file and check a test exercises it and asserts what its name says.

## 4. Confirm each finding

Report only what you verified: open the exact lines, grep to prove duplicates or missing tests. Drop what you cannot confirm, or mark it "plausible" and say what would confirm it. Keep to the diff: untouched code is out of scope unless the PR makes it worse or newly relies on it.

## 5. Report

Write in Brazilian Portuguese. No em dash. Lead with a one-line verdict (ready to open, or N warnings and M suggestions), then the findings, most severe first:

```text
**Warning** (quality) `path/to/file.ts:42`
Problem: what is wrong, in one or two sentences.
Why it matters: what drifts, what a reader gets wrong, which input hits the untested path.
Fix: the smallest change that resolves it.
```

- **Warning**: a reviewer would likely ask for a change before approving (untested branch or permission path, fail-open fallback, duplicated rule, unexplained cast, unbounded size, docs contradicting the code).
- **Suggestion**: worth doing, fine to defer (misleading test name, unused variable, naming nit).
- Categories: `regression`, `requirements`, `performance`, `quality`, `architecture` (defined in the checklist). An actual defect found by chance is reported as `bug`.

End with **Pre-empt the reviewer**: intentional decisions that look like mistakes. For each, suggest a sentence for the PR description ("Intentional decisions" section of the PR template) or a one-line code comment.

If nothing is found, say the PR is ready and list the lenses you went through.

## 6. Fix what the owner approves

Ask which findings to fix: all, warnings only, or a list. **Do not edit before the owner answers.** Then:

- Fix the approved findings, one logical change at a time.
- A fix that changes behavior gets a test that fails without it.
- A finding that would change a product rule (a permission, a limit, what a role may do) is a question, not a fix: ask first, and record the answer in `docs/DECISIONS.md`.
- Run only the checks the touched files need and report the commands you actually ran.
- Commit following the project's commit rules. **Push or open the PR only when the owner asks.**
- Finish with what was fixed, what stays open and why, and the PR-description lines from "Pre-empt the reviewer".

## Never

- Skip this pass on a push that updates an open PR: run it again on the whole branch. The only exception is a docs-only PR, and the skip is said out loud.
- Push, open or merge the PR without an explicit request.
