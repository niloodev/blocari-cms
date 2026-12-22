import { createHmac, scrypt, timingSafeEqual } from 'node:crypto'
import { promisify } from 'node:util'
import { AuthConfig, SessionPayload } from './auth.types'
import { MIN_SECRET_LENGTH, SESSION_DURATION_SECONDS } from './auth.constants'

const scryptAsync = promisify(scrypt) as (
    password: string,
    salt: Buffer,
    keyLength: number,
) => Promise<Buffer>

/**
 * Lê as credenciais do admin no ambiente. Retorna null se algo faltar ou for
 * fraco demais: sem configuração válida, ninguém entra.
 */
export const getAuthConfig = (): AuthConfig | null => {
    const user = process.env.ADMIN_USER
    const passwordHash = process.env.ADMIN_PASSWORD_HASH
    const secret = process.env.AUTH_SECRET

    if (!user || !passwordHash || !secret) return null
    if (secret.length < MIN_SECRET_LENGTH) return null

    return { user, passwordHash, secret }
}

const safeEqual = (a: Buffer, b: Buffer): boolean =>
    a.length === b.length && timingSafeEqual(a, b)

/**
 * Confere uma senha com um hash no formato `scrypt:<salt>:<hash>` (base64url),
 * gerado por `scripts/create-admin.mjs`.
 */
export const verifyPassword = async (
    password: string,
    passwordHash: string,
): Promise<boolean> => {
    const [algorithm, salt, hash] = passwordHash.split(':')
    if (algorithm !== 'scrypt' || !salt || !hash) return false

    const expected = Buffer.from(hash, 'base64url')
    if (expected.length < 32) return false

    const received = await scryptAsync(
        password,
        Buffer.from(salt, 'base64url'),
        expected.length,
    )
    return safeEqual(received, expected)
}

/** Confere usuário e senha, sempre com o custo do scrypt para não revelar o usuário. */
export const verifyCredentials = async (
    user: string,
    password: string,
    config: AuthConfig,
): Promise<boolean> => {
    const key = config.secret
    const digest = (value: string) =>
        createHmac('sha256', key).update(value).digest()

    const isUserValid = safeEqual(digest(user), digest(config.user))
    const isPasswordValid = await verifyPassword(password, config.passwordHash)
    return isUserValid && isPasswordValid
}

/** O hash da senha entra na assinatura: trocar a senha encerra as sessões abertas. */
const sign = (body: string, config: AuthConfig): Buffer =>
    createHmac('sha256', config.secret)
        .update(`session.${config.passwordHash}.${body}`)
        .digest()

/** Cria o valor do cookie de sessão: `<payload>.<assinatura>`. */
export const createSessionToken = (
    config: AuthConfig,
    now = Date.now(),
): string => {
    const payload: SessionPayload = {
        user: config.user,
        expiresAt: now + SESSION_DURATION_SECONDS * 1000,
    }
    const body = Buffer.from(JSON.stringify(payload)).toString('base64url')
    return `${body}.${sign(body, config).toString('base64url')}`
}

/** Valida assinatura, validade e usuário de um token de sessão. */
export const isSessionTokenValid = (
    token: string | undefined,
    config: AuthConfig,
    now = Date.now(),
): boolean => {
    const [body, signature, ...rest] = token?.split('.') ?? []
    if (!body || !signature || rest.length > 0) return false
    if (!safeEqual(Buffer.from(signature, 'base64url'), sign(body, config)))
        return false

    try {
        const payload: Partial<SessionPayload> = JSON.parse(
            Buffer.from(body, 'base64url').toString(),
        )
        return (
            payload.user === config.user &&
            typeof payload.expiresAt === 'number' &&
            payload.expiresAt > now
        )
    } catch {
        return false
    }
}
