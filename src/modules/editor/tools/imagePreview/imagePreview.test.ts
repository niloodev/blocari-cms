import { imagePreview } from './imagePreview'

describe('Tools: imagePreview', () => {
    it('should add the version to skip the cache', () => {
        expect(imagePreview({ src: '/api/images/1', version: '5' })).toEqual({
            src: '/api/images/1?v=5',
            unoptimized: false,
        })
    })

    it('should not optimize old SVGs and images being uploaded', () => {
        expect(
            imagePreview({ src: '/api/images/1', mimeType: 'image/svg+xml' })
                .unoptimized,
        ).toBe(true)
        expect(
            imagePreview({ src: 'data:image/png;base64,AA' }).unoptimized,
        ).toBe(true)
    })
})
