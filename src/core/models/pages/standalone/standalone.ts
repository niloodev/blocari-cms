import { connectDB } from '@/core/services/mongodb'
import { IPageDocument, IPageModels, IPageResponse } from '../pages.types'
import { pagesModel } from './standalone.schemas'
import { isValidObjectId, mongo, Types } from 'mongoose'
import { pageErrors } from '@/core/controllers/pages/pages.errors'

type StoredPage = IPageDocument & { _id: Types.ObjectId }

/**
 * As primeiras versões gravavam `content` como texto. Essas páginas abrem
 * vazias, mas com os dados que têm, para poderem ser editadas ou excluídas.
 */
const readContent = ({ title, slug, content }: StoredPage) =>
    typeof content === 'object'
        ? content
        : { root: { props: { title, slug } }, content: [], zones: {} }

const toResponse = (page: StoredPage): IPageResponse => ({
    _id: page._id.toString(),
    title: page.title,
    slug: page.slug,
    content: readContent(page),
    dynamicAdaptor: page.dynamicAdaptor,
    description: page.description,
    canonical: page.canonical,
    opengraphImage: page.opengraphImage,
})

/** Campos gravados, um a um: nada além deles chega ao banco. */
const toDocument = (page: IPageDocument): IPageDocument => ({
    title: page.title,
    slug: page.slug,
    content: page.content,
    dynamicAdaptor: page.dynamicAdaptor ?? '',
    description: page.description ?? '',
    canonical: page.canonical ?? '',
    opengraphImage: page.opengraphImage ?? '',
})

const escapeRegex = (text: string) =>
    text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

const isDuplicateKey = (error: unknown) =>
    error instanceof mongo.MongoServerError && error.code === 11000

const getPages: IPageModels['getPages'] = async (isDynamic, search) => {
    await connectDB()

    const query: Record<string, unknown> = {}

    if (isDynamic !== undefined)
        query.dynamicAdaptor = isDynamic
            ? { $nin: ['', null] }
            : { $in: ['', null] }

    if (search) {
        const contains = { $regex: escapeRegex(search), $options: 'i' }
        query.$or = [{ title: contains }, { slug: contains }]
    }

    const pages = await pagesModel
        .find(query)
        .select('title slug dynamicAdaptor opengraphImage updatedAt')
        .lean<StoredPage[]>()

    return pages.map(page => ({
        _id: page._id.toString(),
        title: page.title,
        slug: page.slug,
        dynamicAdaptor: page.dynamicAdaptor,
        opengraphImage: page.opengraphImage,
        updatedAt: page.updatedAt,
    }))
}

const createPage: IPageModels['createPage'] = async newPage => {
    await connectDB()
    try {
        return toResponse(await pagesModel.create(toDocument(newPage)))
    } catch (error) {
        throw new Error(
            isDuplicateKey(error)
                ? pageErrors.slugAlreadyExists
                : pageErrors.pageNotCreated,
        )
    }
}

const getPageBySlug: IPageModels['getPageBySlug'] = async slug => {
    await connectDB()
    const page = await pagesModel.findOne({ slug }).lean<StoredPage>()
    return page && toResponse(page)
}

const getPageById: IPageModels['getPageById'] = async id => {
    if (!isValidObjectId(id)) return null
    await connectDB()
    const page = await pagesModel.findById(id).lean<StoredPage>()
    return page && toResponse(page)
}

const updatePage: IPageModels['updatePage'] = async page => {
    if (!isValidObjectId(page._id)) return null
    await connectDB()
    try {
        const updatedPage = await pagesModel
            .findByIdAndUpdate(
                page._id,
                { $set: toDocument(page) },
                { new: true, runValidators: true },
            )
            .lean<StoredPage>()
        return updatedPage && toResponse(updatedPage)
    } catch (error) {
        throw new Error(
            isDuplicateKey(error)
                ? pageErrors.slugAlreadyExists
                : pageErrors.pageNotUpdated,
        )
    }
}

const deletePage: IPageModels['deletePage'] = async id => {
    if (!isValidObjectId(id)) return null
    await connectDB()
    const deletedPage = await pagesModel
        .findByIdAndDelete(id)
        .lean<StoredPage>()
    return deletedPage && toResponse(deletedPage)
}

export const pageModels: IPageModels = {
    getPages,
    createPage,
    getPageBySlug,
    getPageById,
    updatePage,
    deletePage,
}
