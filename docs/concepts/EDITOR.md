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
- Page changes go through `useEditorRouter` (`push`, `replace`): it raises `isLoading`, and only a new server render lowers it.
- `initialPage` is replaced on every server render of the route, and each new object overwrites the draft. Never call `router.refresh()` or revalidate the editor route while a draft may exist.
- Set the menu's `menu` and `properties` to export names of `menus/index.ts` and `properties/index.ts`; `editor.types.ts` type-checks them.
- `Menu.title` is unique: `MenuSelector` uses it as key and as the active test.
- `Puck.Fields`, `Puck.Outline`, `Puck.Components` and `Puck.Preview` are used as parts; the default Puck layout is never rendered.
- `ViewportStyledInjection` (the `iframe` override) sends styled-components CSS into the preview. Without it, blocks render unstyled there.

## Implementation

**Tree:** `src/app/admin/editor/page.tsx` -> `EditorPage` (server, `?id=`) -> `EditorStoreProvider` -> `EditorPageClient` -> `DndContext` -> `PuckWrapper` -> `Header`, `MenusSidebar`, `Preview`, `PropertiesSidebar`, `CustomDragOverlay`.

**Config:** `editor.config.tsx` has `config` (root fields + `sets`), `plugins` (UI overrides) and `uiConfig`; `editor.constants.tsx` has `menus`, `viewports` and `defaultMenu`. `RenderPage` uses the same `config` on the public site.

**Load -> edit -> publish -> switch:**

1. Load: `EditorPage` calls `getPageById(id)`. No id: blank page. Failure: redirect to `/admin/editor`.
2. `EditorStoreProvider` writes `publishedData` and `isLoading: false` on each new `initialState`; `usePuckWrapper` dispatches `setData` with `page.content` or an empty page.
3. Edit: only Puck `appState` changes. `usePageStatus` deep-compares it with `publishedData.content` (top-level empty keys ignored) to show Rascunho or Publicado.
4. Publish: `PublishButton` -> `usePageMutation.mutate({ id, data })` -> `IPage` built from `root.props` + content -> `pageSchema` -> `createPage` or `updatePage` -> `setPublishedData(payload)` -> toast. Create also does `replace('/admin/editor?id=...')`.
5. Switch: `PagesMenu` marks the target with `useOptimistic`, clears `itemSelector`, then `push`. `isLoading` covers `Preview` and the panels until step 2 runs for the new page. There is no unsaved-changes prompt.
6. Delete: `DeletePageButton` -> `mutate` with the saved content -> `deletePage` -> `replace('/admin/editor')`.

`selectedMenu` and `sharedMenuData` survive a page switch: the store instance is kept and only the fields in step 2 are reset.

**Sidebars:** `MenusSidebar` renders `menus[selectedMenu.menu]`. `PropertiesSidebar` renders `ComponentsProperties` whenever a block is selected, otherwise `properties[selectedMenu.properties]`, otherwise nothing. Changing menu clears the selected block.

**Gallery contract:** `GalleryMenu` writes `selectedImageId` and `selectedImagePayload` -> `GalleryProperties` reads them (no id means create mode) -> after saving sets `selectedImageTrigger: true` -> the menu refetches and sets it back to `false`.

**Adapter fields:** `useAdaptor` reads `root.props.dynamicAdaptor` -> `DynamicRouteHelper` lists draggable fields -> dropped on `FieldText`. `DndContext` here is the app's own, separate from Puck's drag and drop.

**Puck patch** (`patches/@measured+puck+0.18.3.patch`, applied by `postinstall`):

| File in `dist/` | Change | Who needs it |
|---|---|---|
| `index.css` | `azure-10`, `azure-11` use HeroUI `primary-100`; `green-12` is `#fef2f2` | editor theme |
| `index.d.ts` | re-exports type `DropZoneProps` | `src/shared/tools/setupFields` |
| `resolve-all-data-*.d.ts` | exports `DropZoneProps`; adds `validator?` to `BaseField` | `fieldValidator`, field types |

No runtime JS is patched: Puck ignores `validator`, our fields run it. `patches/` must be present when `npm install` runs, or types and colors silently revert to upstream.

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

- Creating an image calls `router.refresh()` (`GalleryProperties.hook.tsx`): on a saved page the draft is lost. Stage 5 in the roadmap.
- Publishing revalidates paths, so Next re-renders the editor route in the action response: edits made while the save is running are overwritten by the saved page.
- `setData` merges shallowly: content stored without `zones` keeps the zones of the previous page.
- Page switches are not in Puck's history and do not clear it: undo after a switch can restore the previous page's content under the current id.
- `setUi` is a shallow merge too: send the whole `viewports` object, as `useViewportButtons` does.
- `Puck` reads `data` and `ui` only on mount; later changes need `dispatch`.
- `GalleryMenu` omits `alt` and `title` from `selectedImagePayload`, so the edit form opens with them empty.
- `GalleryMenu` fetches twice on mount and after each save, because its effect resets the trigger it depends on. Fetch errors show an empty list, not `GalleryMenuError`.
- `EditorPage` waits a fixed 500 ms on every render.
- `TypographyMenu` and `TypographyProperties` are mocks, commented out in `menus`. `clearSharedMenuData` has no caller.

## Tests

- Next to each unit; `editor.test.tsx` covers the config. No test covers load, publish and switch together, nor `ImagesSearchModal`, `DynamicFieldsModal`, `DynamicRouteHelper` and `CustomDragOverlay`.
- Mock `usePuck` from `@measured/puck` (`appState`, `dispatch: vi.fn()`) and `useEditor` / `useEditorRouter` from `@/modules/editor/store`; override per case with `vi.mocked(...)`. Example: `PropertiesSidebar.test.tsx`.
- Mock controllers (`@/core/controllers/pages`, `images`) with the full envelope. For the store itself use `createEditorStore` with the real provider (`editorSlice.test.tsx`).
- `Puck.*` parts need a stub in the mock: `Puck: { Preview: vi.fn() }`. Import the unit's `index` to test lazy loading and the error boundary.
