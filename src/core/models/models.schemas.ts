import { z } from 'zod'

/**
 * Id vindo do cliente. Em tempo de execução ele pode chegar como objeto (um
 * operador do Mongo, por exemplo): só texto curto passa daqui.
 */
export const idSchema = z.string().regex(/^[A-Za-z0-9_-]{1,64}$/)
