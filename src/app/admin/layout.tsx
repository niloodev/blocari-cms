import { AdminProviders } from '@/core/providers/AdminProviders'
import { Metadata } from 'next'
import '@/core/assets/admin.global.css'

// A sessão é lida a cada requisição: nada do admin pode sair pré-renderizado.
export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
    title: {
        default: 'Blocari CMS',
        template: '%s | Blocari CMS',
    },
    robots: { index: false, follow: false },
}

export default function AdminLayout({
    children,
}: {
    children: React.ReactNode
}) {
    return (
        <AdminProviders>
            <div className="max-w-full max-h-full bg-background">
                {children}
            </div>
        </AdminProviders>
    )
}
