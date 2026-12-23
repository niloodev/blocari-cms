import { revalidatePath } from 'next/cache'
import { revalidatePages } from './pages.utils'

vi.mock('next/cache', () => ({ revalidatePath: vi.fn() }))

describe('Controllers: revalidatePages', () => {
    beforeEach(() => vi.clearAllMocks())

    it('should refresh the old and the new address once each', () => {
        revalidatePages({ slug: '/a' }, { slug: '/b' }, { slug: '/a' })
        expect(vi.mocked(revalidatePath).mock.calls).toEqual([['/a'], ['/b']])
    })

    it('should refresh the whole site for a dynamic page', () => {
        revalidatePages({ slug: '/p/<ID>', dynamicAdaptor: 'x' })
        expect(vi.mocked(revalidatePath).mock.calls).toEqual([['/', 'layout']])
    })
})
