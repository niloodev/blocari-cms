import { render, screen } from '@testing-library/react'
import { NextLink } from './'

describe('Atoms: NextLink', () => {
    it('should be a link on the public page', () => {
        render(<NextLink href="/sobre">Sobre</NextLink>)
        expect(screen.getByRole('link', { name: 'Sobre' })).toHaveAttribute(
            'href',
            '/sobre',
        )
    })

    it('should not navigate in the editor', () => {
        render(
            <NextLink href="/sobre" isEditing>
                Sobre
            </NextLink>,
        )
        expect(screen.queryByRole('link')).not.toBeInTheDocument()
        expect(screen.getByText('Sobre')).toBeInTheDocument()
    })
})
