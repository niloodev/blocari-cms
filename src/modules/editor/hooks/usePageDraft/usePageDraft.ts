import { useMemo } from 'react'
import isEqual from 'lodash/isEqual'
import { usePuck } from '@measured/puck'
import { useEditor } from '@/modules/editor/store'
import { rootDefaultProps } from '@/modules/editor/editor.defaults'

/** Remove objetos e listas vazios: o Puck os acrescenta sem mudar a página. */
const withoutEmpty = (data: object) =>
    Object.fromEntries(
        Object.entries(data).filter(
            ([, value]) =>
                !value ||
                typeof value !== 'object' ||
                Object.keys(value).length > 0,
        ),
    )

const isBlank = (data: object) =>
    isEqual(withoutEmpty(data), { root: { props: rootDefaultProps } })

/** Compara o que está no editor com o que está salvo. */
export function usePageDraft() {
    const { appState } = usePuck()
    const { publishedData, isLoading } = useEditor()

    const isDraft = useMemo(
        () =>
            !isEqual(
                withoutEmpty(publishedData?.content ?? {}),
                withoutEmpty(appState.data),
            ),
        [publishedData?.content, appState.data],
    )

    return {
        isDraft,
        // Uma página nova é rascunho desde o início, mas ainda não há o que perder.
        hasUnsavedChanges:
            !isLoading &&
            isDraft &&
            (Boolean(publishedData?._id) || !isBlank(appState.data)),
    }
}
