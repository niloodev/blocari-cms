import type { NextConfig } from 'next'

/**
 * Hosts externos que o otimizador do next/image pode buscar, separados por
 * vírgula em IMAGE_HOSTS. Vazio por padrão: ele busca o que lhe pedirem, então
 * um host aberto viraria um proxy para a rede interna.
 */
const imageHosts = (process.env.IMAGE_HOSTS ?? '')
    .split(',')
    .map(host => host.trim())
    .filter(Boolean)

if (imageHosts.some(host => !/^[a-z0-9.-]+$/i.test(host)))
    throw new Error('IMAGE_HOSTS aceita apenas hosts exatos, sem curinga')

const securityHeaders = [
    { key: 'X-Content-Type-Options', value: 'nosniff' },
    { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
    { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
    {
        key: 'Content-Security-Policy',
        value: "frame-ancestors 'self'; base-uri 'self'; object-src 'none'; form-action 'self'",
    },
    {
        key: 'Permissions-Policy',
        value: 'camera=(), microphone=(), geolocation=()',
    },
]

const nextConfig: NextConfig = {
    // Igual ao `revalidate` das páginas. O padrão é um ano, e com ele o navegador
    // de quem já visitou mostra a versão antiga uma vez depois de publicar.
    expireTime: 72000,
    output: 'standalone',
    poweredByHeader: false,
    compiler: {
        styledComponents: true,
    },
    images: {
        remotePatterns: imageHosts.map(hostname => ({
            protocol: 'https',
            hostname,
        })),
    },
    experimental: {
        serverActions: {
            // Uma imagem de 10 MB vira cerca de 13,4 MB em base64.
            bodySizeLimit: '14mb',
        },
    },
    headers: async () => [
        // A rota de imagens define a própria política, mais restrita.
        { source: '/((?!api/images/).*)', headers: securityHeaders },
    ],
}

export default nextConfig
