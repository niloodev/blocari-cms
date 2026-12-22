import { notImplemented } from '@/core/tools/notImplemented'
import { IImageModels } from '../images.types'

/** Ainda não há contrato de backend para este modo (ver docs/DECISIONS.md). */
export const imageModels: IImageModels = {
    getImages: notImplemented('getImages'),
    createImage: notImplemented('createImage'),
    getImageById: notImplemented('getImageById'),
    updateImage: notImplemented('updateImage'),
    getImageData: notImplemented('getImageData'),
}
