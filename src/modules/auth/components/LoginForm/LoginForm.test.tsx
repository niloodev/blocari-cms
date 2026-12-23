import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { login } from '@/core/controllers/auth'
import { LoginForm } from './'

vi.mock('@/core/controllers/auth', () => ({ login: vi.fn() }))

describe('Auth: LoginForm', () => {
    it('should send the credentials and announce the error', async () => {
        vi.mocked(login).mockResolvedValue({ error: 'Dados incorretos' })
        render(<LoginForm />)

        fireEvent.change(screen.getByLabelText(/Usuário/), {
            target: { value: 'maria' },
        })
        fireEvent.change(screen.getByLabelText(/Senha/), {
            target: { value: 'segredo' },
        })
        fireEvent.click(screen.getByRole('button', { name: 'Entrar' }))

        await waitFor(() =>
            expect(screen.getByRole('alert')).toHaveTextContent(
                'Dados incorretos',
            ),
        )
        const formData = vi.mocked(login).mock.calls[0][1]
        expect(formData.get('user')).toBe('maria')
        expect(formData.get('password')).toBe('segredo')
    })
})
