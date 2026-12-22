'use client'

import { useActionState } from 'react'
import { login } from '@/core/controllers/auth'
import { Button, Input } from '@/shared/libs/heroui'

export function LoginForm() {
    const [state, formAction, isPending] = useActionState(login, null)

    return (
        <main className="min-h-[100vh] flex items-center justify-center bg-background p-4">
            <form
                action={formAction}
                className="w-full max-w-[360px] flex flex-col gap-4 bg-content1 rounded-[12px] p-6"
            >
                <h1 className="text-xl font-[600] font-poppins text-foreground">
                    Entrar no Blocari
                </h1>
                <Input
                    name="user"
                    label="Usuário"
                    autoComplete="username"
                    autoCapitalize="none"
                    isRequired
                />
                <Input
                    name="password"
                    label="Senha"
                    type="password"
                    autoComplete="current-password"
                    isRequired
                />
                <p role="alert" className="text-sm text-danger empty:hidden">
                    {state?.error}
                </p>
                <Button
                    type="submit"
                    isLoading={isPending}
                    className="bg-primary-700 text-white dark:text-background"
                >
                    Entrar
                </Button>
            </form>
        </main>
    )
}
