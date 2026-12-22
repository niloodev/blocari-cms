import { notImplemented } from '@/core/tools/notImplemented'
import { IPageModels } from '../pages.types'

/** Ainda não há contrato de backend para este modo (ver docs/DECISIONS.md). */
export const pageModels: IPageModels = {
    getPages: notImplemented('getPages'),
    createPage: notImplemented('createPage'),
    getPageBySlug: notImplemented('getPageBySlug'),
    getPageById: notImplemented('getPageById'),
    updatePage: notImplemented('updatePage'),
    deletePage: notImplemented('deletePage'),
}
