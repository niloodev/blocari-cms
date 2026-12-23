import { z } from 'zod'
import { detectImageType, getBase64Size } from '@/core/tools/base64Utils'
import { idSchema } from '../models.schemas'
import { MAX_IMAGE_SIZE_BYTES, MAX_IMAGE_SIZE_MB } from './images.constants'

export const imageFields = {
    name: z
        .string()
        .trim()
        .nonempty('Nome da imagem é obrigatório')
        .max(200, 'Nome da imagem deve ter até 200 caracteres'),
    alt: z
        .string()
        .max(500, 'Texto alternativo deve ter até 500 caracteres')
        .optional(),
    title: z.string().max(200, 'Título deve ter até 200 caracteres').optional(),
}

/** Imagem enviada: data URL cujo conteúdo é mesmo de um formato aceito. */
const uploadedSrcSchema = z
    .string()
    .nonempty('Imagem é obrigatória')
    // O tamanho vem primeiro: não vale decodificar o que já passou do limite.
    .refine(src => getBase64Size(src) <= MAX_IMAGE_SIZE_BYTES, {
        message: `A imagem deve ter no máximo ${MAX_IMAGE_SIZE_MB} MB`,
    })
    .refine(src => detectImageType(src) !== null, {
        message: 'Formato não aceito. Use JPEG, PNG, WebP, AVIF ou GIF',
    })

export const imageSchema = z.object({
    _id: idSchema.optional(),
    ...imageFields,
    src: uploadedSrcSchema,
})

/** Na edição, `src` também pode ser o caminho atual: o binário não muda. */
export const imageUpdateSchema = z.object({
    _id: idSchema,
    ...imageFields,
    src: z.union([z.string().startsWith('/api/images/'), uploadedSrcSchema]),
})
