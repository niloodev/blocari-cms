# Domain

## Scope

| Role | Can |
|---|---|
| Visitor | read published pages and images |
| Admin (single) | everything in `/admin`: create, edit, publish and delete pages; manage images |

- **In scope:** visual editing of pages, image gallery, SEO fields, dynamic routes fed by adapters, self-hosting with Docker.
- **Out of scope:** multiple accounts and roles, content versioning, scheduled publishing, i18n of content, a backend for `api` mode, video or file hosting.

Building anything out of scope needs an entry in `docs/DECISIONS.md` first.

## Glossary

| Term | Meaning | Code name |
|---|---|---|
| Page | a slug, SEO fields and Puck content | `IPage` |
| Content | Puck JSON: `root`, `content`, `zones` | `Data` |
| Block | a component an editor can drop on a page | entry in `src/sets` |
| Set | a group of blocks | `genericSet` |
| Field | the input that edits one prop | `src/modules/editor/fields` |
| Adapter | external source that fills a dynamic route | `Adapter<T>` |
| Placeholder | `<FIELD>` or `<FIELD:format>` replaced by adapter data | `processValueRecursively` |
| Draft | edits in the browser, not saved yet | Puck `appState` |
| Published | what is in the database; there is no draft in the database | `publishedData` |

## Invariants

- `slug` is unique, starts with `/`, lowercase with hyphens.
- A dynamic page has one segment, `<ID>`, that matches a unique field of a registered adapter.
- Saving a page publishes it: the cached route is revalidated, including the previous slug.
- The block `type` stored in content is the export name in `src/sets`. Renaming an export breaks stored pages.
- An image's public `src` is derived from its id; bytes are never sent in lists.
