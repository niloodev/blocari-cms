import { fireEvent, render, screen } from '@testing-library/react'
import { FieldImages } from './FieldImages'

vi.mock('@/modules/editor/hooks', () => ({
    useAdaptor: () => ({ hasDynamicAdapter: true, mappedFields: [] }),
}))
vi.mock('@/modules/editor/components/molecules', () => ({
    ImagesSearchModal: ({ isOpen }: { isOpen: boolean }) =>
        isOpen ? <p>modal de imagens</p> : null,
    DynamicFieldsModal: ({ isOpen }: { isOpen: boolean }) =>
        isOpen ? <p>modal dinâmico</p> : null,
}))

describe('Fields: FieldImages', () => {
    it('should preview a gallery image and open the gallery to change it', () => {
        const { container } = render(<FieldImages value="/api/images/1" />)

        expect(container.querySelector('img')).toBeInTheDocument()
        fireEvent.click(screen.getByLabelText('Editar imagem'))
        expect(screen.getByText('modal de imagens')).toBeInTheDocument()
    })

    it('should treat only a placeholder as a dynamic field', () => {
        const { container } = render(<FieldImages value="<FOTO>" />)

        expect(container.querySelector('img')).not.toBeInTheDocument()
        fireEvent.click(screen.getByLabelText('Editar campo dinâmico'))
        expect(screen.getByText('modal dinâmico')).toBeInTheDocument()
    })

    it('should show the message of the validator', () => {
        const validator = () => ({ valid: false, message: 'Endereço longo' })
        render(<FieldImages value="/a.png" validator={validator} />)
        expect(screen.getByText('Endereço longo')).toBeInTheDocument()
    })
})
