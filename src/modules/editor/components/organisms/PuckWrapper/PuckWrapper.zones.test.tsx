import { act, render, screen } from '@testing-library/react'
import { Config, DropZone, Puck, usePuck } from '@measured/puck'
import { IPage } from '@/core/models/pages'
import { PuckWrapper } from './PuckWrapper'

// Usa o Puck de verdade: o defeito que este teste cobre estava dentro dele.
vi.mock('@/modules/editor/store', () => ({
    useEditor: () => ({ publishedData: null }),
}))

// O jsdom não tem estas duas, que o Puck usa ao montar.
vi.stubGlobal('matchMedia', () => ({ matches: false }))
vi.stubGlobal(
    'ResizeObserver',
    class {
        observe() {}
        unobserve() {}
        disconnect() {}
    },
)

const config: Config = {
    components: {
        Box: { render: () => <DropZone zone="items" /> },
        Text: {
            fields: { text: { type: 'text' } },
            render: p => <p>{p.text}</p>,
        },
    },
}
const makePage = (id: string, text: string): IPage => ({
    _id: id,
    title: id,
    slug: `/${id}`,
    dynamicAdaptor: '',
    content: {
        root: {},
        content: [{ type: 'Box', props: { id: `Box-${id}` } }],
        zones: {
            [`Box-${id}:items`]: [
                { type: 'Text', props: { id: `Text-${id}`, text } },
            ],
        },
    },
})

let dispatch: ReturnType<typeof usePuck>['dispatch']
function Capture() {
    dispatch = usePuck().dispatch
    return null
}
/** O Puck registra as zonas depois de desenhar; é ali que o cache entrava. */
const settle = () => act(() => new Promise(done => setTimeout(done, 50)))

const editor = (page: IPage) => (
    <PuckWrapper config={config} page={page} iframe={{ enabled: false }}>
        <Capture />
        <Puck.Preview />
    </PuckWrapper>
)

it('should show what the server sent when coming back to a page', async () => {
    const { rerender } = render(editor(makePage('a', 'versão 1')))
    expect(await screen.findByText('versão 1')).toBeInTheDocument()

    await settle()

    // Mover um bloco faz o Puck guardar o conteúdo da zona em um cache global.
    act(() => dispatch({ type: 'unregisterZone', zone: 'Box-a:items' }))
    act(() => dispatch({ type: 'registerZone', zone: 'Box-a:items' }))

    rerender(editor(makePage('b', 'outra página')))
    await settle()
    expect(screen.getByText('outra página')).toBeInTheDocument()

    rerender(editor(makePage('a', 'versão 2')))
    await settle()
    expect(screen.getByText('versão 2')).toBeInTheDocument()
    expect(screen.queryByText('versão 1')).not.toBeInTheDocument()
})
