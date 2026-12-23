import { fireEvent, render, screen } from '@testing-library/react'
import { LogoutButton } from './LogoutButton'
import { logout } from '@/core/controllers/auth'
import { usePageDraft } from '@/modules/editor/hooks'

vi.mock('@/core/controllers/auth', () => ({ logout: vi.fn() }))
vi.mock('@/modules/editor/hooks', () => ({ usePageDraft: vi.fn() }))

const setDraft = (hasUnsavedChanges: boolean) =>
    vi.mocked(usePageDraft).mockReturnValue({
        isDraft: hasUnsavedChanges,
        hasUnsavedChanges,
    })
const closeTab = () => {
    const event = new Event('beforeunload', { cancelable: true })
    window.dispatchEvent(event)
    return event.defaultPrevented
}

describe('Molecules: LogoutButton', () => {
    beforeEach(() => vi.clearAllMocks())

    it('should leave at once when everything is saved', () => {
        setDraft(false)
        render(<LogoutButton />)
        fireEvent.click(screen.getByRole('button', { name: 'Sair' }))
        expect(logout).toHaveBeenCalled()
        expect(closeTab()).toBe(false)
    })

    it('should ask before discarding a draft', () => {
        setDraft(true)
        render(<LogoutButton />)
        expect(closeTab()).toBe(true)

        fireEvent.click(screen.getByRole('button', { name: 'Sair' }))
        expect(logout).not.toHaveBeenCalled()

        fireEvent.click(
            screen.getByRole('button', { name: 'Descartar e sair' }),
        )
        expect(logout).toHaveBeenCalled()
    })
})
