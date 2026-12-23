import { useEffect } from 'react'
import { logout } from '@/core/controllers/auth'
import { usePageDraft } from '@/modules/editor/hooks'
import { useDisclosure } from '@/shared/libs/heroui'

export function useLogoutButton() {
    const { hasUnsavedChanges } = usePageDraft()
    const { isOpen, onOpen, onClose } = useDisclosure()

    // Fechar a aba ou recarregar também perderia o rascunho.
    useEffect(() => {
        if (!hasUnsavedChanges) return
        const warn = (event: BeforeUnloadEvent) => event.preventDefault()
        window.addEventListener('beforeunload', warn)
        return () => window.removeEventListener('beforeunload', warn)
    }, [hasUnsavedChanges])

    return {
        isOpen,
        onClose,
        handleLogout: logout,
        handlePress: () => (hasUnsavedChanges ? onOpen() : logout()),
    }
}
