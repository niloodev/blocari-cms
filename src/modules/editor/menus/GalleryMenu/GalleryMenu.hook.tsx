import { useCallback, useState, useEffect } from 'react'
import { useEditor } from '@/modules/editor/store'
import { IImageResponse } from '@/core/models/images'
import { getImages } from '@/core/controllers/images'
import { usePuck } from '@measured/puck'
import { addToast } from '@/shared/libs/heroui'

export function useGalleryMenu() {
    const { sharedMenuData, setSharedMenuData } = useEditor()
    const { dispatch } = usePuck()
    const [isLoading, setIsLoading] = useState(false)
    const [data, setData] = useState<IImageResponse[]>([])

    useEffect(() => {
        setSharedMenuData('selectedImageId', null)
        setSharedMenuData('selectedImagePayload', null)
    }, [setSharedMenuData])

    const loadImages = useCallback(async () => {
        setIsLoading(true)
        try {
            const result = await getImages()
            if (result.status === 'error') throw new Error(result.error)
            setData(result.payload)
        } catch (error) {
            addToast({
                title: 'Erro ao carregar imagens',
                description: (error as Error).message,
                color: 'danger',
            })
        } finally {
            setIsLoading(false)
        }
    }, [])

    useEffect(() => {
        loadImages()
    }, [loadImages])

    // GalleryProperties liga o gatilho depois de salvar.
    const shouldReload = sharedMenuData.selectedImageTrigger
    useEffect(() => {
        if (!shouldReload) return
        setSharedMenuData('selectedImageTrigger', false)
        loadImages()
    }, [shouldReload, setSharedMenuData, loadImages])

    const handleSelectImage = useCallback(
        (imageId = '') => {
            dispatch({
                type: 'setUi',
                ui: {
                    itemSelector: null,
                    field: {
                        focus: null,
                    },
                },
            })
            setSharedMenuData('selectedImageId', imageId || null)
            setSharedMenuData(
                'selectedImagePayload',
                data.find(image => image._id === imageId) ?? null,
            )
        },
        [setSharedMenuData, data, dispatch],
    )

    return {
        images: data,
        imageId: sharedMenuData.selectedImageId || null,
        handleSelectImage,
        isLoading,
    }
}
