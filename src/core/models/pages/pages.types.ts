import { pageSchema } from './pages.schemas'
import { z } from 'zod'

export type IPage = z.infer<typeof pageSchema>

export type IPageResponse = IPage & { _id: string }

/** O que listas precisam: tudo menos o conteúdo. */
export type IPageSummary = Pick<
    IPageResponse,
    '_id' | 'title' | 'slug' | 'dynamicAdaptor' | 'opengraphImage'
> & {
    /** Ausente em páginas salvas antes de a data ser registrada. */
    updatedAt?: Date
}

/** Documento gravado no MongoDB. */
export type IPageDocument = Omit<IPage, '_id'> & { updatedAt?: Date }

export interface IPageModels {
    getPages: (isDynamic?: boolean, search?: string) => Promise<IPageSummary[]>
    getPageBySlug: (slug: string) => Promise<IPageResponse | null>
    getPageById: (id: string) => Promise<IPageResponse | null>
    createPage: (page: IPage) => Promise<IPageResponse>
    updatePage: (page: IPageResponse) => Promise<IPageResponse | null>
    deletePage: (id: string) => Promise<IPageResponse | null>
}
