---
paths:
  - "src/core/models/pages/**"
  - "src/core/controllers/pages/**"
  - "src/core/controllers/controllers.types.ts"
  - "src/core/tools/dynamicRoute/**"
  - "src/core/tools/typeSwitcher/**"
  - "src/core/services/mongodb/**"
  - "src/adapters/**"
  - "src/app/*slug*/**"
  - "src/app/sitemap.ts"
  - "src/app/robots.ts"
  - "src/modules/editor/components/pages/RenderPage/**"
---

# Pages

Concept: a page is stored in Mongo, resolved by slug and served with ISR; adapters fill dynamic routes. Code: `core/**/pages`, `core/tools/dynamicRoute`, `adapters`, `app/[[...slug]]`.

Slug and adapter invariants: `docs/DOMAIN.md`. Actions and envelope: `docs/API.md`. The save flow in the editor: `EDITOR.md`.

## Rules

- `pageSchema` (`pages.schemas.ts`) validates every write, in the editor and again in the controller. Change slug rules there only.
- SEO fields are stored twice: as document columns and in `content.root.props`. The public metadata reads `content.root.props`; the editor list and sitemap read the columns. Keep both in sync.
- Every write goes through a controller that calls `revalidatePages`. A direct model write leaves the cached route stale.
- `updatePage` passes the previous and the updated page to `revalidatePages`, so the old slug is refreshed too.
- Adapter modules are bundled for the browser (`FieldDynamicRoute`, and `pages.schemas` through `editor.config`). No secrets and no server-only imports in them.
- Models return `null` when there is no page and throw `Error(pageErrors.x)` when a write fails. The controller turns `null` and `slugAlreadyExists` into error envelopes and rethrows the rest.
- Lists use `IPageSummary`, without `content`. Load one page to read its content.
- Write the fields one by one (`toDocument`). Never pass client data straight to Mongoose.

## Implementation

| Flow | Path |
|---|---|
| Public page | `page.tsx` -> `verifySlug` -> `convertStaticPayloadToDynamic` (dynamic only) -> `RenderPage` -> Puck `Render` |
| Write | `usePageMutation` -> controller -> `pageSchema` -> model -> `revalidatePages` |
| Mode | `pages.ts` -> `typeSwitcher` -> `standalone/` or `api/` (every method throws) |
| Sitemap | `sitemap.ts` -> model `getPages` -> drops slugs with `<`; returns `[]` when the database fails |

- **ISR**: `generateStaticParams` returns `[]`, so routes are generated on the first visit; `revalidate = 72000` (20 h).
- **Resolution order**: `verifySlug` lists the dynamic pages, the first pattern that matches is loaded by id, then looks for the exact static slug, then `null` -> `notFound()`.
- **Revalidation**: static pages revalidate their own slugs; if any page involved is dynamic, `revalidatePath('/', 'layout')` clears everything.
- **Placeholders**: `processValueRecursively` walks the whole content, root props included, so SEO fields accept placeholders. Unknown fields stay as typed; `null` becomes an empty string.
- **Formats**: `currency`, `number`, `uppercase`, `lowercase`, `capitalize`; for arrays `join`, `join-dash`, `count`, `first`, `last`.
- **Connection**: `connectDB` runs at the start of every standalone method and reuses `mongoClient`. `MONGO_URL` wins over the separate variables.

## Recipe

### Add a page field

Follow `description`, which touches every place:

1. `src/core/models/pages/pages.schemas.ts`: add to `basePageSchema` and export a `descriptionSchema` for the editor input. `IPage` is inferred.
2. `src/core/models/pages/standalone/standalone.schemas.ts`: add to the Mongoose schema with a default. Mongoose silently drops fields missing here.
3. `src/core/models/pages/standalone/standalone.ts`: add to `toResponse` and `toDocument`.
4. `src/modules/editor/editor.config.tsx`: `rootFields` (label, type, validator) and `rootDefaultProps`.
5. `src/modules/editor/hooks/usePageMutation/usePageMutation.ts`: the `payload` in `mutate` and the reset object in `delete`.
6. `src/app/[[...slug]]/page.tsx`: `generateMetadata`, if it affects SEO. Read from `rootProps`.
7. Tests: `editor.test.tsx` (its mock lists each field schema), `usePageMutation.test.ts`, `pages.test.ts`, `standalone.test.ts`.

Pages already stored do not have the field in `root.props`: keep it optional and use a fallback on read. Restart the dev server after step 2, because the compiled model is reused.

### Register an adapter

No adapter ships with the repo. The mock in `src/modules/editor/hooks/useAdaptor/useAdaptor.test.ts` shows the shape.

1. Create `src/adapters/<name>/` with an `index.ts` that exports an `Adapter<Raw>` (`adapters.types.ts`).
2. `availableMappedFields`: ids use only `A-Z` and `-`. Exactly one with `isUnique: true`, because only the first unique one is used to look up the element.
3. `getMappedElementByMappedId(id)`: return an object keyed by those ids, or `null` for a 404. It is the only adapter method the app calls today; the type also requires `getAllMappedElements` and `convertRawElementToMappedElement`.
4. Register it in `src/adapters/adapters.ts`. The key is stored in `dynamicAdaptor`: never rename it.
5. In the editor, set "Dinamismo da Rota" to "Sim" and use a slug such as `/products/<ID-PRODUCT>`.
6. Test the adapter and the resolution of one route. Add new env vars as `docs/RULES.md` says.

## Gotchas

- `updatedAt` is missing on pages saved before 2026-12-22; the sitemap omits the date.
- Next compares two clocks to expire the ISR cache. On a machine whose clock jumps, such as WSL after sleep, a production build can keep an old page after a save: restart the server. Development mode has no such cache.
- A dynamic page hides static siblings: with `/products/<ID>`, the static `/products/new` is never reached.
- Any error in the adapter, including its source being down, renders a 404.
- Changes in the adapter's source do not revalidate pages; they wait for the ISR window or a save.
- A placeholder alone in a prop ignores a scalar format: `<PRICE:currency>` gives `1500`, `R: <PRICE:currency>` is formatted. The result is always a string, despite the comment in the code.
- `canonical` is returned at the top level of the metadata, not in `alternates.canonical`, so Next does not emit the tag.
- `generateMetadata` and `Page` each resolve the route: a static page costs four queries.
- An empty or unknown `TYPE` makes `typeSwitcher` return `undefined` and the import of the models fails. Only an unset one falls back to `standalone`. It is read once, at module load.
- `core/tools/index.ts` and the page models import each other through `dynamicRoute`. Keep `typeSwitcher` as its first export.
- The separate `MONGO_*` credentials are not URL-encoded; use `MONGO_URL` when they have special characters.
- `connectDB` does not reconnect after `disconnectDB`: the old client is kept.
- `getUniqueFieldFromAdapter` and `validateDynamicRoute` (`adapters.utils.ts`) are not used anywhere.

## Tests

| File | Mocks |
|---|---|
| `controllers/pages/pages.test.ts` | `@/core/models/pages` and `next/cache` |
| `models/pages/standalone/standalone.test.ts` | `connectDB` and `./standalone.schemas`; no real database |
| `services/mongodb/mongodb.test.ts` | `mongoose`, with `vi.resetModules()` and a dynamic import to reset the client |
| `typeSwitcher.test.ts` | `process.env.TYPE` |
| `RenderPage.test.tsx` | `editor.config` and Puck `Render` |

- For adapters: `vi.mock('@/adapters', () => ({ adapters: { ... } }))`.
- Not covered: `dynamicRoute`, `revalidatePages`, `adapters.utils`, `sitemap`, `robots`, `page.tsx`. Changing one of them means adding its first test.
