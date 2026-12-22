/**
 * Limite do arquivo original. Em base64 o envio cresce cerca de 33% e precisa
 * caber no bodySizeLimit das server actions (next.config.ts) e nos 16 MB de um
 * documento do MongoDB.
 */
export const MAX_IMAGE_SIZE_MB = 10
export const MAX_IMAGE_SIZE_BYTES = MAX_IMAGE_SIZE_MB * 1024 * 1024
