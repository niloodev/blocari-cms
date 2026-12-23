import { usePuck } from '@measured/puck'
import { useEffect, useRef } from 'react'
import { IPage } from '@/core/models/pages'
import { rootDefaultProps } from '@/modules/editor/editor.defaults'
import { useEditor } from '@/modules/editor/store'

/**
 * Carrega a página no Puck. O servidor manda um objeto `page` novo a cada
 * renderização da rota (publicar revalida, por exemplo); só a troca de página
 * carrega de novo, senão o rascunho aberto seria descartado.
 */
export function usePuckWrapper({ page }: { page?: IPage }) {
    const { appState, history } = usePuck()
    const { publishedData } = useEditor()
    const loadedPage = useRef<{ id?: string } | null>(null)

    useEffect(() => {
        const id = page?._id
        const previous = loadedPage.current
        loadedPage.current = { id }

        if (previous) {
            // Ao criar, a mutação já guardou o id novo: o rascunho é desta página.
            const wasJustCreated =
                previous.id === undefined &&
                id !== undefined &&
                publishedData?._id === id
            if (previous.id === id || wasJustCreated) return
        }

        // Trocar o histórico, em vez de só os dados, impede que desfazer traga
        // o conteúdo da página anterior para dentro desta.
        history.setHistories([
            {
                state: {
                    data: {
                        root: page?.content.root ?? { props: rootDefaultProps },
                        content: page?.content.content ?? [],
                        zones: page?.content.zones ?? {},
                    },
                    ui: { ...appState.ui, itemSelector: null },
                },
            },
        ])
        // Só a página importa: os demais valores são lidos no momento da troca.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [page])
}
