import { IPage, IPageResponse, IPageSummary } from '@/core/models/pages'
import { AuthError } from '../auth/auth.types'
import { BaseError, BaseResponse } from '../controllers.types'
import { pageErrors } from '@/core/models/pages/pages.errors'

type PageErrorsValues = (typeof pageErrors)[keyof typeof pageErrors]

export type IPageControllerResponse<T> =
    | BaseResponse<T>
    | BaseError<PageErrorsValues | AuthError>

export interface IPageController {
    getPages: (
        isDynamic?: boolean,
        search?: string,
    ) => Promise<IPageControllerResponse<IPageSummary[]>>
    getPageBySlug: (
        slug: string,
    ) => Promise<IPageControllerResponse<IPageResponse>>
    getPageById: (id: string) => Promise<IPageControllerResponse<IPageResponse>>
    createPage: (page: IPage) => Promise<IPageControllerResponse<IPageResponse>>
    updatePage: (page: IPage) => Promise<IPageControllerResponse<IPageResponse>>
    deletePage: (id: string) => Promise<IPageControllerResponse<IPageResponse>>
}
