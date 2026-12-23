import { z } from 'zod'
import { Data } from '@measured/puck'
import { adapters } from '@/adapters'
import { idSchema } from '../models.schemas'

const normalSlugRegex =
    /^\/$|^\/[a-z0-9]+(?:-[a-z0-9]+)*(?:\/[a-z0-9]+(?:-[a-z0-9]+)*)*$/

/** Prefixos do próprio CMS, livres para rotas futuras dele. */
const reservedSlugRegex = /^\/(admin|api)(\/|$)/

// Schemas de cada campo, usados também pelos inputs do editor.
export const titleSchema = z
    .string()
    .nonempty('Título da página é obrigatório')
    .max(300, 'Título deve ter até 300 caracteres')
export const slugSchema = z
    .string()
    .nonempty('Slug da página é obrigatório')
    .max(300, 'Slug deve ter até 300 caracteres')
export const dynamicAdaptorSchema = z.string().max(100)
export const descriptionSchema = z
    .string()
    .max(1000, 'Descrição deve ter até 1000 caracteres')
    .optional()
export const canonicalSchema = z
    .string()
    .max(2048, 'URL canônica deve ter até 2048 caracteres')
    .optional()
export const opengraphImageSchema = z
    .string()
    .max(2048, 'URL da imagem deve ter até 2048 caracteres')
    .optional()

/** Busca do menu de páginas. */
export const pageSearchSchema = z.string().max(200).optional()

const blocksSchema = z.array(
    z.object({
        type: z.string(),
        props: z.object({ id: z.string() }).passthrough(),
    }),
)

/**
 * Só o esqueleto que o Puck precisa para abrir a página. As props ficam livres:
 * uma página salva com um bloco antigo tem que continuar abrindo.
 */
const contentShape = z.object({
    root: z.object({}).passthrough().optional(),
    content: blocksSchema.optional(),
    zones: z.record(blocksSchema).optional(),
})

// Schema base para páginas
const basePageSchema = z.object({
    _id: idSchema.optional(),
    title: titleSchema,
    description: descriptionSchema,
    canonical: canonicalSchema,
    opengraphImage: opengraphImageSchema,
    dynamicAdaptor: dynamicAdaptorSchema.default(''),
    slug: slugSchema,
    // `custom` devolve o objeto original: o parse não pode remover props.
    content: z.custom<Data>(
        value => contentShape.safeParse(value).success,
        'Conteúdo da página inválido',
    ),
})

/**
 * Valida páginas normais e dinâmicas. Rotas dinâmicas dependem de um adapter
 * concreto registrado em `@/adapters`; sem adapters, apenas rotas normais
 * passam na validação.
 */
export const pageSchema = basePageSchema.superRefine((data, ctx) => {
    if (reservedSlugRegex.test(data.slug)) {
        ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ['slug'],
            message: 'As rotas /admin e /api são reservadas pelo CMS',
        })
        return
    }

    // Rota normal
    if (!data.dynamicAdaptor) {
        if (!normalSlugRegex.test(data.slug)) {
            ctx.addIssue({
                code: z.ZodIssueCode.custom,
                path: ['slug'],
                message:
                    'Slug da página deve começar com / e pode conter letras minúsculas, números e hífens. Exemplo: /, /minha-pagina ou /carros/listagem',
            })
        }
        return
    }

    // Rota dinâmica
    if (!data.slug.startsWith('/')) {
        ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ['slug'],
            message: 'Slug da página deve começar com /',
        })
        return
    }

    const adapter = Object.hasOwn(adapters, data.dynamicAdaptor)
        ? adapters[data.dynamicAdaptor]
        : undefined
    if (!adapter) {
        ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ['dynamicAdaptor'],
            message: `Adapter "${data.dynamicAdaptor}" não está registrado`,
        })
        return
    }

    const uniqueFields = adapter.availableMappedFields.filter(
        field => field.isUnique,
    )
    if (uniqueFields.length === 0) {
        ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ['dynamicAdaptor'],
            message: `O adapter "${adapter.adapterName}" não possui campos únicos disponíveis`,
        })
        return
    }

    const dynamicSegments =
        data.slug
            .match(/<([A-Z-]+)>/g)
            ?.map((segment: string) => segment.replace(/[<>]/g, '')) || []

    if (dynamicSegments.length === 0) {
        ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ['slug'],
            message: `Rota dinâmica deve conter pelo menos um segmento dinâmico, Exemplo: /products/<${uniqueFields[0].id}>`,
        })
        return
    }

    if (dynamicSegments.length > 1) {
        ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ['slug'],
            message: `Rota dinâmica deve conter apenas um segmento dinâmico. Exemplo: /carros/<ID-CARRO>`,
        })
        return
    }

    const hasValidUniqueSegment = dynamicSegments.some((segment: string) =>
        uniqueFields.some(field => field.id === segment),
    )

    if (!hasValidUniqueSegment) {
        const uniqueFieldIds = uniqueFields
            .map(field => `<${field.id}>`)
            .join(', ')
        ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ['slug'],
            message: `A rota dinâmica deve conter pelo menos um segmento que corresponda a um campo único do adaptador. Campos únicos disponíveis: ${uniqueFieldIds}`,
        })
        return
    }
})
