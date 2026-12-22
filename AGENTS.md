# Blocari CMS

Open-source, block-based CMS: pages are composed visually in the Puck editor and served by Next.js. Status and plan in `docs/ROADMAP.md`.

Stack: Next.js 15 (App Router), React 19, `@measured/puck` 0.18 (patched), MongoDB + Mongoose, HeroUI + Tailwind (editor), styled-components + motion (blocks), zustand, Zod, Vitest.

## Where things are

| Topic | Read |
|---|---|
| Layers, unit anatomy, Definition of Done | `docs/ARCH.md` (always loaded) |
| Code and writing rules | `docs/RULES.md` (always loaded) |
| Design tokens and accessibility | `docs/DESIGN.md` (always loaded) |
| Scope, vocabulary, invariants | `docs/DOMAIN.md` |
| Decisions (append-only) | `docs/DECISIONS.md` |
| Security controls and change checklist | `docs/SECURITY.md` |
| Routes and server actions | `docs/API.md` |
| Env vars, Docker, backup | `docs/DEPLOY.md` |
| Milestones and history | `docs/ROADMAP.md` |
| Waiting for the owner to check | `docs/VALIDATE.md` |

Read the document for a topic before changing anything in it.

## Concept index

Loaded by path through `.claude/rules/`. In other tools, read the one for your area first.

- `docs/concepts/EDITOR.md`: Puck shell, store, menus, sidebars, publish, drafts (`src/modules/editor`)
- `docs/concepts/FIELDS.md`: property inputs, custom fields, validators (`src/modules/editor/fields`, `src/shared/tools/setupFields`)
- `docs/concepts/BLOCKS.md`: what editors drop on a page, how to add one (`src/sets`)
- `docs/concepts/PAGES.md`: slugs, ISR, dynamic routes, adapters, sitemap (`src/app/[[...slug]]`, `src/core/**/pages`, `src/adapters`)
- `docs/concepts/IMAGES.md`: upload, storage, serving, gallery (`src/core/**/images`, `src/app/api/images`)

## Commands

`npm run check` (lint, format, types and tests in parallel) · `npm run format` · `npm run test:run -- <path>` · `npm run build` · `./run-dev.sh` (Mongo container + dev server, reads `.env`).
Before finishing any task: `npm run check` and, if runtime code changed, `npm run build` green.

## Workflow per stage

1. Implement with the checks green.
2. Ask the owner to validate in the browser. If they asked for autonomous work, add the items to `docs/VALIDATE.md` instead.
3. `/close-stage`: reviewers in parallel, confirmed findings fixed, ROADMAP and DECISIONS updated, commit.
4. Before any push that opens or updates a PR: `pr-review` on the whole branch. Push only when asked.

## Project rules

- **Docs change in the same commit** as the behavior they describe.
- **Every controller export is a public endpoint** (`'use server'`): it checks the session and validates its input.
- **Stored data must keep opening**: block export names are saved in the database, and there are no migrations.
- **Tests are mandatory** for every behavior, including the denied path.
- **Commits** on a branch, in the repo's types: `feature:`, `fix:`, `chore:`, `docs:`.
- **Out of scope**: see `docs/DOMAIN.md`. If a request contradicts `docs/DECISIONS.md`, stop and ask.
