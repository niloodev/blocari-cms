import { Types } from 'mongoose'
import { imageModels } from './standalone'
import { imagesModel } from './standalone.schemas'
import { imageErrors } from '@/core/controllers/images/images.errors'

vi.mock('@/core/services/mongodb', () => ({ connectDB: vi.fn() }))

vi.mock('./standalone.schemas', () => ({
    imagesModel: {
        find: vi.fn(),
        create: vi.fn(),
        findById: vi.fn(),
        findByIdAndUpdate: vi.fn(),
    },
}))

const id = '64b7f0f0f0f0f0f0f0f0f0f0'
const updatedAt = new Date(1000)
const png = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAAB'

const stored = {
    _id: new Types.ObjectId(id),
    name: 'Foto',
    alt: 'Uma foto',
    title: '',
    mimeType: 'image/png',
    updatedAt,
}
const response = {
    _id: id,
    name: 'Foto',
    alt: 'Uma foto',
    title: '',
    mimeType: 'image/png',
    src: `/api/images/${id}`,
    version: '1000',
}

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

describe('Standalone: Images', () => {
    beforeEach(() => vi.clearAllMocks())

    it('should list images without loading their binary', async () => {
        const chain = query([stored])
        vi.mocked(imagesModel.find).mockReturnValue(chain)

        expect(await imageModels.getImages()).toEqual([response])
        expect(
            (chain as { select: ReturnType<typeof vi.fn> }).select,
        ).toHaveBeenCalledWith('-data')
    })

    it('should open images saved before dates were recorded', async () => {
        vi.mocked(imagesModel.find).mockReturnValue(
            query([{ ...stored, updatedAt: undefined }]),
        )
        expect((await imageModels.getImages())[0].version).toBe('0')
    })

    describe('createImage', () => {
        it('should store the type found in the bytes', async () => {
            vi.mocked(imagesModel.create).mockResolvedValue(stored as never)

            const result = await imageModels.createImage({
                name: 'Foto',
                src: `data:image/jpeg;base64,${png}`,
            })

            expect(imagesModel.create).toHaveBeenCalledWith({
                name: 'Foto',
                alt: undefined,
                title: undefined,
                data: png,
                mimeType: 'image/png',
            })
            expect(result).toEqual(response)
        })

        it('should fail when the content is not an image', async () => {
            await expect(
                imageModels.createImage({
                    name: 'x',
                    src: 'data:image/png;base64,PGh0bWw+',
                }),
            ).rejects.toThrow(imageErrors.imageNotCreated)
            expect(imagesModel.create).not.toHaveBeenCalled()
        })
    })

    describe('getImageById', () => {
        it('should return the image, or null when there is none', async () => {
            vi.mocked(imagesModel.findById).mockReturnValueOnce(query(stored))
            expect(await imageModels.getImageById(id)).toEqual(response)

            vi.mocked(imagesModel.findById).mockReturnValueOnce(query(null))
            expect(await imageModels.getImageById(id)).toBeNull()
        })
    })

    describe('updateImage', () => {
        const update = { _id: id, name: 'Nova', src: `/api/images/${id}` }

        it('should keep the binary when only the texts change', async () => {
            vi.mocked(imagesModel.findByIdAndUpdate).mockReturnValue(
                query(stored),
            )
            await imageModels.updateImage({ ...update, alt: '' })
            expect(imagesModel.findByIdAndUpdate).toHaveBeenCalledWith(
                id,
                { $set: { name: 'Nova', alt: '' } },
                { new: true, runValidators: true },
            )
        })

        it('should replace the binary when a new image is sent', async () => {
            vi.mocked(imagesModel.findByIdAndUpdate).mockReturnValue(
                query(stored),
            )
            await imageModels.updateImage({
                ...update,
                src: `data:image/png;base64,${png}`,
            })
            expect(imagesModel.findByIdAndUpdate).toHaveBeenCalledWith(
                id,
                { $set: { name: 'Nova', data: png, mimeType: 'image/png' } },
                expect.anything(),
            )
        })

        it('should return null when the image does not exist', async () => {
            vi.mocked(imagesModel.findByIdAndUpdate).mockReturnValue(
                query(null),
            )
            expect(await imageModels.updateImage(update)).toBeNull()
        })

        it('should translate a failure', async () => {
            vi.mocked(imagesModel.findByIdAndUpdate).mockReturnValue(
                query(new Error('Error')),
            )
            await expect(imageModels.updateImage(update)).rejects.toThrow(
                imageErrors.imageNotUpdated,
            )
        })
    })

    it('should return the binary, or null when there is none', async () => {
        vi.mocked(imagesModel.findById).mockReturnValueOnce(
            query({ ...stored, data: png }),
        )
        expect(await imageModels.getImageData(id)).toEqual({
            data: png,
            mimeType: 'image/png',
            version: '1000',
        })

        vi.mocked(imagesModel.findById).mockReturnValueOnce(query(null))
        expect(await imageModels.getImageData(id)).toBeNull()
    })

    it('should not query with an invalid id', async () => {
        expect(await imageModels.getImageData('nada')).toBeNull()
        expect(await imageModels.getImageById('nada')).toBeNull()
        expect(
            await imageModels.updateImage({
                _id: 'nada',
                name: 'x',
                src: '/api/images/nada',
            }),
        ).toBeNull()
        expect(imagesModel.findById).not.toHaveBeenCalled()
        expect(imagesModel.findByIdAndUpdate).not.toHaveBeenCalled()
    })
})
