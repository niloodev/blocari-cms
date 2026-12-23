# Decisions

Every product or architecture decision, with its date and reason. To change one, add an entry that supersedes it; never delete history.

| # | Date | Decision | Reason |
|---|---|---|---|
| 1 | 2026-06-14 | Puck as the visual editor, pinned to 0.18.3 with `patch-package` | theme with HeroUI tokens, export `DropZoneProps`, `validator` on fields; upgrading means redoing the patch |
| 2 | 2026-06-14 | Images stored as base64 in MongoDB and served by `/api/images/[id]` | self-hosting with a single service |
| 3 | 2026-06-14 | Two modes through `TYPE` and `typeSwitcher` | keep the editor independent from the storage |
| 4 | 2026-12-22 | Agent harness size M plus path-scoped concept docs, from tadpole-kit | one app with several distinct areas |
| 5 | 2026-12-22 | Agent docs in English; UI, JSDoc and replies in Brazilian Portuguese | matches what the repo already did |
| 6 | 2026-12-22 | npm scripts are the single entry point | no extra tool; the same commands run in CI and pre-commit |
| 7 | 2026-12-22 | Keep the `feature:` commit type | existing convention |
| 8 | 2026-12-22 | Single admin with credentials from env and a signed session cookie | enough for self-hosting; no new dependency |
| 9 | 2026-12-22 | `api` mode fails explicitly instead of returning fake data | there is no backend contract to implement |
| 10 | 2026-12-22 | Uploads limited to 10 MB of raster images; SVG refused | MongoDB caps a document at 16 MB; SVG can carry scripts |
| 11 | 2026-12-22 | External image hosts are an allowlist, HTTPS only | the image optimizer fetches whatever it is given |
| 12 | 2026-12-22 | Only `db/seed.gz` is versioned | a real backup must never reach a public repository |
| 13 | 2026-12-22 | Image addresses stay fixed; the cache is one minute plus `ETag` | pages store the address, so a version inside it would freeze the old image |
| 14 | 2026-12-22 | Fonts live in the repository | the build no longer depends on Google Fonts, which had changed its response and broke it |
| 15 | 2026-12-22 | No total limit on login failures, only per client | a total limit lets any visitor lock the only admin out |
| 16 | 2026-12-22 | Docker publishes the site on `127.0.0.1` by default (`NEXT_BIND`) | the port would answer without TLS next to the proxy |
| 17 | 2026-12-22 | Node 24 in Docker, CI and `.nvmrc` | Node 20 reached its end of life in April 2026 |
| 18 | 2026-12-22 | The editor store is read without selectors | `usePuck` re-renders the same components on every change anyway |
| 19 | 2026-12-22 | The public page has its own block renderer (`modules/site`) | Puck's `Render` ships the editor and its drag and drop to every visitor |
| 20 | 2026-12-22 | Public pages fill missing props with `defaultProps` | the page matches what the editor shows |
| 21 | 2026-12-22 | The primary button is `#b83636` | white text on `#e55b5b` has a contrast of 3.6:1, below AA |
| 22 | 2026-12-22 | Error catalogs live next to the models | models raise them; controllers sit above and may import down |
| 23 | 2026-12-22 | Decorative animations stop within 5 seconds | endless motion needs a pause control (WCAG 2.2.2) |
| 24 | 2026-12-22 | An adapter failure is an error, not a 404 | ISR keeps the last good page instead of caching it as missing |
| 25 | 2026-12-22 | Switching pages in the editor replaces the history entry | Back between pages would drop a draft without asking |
| 26 | 2026-12-22 | Puck's `registerZone` is patched | its cache brought old nested blocks back after switching pages |
| 27 | 2026-12-22 | Node 22 is the minimum; `@types/node` and the CI actions follow Node 24 | 22 is the oldest line still supported (until April 2027) |
