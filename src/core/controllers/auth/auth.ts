'use server'

import { headers } from 'next/headers'
import { redirect, RedirectType } from 'next/navigation'
import { z } from 'zod'
import {
    MAX_CREDENTIAL_LENGTH,
    clearLoginFailures,
    endSession,
    getAuthConfig,
    isLoginBlocked,
    recordLoginFailure,
    startSession,
    verifyCredentials,
} from '@/core/services/auth'
import { authErrors } from './auth.errors'
import { LoginState } from './auth.types'

const credentialsSchema = z.object({
    user: z.string().min(1).max(MAX_CREDENTIAL_LENGTH),
    password: z.string().min(1).max(MAX_CREDENTIAL_LENGTH),
})

export const login = async (
    _previousState: LoginState,
    formData: FormData,
): Promise<LoginState> => {
    const config = getAuthConfig()
    if (!config) return { error: authErrors.notConfigured }

    // O último endereço é o que o proxy mais próximo viu; os anteriores quem
    // chama pode escrever.
    const client =
        (await headers()).get('x-forwarded-for')?.split(',').at(-1)?.trim() ||
        'desconhecido'
    if (isLoginBlocked(client)) return { error: authErrors.tooManyAttempts }

    const credentials = credentialsSchema.safeParse({
        user: formData.get('user'),
        password: formData.get('password'),
    })
    if (!credentials.success) return { error: authErrors.invalidCredentials }

    // Conta antes de verificar, para requisições simultâneas não furarem o limite.
    recordLoginFailure(client)
    const { user, password } = credentials.data
    if (!(await verifyCredentials(user, password, config)))
        return { error: authErrors.invalidCredentials }

    clearLoginFailures(client)
    await startSession(config)
    // Sem o login no histórico, o Voltar não sai do editor sem avisar.
    redirect('/admin/editor', RedirectType.replace)
}

export const logout = async (): Promise<void> => {
    await endSession()
    redirect('/admin/login')
}
