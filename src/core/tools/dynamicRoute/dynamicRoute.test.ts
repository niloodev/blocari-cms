import { convertStaticPayloadToDynamic, verifySlug } from './dynamicRoute'
import {
    applyFormatting,
    extractDynamicParams,
    processValueRecursively,
} from './dynamicRoute.utils'
import { getPageById, getPageBySlug, getPages } from '@/core/models/pages'

vi.mock('@/core/models/pages', () => ({
    getPages: vi.fn(),
    getPageById: vi.fn(),
    getPageBySlug: vi.fn(),
}))
const getMappedElementByMappedId = vi.hoisted(() => vi.fn())
vi.mock('@/adapters', () => ({
    adapters: {
        products: {
            adapterName: 'Produtos',
            availableMappedFields: [
                { id: 'ID', isUnique: true },
                { id: 'NOME', isUnique: false },
            ],
            getMappedElementByMappedId,
        },
    },
}))

const summary = {
    _id: '1',
    title: 'Produto',
    slug: '/produtos/<ID>',
    dynamicAdaptor: 'products',
}
const page = { ...summary, content: { root: {}, content: [], zones: {} } }

describe('Tools: verifySlug', () => {
    beforeEach(() => {
        vi.clearAllMocks()
        vi.mocked(getPages).mockResolvedValue([summary])
        vi.mocked(getPageById).mockResolvedValue(page)
        vi.mocked(getPageBySlug).mockResolvedValue(null)
    })

    it('should load only the dynamic page that matches', async () => {
        expect(await verifySlug('/produtos/42')).toEqual({
            page,
            dynamicParams: { ID: '42' },
            dynamicAdaptor: 'products',
        })
        expect(getPages).toHaveBeenCalledWith(true)
        expect(getPageById).toHaveBeenCalledWith('1')
    })

    it('should look for a static page when no pattern matches', async () => {
        vi.mocked(getPageBySlug).mockResolvedValue({ ...page, slug: '/sobre' })
        expect((await verifySlug('/sobre'))?.dynamicParams).toBeNull()
        expect(getPageById).not.toHaveBeenCalled()
    })

    it('should ignore a dynamic page whose adapter was removed', async () => {
        vi.mocked(getPages).mockResolvedValue([
            { ...summary, dynamicAdaptor: 'removido' },
        ])
        expect(await verifySlug('/produtos/42')).toBeNull()
        expect(getPageById).not.toHaveBeenCalled()
    })

    it('should not query dynamic pages without adapters', async () => {
        const { adapters } = await import('@/adapters')
        const registry = adapters as Record<string, unknown>
        const { products } = registry
        delete registry.products
        await verifySlug('/produtos/42')
        registry.products = products
        expect(getPages).not.toHaveBeenCalled()
        expect(getPageBySlug).toHaveBeenCalledWith('/produtos/42')
    })

    it('should return null when there is no page', async () => {
        expect(await verifySlug('/nada')).toBeNull()
    })
})

describe('Tools: convertStaticPayloadToDynamic', () => {
    const content = {
        root: { props: { title: 'Produto: <NOME>' } },
        content: [],
    }

    it('should fill the placeholders with the element', async () => {
        getMappedElementByMappedId.mockResolvedValue({ ID: '1', NOME: 'Bola' })
        const result = await convertStaticPayloadToDynamic(
            content,
            { ID: '1' },
            'products',
        )
        expect(result?.root.props?.title).toBe('Produto: Bola')
    })

    it.each([
        ['desconhecido', { ID: '1' }],
        ['products', {} as Record<string, string>],
    ])('should fail for %s with %j', async (adapter, params) => {
        getMappedElementByMappedId.mockResolvedValue(null)
        await expect(
            convertStaticPayloadToDynamic(content, params, adapter),
        ).rejects.toThrow()
    })
})

describe('Tools: convertStaticPayloadToDynamic, missing data', () => {
    const convert = () =>
        convertStaticPayloadToDynamic(
            { root: {}, content: [] },
            { ID: '9' },
            'products',
        )

    it('should return null when the element does not exist', async () => {
        getMappedElementByMappedId.mockResolvedValue(null)
        expect(await convert()).toBeNull()
    })

    it('should let a failure of the source go up', async () => {
        getMappedElementByMappedId.mockRejectedValue(new Error('fora do ar'))
        await expect(convert()).rejects.toThrow('fora do ar')
    })
})

describe('Tools: extractDynamicParams', () => {
    it.each([
        ['/produtos/42', '/produtos/<ID>', { ID: '42' }],
        ['/produtos/42/x', '/produtos/<ID>', null],
        ['/a-b/1', '/a.b/<ID>', null],
    ])('should match %s with %s', (url, pattern, expected) =>
        expect(extractDynamicParams(url, pattern)).toEqual(expected),
    )
})

describe('Tools: processValueRecursively', () => {
    const element = { PRECO: 1500, FOTOS: ['a', 'b'], VAZIO: null }
    const fill = (value: unknown) =>
        processValueRecursively(value, element, Object.keys(element))

    it.each([
        ['<PRECO>', '1500'],
        ['<PRECO:currency>', applyFormatting(1500, 'currency')],
        ['de <PRECO:number>', 'de 1.500'],
        ['<FOTOS>', 'a,b'],
        ['<FOTOS:join>', 'a, b'],
        ['<FOTOS:count>', '2'],
        ['<FOTOS:first>', 'a'],
        ['<FOTOS:last>', 'b'],
        ['<VAZIO>', ''],
        ['<OUTRO>', '<OUTRO>'],
        ['$& <PRECO>', '$& 1500'],
    ])('should turn %s into %s', (value, expected) =>
        expect(fill(value)).toBe(expected),
    )

    it('should walk objects and lists, leaving other types alone', () => {
        expect(fill({ a: ['<PRECO>', 1, null, true] })).toEqual({
            a: ['1500', 1, null, true],
        })
    })
})
