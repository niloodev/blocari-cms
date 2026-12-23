import { Button } from '@/shared/libs/heroui'
import { LogOut } from 'lucide-react'
import { UnsavedChangesModal } from '../UnsavedChangesModal'
import { useLogoutButton } from './LogoutButton.hook'

export function LogoutButton() {
    const { isOpen, onClose, handleLogout, handlePress } = useLogoutButton()

    return (
        <>
            <Button
                size="sm"
                className="bg-content2 h-full"
                startContent={<LogOut width={16} height={16} />}
                onPress={handlePress}
            >
                Sair
            </Button>
            <UnsavedChangesModal
                isOpen={isOpen}
                onClose={onClose}
                onConfirm={handleLogout}
            />
        </>
    )
}
