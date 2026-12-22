# Design system

Two surfaces that do not share styles:

| Surface | Styling | Source of tokens |
|---|---|---|
| Editor (`/admin`) | HeroUI + Tailwind, light and dark | `tailwind.config.js` (HeroUI theme) |
| Public blocks (`src/sets`) | styled-components, light only | values in each `X.styles.tsx` |

## Tokens

- Brand: `primary` `#e55b5b` (light), `#ec7b7b` (dark), scale 50 to 950 in `tailwind.config.js`.
- In the editor use semantic classes (`bg-background`, `text-foreground`, `border-primary`), never raw colors.
- Fonts: `--font-poppins` (titles), `--font-rubik` (body), `--font-lexend` (labels).
- The Puck patch recolors Puck's own CSS with HeroUI tokens.
- Tailwind classes do not reach blocks. Reuse the hex values already present in `src/sets`.

## Accessibility

- WCAG 2.2 AA: text 4.5:1, graphics and focus 3:1, in both editor themes.
- `global.css` applies `all: unset` to `a`, `button`, `span` and `textarea`: new interactive elements must restore a visible focus.
- Every control has an accessible name; labels are associated with their input.
- Content is readable before hydration: never start headings or text at `opacity: 0`.
- Respect `prefers-reduced-motion`.

## Robust data

Blocks survive empty strings, long text, no items and missing images. In the editor they must stay selectable when empty.
