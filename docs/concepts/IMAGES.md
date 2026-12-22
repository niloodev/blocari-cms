---
paths:
  - "src/core/models/images/**"
  - "src/core/controllers/images/**"
  - "src/core/tools/base64Utils/**"
  - "src/core/tools/urlUtils/**"
  - "src/app/api/images/**"
  - "src/modules/editor/menus/GalleryMenu/**"
  - "src/modules/editor/properties/GalleryProperties/**"
  - "src/modules/editor/fields/FieldImages/**"
  - "src/modules/editor/fields/FieldCollectionImages/**"
  - "src/modules/editor/fields/FieldFiles/**"
  - "src/modules/editor/components/molecules/ImagesSearchModal/**"
  - "src/modules/editor/components/atoms/ImageButton/**"
  - "next.config.ts"
---

# Images

Concept: images uploaded in the editor, stored as base64 in MongoDB and served by a route that `next/image` can optimize. Code: `src/core/**/images`, `src/app/api/images`, `GalleryMenu`, `GalleryProperties`.

## Rules

- `src` has two meanings: a **data URL going in**, `/api/images/<id>` **coming out**. `toResponse` in `standalone.ts` is the only place that builds the public path.
- `src` is not stored: Mongo keeps `data` (base64 without the prefix) and `mimeType`. Only `getImageData` loads bytes. Every other method projects `-data` and returns `IImageResponse`.
- `updateImage` rewrites the bytes only when `src` starts with `data:`. The edit form sends the served path back when the file did not change.
- Pages store the path string. Changing the `/api/images/<id>` format breaks stored content.
- The type comes from the first bytes (`detectImageType`), never from the data URL or the file name. JPEG, PNG, WebP, AVIF and GIF only.
- `MAX_IMAGE_SIZE_MB` (`images.constants.ts`) and `bodySizeLimit` (`next.config.ts`) move together: base64 adds about 33%.
- The address of an image never changes, so its cache must stay short. Previews in the editor append `?v=<version>`; never store that suffix in a page.

## Implementation

**Upload**
```
FieldFiles (File[]) -> handleFilesChange: size check, FileReader.readAsDataURL
  -> form 'src' = data URL (also the preview) -> galleryFormSchema
  -> createImage / updateImage (server action, imageSchema or imageUpdateSchema)
  -> standalone model: detectImageType + removeDataUrlPrefix
  -> Mongo 'Images' { name, data, mimeType, alt, title }
  -> response with src = /api/images/<id>
```

**Serving**
```
<Image src="/api/images/<id>"> -> /_next/image -> GET /api/images/[id]
  -> getImageData -> Buffer.from(data, 'base64')
  -> Content-Type = mimeType, ETag, 1 minute of cache, nosniff, sandbox CSP (404 when missing)
```

- The preview before saving is a data URL, which `next/image` does not optimize. `next.config.ts` `images` sets the external hosts and SVG handling. The gallery path is same-origin and does not depend on `remotePatterns`.

**Editor state** (`sharedMenuData` in the editor store, untyped keys)

| Key | Written by | Meaning |
|---|---|---|
| `selectedImageId` | `GalleryMenu`, `GalleryProperties` | `null` = create mode, id = edit mode |
| `selectedImagePayload` | same | values that fill the form |
| `selectedImageTrigger` | `GalleryProperties` sets `true` after submit, `GalleryMenu` resets it | reloads the list |

**Picking an image for a prop**

| Field type | Component | Modal mode | Stored value |
|---|---|---|---|
| `images` | `FieldImages` | `single` | `src` string, or a placeholder |
| `collection-images` | `FieldCollectionImages` | `multiple` | `src` strings joined with `,`, or a placeholder |

- Both open `ImagesSearchModal`, which calls `getImages` and filters by `name` in the browser.
- `FieldFiles` is only the upload input of `GalleryProperties` (`limit={1}`). Only `opengraphImage` (`editor.config.tsx`) uses `images` today. No block uses either type.

## Recipe

Add a metadata field to the image, for example `credit`. Copy how `alt` travels.

1. `src/core/models/images/images.schemas.ts`: add it to `imageFields`, with a limit. The types are inferred.
2. `src/core/models/images/standalone/standalone.schemas.ts`: add it to the Mongoose schema, not `required` (old documents do not have it). Restart the dev server: the compiled model is reused.
3. `src/core/models/images/standalone/standalone.ts`: `toResponse`, the `create({...})` input and the `$set` of `updateImage`.
4. `GalleryProperties.schema.ts`: `galleryFormSchema`, or the resolver strips it.
5. `GalleryProperties.constants.ts`: label and placeholder in `BaseConstants`, `CREATE` and `EDIT`.
6. `GalleryProperties.hook.tsx`: `defaultValues`, both `form.reset` calls and the payload set after `updateImage`.
7. `GalleryProperties.tsx`: a `FieldText` like the one for `alt`.
8. `GalleryMenu.hook.tsx`: `selectedImagePayload` in `handleSelectImage`.
9. Tests: `stored` and `response` in `standalone.test.ts`, `labelToKey` and the create payload in `GalleryProperties.test.tsx`, the selection payload in `GalleryMenu.test.tsx`.

The controller needs no change. The field does not reach pages: the pickers store only `src`.

## Gotchas

- `GalleryMenu` puts only `src` and `name` in `selectedImagePayload`, so `alt` and `title` open empty when editing. Saving them untouched keeps the stored values.
- Creating an image calls `router.refresh()`, which gives `PuckWrapper` a new `page` and overwrites unsaved edits.
- A replaced image takes up to a minute to appear on the site.
- SVGs uploaded by old versions are still served, but `next/image` refuses to optimize them: use `unoptimized` when `mimeType` is `image/svg+xml`.
- `isValidImageUrl` accepts only `http(s)` URLs with an image extension, so the file row is empty when editing a gallery image.
- Gallery picks look like dynamic fields: `FieldImages` treats any string as one (edit opens the dynamic modal), `FieldCollectionImages` shows previews only when an item starts with `http`.
- After a create, the file row keeps the previous file although `src` was cleared.
- `GalleryMenu` fetches twice on the first mount and after each save.
- There is no delete: `deleteButton` in the constants is unused. The drag and drop text has no handler behind it.

## Tests

| File | Mocks |
|---|---|
| `standalone.test.ts` | `connectDB` and `./standalone.schemas` as chained queries that resolve on `lean` |
| `controllers/images/images.test.ts` | `@/core/models/images`; the schemas are the real ones |
| `GalleryProperties.test.tsx` | controllers, store, HeroUI, fields; `uploadFile()` replaces `global.FileReader` |
| `GalleryMenu.test.tsx` | `getImages`, store, `usePuck`, atoms |

No tests yet: `FieldImages`, `FieldCollectionImages`, `ImagesSearchModal`, `urlUtils`. `fields.test.tsx` mocks both image fields.
