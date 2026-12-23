'use server'

import { isAdmin } from '@/core/services/auth'
import { authErrors } from '@/core/controllers/auth/auth.errors'
import { idSchema } from '@/core/models/models.schemas'
import {
    imageSchema,
    imageUpdateSchema,
} from '@/core/models/images/images.schemas'
import { IImageController } from './images.types'
import {
    getImages as getImagesModel,
    createImage as createImageModel,
    getImageById as getImageByIdModel,
    updateImage as updateImageModel,
} from '@/core/models/images'
import { imageErrors } from '@/core/models/images/images.errors'

export const getImages: IImageController['getImages'] = async () => {
    if (!(await isAdmin()))
        return { status: 'error', error: authErrors.unauthorized }
    const images = await getImagesModel()

    return {
        status: 'success',
        message: 'Imagens carregadas com sucesso',
        payload: images,
    }
}

export const getImageById: IImageController['getImageById'] = async id => {
    if (!(await isAdmin()))
        return { status: 'error', error: authErrors.unauthorized }
    if (!id) return { status: 'error', error: imageErrors.idIsRequired }

    if (!idSchema.safeParse(id).success)
        return { status: 'error', error: imageErrors.imageNotFound }

    const image = await getImageByIdModel(id)
    if (!image) return { status: 'error', error: imageErrors.imageNotFound }

    return {
        status: 'success',
        message: 'Imagem carregada com sucesso',
        payload: image,
    }
}

export const createImage: IImageController['createImage'] = async image => {
    if (!(await isAdmin()))
        return { status: 'error', error: authErrors.unauthorized }
    const parsed = imageSchema.safeParse(image)
    if (!parsed.success)
        return { status: 'error', error: imageErrors.imageNotValid }

    // O binário (base64) é persistido no MongoDB pelo model; o src público
    // é derivado do _id e servido pela rota /api/images/[id].
    const newImage = await createImageModel(parsed.data)
    return {
        status: 'success',
        message: 'Imagem criada com sucesso',
        payload: newImage,
    }
}

export const updateImage: IImageController['updateImage'] = async image => {
    if (!(await isAdmin()))
        return { status: 'error', error: authErrors.unauthorized }
    if (!image?._id) return { status: 'error', error: imageErrors.idIsRequired }
    const parsed = imageUpdateSchema.safeParse(image)
    if (!parsed.success)
        return { status: 'error', error: imageErrors.imageNotValid }

    const updatedImage = await updateImageModel(parsed.data)
    if (!updatedImage)
        return { status: 'error', error: imageErrors.imageNotFound }

    return {
        status: 'success',
        message: 'Imagem atualizada com sucesso',
        payload: updatedImage,
    }
}
