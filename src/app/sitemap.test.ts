import sitemap from './sitemap'
import { getPages } from '@/core/models/pages'

vi.mock('@/core/models/pages', () => ({ getPages: vi.fn() }))

const page = { _id: '1', title: 'a', slug: '/sobre', dynamicAdaptor: '' }

describe('App: sitemap', () => {
    it('should list static pages with their real date', async () => {
        const updatedAt = new Date()
        vi.mocked(getPages).mockResolvedValue([
            { ...page, updatedAt },
            { ...page, slug: '/produtos/<ID>' },
        ])
        expect(await sitemap()).toEqual([
            {
                url: expect.stringMatching(/\/sobre$/),
                lastModified: updatedAt,
            },
        ])
    })

    it('should be empty when the database is down', async () => {
        vi.mocked(getPages).mockRejectedValue(new Error('offline'))
        expect(await sitemap()).toEqual([])
    })
})
