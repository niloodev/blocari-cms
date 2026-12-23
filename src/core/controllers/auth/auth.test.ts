import { login, logout } from './auth'
import { authErrors } from './auth.errors'
import * as service from '@/core/services/auth'

vi.mock('@/core/services/auth', () => ({
    MAX_CREDENTIAL_LENGTH: 200,
    getAuthConfig: vi.fn(),
    verifyCredentials: vi.fn(),
    startSession: vi.fn(),
    endSession: vi.fn(),
    isLoginBlocked: vi.fn(),
    recordLoginFailure: vi.fn(),
    clearLoginFailures: vi.fn(),
}))
vi.mock('next/headers', () => ({
    headers: async () => new Headers({ 'x-forwarded-for': '1.1.1.1, 2.2.2.2' }),
}))
const redirect = vi.hoisted(() => vi.fn())
vi.mock('next/navigation', () => ({
    redirect,
    RedirectType: { replace: 'replace' },
}))

const form = (user: string, password: string) => {
    const data = new FormData()
    data.set('user', user)
    data.set('password', password)
    return data
}

describe('Controllers: auth', () => {
    beforeEach(() => {
        vi.clearAllMocks()
        vi.mocked(service.getAuthConfig).mockReturnValue({
            user: 'admin',
            passwordHash: 'hash',
            secret: 'secret',
        })
        vi.mocked(service.isLoginBlocked).mockReturnValue(false)
        vi.mocked(service.verifyCredentials).mockResolvedValue(true)
    })

    it('should start a session with valid credentials', async () => {
        await login(null, form('admin', 'senha'))
        expect(service.startSession).toHaveBeenCalled()
        expect(service.clearLoginFailures).toHaveBeenCalledWith('2.2.2.2')
        expect(redirect).toHaveBeenCalledWith('/admin/editor', 'replace')
    })

    it('should refuse and record wrong credentials', async () => {
        vi.mocked(service.verifyCredentials).mockResolvedValue(false)
        expect(await login(null, form('admin', 'errada'))).toEqual({
            error: authErrors.invalidCredentials,
        })
        expect(service.recordLoginFailure).toHaveBeenCalledWith('2.2.2.2')
        expect(service.startSession).not.toHaveBeenCalled()
    })

    it.each([
        ['', 'senha'],
        ['admin', 'x'.repeat(201)],
    ])('should refuse invalid input before the scrypt', async (user, pass) => {
        expect(await login(null, form(user, pass))).toEqual({
            error: authErrors.invalidCredentials,
        })
        expect(service.verifyCredentials).not.toHaveBeenCalled()
    })

    it('should refuse a blocked client', async () => {
        vi.mocked(service.isLoginBlocked).mockReturnValue(true)
        expect(await login(null, form('admin', 'senha'))).toEqual({
            error: authErrors.tooManyAttempts,
        })
    })

    it('should stay closed without configuration', async () => {
        vi.mocked(service.getAuthConfig).mockReturnValue(null)
        expect(await login(null, form('admin', 'senha'))).toEqual({
            error: authErrors.notConfigured,
        })
    })

    it('should end the session on logout', async () => {
        await logout()
        expect(service.endSession).toHaveBeenCalled()
        expect(redirect).toHaveBeenCalledWith('/admin/login')
    })
})
