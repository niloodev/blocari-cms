'use client'

import { ToastProvider, HeroUIProvider } from '@/shared/libs/heroui'
import { NextThemesProvider } from '../NextThemesProvider'

/** Fora do `index` da pasta: o site público não deve carregar o HeroUI. */
export function AdminProviders({ children }: { children: React.ReactNode }) {
    return (
        <HeroUIProvider>
            <NextThemesProvider>
                <ToastProvider placement="bottom-right" toastOffset={5} />
                {children}
            </NextThemesProvider>
        </HeroUIProvider>
    )
}
