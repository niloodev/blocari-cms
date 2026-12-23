import {
    LOGIN_WINDOW_MS,
    MAX_FAILURES_PER_CLIENT,
    MAX_TRACKED_CLIENTS,
} from './auth.constants'

const failures = new Map<string, number[]>()

const recent = (times: number[], now: number) =>
    times.filter(time => now - time < LOGIN_WINDOW_MS)

/**
 * Limita as falhas de login por cliente. Não há limite total de propósito: com
 * ele, qualquer pessoa trancaria o admin para fora errando a senha várias
 * vezes. Fica em memória: vale por processo e zera ao reiniciar.
 */
export const isLoginBlocked = (client: string, now = Date.now()): boolean =>
    recent(failures.get(client) ?? [], now).length >= MAX_FAILURES_PER_CLIENT

export const recordLoginFailure = (client: string, now = Date.now()): void => {
    const times = [...recent(failures.get(client) ?? [], now), now]
    // Regravar põe o cliente no fim, então o primeiro é o mais antigo.
    failures.delete(client)
    failures.set(client, times)

    if (failures.size > MAX_TRACKED_CLIENTS)
        failures.delete(failures.keys().next().value!)
}

export const clearLoginFailures = (client: string): void => {
    failures.delete(client)
}
