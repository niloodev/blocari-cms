---
name: verify
description: Run every automated check and a consistency pass over the diff, then report pass/fail per step. Use after implementing any change, before review, or when asked "is it green?", "run the checks", "verify".
---
# Verify

`npm run check` runs the first four in parallel. Run every step, even if an earlier one fails, then report. **Never claim success for a step you did not run.**

## 1. Automated checks

| Step | Command |
|---|---|
| Lint | `npm run lint` |
| Format | `npm run format:check` |
| Types | `npm run typecheck` |
| Tests | `npm run test:run` |
| Build | `npm run build` |
| Dependencies (if `package.json` changed) | `npm audit --omit=dev` |

## 2. Consistency against the diff

Use `git status --short` and `git diff main...HEAD`:

- Every new behavior has a test; every server action has a test for the denied path.
- No business rules in clients or entry layers.
- Docs updated in the same change: concept doc, `docs/API.md`, `docs/DECISIONS.md`, `docs/ROADMAP.md`, `CHANGELOG.md` `[Unreleased]`.
- Language and writing rules from `docs/RULES.md` (no em dash, JSDoc in Portuguese).

## 3. Report

A table `Step | Result (pass / fail / not run) | Note`, then the list of problems.

Do not fix things silently inside this skill; report them so the caller decides.
