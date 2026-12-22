# API

Keep in sync with the code, in the same commit.

## Routes

| Method | Path | Who | Purpose |
|---|---|---|---|
| GET | `/[[...slug]]` | public | published page (ISR) |
| GET | `/api/images/[id]` | public | image bytes, with `ETag` |
| GET | `/sitemap.xml`, `/robots.txt` | public | SEO |
| GET | `/admin/login` | public | login form |
| GET | `/admin`, `/admin/editor?id=` | admin | editor; redirects to the login |

## Server actions

Each one is a public POST endpoint, reachable without the UI.

| Action | Who | Purpose |
|---|---|---|
| `getPages`, `getPageBySlug`, `getPageById` | admin | read pages |
| `createPage`, `updatePage`, `deletePage` | admin | write and revalidate |
| `getImages`, `getImageById` | admin | read image metadata |
| `createImage`, `updateImage` | admin | write images |
| `login` | public, rate limited | start a session |
| `logout` | public | end the session |

Without a session, admin actions return `authErrors.unauthorized`. Reads of something that does not exist return an error, never an empty payload. `getPages` returns summaries without `content`.

## Envelope

`{ status: 'success', message, payload } | { status: 'error', error }`. Errors come from `*.errors.ts`.
