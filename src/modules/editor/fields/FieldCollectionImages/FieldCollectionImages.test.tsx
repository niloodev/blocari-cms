import { render, screen } from '@testing-library/react'
import { FieldCollectionImages } from './FieldCollectionImages'

vi.mock('@/modules/editor/hooks', () => ({
    useAdaptor: () => ({ hasDynamicAdapter: true, mappedFields: [] }),
}))
vi.mock('@/modules/editor/components/molecules', () => ({
    ImagesSearchModal: ({ isOpen }: { isOpen: boolean }) =>
        isOpen ? <p>modal de imagens</p> : null,
    DynamicFieldsModal: ({ isOpen }: { isOpen: boolean }) =>
        isOpen ? <p>modal dinâmico</p> : null,
}))

const paths = (count: number) =>
    Array.from({ length: count }, (_, i) => `/api/images/${i}`).join(',')

describe('Fields: FieldCollectionImages', () => {
    it('should preview eight gallery images and count the rest', () => {
        const { container } = render(
            <FieldCollectionImages value={paths(10)} />,
        )

        expect(container.querySelectorAll('img')).toHaveLength(8)
        expect(screen.getByText('10 imagens selecionadas')).toBeInTheDocument()
        expect(screen.getByText('+2')).toBeInTheDocument()
    })

    it('should not preview a placeholder', () => {
        const { container } = render(<FieldCollectionImages value="<FOTOS>" />)
        expect(container.querySelector('img')).not.toBeInTheDocument()
    })
})
