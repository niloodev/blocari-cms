import { cookies } from 'next/headers'
import { createSessionToken, getAuthConfig, isSessionTokenValid } from './auth'
import { SESSION_COOKIE, SESSION_DURATION_SECONDS } from './auth.constants'
import { AuthConfig } from './auth.types'

/**
 * Diz se a requisição atual tem uma sessão de admin válida.
 * Toda server action e toda página do admin chama esta função.
 */
export const isAdmin = async (): Promise<boolean> => {
    // Lê o cookie antes de tudo: é o que marca a rota como dinâmica no Next.
    const token = (await cookies()).get(SESSION_COOKIE)?.value
    const config = getAuthConfig()
    if (!config) return false

    return isSessionTokenValid(token, config)
}

const cookieOptions = () => ({
    httpOnly: true,
    sameSite: 'lax' as const,
    // Atrás de HTTPS o cookie nunca trafega em claro; em http://localhost ou na
    // rede local, exigir Secure impediria o login.
    secure: Boolean(process.env.NEXT_PUBLIC_SITE_URL?.startsWith('https://')),
    path: '/admin',
})

export const startSession = async (config: AuthConfig): Promise<void> => {
    ;(await cookies()).set(SESSION_COOKIE, createSessionToken(config), {
        ...cookieOptions(),
        maxAge: SESSION_DURATION_SECONDS,
    })
}

export const endSession = async (): Promise<void> => {
    ;(await cookies()).set(SESSION_COOKIE, '', {
        ...cookieOptions(),
        maxAge: 0,
    })
}
