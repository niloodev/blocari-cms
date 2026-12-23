---
paths:
  - "src/modules/editor/editor.*"
  - "src/modules/editor/components/**"
  - "src/modules/editor/store/**"
  - "src/modules/editor/hooks/**"
  - "src/modules/editor/menus/**"
  - "src/modules/editor/properties/**"
  - "src/app/admin/**"
  - "src/core/assets/admin.global.css"
  - "patches/**"
---

# Editor

Concept: custom shell around Puck where the admin composes, publishes and switches pages. Code: `src/modules/editor` (except `fields/`, see `FIELDS.md`), `src/app/admin`, `patches/`.

## Rules

- **Three owners of state, no copies between them:**

| Need | Use | Holds |
|---|---|---|
| The draft: blocks, root props, selected block, viewport | `usePuck()` | `appState.data`, `appState.ui`, `dispatch` |
| What Puck does not know: saved page, active menu, page transition | `useEditor()` | `publishedData`, `selectedMenu`, `isLoading` |
| A menu talking to its own properties panel | `sharedMenuData` in `useEditor()` | transient, untyped keys; prefix them with the subject (`selectedImageId`) |

- `usePuck` only works under `PuckWrapper`, `useEditor` only under `EditorStoreProvider`. Both exist only in `EditorPage`.
- The page id is `publishedData?._id`. It decides create or update in `PublishButton`; never read it from the URL to save.
- After an `await`, read the store with `useEditorStore().getState()`: the user may have switched page or image meanwhile, and the answer must not touch what is open now.
- Page changes go through `useEditorRouter` (`replace`): it raises `isLoading`, and only a new server render lowers it.
- `initialPage` is a new object on every server render of the route. `usePuckWrapper` loads it only when the page id changes; anything else that writes it into Puck would discard the draft.
- Leaving a draft goes through `UnsavedChangesModal`: `usePageDraft` gives `hasUnsavedChanges`. A new way out of the page must ask first.
- Set the menu's `menu` and `properties` to export names of `menus/index.ts` and `properties/index.ts`; `editor.types.ts` type-checks them.
- `Menu.title` is unique: `MenuSelector` uses it as key and as the active test.
- `Puck.Fields`, `Puck.Outline`, `Puck.Components` and `Puck.Preview` are used as parts; the default Puck layout is never rendered.
- `ViewportStyledInjection` (the `iframe` override) sends styled-components CSS and the animation engine into the preview. Without it, blocks render unstyled and still.

## Implementation

**Tree:** `src/app/admin/editor/page.tsx` -> `EditorPage` (server, `?id=`) -> `EditorStoreProvider` -> `EditorPageClient` -> `DndContext` -> `PuckWrapper` -> `Header`, `MenusSidebar`, `Preview`, `PropertiesSidebar`, `CustomDragOverlay`.

**Config:** `editor.config.tsx` has `config` (root fields + `sets`), `plugins` (UI overrides) and `uiConfig`; `editor.constants.tsx` has `menus`, `viewports` and `defaultMenu`. The public site renders `sets` directly and never imports this config.

**Load -> edit -> publish -> switch:**

1. Load: `EditorPage` calls `getPageById(id)`. No id: blank page. Failure: redirect to `/admin/editor`.
2. `EditorStoreProvider` writes `publishedData` and `isLoading: false` on each new `initialState`; when the page changed, `usePuckWrapper` starts a new Puck history with `page.content` or an empty page.
3. Edit: only Puck `appState` changes. `usePageDraft` deep-compares it with `publishedData.content` (top-level empty keys ignored) to show Rascunho or Publicado.
4. Publish: `PublishButton` -> `usePageMutation.mutate({ id, data })` -> `IPage` built from `root.props` + content -> `pageSchema` (skipped on delete) -> `createPage` or `updatePage` -> `setPublishedData(payload)` -> toast. Create also does `replace('/admin/editor?id=...')`.
5. Switch: `PagesMenu` asks when there are unsaved changes, marks the target with `useOptimistic`, clears `itemSelector`, then `replace`: with `push`, the browser's Back would drop a draft without asking. `isLoading` covers `Preview` and the panels until step 2 runs for the new page.
6. Delete: `DeletePageButton` -> `mutate` with the saved content -> `deletePage` -> `replace('/admin/editor')`.

`selectedMenu` and `sharedMenuData` survive a page switch: the store instance is kept and only the fields in step 2 are reset.

**Sidebars:** `MenusSidebar` renders `menus[selectedMenu.menu]`. `PropertiesSidebar` renders `ComponentsProperties` whenever a block is selected, otherwise `properties[selectedMenu.properties]`, otherwise nothing. Changing menu clears the selected block.

**Gallery contract:** `GalleryMenu` writes `selectedImageId` and `selectedImagePayload` -> `GalleryProperties` reads them (no id means create mode) -> after a successful save sets `selectedImageTrigger: true` -> the menu sets it back to `false` and refetches.

**Adapter fields:** `useAdaptor` reads `root.props.dynamicAdaptor` -> `DynamicRouteHelper` lists draggable fields -> dropped on `FieldText`. `DndContext` here is the app's own, separate from Puck's drag and drop.

**Puck patch** (`patches/@measured+puck+0.18.3.patch`, applied by `postinstall`):

| File in `dist/` | Change | Who needs it |
|---|---|---|
| `index.css` | `azure-10`, `azure-11` use HeroUI `primary-100`; `green-12` is `#fef2f2` | editor theme |
| `index.d.ts` | re-exports type `DropZoneProps` | `src/shared/tools/setupFields` |
| `index.js`, `index.mjs` | `registerZone` keeps the zone the loaded data already has, instead of Puck's global cache | switching pages: without it, old nested blocks come back and publishing saves them (`PuckWrapper.zones.test.tsx`) |
| `resolve-all-data-*.d.ts` | exports `DropZoneProps`; adds `validator?` to `BaseField` | `fieldValidator`, field types |

Puck ignores `validator`, our fields run it. `patches/` must be present when `npm install` runs, or types and colors silently revert to upstream. After changing a patch, delete `.next/cache`: webpack trusts the package version and keeps building the old code.

## Recipe

**New menu with a properties panel.** Simple example: `ComponentsMenu`. Async example: `GalleryMenu` + `GalleryProperties`.

1. `menus/XMenu/XMenu.tsx`: root `menu-wrapper`, `MenuTitle`, body in `scrollable-wrapper` (classes in `admin.global.css`). Behavior in `XMenu.hook.tsx`.
2. Async data: add `XMenu.loading.tsx` and `XMenu.error.tsx`; `index.tsx` wraps `dynamic(..., { ssr: false })` in `withErrorBoundary`. A rejected promise does not reach the boundary: rethrow inside a state setter, as `PagesMenu.hook.tsx` does.
3. `properties/XProperties/XProperties.tsx`: root `properties-wrapper`, `PropertyTitle`, inputs from `@/modules/editor/fields`, or `<Puck.Fields />` for root props.
4. Export both from `menus/index.ts` and `properties/index.ts`.
5. Add `{ icon, title, menu, properties }` to a group in `menus` (`editor.constants.tsx`). Omit `properties` for an empty panel. `menus[0][0]` is the default menu.
6. Selection shared by both: `setSharedMenuData` in the menu, reset it on mount, and dispatch `itemSelector: null` on select, or `ComponentsProperties` keeps the sidebar.
7. Tests for both units, then `npm run check`.

**Upgrading Puck.** Install the new version -> reapply the table by hand in `node_modules/@measured/puck/dist` (the hash in `resolve-all-data-*` changes) -> `npx patch-package @measured/puck` -> delete the old patch -> `npm run check` -> check the editor in both themes. Drop a row if upstream now covers it.

## Gotchas

- `setData` merges shallowly: content without `zones` would keep the previous ones. Send the three keys.
- `rootDefaultProps` lives in `editor.defaults.ts`: hooks that import `editor.config` create a cycle through the fields.
- `history.setHistories([])` restores Puck's initial state; always pass one entry.
- `setUi` is a shallow merge too: send the whole `viewports` object, as `useViewportButtons` does.
- `Puck` reads `data` and `ui` only on mount; later changes need `dispatch`.

## Tests

- Next to each unit; `editor.test.tsx` covers the config. No test covers load, publish and switch together, nor `DynamicFieldsModal`, `DynamicRouteHelper` and `CustomDragOverlay`.
- Mock `usePuck` from `@measured/puck` (`appState`, `dispatch: vi.fn()`) and `useEditor` / `useEditorRouter` from `@/modules/editor/store`; override per case with `vi.mocked(...)`. Example: `PropertiesSidebar.test.tsx`.
- Mock controllers (`@/core/controllers/pages`, `images`) with the full envelope. For the store itself use `createEditorStore` with the real provider (`editorSlice.test.tsx`).
- `Puck.*` parts need a stub in the mock: `Puck: { Preview: vi.fn() }`. Import the unit's `index` to test lazy loading and the error boundary.
