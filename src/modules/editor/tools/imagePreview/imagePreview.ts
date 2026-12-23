import { IImageResponse } from '@/core/models/images'

/**
 * Endereço para mostrar a imagem no editor. A versão evita ver o cache logo
 * depois de trocar o arquivo; ela nunca deve ser salva em uma página.
 */
export const imagePreview = ({
    src,
    version,
    mimeType,
}: Pick<IImageResponse, 'src' | 'version' | 'mimeType'>) => ({
    src: version ? `${src}?v=${version}` : src,
    // SVGs antigos ainda existem na galeria, e o otimizador os recusa.
    unoptimized: mimeType === 'image/svg+xml' || !src.startsWith('/'),
})
