import { getImageData } from '@/core/models/images'
import { NextResponse } from 'next/server'

/**
 * Serve o binário de uma imagem armazenada no MongoDB.
 * Como é uma rota same-origin, o next/image consegue otimizá-la normalmente.
 */
export async function GET(
    request: Request,
    { params }: { params: Promise<{ id: string }> },
) {
    const { id } = await params

    const image = await getImageData(id)
    if (!image) {
        return new NextResponse('Imagem não encontrada', { status: 404 })
    }

    const etag = `"${id}-${image.version}"`
    const headers = {
        'ETag': etag,
        // O endereço não muda quando a imagem é trocada na galeria, então o
        // cache é curto e revalidado pelo ETag.
        'Cache-Control': 'public, max-age=60, stale-while-revalidate=86400',
        'X-Content-Type-Options': 'nosniff',
        // Imagens antigas podem ser SVG: abertas direto, não executam nada.
        'Content-Security-Policy':
            "default-src 'none'; style-src 'unsafe-inline'; sandbox",
    }

    if (request.headers.get('if-none-match')?.includes(etag))
        return new NextResponse(null, { status: 304, headers })

    return new NextResponse(new Uint8Array(Buffer.from(image.data, 'base64')), {
        headers: {
            ...headers,
            // O tipo gravado por versões antigas veio do cliente.
            'Content-Type': /^image\/[a-z0-9.+-]+$/.test(image.mimeType)
                ? image.mimeType
                : 'application/octet-stream',
        },
    })
}
