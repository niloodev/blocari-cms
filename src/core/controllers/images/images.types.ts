import { IImage, IImageResponse, IImageUpdate } from '@/core/models/images'
import { AuthError } from '../auth/auth.types'
import { BaseError, BaseResponse } from '../controllers.types'
import { imageErrors } from '@/core/models/images/images.errors'

type ImageErrorsValues = (typeof imageErrors)[keyof typeof imageErrors]

export type IImageControllerResponse<T> =
    | BaseResponse<T>
    | BaseError<ImageErrorsValues | AuthError>

export interface IImageController {
    getImages: () => Promise<IImageControllerResponse<IImageResponse[]>>
    getImageById: (
        id: string,
    ) => Promise<IImageControllerResponse<IImageResponse>>
    createImage: (
        image: IImage,
    ) => Promise<IImageControllerResponse<IImageResponse>>
    updateImage: (
        image: IImageUpdate,
    ) => Promise<IImageControllerResponse<IImageResponse>>
}
