import {
    EditorPage,
    EditorPageLoading,
} from '@/modules/editor/components/pages'
import { Suspense } from 'react'
import { isAdmin } from '@/core/services/auth'
import { Metadata } from 'next'
import { redirect } from 'next/navigation'

export const metadata: Metadata = {
    title: 'Editar Página',
}

interface EditorProps {
    searchParams: Promise<{
        id: string
    }>
}

export default async function Editor({ searchParams }: EditorProps) {
    // Antes do Suspense: um redirect depois que a resposta começou vira 200.
    if (!(await isAdmin())) redirect('/admin/login')

    const id = (await searchParams)?.id

    return (
        <Suspense fallback={<EditorPageLoading />}>
            <EditorPage id={id} />
        </Suspense>
    )
}
