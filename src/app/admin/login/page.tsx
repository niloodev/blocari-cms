import { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { isAdmin } from '@/core/services/auth'
import { LoginForm } from '@/modules/auth/components/LoginForm'

export const metadata: Metadata = {
    title: 'Entrar',
    robots: { index: false },
}

export default async function Login() {
    if (await isAdmin()) redirect('/admin/editor')

    return <LoginForm />
}
