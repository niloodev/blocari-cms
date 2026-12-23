import { useCallback, useEffect, useState, useMemo } from 'react'
import { getImages } from '@/core/controllers/images'
import { IImageResponse } from '@/core/models/images'
import {
    ImagesSearchModalHookProps,
    FilteredImage,
} from './ImagesSearchModal.types'
import { addToast } from '@/shared/libs/heroui'

export function useImagesSearchModal({
    onSelect,
    isOpen,
    mode,
}: ImagesSearchModalHookProps) {
    const [images, setImages] = useState<IImageResponse[]>([])
    const [isLoading, setIsLoading] = useState(false)
    const [searchTerm, setSearchTerm] = useState('')
    const [selectedImages, setSelectedImages] = useState<string[]>([])

    useEffect(() => {
        if (!isOpen) return

        const fetchImages = async () => {
            setIsLoading(true)
            try {
                const result = await getImages()
                if (result.status === 'error') throw new Error(result.error)
                setImages(result.payload)
            } catch (error) {
                addToast({
                    title: 'Erro ao carregar imagens',
                    description: (error as Error).message,
                    color: 'danger',
                })
            } finally {
                setIsLoading(false)
            }
        }

        fetchImages()
    }, [isOpen])

    useEffect(() => {
        if (!isOpen) {
            setSearchTerm('')
            setSelectedImages([])
        }
    }, [isOpen])

    const filteredImages = useMemo(() => {
        if (!searchTerm.trim()) {
            return images.map(image => ({
                ...image,
                isVisible: true,
            }))
        }

        return images.map(image => ({
            ...image,
            isVisible: image.name
                .toLowerCase()
                .includes(searchTerm.toLowerCase()),
        }))
    }, [images, searchTerm])

    const handleToggleImage = useCallback(
        (image: FilteredImage) => {
            if (mode === 'single') {
                onSelect(image.src)
                return
            }

            setSelectedImages(prev => {
                const isSelected = prev.includes(image.src)
                if (isSelected) {
                    return prev.filter(src => src !== image.src)
                } else {
                    return [...prev, image.src]
                }
            })
        },
        [mode, onSelect],
    )

    const handleConfirmSelection = useCallback(() => {
        if (mode === 'multiple' && selectedImages.length > 0) {
            onSelect(selectedImages)
        }
    }, [mode, onSelect, selectedImages])

    const isImageSelected = useCallback(
        (image: FilteredImage) => {
            return selectedImages.includes(image.src)
        },
        [selectedImages],
    )

    const handleSearchChange = useCallback((value: string) => {
        setSearchTerm(value)
    }, [])

    return {
        images: filteredImages,
        isLoading,
        searchTerm,
        selectedImages,
        handleToggleImage,
        handleConfirmSelection,
        handleSearchChange,
        isImageSelected,
    }
}
