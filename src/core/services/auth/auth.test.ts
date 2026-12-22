// @vitest-environment node
import {
    createSessionToken,
    getAuthConfig,
    isSessionTokenValid,
    verifyCredentials,
    verifyPassword,
} from './auth'
import { SESSION_DURATION_SECONDS } from './auth.constants'
import { hashPassword } from '../../../../scripts/create-admin.mjs'

const passwordHash = hashPassword('uma senha bem longa')
const config = { user: 'admin', passwordHash, secret: 's'.repeat(32) }

describe('Services: auth', () => {
    afterEach(() => vi.unstubAllEnvs())

    describe('getAuthConfig', () => {
        const stub = (secret: string) => {
            vi.stubEnv('ADMIN_USER', 'admin')
            vi.stubEnv('ADMIN_PASSWORD_HASH', passwordHash)
            vi.stubEnv('AUTH_SECRET', secret)
        }

        it('should return the config when everything is set', () => {
            stub(config.secret)
            expect(getAuthConfig()).toEqual(config)
        })

        it.each(['', 'curto'])('should be closed with secret "%s"', secret => {
            stub(secret)
            expect(getAuthConfig()).toBeNull()
        })
    })

    it('should verify a hash made by the create-admin script', async () => {
        expect(await verifyPassword('uma senha bem longa', passwordHash)).toBe(
            true,
        )
        expect(await verifyPassword('outra senha', passwordHash)).toBe(false)
    })

    it.each(['', 'scrypt::', 'md5:a:b', 'scrypt:YQ:YQ'])(
        'should refuse the malformed hash "%s"',
        async hash => {
            expect(await verifyPassword('', hash)).toBe(false)
        },
    )

    it('should refuse a wrong user with the right password', async () => {
        const password = 'uma senha bem longa'
        expect(await verifyCredentials('admin', password, config)).toBe(true)
        expect(await verifyCredentials('root', password, config)).toBe(false)
    })

    describe('session token', () => {
        const now = 1_000_000
        const token = createSessionToken(config, now)

        it('should accept its own token until it expires', () => {
            const end = now + SESSION_DURATION_SECONDS * 1000
            expect(isSessionTokenValid(token, config, end - 1)).toBe(true)
            expect(isSessionTokenValid(token, config, end)).toBe(false)
        })

        it('should refuse a tampered payload', () => {
            const forged = Buffer.from(
                JSON.stringify({ user: 'admin', expiresAt: 9e15 }),
            ).toString('base64url')
            const signature = token.split('.')[1]
            expect(
                isSessionTokenValid(`${forged}.${signature}`, config, now),
            ).toBe(false)
        })

        it.each([undefined, '', 'a', 'a.b', '.', `${token}.x`])(
            'should refuse the malformed token %s',
            value => {
                expect(isSessionTokenValid(value, config, now)).toBe(false)
            },
        )

        it('should end sessions when the password or the secret changes', () => {
            const newPassword = { ...config, passwordHash: hashPassword('x') }
            const newSecret = { ...config, secret: 'z'.repeat(32) }
            expect(isSessionTokenValid(token, newPassword, now)).toBe(false)
            expect(isSessionTokenValid(token, newSecret, now)).toBe(false)
        })
    })
})
