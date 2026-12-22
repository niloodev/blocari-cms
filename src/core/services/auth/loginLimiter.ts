import {
    LOGIN_WINDOW_MS,
    MAX_FAILURES_PER_CLIENT,
    MAX_FAILURES_TOTAL,
} from './auth.constants'

const failures = new Map<string, number[]>()
let allFailures: number[] = []

const recent = (times: number[], now: number) =>
    times.filter(time => now - time < LOGIN_WINDOW_MS)

/**
 * Limita tentativas de login com falha, por cliente e no total. O limite total
 * cobre quem troca de IP ou forja o cabeçalho. Fica em memória: vale por
 * processo e zera ao reiniciar.
 */
export const isLoginBlocked = (client: string, now = Date.now()): boolean =>
    recent(allFailures, now).length >= MAX_FAILURES_TOTAL ||
    recent(failures.get(client) ?? [], now).length >= MAX_FAILURES_PER_CLIENT

export const recordLoginFailure = (client: string, now = Date.now()): void => {
    allFailures = [...recent(allFailures, now), now]
    failures.forEach((times, key) => {
        if (recent(times, now).length === 0) failures.delete(key)
    })
    failures.set(client, [...recent(failures.get(client) ?? [], now), now])
}

export const clearLoginFailures = (client: string): void => {
    failures.delete(client)
}
