import { getPageById, getPageBySlug, getPages } from '@/core/models/pages'
import {
    extractDynamicParams,
    processValueRecursively,
} from './dynamicRoute.utils'
import { VerifySlugResponse } from './dynamicRoute.types'
import { adapters } from '@/adapters'
import { Data } from '@measured/puck'

/**
 * Verifica se uma URL corresponde a uma rota dinâmica ou estática
 *
 * Prioridade: 1. Rotas dinâmicas, 2. Rotas estáticas, 3. 404
 *
 * @param requestedSlug - URL a ser verificada (ex: "/produtos/123")
 * @returns Objeto com página encontrada e parâmetros dinâmicos, ou null se não encontrar
 *
 * @example
 * verifySlug("/produtos/123")
 * // Retorna: { page: {...}, dynamicParams: { "ID-PRODUTO": "123" }, dynamicAdaptor: "meuAdapter" }
 */
export const verifySlug = async (
    requestedSlug: string,
): Promise<VerifySlugResponse | null> => {
    // Sem adapters não há rota dinâmica: a consulta seria à toa.
    const dynamicPages =
        Object.keys(adapters).length > 0 ? await getPages(true) : []

    for (const dynamicPage of dynamicPages) {
        // O adapter pode ter sido removido depois que a página foi publicada.
        if (!Object.hasOwn(adapters, dynamicPage.dynamicAdaptor ?? '')) continue

        const dynamicParams = extractDynamicParams(
            requestedSlug,
            dynamicPage.slug,
        )

        // A lista não traz conteúdo: só a página que casou é carregada.
        const page = dynamicParams && (await getPageById(dynamicPage._id))
        if (page) {
            return {
                page,
                dynamicParams,
                dynamicAdaptor: page.dynamicAdaptor as keyof typeof adapters,
            }
        }
    }

    const staticPage = await getPageBySlug(requestedSlug)
    if (staticPage) {
        return {
            page: staticPage,
            dynamicParams: null,
            dynamicAdaptor: '' as keyof typeof adapters,
        }
    }

    return null
}

/**
 * Converte conteúdo estático do Puck em conteúdo dinâmico com dados reais
 *
 * Processa recursivamente todo o conteúdo, substituindo placeholders como
 * <CAMPO> ou <CAMPO:FORMATO> pelos valores reais do adapter
 *
 * @param content - Conteúdo estático do Puck (Data)
 * @param dynamicParams - Parâmetros extraídos da URL (ex: { "ID-PRODUTO": "123" })
 * @param adapterKey - Chave do adapter a ser usado
 * @returns Conteúdo processado, ou null se o elemento não existe
 *
 * @example
 * convertStaticPayloadToDynamic(
 *   { title: "Produto: <NOME-PRODUTO>", price: "<PRECO:currency>" },
 *   { "ID-PRODUTO": "123" },
 *   "meuAdapter"
 * )
 * // Retorna: { title: "Produto: Exemplo", price: "R$ 150.000,00" }
 */
export const convertStaticPayloadToDynamic = async (
    content: Data,
    dynamicParams: Record<string, string>,
    adapterKey: keyof typeof adapters,
): Promise<Data | null> => {
    // Busca o adapter correspondente
    const adapter = adapters[adapterKey]
    if (!adapter)
        throw new Error(`Adaptador ${String(adapterKey)} não encontrado`)

    // Busca o campo único do adapter (usado para identificar o elemento)
    const uniqueField = adapter.availableMappedFields.find(
        field => field.isUnique,
    )?.id
    if (!uniqueField)
        throw new Error(
            `Adaptador ${String(adapterKey)} não possui campo único`,
        )

    // Extrai o ID do elemento a partir dos parâmetros dinâmicos
    const mappedId = dynamicParams[uniqueField]
    if (!mappedId)
        throw new Error(`Parâmetro dinâmico ${uniqueField} não encontrado`)

    // Busca o elemento específico no adapter
    const mappedElement = await adapter.getMappedElementByMappedId(mappedId)
    if (!mappedElement) return null

    // Extrai os nomes dos campos disponíveis no adapter
    const availableFields = adapter.availableMappedFields.map(field => field.id)

    // Processa recursivamente o conteúdo, substituindo placeholders por valores reais
    return processValueRecursively(content, mappedElement, availableFields)
}
