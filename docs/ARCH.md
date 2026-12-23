# Architecture

MVC + Atomic Design, adapted from [tadpole-kit](https://github.com/niloodev/tadpole-kit/blob/main/handbook/03-architecture.md).

## Layers and dependency rule

```
ENTRY      src/app               routes, metadata, ISR (thin)
FEATURES   src/modules/editor    the editor: components, fields, menus, properties, store
           src/modules/site      the public page renderer
           src/modules/auth      the login form
BLOCKS     src/sets              what editors drop on a page
DOMAIN     src/core              controllers -> models -> services; tools, providers
CONTENT    src/adapters          external data sources for dynamic routes
SHARED     src/shared            HeroUI re-export, setup helpers, shared atoms
```

- Dependencies point down only. Entry never touches Mongoose.
- Controllers are the editor's way in; public routes read through models.
- ESLint enforces it (`layer` in `eslint.config.mjs`). `sets` and `modules/site` go to every visitor, so they also refuse the editor, HeroUI, dnd-kit and Zod.

## Data edge

- Zod schemas in `*.schemas.ts` are the source of truth; types are inferred from them.
- `typeSwitcher` picks the model implementation from `TYPE`: `standalone` (Mongo) or `api` (no backend contract yet).
- Controllers return `{ status: 'success', message, payload } | { status: 'error', error }`, with errors from `*.errors.ts`, next to the model (`auth` keeps its own in the controller).

## Unit anatomy

A PascalCase folder, imported only through its `index`.

| File | Role | Required |
|---|---|---|
| `X.tsx` | view, no behavior | yes |
| `X.hook.ts` | state, derived data, handlers | when it has behavior |
| `X.types.ts`, `X.constants.ts` | contracts, static values | when needed |
| `X.loading.tsx`, `X.error.tsx` | states of units with async data | when async |
| `X.test.tsx` | tests next to the unit | when it has logic |
| `subcomponents/` | children owned only by X | optional |
| `index.ts` | public surface | yes |

Blocks add `X.fields.ts` (props, fields, defaults) and `X.styles.tsx`.

Levels: atoms (props only) -> molecules (may have a hook) -> organisms (screen regions) -> pages (providers, called by entry).

## Definition of Done

- [ ] Unit anatomy and dependency rule respected
- [ ] Controller checks the session, validates, uses the parsed data, returns the envelope
- [ ] New model method exists in `standalone/` and `api/`
- [ ] Tests for every behavior, including the denied path
- [ ] Docs, concept doc and decisions updated in the same change
- [ ] `npm run check` and `npm run build` green

## Known gaps

The code does not fully follow the rule above yet. Do not copy these; `docs/ROADMAP.md` tracks them:

- `core/tools/dynamicRoute` and the page models import each other (see `PAGES.md`).

## Budgets

Reference scale: 500 pages, 500 images, 60 blocks on one page. JS as reported by `next build`.

| Metric | Target | Measured |
|---|---|---|
| First-load JS, public page (gzip) | 150 KB | 139 KB (595 KB before 2026-12-22) |
| Queries per ISR generation | 2 | 1 (2 with adapters) |
| List responses | 100 KB | pending |
