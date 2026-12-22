import { EditorPage } from '@/modules/editor/components/pages'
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
    if (!(await isAdmin())) redirect('/admin/login')

    const id = (await searchParams)?.id

    return <EditorPage id={id} />
}
