import {
    LOGIN_WINDOW_MS,
    MAX_FAILURES_PER_CLIENT,
    MAX_TRACKED_CLIENTS,
} from './auth.constants'

const load = async () => {
    vi.resetModules()
    return import('./loginLimiter')
}

describe('Services: loginLimiter', () => {
    it('should block a client after repeated failures, only within the window', async () => {
        const { isLoginBlocked, recordLoginFailure } = await load()
        for (let i = 0; i < MAX_FAILURES_PER_CLIENT; i++) {
            expect(isLoginBlocked('a', 0)).toBe(false)
            recordLoginFailure('a', 0)
        }
        expect(isLoginBlocked('a', 0)).toBe(true)
        expect(isLoginBlocked('b', 0)).toBe(false)
        expect(isLoginBlocked('a', LOGIN_WINDOW_MS)).toBe(false)
    })

    it('should not lock the admin out when others fail', async () => {
        const { isLoginBlocked, recordLoginFailure } = await load()
        for (let i = 0; i <= MAX_TRACKED_CLIENTS; i++)
            recordLoginFailure(`ip-${i}`, 0)
        expect(isLoginBlocked('admin', 0)).toBe(false)
    })

    it('should forget failures after a successful login', async () => {
        const { isLoginBlocked, recordLoginFailure, clearLoginFailures } =
            await load()
        for (let i = 0; i < MAX_FAILURES_PER_CLIENT; i++)
            recordLoginFailure('a', 0)
        clearLoginFailures('a')
        expect(isLoginBlocked('a', 0)).toBe(false)
    })
})
