import { imageSchema, imageUpdateSchema } from './images.schemas'
import { z } from 'zod'

export type IImage = z.infer<typeof imageSchema>
export type IImageUpdate = z.infer<typeof imageUpdateSchema>

export type IImageResponse = IImage & {
    _id: string
    mimeType?: string
    /** Muda quando a imagem é editada; use em prévias para não ver o cache. */
    version?: string
}

export type IImageData = { data: string; mimeType: string; version: string }

export interface IImageModels {
    /** Metadados de todas as imagens, sem o binário. */
    getImages: () => Promise<IImageResponse[]>
    getImageById: (id: string) => Promise<IImageResponse | null>
    createImage: (image: IImage) => Promise<IImageResponse>
    updateImage: (image: IImageUpdate) => Promise<IImageResponse | null>
    /** Bytes brutos da imagem (base64 + mimeType) para serem servidos via API. */
    getImageData: (id: string) => Promise<IImageData | null>
}
