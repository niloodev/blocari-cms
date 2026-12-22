---
name: new-feature
description: End-to-end checklist for adding a feature layer by layer, from data model to clients and docs. Use when implementing any new capability (e.g. "add X", "let <role> do Y", "new endpoint/screen/command for Z").
---
# New feature

Before starting, read `AGENTS.md`, `docs/DOMAIN.md` and the concept docs of the areas involved.
If the feature is listed as out of scope, or contradicts `docs/DECISIONS.md`, **stop and ask**.

Work layer by layer. **Each layer's tests pass before moving to the next.**

1. **Contract / data model**: Zod schema in `src/core/models/<name>/<name>.schemas.ts` (types are inferred from it), Mongoose schema in `standalone/`. Stored pages and images must keep opening: there are no migrations.
2. **Model**: same method in `standalone/` and `api/`, through `typeSwitcher`; unit tests with the edge cases.
3. **Controller**: a server action in `src/core/controllers/<name>`. Check the session first, validate with the schema, use the parsed data, return the envelope with an error from the catalog. Tests cover the denied path. Page writes call `revalidatePages`.
4. **Entry** (route in `src/app`): thin, delegates to a controller or model. Public routes read through models, never through controllers.
5. **Editor registration**: a block, field, menu or adapter follows the recipe in its concept doc.
6. **UI**: units following the anatomy in `docs/ARCH.md` (view, hook, types, skeleton, test); all states (empty, loading, error, offline).
7. **Docs**: concept doc (widen `paths:` if new files), `docs/API.md` and ARCH permission table, `docs/DECISIONS.md` entry, `CHANGELOG.md` line, roadmap status.
8. **Verify**: run the `verify` skill.
9. **Review and approval**: run the `review-change` skill.
10. **Commit** only after approval, one logical change per commit.
11. **Before a PR**: run the `pr-review` skill on the whole branch. Push or open the PR only when the owner asks.
