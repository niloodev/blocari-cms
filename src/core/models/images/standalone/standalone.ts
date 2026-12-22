import { connectDB } from '@/core/services/mongodb'
import { IImage, IImageModels, IImageResponse } from '../images.types'
import { imagesModel } from './standalone.schemas'
import { imageErrors } from '@/core/controllers/images/images.errors'
import { detectImageType, removeDataUrlPrefix } from '@/core/tools'
import { isValidObjectId, Types } from 'mongoose'

type StoredImage = Omit<IImage, '_id' | 'src'> & {
    _id: Types.ObjectId
    data: string
    mimeType: string
    updatedAt?: Date
}

/** Imagens gravadas antes de a data ser registrada ficam na versão 0. */
const versionOf = (image: Pick<StoredImage, 'updatedAt'>) =>
    String(image.updatedAt?.getTime() ?? 0)

const toResponse = (image: Omit<StoredImage, 'data'>): IImageResponse => ({
    _id: image._id.toString(),
    name: image.name,
    /** Caminho público servido pela rota /api/images/[id]. */
    src: `/api/images/${image._id}`,
    alt: image.alt,
    title: image.title,
    mimeType: image.mimeType,
    version: versionOf(image),
})

/** Binário e tipo de um data URL. O tipo vem dos bytes, não do que foi dito. */
const toBinary = (src: string) => {
    const mimeType = detectImageType(src)
    if (!mimeType) throw new Error(imageErrors.imageNotValid)
    return { data: removeDataUrlPrefix(src), mimeType }
}

const getImages: IImageModels['getImages'] = async () => {
    await connectDB()
    const images = await imagesModel
        .find()
        .select('-data')
        .lean<Omit<StoredImage, 'data'>[]>()
    return images.map(toResponse)
}

const createImage: IImageModels['createImage'] = async ({
    name,
    alt,
    title,
    src,
}) => {
    await connectDB()
    try {
        return toResponse(
            await imagesModel.create({ name, alt, title, ...toBinary(src) }),
        )
    } catch {
        throw new Error(imageErrors.imageNotCreated)
    }
}

const getImageById: IImageModels['getImageById'] = async id => {
    if (!isValidObjectId(id)) return null
    await connectDB()
    const image = await imagesModel
        .findById(id)
        .select('-data')
        .lean<Omit<StoredImage, 'data'>>()
    return image && toResponse(image)
}

const updateImage: IImageModels['updateImage'] = async ({
    _id,
    name,
    alt,
    title,
    src,
}) => {
    if (!isValidObjectId(_id)) return null
    await connectDB()
    try {
        const updatedImage = await imagesModel
            .findByIdAndUpdate(
                _id,
                {
                    $set: {
                        name,
                        ...(alt !== undefined && { alt }),
                        ...(title !== undefined && { title }),
                        // Só regrava o binário se uma nova imagem foi enviada.
                        ...(src.startsWith('data:') && toBinary(src)),
                    },
                },
                { new: true, runValidators: true },
            )
            .select('-data')
            .lean<Omit<StoredImage, 'data'>>()
        return updatedImage && toResponse(updatedImage)
    } catch {
        throw new Error(imageErrors.imageNotUpdated)
    }
}

const getImageData: IImageModels['getImageData'] = async id => {
    if (!isValidObjectId(id)) return null
    await connectDB()
    const image = await imagesModel
        .findById(id)
        .select('data mimeType updatedAt')
        .lean<StoredImage>()
    if (!image?.data || !image.mimeType) return null
    return {
        data: image.data,
        mimeType: image.mimeType,
        version: versionOf(image),
    }
}

export const imageModels: IImageModels = {
    getImages,
    createImage,
    getImageById,
    updateImage,
    getImageData,
}
