export interface AuthConfig {
    user: string
    passwordHash: string
    secret: string
}

export interface SessionPayload {
    user: string
    expiresAt: number
}
