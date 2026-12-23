import { IPage } from '@/core/models/pages'

import { updatePage, createPage, deletePage } from '@/core/controllers/pages'
import { addToast } from '@/shared/libs/heroui'
import { Data } from '@measured/puck'
import { pageSchema } from '@/core/models/pages/pages.schemas'
import { UsePageMutationProps, MutateProps } from './usePageMutation.types'
import { useEditorRouter, useEditorStore } from '@/modules/editor/store'
import { useCallback, useMemo, useState } from 'react'

export function usePageMutation({ mutationType }: UsePageMutationProps) {
    const [isLoading, setIsLoading] = useState(false)
    const { replace } = useEditorRouter()
    const store = useEditorStore()

    /** A pessoa pode ter trocado de página enquanto a gravação corria. */
    const isStillOpen = useCallback(
        (id?: string) => {
            const { publishedData, isLoading } = store.getState()
            return !isLoading && (publishedData?._id || '') === (id || '')
        },
        [store],
    )

    const mutations = useMemo(
        () => ({
            update: {
                action: async (updatedPage: IPage) => {
                    const page = await updatePage(updatedPage)
                    if (page.status == 'error') throw new Error(page.error)
                    if (isStillOpen(updatedPage._id))
                        store.getState().setPublishedData(page.payload)
                    return page
                },
                feedback: 'Página atualizada com sucesso',
                message: 'Você já consegue acessar publicamente! 🎉',
            },
            create: {
                action: async (newPage: IPage) => {
                    const page = await createPage(newPage)
                    if (page.status == 'error') throw new Error(page.error)

                    if (isStillOpen()) {
                        store.getState().setPublishedData(page.payload)
                        replace(`/admin/editor?id=${page.payload?._id}`)
                    }
                    return page
                },
                feedback: 'Página criada com sucesso',
                message: 'Tudo certinho por aqui! 🚀',
            },
            delete: {
                action: async ({ _id = '' }: { _id?: string }) => {
                    const page = await deletePage(_id)
                    if (page.status == 'error') throw new Error(page.error)

                    if (!isStillOpen(_id)) return page

                    store.getState().setPublishedData({
                        _id: undefined,
                        title: '',
                        slug: '',
                        dynamicAdaptor: '',
                        content: {} as Data,
                        description: '',
                        canonical: '',
                        opengraphImage: '',
                    })

                    replace('/admin/editor')
                    return page
                },
                feedback: 'Página deletada com sucesso',
                message: 'Ela não está mais no ar.',
            },
        }),
        [replace, store, isStillOpen],
    )

    const mutate = useCallback(
        async ({ id, data }: MutateProps) => {
            const root = data.root as
                | (Data['root'] & { props: IPage })
                | undefined

            const payload: IPage = {
                _id: id,
                title: root?.props?.title || '',
                slug: root?.props?.slug || '',
                dynamicAdaptor: root?.props?.dynamicAdaptor || '',
                content: data,
                description: root?.props?.description || '',
                canonical: root?.props?.canonical || '',
                opengraphImage: root?.props?.opengraphImage || '',
            } as IPage

            // Excluir só precisa do id: uma página inválida também sai.
            const parsed =
                mutationType === 'delete'
                    ? undefined
                    : pageSchema.safeParse(payload)

            if (parsed && !parsed.success) {
                const error = parsed.error.issues[0]

                addToast({
                    title: `Há problemas com os seus campos`,
                    description: error.message,
                    color: 'warning',
                })

                return
            }

            try {
                setIsLoading(true)
                const page = await mutations[mutationType].action({
                    ...payload,
                })

                addToast({
                    title: mutations[mutationType].feedback,
                    description: mutations[mutationType].message,
                    color: 'success',
                })

                return page
            } catch (error) {
                addToast({
                    title: 'Erro ao salvar página',
                    description: (error as Error)?.message,
                    color: 'danger',
                })
            } finally {
                setIsLoading(false)
            }
        },
        [mutations, mutationType],
    )

    return { mutate, isLoading }
}
