'use client'

import { StyledComponentsRegistry } from './StyledComponentsRegistry'

export function GlobalProviders({ children }: { children: React.ReactNode }) {
    return <StyledComponentsRegistry>{children}</StyledComponentsRegistry>
}
