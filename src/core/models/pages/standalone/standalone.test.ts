import { mongo, Types } from 'mongoose'
import { pageModels } from './standalone'
import { pagesModel } from './standalone.schemas'
import { pageErrors } from '@/core/controllers/pages/pages.errors'
import { IPage } from '../pages.types'

vi.mock('@/core/services/mongodb', () => ({ connectDB: vi.fn() }))

vi.mock('./standalone.schemas', () => ({
    pagesModel: {
        find: vi.fn(),
        create: vi.fn(),
        findOne: vi.fn(),
        findById: vi.fn(),
        findByIdAndUpdate: vi.fn(),
        findByIdAndDelete: vi.fn(),
    },
}))

const id = '64b7f0f0f0f0f0f0f0f0f0f0'

const page: IPage = {
    title: 'Página',
    slug: '/pagina',
    content: { root: {}, content: [], zones: {} },
    dynamicAdaptor: '',
    description: 'Descrição',
    canonical: '',
    opengraphImage: '',
}
const stored = { ...page, _id: new Types.ObjectId(id), __v: 0 }
const response = { ...page, _id: id }

/** Query do Mongoose: encadeia e resolve no `lean`. */
const query = (result: unknown) => {
    const chain = {
        select: vi.fn(() => chain),
        lean: vi.fn(() =>
            result instanceof Error
                ? Promise.reject(result)
                : Promise.resolve(result),
        ),
    }
    return chain as never
}

const duplicateKey = new mongo.MongoServerError({
    message: 'duplicate key error',
    code: 11000,
})

describe('Standalone: Pages', () => {
    beforeEach(() => vi.clearAllMocks())

    describe('getPages', () => {
        it('should list pages without their content', async () => {
            const { content: _content, ...summary } = stored
            const updatedAt = new Date()
            const chain = query([{ ...summary, updatedAt }])
            vi.mocked(pagesModel.find).mockReturnValue(chain)

            const result = await pageModels.getPages()

            expect(pagesModel.find).toHaveBeenCalledWith({})
            expect(
                (chain as { select: ReturnType<typeof vi.fn> }).select,
            ).toHaveBeenCalledWith(expect.not.stringContaining('content'))
            expect(result).toEqual([
                {
                    _id: id,
                    title: page.title,
                    slug: page.slug,
                    dynamicAdaptor: '',
                    opengraphImage: '',
                    updatedAt,
                },
            ])
        })

        it.each([
            [true, { dynamicAdaptor: { $nin: ['', null] } }],
            [false, { dynamicAdaptor: { $in: ['', null] } }],
        ])('should filter by isDynamic %s', async (isDynamic, filter) => {
            vi.mocked(pagesModel.find).mockReturnValue(query([]))
            await pageModels.getPages(isDynamic)
            expect(pagesModel.find).toHaveBeenCalledWith(filter)
        })

        it('should search for the literal text, not a regex', async () => {
            vi.mocked(pagesModel.find).mockReturnValue(query([]))
            await pageModels.getPages(undefined, '(a+)+$')
            const contains = {
                $regex: '\\(a\\+\\)\\+\\$',
                $options: 'i',
            }
            expect(pagesModel.find).toHaveBeenCalledWith({
                $or: [{ title: contains }, { slug: contains }],
            })
        })
    })

    it('should open a page whose content is text, from the first versions', async () => {
        vi.mocked(pagesModel.findById).mockReturnValue(
            query({ ...stored, content: 'Home' }),
        )
        expect((await pageModels.getPageById(id))?.content).toEqual({
            root: { props: { title: page.title, slug: page.slug } },
            content: [],
            zones: {},
        })
    })

    describe('createPage', () => {
        it('should store only the known fields', async () => {
            vi.mocked(pagesModel.create).mockResolvedValue(stored as never)

            const result = await pageModels.createPage({
                ...page,
                _id: id,
                isAdmin: true,
            } as IPage)

            expect(pagesModel.create).toHaveBeenCalledWith(page)
            expect(result).toEqual(response)
        })

        it.each([
            [duplicateKey, pageErrors.slugAlreadyExists],
            [new Error('Error'), pageErrors.pageNotCreated],
        ])('should translate %s', async (error, message) => {
            vi.mocked(pagesModel.create).mockRejectedValue(error)
            await expect(pageModels.createPage(page)).rejects.toThrow(message)
        })
    })

    describe('getPageBySlug', () => {
        it('should return the page, or null when there is none', async () => {
            vi.mocked(pagesModel.findOne).mockReturnValueOnce(query(stored))
            expect(await pageModels.getPageBySlug('/pagina')).toEqual(response)
            expect(pagesModel.findOne).toHaveBeenCalledWith({ slug: '/pagina' })

            vi.mocked(pagesModel.findOne).mockReturnValueOnce(query(null))
            expect(await pageModels.getPageBySlug('/nada')).toBeNull()
        })
    })

    describe('getPageById', () => {
        it('should return the page, or null when there is none', async () => {
            vi.mocked(pagesModel.findById).mockReturnValueOnce(query(stored))
            expect(await pageModels.getPageById(id)).toEqual(response)

            vi.mocked(pagesModel.findById).mockReturnValueOnce(query(null))
            expect(await pageModels.getPageById(id)).toBeNull()
        })
    })

    describe('updatePage', () => {
        it('should replace the known fields only', async () => {
            vi.mocked(pagesModel.findByIdAndUpdate).mockReturnValue(
                query(stored),
            )

            const result = await pageModels.updatePage({
                ...response,
                extra: 1,
            } as typeof response)

            expect(pagesModel.findByIdAndUpdate).toHaveBeenCalledWith(
                id,
                { $set: page },
                { new: true, runValidators: true },
            )
            expect(result).toEqual(response)
        })

        it('should return null when the page does not exist', async () => {
            vi.mocked(pagesModel.findByIdAndUpdate).mockReturnValue(query(null))
            expect(await pageModels.updatePage(response)).toBeNull()
        })

        it.each([
            [duplicateKey, pageErrors.slugAlreadyExists],
            [new Error('Error'), pageErrors.pageNotUpdated],
        ])('should translate %s', async (error, message) => {
            vi.mocked(pagesModel.findByIdAndUpdate).mockReturnValue(
                query(error),
            )
            await expect(pageModels.updatePage(response)).rejects.toThrow(
                message,
            )
        })
    })

    describe('deletePage', () => {
        it('should return the deleted page, or null', async () => {
            vi.mocked(pagesModel.findByIdAndDelete).mockReturnValueOnce(
                query(stored),
            )
            expect(await pageModels.deletePage(id)).toEqual(response)

            vi.mocked(pagesModel.findByIdAndDelete).mockReturnValueOnce(
                query(null),
            )
            expect(await pageModels.deletePage(id)).toBeNull()
        })
    })

    it('should not query with an invalid id', async () => {
        expect(await pageModels.getPageById('nada')).toBeNull()
        expect(await pageModels.deletePage('nada')).toBeNull()
        expect(
            await pageModels.updatePage({ ...response, _id: 'nada' }),
        ).toBeNull()
        expect(pagesModel.findById).not.toHaveBeenCalled()
        expect(pagesModel.findByIdAndDelete).not.toHaveBeenCalled()
        expect(pagesModel.findByIdAndUpdate).not.toHaveBeenCalled()
    })
})
