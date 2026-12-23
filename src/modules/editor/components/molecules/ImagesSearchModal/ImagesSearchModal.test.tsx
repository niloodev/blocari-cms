import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { getImages } from '@/core/controllers/images'
import { addToast } from '@/shared/libs/heroui'
import { ImagesSearchModal } from './ImagesSearchModal'

vi.mock('@/core/controllers/images', () => ({ getImages: vi.fn() }))
vi.mock('@/shared/libs/heroui', async importOriginal => ({
    ...(await importOriginal<typeof import('@/shared/libs/heroui')>()),
    addToast: vi.fn(),
}))

const onSelect = vi.fn()
const modal = (isOpen: boolean) => (
    <ImagesSearchModal
        isOpen={isOpen}
        onClose={vi.fn()}
        onSelect={onSelect}
        mode="single"
    />
)

describe('Molecules: ImagesSearchModal', () => {
    beforeEach(() => vi.clearAllMocks())

    it('should load only when opened and select the plain address', async () => {
        vi.mocked(getImages).mockResolvedValue({
            status: 'success',
            message: '',
            payload: [
                { _id: '1', name: 'Foto', src: '/api/images/1', version: '9' },
            ],
        })
        const { rerender } = render(modal(false))
        expect(getImages).not.toHaveBeenCalled()

        rerender(modal(true))
        fireEvent.click(await screen.findByRole('button', { name: /Foto/ }))
        expect(onSelect).toHaveBeenCalledWith('/api/images/1')
    })

    it('should say why the list is empty when loading fails', async () => {
        vi.mocked(getImages).mockResolvedValue({
            status: 'error',
            error: 'Sua sessão expirou',
        } as never)
        render(modal(true))

        await waitFor(() =>
            expect(addToast).toHaveBeenCalledWith(
                expect.objectContaining({ description: 'Sua sessão expirou' }),
            ),
        )
    })
})
