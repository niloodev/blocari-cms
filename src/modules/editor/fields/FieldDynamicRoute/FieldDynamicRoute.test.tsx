import { fireEvent, render, screen } from '@testing-library/react'
import { adapters } from '@/adapters'
import { FieldDynamicRoute } from './'

vi.mock('@/adapters', () => ({ adapters: {} }))
const registry = adapters as Record<string, unknown>

describe('Fields: FieldDynamicRoute', () => {
    afterEach(() => {
        delete registry.products
    })

    it('should explain why "Sim" is off without adapters', () => {
        render(<FieldDynamicRoute label="Dinamismo" value="" />)
        expect(screen.getByRole('button', { name: 'Sim' })).toBeDisabled()
        expect(screen.getByText(/adaptador registrado/)).toBeInTheDocument()
    })

    it('should choose the first adapter', () => {
        registry.products = { adapterName: 'Produtos' }
        const onValueChange = vi.fn()
        render(
            <FieldDynamicRoute
                label="Dinamismo"
                value=""
                onValueChange={onValueChange}
            />,
        )
        fireEvent.click(screen.getByRole('button', { name: 'Sim' }))
        expect(onValueChange).toHaveBeenCalledWith('products')
    })
})
