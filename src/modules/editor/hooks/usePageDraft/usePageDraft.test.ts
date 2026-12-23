import { renderHook } from '@testing-library/react'
import { usePuck } from '@measured/puck'
import { useEditor } from '@/modules/editor/store'
import { rootDefaultProps } from '@/modules/editor/editor.defaults'
import { usePageDraft } from './usePageDraft'

vi.mock('@measured/puck', () => ({ usePuck: vi.fn() }))
vi.mock('@/modules/editor/store', () => ({ useEditor: vi.fn() }))

const run = (data: object, published: object | null, isLoading = false) => {
    vi.mocked(usePuck).mockReturnValue({
        appState: { data },
    } as unknown as ReturnType<typeof usePuck>)
    vi.mocked(useEditor).mockReturnValue({
        publishedData: published,
        isLoading,
    } as unknown as ReturnType<typeof useEditor>)
    return renderHook(() => usePageDraft()).result.current
}

const blank = { root: { props: rootDefaultProps }, content: [], zones: {} }
const edited = { ...blank, content: [{ type: 'hero', props: { id: '1' } }] }

describe('Hooks: usePageDraft', () => {
    it('should have nothing to lose on a new blank page', () => {
        expect(run(blank, null)).toEqual({
            isDraft: true,
            hasUnsavedChanges: false,
        })
    })

    it('should detect edits on new and saved pages', () => {
        expect(run(edited, null).hasUnsavedChanges).toBe(true)
        expect(
            run(edited, { _id: '1', content: blank }).hasUnsavedChanges,
        ).toBe(true)
    })

    it('should ignore empty keys and a page that is still loading', () => {
        const { root } = blank
        expect(run(blank, { _id: '1', content: { root } }).isDraft).toBe(false)
        expect(
            run(edited, { _id: '1', content: blank }, true).hasUnsavedChanges,
        ).toBe(false)
    })
})
