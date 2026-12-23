'use server'

import { isAdmin } from '@/core/services/auth'
import { authErrors } from '@/core/controllers/auth/auth.errors'
import {
    pageSchema,
    pageSearchSchema,
    slugSchema,
} from '@/core/models/pages/pages.schemas'
import { idSchema } from '@/core/models/models.schemas'
import { IPageController } from './pages.types'
import {
    getPages as getPagesModel,
    createPage as createPageModel,
    getPageBySlug as getPageBySlugModel,
    updatePage as updatePageModel,
    getPageById as getPageByIdModel,
    deletePage as deletePageModel,
} from '@/core/models/pages'
import { pageErrors } from '@/core/models/pages/pages.errors'
import { revalidatePages } from './pages.utils'

export const getPages: IPageController['getPages'] = async (
    isDynamic,
    search,
) => {
    if (!(await isAdmin()))
        return { status: 'error', error: authErrors.unauthorized }
    const parsedSearch = pageSearchSchema.safeParse(search)
    if (!parsedSearch.success)
        return { status: 'error', error: pageErrors.searchNotValid }

    const pages = await getPagesModel(
        // Argumento de action não tem tipo garantido: só booleanos filtram.
        typeof isDynamic === 'boolean' ? isDynamic : undefined,
        parsedSearch.data,
    )

    return {
        status: 'success',
        message: 'Páginas carregadas com sucesso',
        payload: pages,
    }
}

export const getPageBySlug: IPageController['getPageBySlug'] = async slug => {
    if (!(await isAdmin()))
        return { status: 'error', error: authErrors.unauthorized }
    if (!slug) return { status: 'error', error: pageErrors.slugIsRequired }

    if (!slugSchema.safeParse(slug).success)
        return { status: 'error', error: pageErrors.pageNotFound }

    const page = await getPageBySlugModel(slug)
    if (!page) return { status: 'error', error: pageErrors.pageNotFound }

    return {
        status: 'success',
        message: 'Página carregada com sucesso',
        payload: page,
    }
}

export const getPageById: IPageController['getPageById'] = async id => {
    if (!(await isAdmin()))
        return { status: 'error', error: authErrors.unauthorized }
    if (!id) return { status: 'error', error: pageErrors.idIsRequired }

    if (!idSchema.safeParse(id).success)
        return { status: 'error', error: pageErrors.pageNotFound }

    const page = await getPageByIdModel(id)
    if (!page) return { status: 'error', error: pageErrors.pageNotFound }

    return {
        status: 'success',
        message: 'Página carregada com sucesso',
        payload: page,
    }
}

export const createPage: IPageController['createPage'] = async page => {
    if (!(await isAdmin()))
        return { status: 'error', error: authErrors.unauthorized }
    const parsed = pageSchema.safeParse(page)
    if (!parsed.success)
        return { status: 'error', error: pageErrors.pageNotValid }

    try {
        const newPage = await createPageModel(parsed.data)
        revalidatePages(newPage)
        return {
            status: 'success',
            message: 'Página criada com sucesso',
            payload: newPage,
        }
    } catch (error) {
        if ((error as Error)?.message === pageErrors.slugAlreadyExists)
            return { status: 'error', error: pageErrors.slugAlreadyExists }
        throw error
    }
}

export const updatePage: IPageController['updatePage'] = async page => {
    if (!(await isAdmin()))
        return { status: 'error', error: authErrors.unauthorized }
    if (!page?._id) return { status: 'error', error: pageErrors.idIsRequired }
    const parsed = pageSchema.safeParse(page)
    if (!parsed.success)
        return { status: 'error', error: pageErrors.pageNotValid }

    try {
        const previousPage = await getPageByIdModel(page._id)
        const updatedPage =
            previousPage &&
            (await updatePageModel({ ...parsed.data, _id: page._id }))
        if (!updatedPage)
            return { status: 'error', error: pageErrors.pageNotFound }

        revalidatePages(previousPage, updatedPage)
        return {
            status: 'success',
            message: 'Página atualizada com sucesso',
            payload: updatedPage,
        }
    } catch (error) {
        if ((error as Error)?.message === pageErrors.slugAlreadyExists)
            return { status: 'error', error: pageErrors.slugAlreadyExists }
        throw error
    }
}

export const deletePage: IPageController['deletePage'] = async id => {
    if (!(await isAdmin()))
        return { status: 'error', error: authErrors.unauthorized }
    if (!id) return { status: 'error', error: pageErrors.idIsRequired }

    if (!idSchema.safeParse(id).success)
        return { status: 'error', error: pageErrors.pageNotFound }

    const deletedPage = await deletePageModel(id)
    if (!deletedPage) return { status: 'error', error: pageErrors.pageNotFound }

    revalidatePages(deletedPage)
    return {
        status: 'success',
        message: 'Página deletada com sucesso',
        payload: deletedPage,
    }
}
