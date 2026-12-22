import { imageSchema, imageUpdateSchema } from './images.schemas'
import { MAX_IMAGE_SIZE_BYTES } from './images.constants'

const png = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAAB'
const accepts = (src: unknown) =>
    imageSchema.safeParse({ name: 'Foto', src }).success

describe('Models: imageSchema', () => {
    it('should accept a real image', () => expect(accepts(png)).toBe(true))

    it.each([
        ['HTML', 'data:text/html;base64,PGh0bWw+'],
        ['HTML declared as an image', 'data:image/png;base64,PGh0bWw+'],
        ['SVG', 'data:image/svg+xml;base64,PHN2Zz48L3N2Zz4='],
        ['external URL', 'https://example.com/a.png'],
        ['object', { $ne: null }],
        ['empty', ''],
    ])('should refuse %s', (_name, src) => expect(accepts(src)).toBe(false))

    it('should refuse a file above the limit', () => {
        const size = Math.ceil((MAX_IMAGE_SIZE_BYTES + 100) / 3) * 4
        expect(accepts(png.padEnd(size + 22, 'A'))).toBe(false)
    })

    it('should refuse long names', () => {
        expect(
            imageSchema.safeParse({ name: 'a'.repeat(201), src: png }).success,
        ).toBe(false)
    })
})

describe('Models: imageUpdateSchema', () => {
    const base = { _id: '1', name: 'Foto' }

    it('should accept the current path or a new image', () => {
        for (const src of ['/api/images/1', png])
            expect(imageUpdateSchema.safeParse({ ...base, src }).success).toBe(
                true,
            )
    })

    it('should refuse an operator as id and other addresses', () => {
        expect(
            imageUpdateSchema.safeParse({
                ...base,
                _id: { $ne: null },
                src: png,
            }).success,
        ).toBe(false)
        expect(
            imageUpdateSchema.safeParse({ ...base, src: 'https://x.com/a' })
                .success,
        ).toBe(false)
    })
})
