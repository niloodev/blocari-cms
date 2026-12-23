import { z } from 'zod'
import { imageFields } from '@/core/models/images/images.schemas'

export const galleryFormSchema = z.object({
    ...imageFields,
    // src pode ser um data URL (base64, no upload) ou um caminho servido pelo
    // próprio CMS (ex: /api/images/<id>, na edição) (por isso não usamos .url()).
    src: z.string().nonempty('Imagem é obrigatória'),
})

export type GalleryFormData = z.infer<typeof galleryFormSchema>
