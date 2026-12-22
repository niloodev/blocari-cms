import type { Viewport } from 'next'
import { GlobalProviders } from '@/core/providers'
import { fontVariables } from '@/core/assets/fonts'
import '@/core/assets/global.css'

export const viewport: Viewport = {
    width: 'device-width',
    initialScale: 1,
    maximumScale: 5,
    userScalable: true,
}

export default async function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode
}>) {
    return (
        <html lang="pt-BR" suppressHydrationWarning className={fontVariables}>
            <body>
                <GlobalProviders>{children}</GlobalProviders>
            </body>
        </html>
    )
}
