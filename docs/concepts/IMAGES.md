---
paths:
  - "src/core/models/images/**"
  - "src/core/controllers/images/**"
  - "src/core/tools/base64Utils/**"
  - "src/modules/editor/tools/imagePreview/**"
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
- The address of an image never changes, so its cache must stay short. Previews in the editor go through `imagePreview` (`modules/editor/tools`), which appends `?v=<version>`; never store that suffix in a page.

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
| `selectedImagePayload` | same | the whole `IImageResponse`, which fills the form |
| `selectedImageTrigger` | `GalleryProperties` sets `true` after a successful save, `GalleryMenu` resets it | reloads the list |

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
6. `GalleryProperties.hook.tsx`: `defaultValues` and both `form.reset` calls.
7. `GalleryProperties.tsx`: a `FieldText` like the one for `alt`.
8. Tests: `stored` and `response` in `standalone.test.ts`, `labelToKey` and the create payload in `GalleryProperties.test.tsx`.

The controller needs no change. The field does not reach pages: the pickers store only `src`.

## Gotchas

- A replaced image takes up to a minute to appear on the site, and a browser that already had it may show the old one once more while it refreshes.
- SVGs uploaded by old versions are still served, but `next/image` refuses to optimize them: `imagePreview` marks them `unoptimized`. The pages menu has only the path of the OG image, so an SVG there shows no thumbnail.
- There is no delete: `deleteButton` in the constants is unused. The drag and drop text has no handler behind it.

## Tests

| File | Mocks |
|---|---|
| `standalone.test.ts` | `connectDB` and `./standalone.schemas` as chained queries that resolve on `lean` |
| `controllers/images/images.test.ts` | `@/core/models/images`; the schemas are the real ones |
| `GalleryProperties.test.tsx` | controllers, store, HeroUI, fields; `uploadFile()` replaces `global.FileReader` |
| `GalleryMenu.test.tsx` | `getImages`, store, `usePuck`, atoms |

`fields.test.tsx` mocks both image fields; each has its own test.
