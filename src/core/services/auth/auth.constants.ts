export const SESSION_COOKIE = 'blocari_session'
export const SESSION_DURATION_SECONDS = 60 * 60 * 12
export const MIN_SECRET_LENGTH = 32

export const LOGIN_WINDOW_MS = 15 * 60 * 1000
export const MAX_FAILURES_PER_CLIENT = 5
/** Teto de memória para quem tenta de muitos endereços. */
export const MAX_TRACKED_CLIENTS = 10_000

/** Limites de tamanho: o scrypt não deve processar entradas gigantes. */
export const MAX_CREDENTIAL_LENGTH = 200
