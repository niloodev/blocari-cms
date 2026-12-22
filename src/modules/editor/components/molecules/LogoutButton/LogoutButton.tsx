import { logout } from '@/core/controllers/auth'
import { Button } from '@/shared/libs/heroui'
import { LogOut } from 'lucide-react'

export function LogoutButton() {
    return (
        <form action={logout} className="h-full">
            <Button
                type="submit"
                size="sm"
                className="bg-content2 h-full"
                startContent={<LogOut width={16} height={16} />}
            >
                Sair
            </Button>
        </form>
    )
}
