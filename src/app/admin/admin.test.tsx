import { render, screen } from '@testing-library/react'
import Editor from './editor/page'
import Login from './login/page'
import { isAdmin } from '@/core/services/auth'

vi.mock('@/core/services/auth', () => ({ isAdmin: vi.fn() }))
vi.mock('@/core/controllers/auth', () => ({ login: vi.fn() }))
vi.mock('@/modules/editor/components/pages', () => ({
    EditorPage: () => <p>Editor</p>,
    EditorPageLoading: () => <p>Carregando</p>,
}))
// Como no Next, o redirect interrompe a renderização.
vi.mock('next/navigation', () => ({
    redirect: (path: string) => {
        throw new Error(`redirect ${path}`)
    },
}))

const openEditor = () => Editor({ searchParams: Promise.resolve({ id: '1' }) })

describe('App: admin', () => {
    it('should send a visitor to the login', async () => {
        vi.mocked(isAdmin).mockResolvedValue(false)
        await expect(openEditor()).rejects.toThrow('redirect /admin/login')

        render(await Login())
        expect(
            screen.getByRole('button', { name: 'Entrar' }),
        ).toBeInTheDocument()
    })

    it('should open the editor for the admin', async () => {
        vi.mocked(isAdmin).mockResolvedValue(true)
        render(await openEditor())
        expect(screen.getByText('Editor')).toBeInTheDocument()
        await expect(Login()).rejects.toThrow('redirect /admin/editor')
    })
})
