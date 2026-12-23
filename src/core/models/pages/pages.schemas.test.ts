import { pageSchema } from './pages.schemas'

vi.mock('@/adapters', () => ({
    adapters: {
        products: {
            adapterName: 'Produtos',
            availableMappedFields: [
                { id: 'ID-PRODUTO', isUnique: true },
                { id: 'NOME', isUnique: false },
            ],
        },
        semUnico: { adapterName: 'Sem único', availableMappedFields: [] },
    },
}))

const page = {
    title: 'Página',
    slug: '/pagina',
    content: { root: {}, content: [], zones: {} },
}
const accepts = (changes: object) =>
    pageSchema.safeParse({ ...page, ...changes }).success

describe('Models: pageSchema', () => {
    it.each(['/', '/pagina', '/administracao', '/carros/listagem', '/a-1/b-2'])(
        'should accept the route %s',
        slug => expect(accepts({ slug })).toBe(true),
    )

    it.each([
        '',
        'pagina',
        '/Pagina',
        '/a/',
        '//a',
        '/a b',
        '/a--b',
        '/admin',
        '/admin/editor',
        '/api/x',
    ])('should refuse the route "%s"', slug =>
        expect(accepts({ slug })).toBe(false),
    )

    it.each([
        ['products', '/produtos/<ID-PRODUTO>', true],
        ['products', '/produtos/<NOME>', false],
        ['products', '/produtos', false],
        ['products', '/<ID-PRODUTO>/<ID-PRODUTO>', false],
        ['semUnico', '/<ID>', false],
        ['desconhecido', '/<ID>', false],
        ['constructor', '/<ID>', false],
        ['products', 'produtos/<ID-PRODUTO>', false],
    ])('should check adapter %s with %s', (dynamicAdaptor, slug, expected) =>
        expect(accepts({ dynamicAdaptor, slug })).toBe(expected),
    )

    it('should keep the props of every block', () => {
        const content = {
            root: { props: { title: 'a' } },
            content: [{ type: 'bloco-antigo', props: { id: '1', cor: 'x' } }],
            zones: { '1:zona': [{ type: 'hero', props: { id: '2' } }] },
        }
        expect(pageSchema.parse({ ...page, content }).content).toBe(content)
    })

    it('should accept an empty page', () =>
        expect(accepts({ content: {} })).toBe(true))

    it.each([
        ['null', null],
        ['text', 'x'],
        ['blocks that are not a list', { content: {} }],
        ['a block without type', { content: [{ props: { id: '1' } }] }],
        ['a block without id', { content: [{ type: 'a', props: {} }] }],
        ['zones that are not lists', { zones: { a: 1 } }],
    ])('should refuse content with %s', (_name, content) =>
        expect(accepts({ content })).toBe(false),
    )

    it('should drop unknown fields and refuse long texts', () => {
        expect(pageSchema.parse({ ...page, admin: true })).not.toHaveProperty(
            'admin',
        )
        expect(accepts({ title: 'a'.repeat(301) })).toBe(false)
        expect(accepts({ _id: { $ne: null } })).toBe(false)
    })
})
