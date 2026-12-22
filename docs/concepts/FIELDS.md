---
paths:
  - "src/modules/editor/fields/**"
  - "src/shared/tools/setupFields/**"
  - "src/shared/tools/fieldValidator/**"
  - "src/modules/editor/components/molecules/DynamicFieldsModal/**"
  - "src/modules/editor/components/molecules/DynamicRouteHelper/**"
  - "src/modules/editor/components/molecules/ImagesSearchModal/**"
  - "src/modules/editor/hooks/useAdaptor/**"
---

# Fields

Concept: the inputs that edit block props and page settings. Code: `src/modules/editor/fields`, `src/shared/tools/{setupFields,fieldValidator}`, and the modals listed above.

## Rules

- **Two registries, both in `fields.tsx`.** Which one you use decides everything else:

| | Native: `fieldTypes` | Custom: `customFields` |
|---|---|---|
| What it is | our UI for a type Puck already has | a type Puck does not know |
| Types | `text`, `number`, `select`, `radio`, `array`, `object` | `color`, `images`, `collection-images`, `dynamic-adaptor`, `adaptor` |
| How Puck gets it | plugin override in `editor.config.tsx` | `setupFields` rewrites it to `{ type: 'custom', render, label }` |
| Needs `setupFields` | no | yes |
| Field config that arrives | all of it (`options`, `validator`, `arrayFields`) | `label` only |
| Inside `array` / `object` | yes | no |

- Never put a custom type in `fieldTypes`: Puck calls its own default for `field.type` before the override, so an unknown type throws.
- Fields are controlled: read `value`, emit through `onChange`. No local copy of the value.
- Never change the shape a field stores: saved pages already hold it (see the table below).
- Validators only show a message. They do not block typing or publishing.
- Every field renders inside `PropertyContainer`, which draws the label. `FieldObject` is the exception: it renders only its children and ignores its own `label`.

## Implementation

**Render flow**

- Native: `X.fields.ts` -> `setupFields` (unchanged) -> Puck `AutoField` -> `fieldTypes[type]` -> `FieldX`
- Custom: `X.fields.ts` -> `setupFields` (swaps in `render`) -> Puck `AutoField` -> `customFields[type]` -> `FieldX`
- `fields.tsx` is the only place that adapts Puck's `onChange` to the component's own prop (`onValueChange`, `onSelectionChange`).
- Used outside Puck: `FieldText` and `FieldFiles` in `TypographyProperties` and `GalleryProperties`. `FieldFiles` is in no registry and takes `files` plus a state setter.

**Validator flow**

`fieldValidator(zodSchema)` -> `(value) => { valid, message }`, first issue only -> `field.validator` -> the field calls it on every render -> `isInvalid` + `errorMessage`, or a `<p>` in fields without an `Input`.

- `validator` is not part of Puck: `patches/@measured+puck+0.18.3.patch` adds it to `BaseField` (types only).
- Publishing is guarded separately: `usePageMutation` runs `pageSchema` on the page settings. Block validators are not checked there.

**Stored values**

| Field | Value |
|---|---|
| `text`, `color`, `radio`, `select` | string |
| `number` | number, integers only (`maximumFractionDigits: 0`) |
| `images` | `src` string (`/api/images/<id>`), `<FIELD>` placeholder, or `null` |
| `collection-images` | comma-separated `src` list, one `<FIELD>` placeholder, or `null` |
| `dynamic-adaptor`, `adaptor` | key in `src/adapters`; `''` means a static route |
| `array` | items; `id` is added by "add" and by reordering |
| `object` | plain object, merged one key at a time |

**Dynamic values** (placeholder syntax and replacement: `docs/concepts/PAGES.md`)

- `useAdaptor` reads `root.props.dynamicAdaptor` from Puck -> `{ hasDynamicAdapter, currentAdapter, mappedFields }`. Without an adapter, none of the dynamic UI shows.
- Text: `DynamicRouteHelper` (header) -> drag a `DraggableField` -> `FieldText` appends `<ID>`. Accepts `string`, `number` and `boolean` only. The `DndContext` is in `EditorPage.client.tsx`.
- Images: `DynamicFieldsModal` returns `<ID>`. `fieldType="single"` lists scalars, `"array"` lists arrays.
- `ImagesSearchModal`: `getImages()` -> filter by name in the browser -> `single` selects on click, `multiple` needs "Confirmar".
- `DynamicRouteHelper` uses its own `CustomModal` because it must stay open, without a backdrop, while the user drags.

## Recipe

**Native type** (Puck has it, we lack the UI, e.g. `textarea`). Copy `FieldRadio`.

1. Create `fields/FieldX/` following the unit anatomy in `docs/ARCH.md`. Props extend `FieldProps`; the hook runs `validator?.(value)`.
2. Register it under Puck's exact type name in `fieldTypes`, passing `value`, `onChange`, `label` and `validator`.
3. Export it from `fields/index.ts` if it is used outside the registry.
4. Test the component, and add a case to `fields.test.tsx`.

**Custom type** (Puck does not have it). Copy `FieldAdaptors`, or `FieldImages` if it opens a modal.

1. Create `fields/FieldX/` as above.
2. In `fields.tsx`, add the name to the `CustomFields<[...]>` tuple and the renderer to `customFields`. `ExtendedField` picks up the type from there.
3. If it needs `validator`, `options` or any other config, forward it in `setupFields` first: today only `label` gets through.
4. Declare the block's fields with `setupFields<Props>({...})`, not a bare `Fields<Props>` object (`Flex.fields.ts` does the latter and can only use native types). Example: `accent` in `FeatureCard.fields.ts`.
5. Add tests as above, plus one in `setupFields.test.ts` if you changed what it forwards.

## Gotchas

- Validators on custom fields never run: `setupFields` drops them. This affects `dynamicAdaptor` and `opengraphImage` in `rootFields`. `color` still uses its built-in hex check.
- `color` always shows the label "Cor": the registry does not pass `field.label`.
- A `select` validator always receives `undefined`: the registry passes `selectedKeys`, not `value`.
- `select` emits strings, even when the option value is a number or boolean.
- `textarea` and `external` have no override: Puck's own UI at the top level, nothing at all inside `array` or `object`.
- `FieldImages` treats any string as dynamic, so a gallery image shows as "Campo: ..." and its edit button opens the wrong modal, or none on a static page.
- `FieldCollectionImages` previews only `http` URLs; gallery images (`/api/images/...`) show as "Campo dinâmico".
- `FieldText` builds its drop id from its value: one drop fills every visible text field with the same value, such as all the empty ones.
- `FieldArray` has its own `DndContext`, so adapter fields cannot be dropped on text inside an array.
- `FieldArray` ignores `min`, `max`, `defaultItemProps` and `getItemSummary`. Items without an `id` get a new one on every change and lose focus and open state: put an `id` in default items.
- `FieldAdaptors` displays the first adapter when empty but does not store it until the user picks one.
- Each image field loads the whole gallery list on mount, and again whenever its modal opens or closes.

## Tests

- Next to each unit; run `npm run test:run -- src/modules/editor/fields src/shared/tools`. `fields.test.tsx` mocks every `FieldX` and checks only the registry wiring.
- No tests yet: `FieldImages`, `FieldCollectionImages`, `FieldDynamicRoute`, `FieldRadio`, `FieldObject`, and the three modals.
- Mocks in use: `@/adapters` with a getter (`FieldAdaptors.test.tsx`), `@dnd-kit/core` for `useDroppable` and `useDndMonitor` (`FieldText.test.tsx`), `usePuck` (`useAdaptor.test.ts`), `./subcomponents` and `uuid` (`FieldArray.test.tsx`).
- For fields that open `ImagesSearchModal`, mock `getImages` from `@/core/controllers/images`: it is called on mount, even with the modal closed.
