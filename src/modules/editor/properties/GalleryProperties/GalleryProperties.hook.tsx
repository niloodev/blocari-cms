import { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useEditor, useEditorStore } from '@/modules/editor/store'
import { Dispatch, SetStateAction } from 'react'
import { IImageResponse } from '@/core/models/images'
import { createImage, updateImage } from '@/core/controllers/images'
import { galleryFormSchema, GalleryFormData } from './GalleryProperties.schema'
import { addToast } from '@/shared/libs/heroui'
import { imagePreview } from '@/modules/editor/tools/imagePreview'
import {
    galleryPropertiesConstants,
    MAX_IMAGE_SIZE_BYTES,
    MAX_IMAGE_SIZE_MB,
} from './GalleryProperties.constants'

export function useGalleryProperties() {
    const { sharedMenuData, setSharedMenuData } = useEditor()
    const store = useEditorStore()
    const selectedImageId = sharedMenuData.selectedImageId
    const selectedImage: IImageResponse | null =
        sharedMenuData.selectedImagePayload
    const isCreateMode = !selectedImageId

    const [isSubmitting, setIsSubmitting] = useState(false)
    const [currentFiles, setCurrentFiles] = useState<File[]>([])

    const form = useForm<GalleryFormData>({
        resolver: zodResolver(galleryFormSchema),
        defaultValues: {
            name: selectedImage?.name || '',
            src: selectedImage?.src || '',
            alt: selectedImage?.alt || '',
            title: selectedImage?.title || '',
        },
    })

    useEffect(() => {
        if (isCreateMode) {
            form.reset({
                name: '',
                src: '',
                alt: '',
                title: '',
            })
            setCurrentFiles([])
        } else {
            form.reset({
                name: selectedImage?.name ?? '',
                src: selectedImage?.src ?? '',
                alt: selectedImage?.alt ?? '',
                title: selectedImage?.title ?? '',
            })
            setCurrentFiles([])
        }
    }, [isCreateMode, form, selectedImage])

    const handleFilesChange: Dispatch<SetStateAction<File[]>> = files => {
        const files_ = typeof files === 'function' ? files(currentFiles) : files

        if (files_.length > 0) {
            const file = files_[0]
            if (file.size > MAX_IMAGE_SIZE_BYTES) {
                addToast({
                    title: 'Imagem muito grande',
                    description: `A imagem deve ter no máximo ${MAX_IMAGE_SIZE_MB}MB. Comprima ou escolha um arquivo menor.`,
                    color: 'danger',
                })
                return
            }
            if (file.size > 0) {
                const reader = new FileReader()
                reader.onload = e => {
                    const result = e.target?.result as string
                    form.setValue('src', result)
                }
                reader.readAsDataURL(file)
            }
        } else {
            // Desistir da troca volta para a imagem que já estava salva.
            form.setValue('src', selectedImage?.src ?? '')
        }

        setCurrentFiles(files_)
    }

    const handleSubmit = form.handleSubmit(async data => {
        try {
            setIsSubmitting(true)
            // Outra imagem pode ser escolhida durante o envio: a seleção e o
            // formulário dela não podem ser trocados pela resposta desta.
            const isStillSelected = () =>
                (store.getState().sharedMenuData.selectedImageId || null) ===
                (selectedImageId || null)

            if (isCreateMode) {
                const result = await createImage(data)
                if (result.status === 'success') {
                    if (isStillSelected()) {
                        form.reset()
                        setSharedMenuData('selectedImageId', null)
                        setSharedMenuData('selectedImagePayload', null)
                        setCurrentFiles([])
                    }
                    setSharedMenuData('selectedImageTrigger', true)
                    addToast({
                        title: 'Imagem criada com sucesso',
                        description: 'Já está salvo na galeria! 🎉',
                        color: 'success',
                    })
                } else if (result.status === 'error') {
                    addToast({
                        title: 'Erro ao criar imagem',
                        description: result.error,
                        color: 'danger',
                    })
                }
            } else {
                const result = await updateImage({
                    ...data,
                    _id: selectedImageId,
                })
                if (result.status === 'success') {
                    if (isStillSelected())
                        setSharedMenuData(
                            'selectedImagePayload',
                            result.payload,
                        )
                    setSharedMenuData('selectedImageTrigger', true)
                    addToast({
                        title: 'Imagem atualizada com sucesso',
                        description: 'Já está salvo na galeria! 🎉',
                        color: 'success',
                    })
                } else if (result.status === 'error') {
                    addToast({
                        title: 'Erro ao atualizar imagem',
                        description: result.error,
                        color: 'danger',
                    })
                }
            }
        } catch {
            addToast({
                title: 'Erro ao salvar imagem',
                description: 'Tente novamente mais tarde',
                color: 'danger',
            })
        } finally {
            setIsSubmitting(false)
        }
    })

    const createConstants = galleryPropertiesConstants.CREATE
    const editConstants = galleryPropertiesConstants.EDIT

    const src = form.watch('src')
    const preview = src
        ? imagePreview(src === selectedImage?.src ? selectedImage : { src })
        : null

    return {
        form,
        isCreateMode,
        isSubmitting,
        handleFilesChange,
        handleSubmit,
        currentFiles,
        createConstants,
        editConstants,
        preview,
        errors: Object.values(form.formState.errors)
            .map(error => error.message)
            .filter(message => message !== undefined),
    }
}
