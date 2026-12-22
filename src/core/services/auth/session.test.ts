import { endSession, isAdmin, startSession } from './session'
import { createSessionToken } from './auth'
import { SESSION_COOKIE } from './auth.constants'

const store = vi.hoisted(() => ({ get: vi.fn(), set: vi.fn() }))
vi.mock('next/headers', () => ({ cookies: async () => store }))

const config = {
    user: 'admin',
    passwordHash: 'scrypt:a:b',
    secret: 's'.repeat(32),
}

describe('Services: session', () => {
    beforeEach(() => {
        vi.clearAllMocks()
        vi.stubEnv('ADMIN_USER', config.user)
        vi.stubEnv('ADMIN_PASSWORD_HASH', config.passwordHash)
        vi.stubEnv('AUTH_SECRET', config.secret)
    })
    afterEach(() => vi.unstubAllEnvs())

    it('should accept a valid cookie and refuse its absence', async () => {
        store.get.mockReturnValue({ value: createSessionToken(config) })
        expect(await isAdmin()).toBe(true)
        store.get.mockReturnValue(undefined)
        expect(await isAdmin()).toBe(false)
    })

    it('should stay closed, but still read the cookie, without configuration', async () => {
        store.get.mockReturnValue({ value: createSessionToken(config) })
        vi.stubEnv('AUTH_SECRET', '')
        expect(await isAdmin()).toBe(false)
        // Ler o cookie é o que impede o Next de pré-renderizar o redirect.
        expect(store.get).toHaveBeenCalledWith(SESSION_COOKIE)
    })

    it.each([
        ['https://site.com', true],
        ['http://localhost:3000', false],
    ])('should set a protected cookie for %s', async (url, secure) => {
        vi.stubEnv('NEXT_PUBLIC_SITE_URL', url)
        await startSession(config)
        expect(store.set).toHaveBeenCalledWith(
            SESSION_COOKIE,
            expect.any(String),
            expect.objectContaining({
                httpOnly: true,
                sameSite: 'lax',
                secure,
                path: '/admin',
            }),
        )
    })

    it('should expire the cookie on logout', async () => {
        await endSession()
        expect(store.set).toHaveBeenCalledWith(
            SESSION_COOKIE,
            '',
            expect.objectContaining({ maxAge: 0, path: '/admin' }),
        )
    })
})
