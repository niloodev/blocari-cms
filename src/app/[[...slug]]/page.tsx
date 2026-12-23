import { cache } from 'react'
import { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { RenderPage } from '@/modules/site/components/pages/RenderPage'
import { convertStaticPayloadToDynamic, verifySlug } from '@/core/tools'
import { IPage } from '@/core/models/pages'

export const revalidate = 72000

interface PageProps {
    params: Promise<{
        slug?: string[]
    }>
}

export async function generateStaticParams() {
    return []
}

/**
 * Conteúdo pronto para exibir. Metadata e página pedem o mesmo endereço, e o
 * `cache` faz os dois compartilharem uma leitura do banco.
 */
const getContent = cache(async (slug: string) => {
    const result = await verifySlug(slug)
    if (!result) return null
    if (!result.dynamicAdaptor) return result.page.content

    // Uma falha do adapter sobe como erro, e não como 404: assim o ISR mantém
    // a última versão boa em vez de guardar a página como inexistente.
    return convertStaticPayloadToDynamic(
        result.page.content,
        result.dynamicParams ?? {},
        result.dynamicAdaptor,
    )
})

const readContent = async (params: PageProps['params']) => {
    const { slug } = await params
    return (await getContent(`/${slug?.join('/') ?? ''}`)) ?? notFound()
}

export async function generateMetadata({
    params,
}: PageProps): Promise<Metadata> {
    const { root } = await readContent(params)
    const { title, description, opengraphImage, canonical }: Partial<IPage> =
        root?.props ?? {}

    return {
        title,
        description,
        openGraph: {
            title,
            description,
            images: opengraphImage || undefined,
        },
        alternates: { canonical: canonical || undefined },
    }
}

export default async function Page({ params }: PageProps) {
    return (
        <main>
            <RenderPage content={await readContent(params)} />
        </main>
    )
}
