---
paths:
    - 'src/sets/**'
    - 'src/shared/tools/setupComponent/**'
    - 'src/shared/tools/setupSets/**'
    - 'src/shared/components/atoms/NextLink/**'
---

# Blocks

Concept: blocks are the React components an editor drops on a page; sets group them. Code: `src/sets`, `src/shared/tools/{setupComponent,setupSets}`, `src/shared/components/atoms/NextLink`.

Field types and validators: `FIELDS.md`. Tokens and styling surfaces: `docs/DESIGN.md`.

## Rules

- Three names live in the database, so none can change: the **export name** (block `type`), the **zone name** and the **prop names**, including `select` values. Labels, icons and folder names can change.
- Export names are unique across all sets: `setupSets` flattens them and the last duplicate wins silently.
- A set's `index` exports only block configs. `src/sets/index.ts` uses `import * as`, so any other runtime export becomes a block.
- Every prop needs a fallback inside the component. The public page does not apply `defaultProps` (see Gotchas).
- `inline: true` requires attaching `puck.dragRef` to the root element. Without it the block cannot be dragged or selected.
- Links use `NextLink`, never `next/link`, so a click in the editor does not navigate.
- Browser access goes through `ref.current?.ownerDocument?.defaultView`, because the editor renders blocks in an iframe. Example: `Hero/Hero.hook.ts`.

## Existing blocks

All in `src/sets/generic/components`. "Saved name" is the `type` in the database.

| Saved name      | Label                    | Purpose                              | Zones          |
| --------------- | ------------------------ | ------------------------------------ | -------------- |
| `wrapper`       | Wrapper                  | centers content, max width           | `wrapper-zone` |
| `flex`          | Flex                     | row or column layout                 | `flex-zone`    |
| `typography`    | Tipografia               | text with a chosen tag and size      | none           |
| `hero`          | Hero (Boas-vindas)       | opening section with parallax        | `hero-actions` |
| `sectionHeader` | Cabeçalho de Seção       | eyebrow, `h2` and subtitle           | none           |
| `featureCard`   | Cartão de Funcionalidade | icon, title, text, accent color      | none           |
| `button`        | Botão                    | link styled as a button              | none           |
| `badge`         | Selo (Badge)             | small label; the only `inline` block | none           |
| `blockShowcase` | Animação de Blocos       | animated logo with caption           | none           |

## Implementation

- **Registration:** `X/index.tsx` (`setupComponent` = config + `render` + `icon`) -> `generic/components/index.ts` -> `generic/index.ts` -> `src/sets/index.ts` (`setupSets`) -> `components` in `src/modules/editor/editor.config.tsx`.
- **Editor:** `Puck.Components` lists every block; `ComponentItem` reads `icon` and `label` from `sets[name]`.
- **Public page:** `RenderPage.client.tsx` -> Puck `Render` with the same config.
- **Zones:** children are stored in `content.zones` under `<block id>:<zone name>`, and the block id is `<saved name>-<uuid>`. `PropertyComponentHeader.hook.ts` reads the parent's label from that prefix.
- **NextLink:** `usePuck()` throws outside the editor. Inside it renders a `span` with `pointer-events: none`; outside, `NextLinkError` renders the real `next/link`. That "error" file is the normal public path.

What a block receives in `puck`:

|                              | Editor                            | Public page |
| ---------------------------- | --------------------------------- | ----------- |
| `isEditing`                  | `true`                            | `undefined` |
| `dragRef`                    | function if `inline`, else `null` | `undefined` |
| Extra `div` around the block | yes, unless `inline`              | no          |
| `defaultProps` merged        | yes                               | no          |
| Unknown `type`               | "No configuration for" message    | nothing     |

## Recipe

New block, using `callout` as the example. Copy `Badge` (inline, `dragRef`), `Hero` (zone, hook) or `Button` (link, validators).

1. `Callout/Callout.fields.ts`: `CalloutProps extends PuckComponentProps`, then `fields` with `setupFields<CalloutProps>` and `defaultProps` with `setupDefaultFields<CalloutProps>`. Labels in Portuguese; defaults that look good when dropped.
2. `Callout/Callout.styles.tsx`: styled-components with `$` props.
3. `Callout/Callout.tsx`, starting with `'use client'`:

```tsx
export function Callout({
    title,
    accent,
    puck: { dragRef, isEditing },
}: CalloutProps) {
    return (
        <StyledCallout
            ref={isEditing ? dragRef : null}
            $accent={accent || '#e55b5b'}
        >
            {title && <h3>{title}</h3>}
            <DropZone zone="callout-zone" disallow={['hero']} />
        </StyledCallout>
    )
}
```

4. `Callout/index.tsx`: `export const callout = setupComponent({ component: Callout, config: { inline: true, label: 'Aviso', fields, defaultProps }, icon: <Megaphone /> })`, icon from `lucide-react`.
5. Add `export * from './Callout'` to `components/index.ts` and a row to the table above.
6. Add `Callout.test.tsx` (see Tests). Then check in the editor: drop, select, empty the fields, nest a child, publish, open the public page.

- **`inline`:** use it when the block must be the direct child of its parent's layout (a flex item, percentage width) or sit beside text. Otherwise drop `inline` and `dragRef`; Puck's `div` handles dragging.
- **`DropZone`:** it renders a `div`, so layout goes in its `style` (`Flex.tsx`). `allow` and `disallow` take saved names. Two zones in one block need different names.
- **New set:** create `src/sets/<name>/components/`, `components/index.ts` and `index.ts` like `generic`, then in `src/sets/index.ts` add `import * as <name>Set from './<name>'` and list it in `setupSets`. The set key is not saved and the editor does not show it: blocks from all sets appear in one list.
- **New prop on an existing block:** add field, default and an in-component fallback. Pages saved before it do not have the prop.

## Gotchas

- A new prop without a fallback looks right in the editor and arrives `undefined` on already published pages. `Wrapper` (`maxWidth ?? 1200`) shows the fix.
- Non-inline blocks can lay out differently in `Flex`: the flex item is Puck's `div` in the editor and the block itself on the public page.
- `sectionHeader`, `featureCard` and `blockShowcase` set `ref={dragRef}` without `inline`; it is always `null` there and does nothing.
- `setupFields` keeps only `label` for custom types such as `color`: a `validator` passed there is dropped.
- `featureCard` appends `1a` to `accent` for transparency, so 3-digit hex colors, which the color field accepts, lose the icon background.
- Most existing blocks start at `opacity: 0`, against `docs/DESIGN.md`. Do not copy that.
- Motion writes the inline `transform`, replacing a CSS `transform` on the same element. `StyledGlow` in `Hero` loses its `translate(-50%, -50%)` this way.

## Tests

- Covered: `setupComponent.test.ts`, `setupSets.test.tsx`, `NextLink.test.tsx`. No block has a test yet, and `**/sets/**` is excluded from coverage in `vitest.config.mts`.
- In a block test, import `@/sets` before the block. `shared/tools`, the editor and `sets` import each other, and entering through a block fails with `fieldValidator is not a function`.
- Public behavior: `render(<Render config={{ components: sets }} data={data} />)`, with children in `data.zones['callout-1:callout-zone']`. Cover missing props too.
- jsdom lacks `IntersectionObserver` (any `whileInView` block) and `matchMedia` (full `<Puck>`): stub them with `vi.stubGlobal`.
- `NextLink`: mock `usePuck` from `@measured/puck`; make it throw to get the public link.
