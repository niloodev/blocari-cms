import { authErrors } from './auth.errors'

export type AuthError = (typeof authErrors)[keyof typeof authErrors]

export type LoginState = { error: AuthError } | null
