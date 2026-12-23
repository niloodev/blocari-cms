import { render, screen } from '@testing-library/react'
import { GlobalProviders } from './providers'
import { AdminProviders } from './AdminProviders'

vi.mock('next-themes', () => ({
    ThemeProvider: ({ children }: { children: React.ReactNode }) => (
        <div>{children}</div>
    ),
}))

describe('Providers', () => {
    it('should render children on GlobalProviders', () => {
        render(<GlobalProviders>Test</GlobalProviders>)
        expect(screen.getByText('Test')).toBeInTheDocument()
    })

    it('should render children on AdminProviders', () => {
        render(<AdminProviders>Test</AdminProviders>)
        expect(screen.getByText('Test')).toBeInTheDocument()
    })
})
