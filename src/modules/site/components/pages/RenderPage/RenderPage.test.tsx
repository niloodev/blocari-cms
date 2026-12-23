import { render, screen } from '@testing-library/react'
import { renderToString } from 'react-dom/server'
import { Render } from '@measured/puck'
import { sets } from '@/sets'
import { RenderPage } from './RenderPage'

vi.stubGlobal(
    'IntersectionObserver',
    class {
        observe() {}
        unobserve() {}
        disconnect() {}
    },
)

vi.stubGlobal('matchMedia', () => ({
    matches: false,
    addListener() {},
    addEventListener() {},
    removeEventListener() {},
}))

const content = {
    root: { props: { title: 'Página' } },
    content: [
        { type: 'hero', props: { id: 'hero-1', ...sets.hero.defaultProps } },
        {
            type: 'flex',
            props: { id: 'flex-1', ...sets.flex.defaultProps, gap: 8 },
        },
        { type: 'apagado', props: { id: 'apagado-1' } },
    ],
    zones: {
        'hero-1:hero-actions': [
            {
                type: 'button',
                props: { id: 'button-1', ...sets.button.defaultProps },
            },
        ],
        'flex-1:flex-zone': ['featureCard', 'sectionHeader', 'badge'].map(
            type => ({
                type,
                props: { id: `${type}-1`, ...sets[type].defaultProps },
            }),
        ),
    },
}

describe('Pages: RenderPage', () => {
    it('should render nested blocks and ignore unknown ones', () => {
        render(<RenderPage content={content} />)

        expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
            'Construa e edite páginas visualmente, em blocos.',
        )
        expect(
            screen.getByRole('link', { name: 'Começar agora' }),
        ).toBeInTheDocument()
        expect(screen.getByText('Edição em blocos')).toBeInTheDocument()
    })

    it('should produce the same structure as the Puck renderer', () => {
        // Os nomes de classe do styled-components mudam a cada renderização.
        const html = (element: React.ReactElement) =>
            renderToString(element).replace(/ class="[^"]*"/g, '')
        expect(html(<RenderPage content={content} />)).toBe(
            html(<Render config={{ components: sets }} data={content} />),
        )
    })

    it('should show texts before any script runs', () => {
        const root = document.createElement('div')
        root.innerHTML = renderToString(<RenderPage content={content} />)

        const texts = root.querySelectorAll('h1, h2, h3, p, a, span')
        expect(texts.length).toBeGreaterThan(5)
        texts.forEach(text =>
            expect(text.closest('[style*="opacity:0"]')).toBeNull(),
        )
    })

    it('should fill missing props with the defaults, as the editor does', () => {
        render(
            <RenderPage
                content={{
                    content: [{ type: 'typography', props: { id: 't-1' } }],
                }}
            />,
        )
        expect(screen.getByText('Texto')).toBeInTheDocument()
    })

    it('should render an empty page', () => {
        expect(() => render(<RenderPage content={{}} />)).not.toThrow()
    })
})
