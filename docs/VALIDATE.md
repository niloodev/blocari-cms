# Validate

What the owner should check by hand. Newest first; tick or strike items, do not delete them.

Validated by the owner on 2026-12-22, except the open item, which needs an adapter.

## 2026-12-22, public page

- [x] The primary button is darker (`#b83636`) and the Hero glow is centered: does it look right to you?
- [x] Entrance animations: blocks now slide without fading in.
- [x] Decorative motion (Hero blocks, logo, badge dot) now stops within 5 seconds instead of looping, and the Hero highlight is darker (`#b23636`).

## 2026-12-22, editor

- [x] Edit text inside a Flex on page A, publish, open B, come back to A: the new text must be there.
- [x] Drag blocks with a real mouse, reorder them and undo (automated only with simulated events).
- [x] Close the tab with unpublished changes: the browser should warn.
- [x] Replace the file of a gallery image (picking an OG image was checked in the browser).
- [ ] Drag an adapter field onto one of two empty text fields: only that one changes (needs an adapter).
