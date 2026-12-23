import { getImageById, getImageData } from '@/core/models/images'
import { NextResponse } from 'next/server'

const etagOf = (id: string, version = '0') => `"${id}-${version}"`

const headersOf = (etag: string) => ({
    'ETag': etag,
    // O endereço não muda quando a imagem é trocada na galeria, então o
    // cache é curto e revalidado pelo ETag.
    'Cache-Control': 'public, max-age=60, stale-while-revalidate=86400',
    'X-Content-Type-Options': 'nosniff',
    // Imagens antigas podem ser SVG: abertas direto, não executam nada.
    'Content-Security-Policy':
        "default-src 'none'; style-src 'unsafe-inline'; sandbox",
})

/**
 * Serve o binário de uma imagem armazenada no MongoDB.
 * Como é uma rota same-origin, o next/image consegue otimizá-la normalmente.
 */
export async function GET(
    request: Request,
    { params }: { params: Promise<{ id: string }> },
) {
    const { id } = await params

    // Confere a versão antes: um 304 não precisa ler o binário do banco.
    const known = request.headers.get('if-none-match')
    const current = known ? await getImageById(id) : null
    if (current && known?.includes(etagOf(id, current.version)))
        return new NextResponse(null, {
            status: 304,
            headers: headersOf(etagOf(id, current.version)),
        })

    const image = await getImageData(id)
    if (!image) {
        return new NextResponse('Imagem não encontrada', { status: 404 })
    }

    return new NextResponse(new Uint8Array(Buffer.from(image.data, 'base64')), {
        headers: {
            ...headersOf(etagOf(id, image.version)),
            // O tipo gravado por versões antigas veio do cliente.
            'Content-Type': /^image\/[a-z0-9.+-]+$/.test(image.mimeType)
                ? image.mimeType
                : 'application/octet-stream',
        },
    })
}
