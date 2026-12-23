import { render, screen } from '@testing-library/react'
import NotFound from './not-found'

it('should explain the 404 in Portuguese and link to the home page', () => {
    render(<NotFound />)
    expect(screen.getByRole('heading')).toHaveTextContent(
        'Página não encontrada',
    )
    expect(screen.getByRole('link')).toHaveAttribute('href', '/')
})
