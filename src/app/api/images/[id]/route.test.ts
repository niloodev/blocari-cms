// @vitest-environment node
import { GET } from './route'
import { getImageById, getImageData } from '@/core/models/images'

vi.mock('@/core/models/images', () => ({
    getImageById: vi.fn(),
    getImageData: vi.fn(),
}))

const image = { data: 'QUJD', mimeType: 'image/png', version: '5' }
const get = (headers = {}) =>
    GET(new Request('http://localhost/api/images/1', { headers }), {
        params: Promise.resolve({ id: '1' }),
    })

describe('GET /api/images/[id]', () => {
    it('should serve the image without letting it run code', async () => {
        vi.mocked(getImageData).mockResolvedValue(image)
        const response = await get()

        expect(response.status).toBe(200)
        expect(await response.text()).toBe('ABC')
        expect(response.headers.get('content-type')).toBe('image/png')
        expect(response.headers.get('x-content-type-options')).toBe('nosniff')
        expect(response.headers.get('content-security-policy')).toContain(
            'sandbox',
        )
        expect(response.headers.get('cache-control')).not.toContain('immutable')
    })

    it('should answer 304 without reading the file until the image changes', async () => {
        const stored = { _id: '1', name: 'a', src: '/api/images/1' }
        vi.mocked(getImageData).mockClear()
        vi.mocked(getImageById).mockResolvedValue({ ...stored, version: '5' })
        const headers = { 'if-none-match': '"1-5"' }
        const notModified = await get(headers)
        expect(notModified.status).toBe(304)
        expect(notModified.headers.get('etag')).toBe('"1-5"')
        expect(getImageData).not.toHaveBeenCalled()

        vi.mocked(getImageById).mockResolvedValue({ ...stored, version: '6' })
        vi.mocked(getImageData).mockResolvedValue({ ...image, version: '6' })
        expect((await get(headers)).status).toBe(200)
    })

    it('should not serve a stored type that is not an image', async () => {
        vi.mocked(getImageData).mockResolvedValue({
            ...image,
            mimeType: 'text/html',
        })
        expect((await get()).headers.get('content-type')).toBe(
            'application/octet-stream',
        )
    })

    it('should answer 404 when there is no image', async () => {
        vi.mocked(getImageData).mockResolvedValue(null)
        expect((await get()).status).toBe(404)
    })
})
