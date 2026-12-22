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

- `src` has two meanings: a **data URL going in**, `/api/images/<id>` **coming out**. `srcFor` in `standalone.ts` is the only place that builds the public path.
- `src` is not stored: Mongo keeps `data` (base64 without the prefix) and `mimeType`. Only `getImageData` returns bytes. Every other model method returns `IImageResponse`, without `data`.
- `updateImage` rewrites the bytes only when `src` starts with `data:image/`. The edit form sends the served path back when the file did not change.
- Pages store the path string. Changing the `/api/images/<id>` format breaks stored content.
- `MAX_IMAGE_SIZE_MB` (`GalleryProperties.constants.ts`) and `bodySizeLimit` (`next.config.ts`) move together: base64 adds about 33%.
- Upload limits and allowed hosts: `docs/DECISIONS.md` 10 and 11 are the target. Check the code for what is already applied.

## Implementation

**Upload**
```
FieldFiles (File[]) -> handleFilesChange: size check, FileReader.readAsDataURL
  -> form 'src' = data URL (also the preview) -> galleryFormSchema
  -> createImage / updateImage (server action, imageSchema)
  -> standalone model: extractMimeTypeFromBase64 + removeDataUrlPrefix
  -> Mongo 'Images' { name, data, mimeType, alt, title }
  -> response with src = /api/images/<id>
```

**Serving**
```
<Image src="/api/images/<id>"> -> /_next/image -> GET /api/images/[id]
  -> getImageData -> Buffer.from(data, 'base64')
  -> Content-Type = mimeType, Cache-Control: public, 1 year, immutable (404 when missing)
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

1. `src/core/models/images/images.schemas.ts`: add it to `imageSchema`. `IImage` and `IImageResponse` are inferred.
2. `src/core/models/images/standalone/standalone.schemas.ts`: add it to the Mongoose schema, not `required` (old documents do not have it). Restart the dev server: the compiled model is reused.
3. `src/core/models/images/standalone/standalone.ts`: the returned object of `getImages`, `createImage`, `getImageById` and `updateImage`, plus the `create({...})` input and an `if (image.credit !== undefined)` in `updateImage`.
4. `src/core/models/images/api/api.ts`: only if the field is required in the type.
5. `GalleryProperties.schema.ts`: `galleryFormSchema`, or the resolver strips it.
6. `GalleryProperties.constants.ts`: label and placeholder in `BaseConstants`, `CREATE` and `EDIT`.
7. `GalleryProperties.hook.tsx`: `defaultValues`, both `form.reset` calls and the payload set after `updateImage`.
8. `GalleryProperties.tsx`: a `FieldText` like the one for `alt`.
9. `GalleryMenu.hook.tsx`: `selectedImagePayload` in `handleSelectImage`.
10. Tests: `makeDoc` and `expectedResponse` in `standalone.test.ts`, `labelToKey` and the create payload in `GalleryProperties.test.tsx`, the selection payload in `GalleryMenu.test.tsx`.

The controller needs no change. The field does not reach pages: the pickers store only `src`.

## Gotchas

- `GalleryMenu` puts only `src` and `name` in `selectedImagePayload`, so `alt` and `title` open empty when editing. Saving them untouched keeps the stored values.
- Creating an image calls `router.refresh()`, which gives `PuckWrapper` a new `page` and overwrites unsaved edits.
- MongoDB caps a document at 16 MB. Files above about 12 MB pass the 14 MB check and fail in `createImage`.
- Replacing the file keeps the id, so browsers and the optimizer keep the old image (`immutable`).
- `isValidImageUrl` accepts only `http(s)` URLs with an image extension, so the file row is empty when editing a gallery image.
- Gallery picks look like dynamic fields: `FieldImages` treats any string as one (edit opens the dynamic modal), `FieldCollectionImages` shows previews only when an item starts with `http`.
- After a create, the file row keeps the previous file although `src` was cleared.
- `getImageById` returns an object with empty fields for an unknown id. An id that is not an ObjectId throws, and the route answers 500.
- `getImages` reads `data` from Mongo and drops it in the mapping. `GalleryMenu` fetches twice on the first mount and after each save.
- There is no delete: `deleteButton` in the constants is unused. The drag and drop text has no handler behind it.

## Tests

| File | Mocks |
|---|---|
| `standalone.test.ts` | `connectDB` and `./standalone.schemas` (`find`, `create`, `findById`); documents from `makeDoc` |
| `controllers/images/images.test.ts` | `@/core/models/images` and `imageSchema.safeParse` |
| `GalleryProperties.test.tsx` | controllers, store, HeroUI, fields; `uploadFile()` replaces `global.FileReader` |
| `GalleryMenu.test.tsx` | `getImages`, store, `usePuck`, atoms |

No tests yet: `route.ts`, `FieldImages`, `FieldCollectionImages`, `ImagesSearchModal`, `urlUtils`. `fields.test.tsx` mocks both image fields.
