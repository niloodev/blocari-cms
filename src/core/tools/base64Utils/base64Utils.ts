/**
 * Extrai o tipo MIME de uma string base64
 * @param base64Data - String base64 com prefixo data:image/...
 * @returns O tipo MIME extraído ou null se não for válido
 */
export const extractMimeTypeFromBase64 = (
    base64Data: string,
): string | null => {
    // Verifica se é um data URL válido
    const dataUrlRegex = /^data:([^;]+);base64,/
    const match = base64Data.match(dataUrlRegex)

    if (match && match[1]) {
        return match[1]
    }

    return null
}

/**
 * Remove o prefixo data URL de uma string base64
 * @param base64Data - String base64 completa
 * @returns A string base64 sem o prefixo data URL
 */
export const removeDataUrlPrefix = (base64Data: string): string => {
    const dataUrlRegex = /^data:[^;]+;base64,/
    return base64Data.replace(dataUrlRegex, '')
}

/**
 * Valida se uma string é um base64 válido de imagem
 * @param base64Data - String base64 para validar
 * @returns true se for um base64 válido de imagem
 */
export const isValidImageBase64 = (base64Data: string): boolean => {
    const mimeType = extractMimeTypeFromBase64(base64Data)
    return mimeType?.startsWith('image/') || false
}

const imageSignatures: { type: string; matches: (head: string) => boolean }[] =
    [
        { type: 'image/jpeg', matches: h => h.startsWith('\xff\xd8\xff') },
        { type: 'image/png', matches: h => h.startsWith('\x89PNG\r\n\x1a\n') },
        { type: 'image/gif', matches: h => /^GIF8[79]a/.test(h) },
        {
            type: 'image/webp',
            matches: h => h.startsWith('RIFF') && h.slice(8, 12) === 'WEBP',
        },
        {
            type: 'image/avif',
            // `mif1` também abre HEIC: vale a lista de marcas compatíveis.
            matches: h => /^ftyp[^]*avi[fs]/.test(h.slice(4, 40)),
        },
    ]

/**
 * Descobre o tipo da imagem pelos primeiros bytes. O tipo declarado no data URL
 * é escrito pelo cliente e não serve como garantia.
 * @returns O tipo MIME, ou null se não for base64 ou não for um formato aceito
 */
export const detectImageType = (dataUrl: string): string | null => {
    if (!isValidImageBase64(dataUrl)) return null

    const data = removeDataUrlPrefix(dataUrl)
    if (data.length % 4 !== 0 || !/^[A-Za-z0-9+/]+={0,2}$/.test(data))
        return null

    const head = atob(data.slice(0, 64))
    return imageSignatures.find(({ matches }) => matches(head))?.type ?? null
}

/** Tamanho em bytes do arquivo original de um data URL base64. */
export const getBase64Size = (dataUrl: string): number =>
    Math.floor((removeDataUrlPrefix(dataUrl).length * 3) / 4)
