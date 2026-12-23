import { render, screen } from '@testing-library/react'
import { PuckWrapper } from './PuckWrapper'
import { usePuck } from '@measured/puck'
import { useEditor } from '@/modules/editor/store'
import { rootDefaultProps } from '@/modules/editor/editor.defaults'
import { IPage } from '@/core/models/pages'

vi.mock('@measured/puck', () => ({
    Puck: vi.fn().mockImplementation(({ children }) => children),
    usePuck: vi.fn(),
}))
vi.mock('@/modules/editor/store', () => ({ useEditor: vi.fn() }))

const setHistories = vi.fn()
const setPublishedId = (_id?: string) =>
    vi.mocked(useEditor).mockReturnValue({
        publishedData: _id ? { _id } : null,
    } as unknown as ReturnType<typeof useEditor>)

const makePage = (_id: string): IPage => ({
    _id,
    title: _id,
    slug: `/${_id}`,
    dynamicAdaptor: '',
    content: {
        root: { props: { title: _id } },
        content: [],
        zones: {},
    },
})
const wrapper = (page?: IPage) => (
    <PuckWrapper config={{ components: {} }} page={page}>
        <div>Editor</div>
    </PuckWrapper>
)
const loadedData = () => setHistories.mock.lastCall?.[0][0].state.data

describe('Organisms: PuckWrapper', () => {
    beforeEach(() => {
        vi.clearAllMocks()
        vi.mocked(usePuck).mockReturnValue({
            appState: { ui: { itemSelector: { index: 1 } } },
            history: { setHistories },
        } as unknown as ReturnType<typeof usePuck>)
        setPublishedId()
    })

    it('should load the page and start a new history', () => {
        const page = makePage('a')
        render(wrapper(page))

        expect(screen.getByText('Editor')).toBeInTheDocument()
        expect(setHistories).toHaveBeenCalledTimes(1)
        expect(setHistories.mock.lastCall?.[0]).toHaveLength(1)
        expect(loadedData()).toEqual(page.content)
        expect(
            setHistories.mock.lastCall?.[0][0].state.ui.itemSelector,
        ).toBeNull()
    })

    it('should open a blank page with every key, so nothing is left behind', () => {
        render(wrapper())
        expect(loadedData()).toEqual({
            root: { props: rootDefaultProps },
            content: [],
            zones: {},
        })
    })

    it('should keep the draft when the server sends the same page again', () => {
        setPublishedId('a')
        const { rerender } = render(wrapper(makePage('a')))
        rerender(wrapper(makePage('a')))
        expect(setHistories).toHaveBeenCalledTimes(1)
    })

    it('should keep the draft when the new page has just been created', () => {
        const { rerender } = render(wrapper())
        setPublishedId('nova')
        rerender(wrapper(makePage('nova')))
        expect(setHistories).toHaveBeenCalledTimes(1)
    })

    it('should load the other page when switching', () => {
        setPublishedId('a')
        const { rerender } = render(wrapper(makePage('a')))
        rerender(wrapper(makePage('b')))
        expect(loadedData().root.props.title).toBe('b')
        rerender(wrapper())
        expect(loadedData().root.props).toEqual(rootDefaultProps)
    })
})
