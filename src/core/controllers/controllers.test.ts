import { readdirSync } from 'node:fs'
import * as images from './images'
import * as pages from './pages'
import * as imageModels from '@/core/models/images'
import * as pageModels from '@/core/models/pages'
import { authErrors } from './auth/auth.errors'
import { isAdmin } from '@/core/services/auth'

vi.mock('@/core/services/auth', () => ({ isAdmin: vi.fn() }))
vi.mock('next/cache', () => ({ revalidatePath: vi.fn() }))
vi.mock('@/core/models/pages', () => ({
    getPages: vi.fn(),
    createPage: vi.fn(),
    getPageBySlug: vi.fn(),
    updatePage: vi.fn(),
    getPageById: vi.fn(),
    deletePage: vi.fn(),
}))
vi.mock('@/core/models/images', () => ({
    getImages: vi.fn(),
    getImageById: vi.fn(),
    createImage: vi.fn(),
    updateImage: vi.fn(),
}))

type Action = (...args: unknown[]) => Promise<unknown>

// Percorre os exports: uma action nova sem checagem de sessão falha aqui.
const actions = Object.entries({ ...pages, ...images }) as [string, Action][]

describe('Controllers: sessão', () => {
    it('should cover every server action', () => {
        expect(actions.length).toBeGreaterThanOrEqual(10)

        // Um controller novo precisa entrar na lista acima.
        const folders = readdirSync(__dirname, { withFileTypes: true })
            .filter(entry => entry.isDirectory())
            .map(entry => entry.name)
        expect(folders.sort()).toEqual(['auth', 'images', 'pages'])
    })

    it.each(actions)(
        '%s should refuse a request without a session',
        async (_name, action) => {
            vi.mocked(isAdmin).mockResolvedValue(false)

            expect(await action({ _id: '1' })).toEqual({
                status: 'error',
                error: authErrors.unauthorized,
            })
            Object.values({ ...pageModels, ...imageModels }).forEach(model =>
                expect(model).not.toHaveBeenCalled(),
            )
        },
    )
})
