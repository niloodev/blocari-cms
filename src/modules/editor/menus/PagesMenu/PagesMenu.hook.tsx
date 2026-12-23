import {
    startTransition,
    useCallback,
    useOptimistic,
    useState,
    useEffect,
} from 'react'
import { useEditor, useEditorRouter } from '@/modules/editor/store'
import { IPage, IPageSummary } from '@/core/models/pages'
import { useSearchParams } from 'next/navigation'
import { getPages } from '@/core/controllers/pages'
import { usePageDraft } from '@/modules/editor/hooks'
import { usePuck } from '@measured/puck'

export function usePagesMenu() {
    const { replace } = useEditorRouter()
    const { dispatch } = usePuck()
    const { publishedData } = useEditor()
    const { hasUnsavedChanges } = usePageDraft()
    // Página escolhida enquanto há rascunho; '' é a página nova.
    const [pendingPageId, setPendingPageId] = useState<string | null>(null)
    const searchParams = useSearchParams()
    const stringParams = searchParams.toString()
    const [isLoading, setIsLoading] = useState(false)
    const [data, setData] = useState<IPageSummary[]>([])
    const [search, setSearch] = useState<string>('')

    const [debouncedSearch, setDebouncedSearch] = useState(search)

    useEffect(() => {
        const handler = setTimeout(() => {
            setDebouncedSearch(search)
        }, 400)

        return () => {
            clearTimeout(handler)
        }
    }, [search])

    const [optimisticPublishedData, setOptimisticPublishedData] = useOptimistic(
        publishedData,
        (state, newId) => {
            return {
                ...state,
                _id: newId,
            } as IPage
        },
    )

    useEffect(() => {
        // Uma resposta atrasada não pode substituir a de uma busca mais nova.
        let isCurrent = true
        setIsLoading(true)
        getPages(undefined, debouncedSearch)
            .then(res => {
                if (!isCurrent) return
                if (res.status == 'error') throw new Error(res.error)
                setData(res.payload)
            })
            .catch(error => {
                if (!isCurrent) return
                // Lançar dentro do estado leva o erro ao error boundary.
                setData(() => {
                    throw error
                })
            })
            .finally(() => {
                if (isCurrent) setIsLoading(false)
            })
        return () => {
            isCurrent = false
        }
    }, [
        stringParams,
        publishedData?.content?.root?.props?.title,
        publishedData?.opengraphImage,
        debouncedSearch,
    ])

    const goToPage = useCallback(
        (pageId: string) => {
            startTransition(() => {
                setOptimisticPublishedData(pageId)
                dispatch({
                    type: 'setUi',
                    ui: {
                        itemSelector: null,
                    },
                })
                // `replace`: o Voltar do navegador entre páginas do editor
                // descartaria o rascunho sem perguntar.
                replace(pageId ? `/admin/editor?id=${pageId}` : '/admin/editor')
            })
        },
        [replace, setOptimisticPublishedData, dispatch],
    )

    const handleSelectPage = useCallback(
        (pageId = '') => {
            if (hasUnsavedChanges) setPendingPageId(pageId)
            else goToPage(pageId)
        },
        [goToPage, hasUnsavedChanges],
    )

    const handleDiscardDraft = useCallback(() => {
        if (pendingPageId === null) return
        setPendingPageId(null)
        goToPage(pendingPageId)
    }, [goToPage, pendingPageId])

    return {
        pages: data,
        pageId: optimisticPublishedData?._id,
        handleSelectPage,
        isConfirmingDiscard: pendingPageId !== null,
        handleDiscardDraft,
        handleKeepDraft: () => setPendingPageId(null),
        isLoading,
        search,
        setSearch,
    }
}
