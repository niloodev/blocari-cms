import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = { title: 'Página não encontrada' }

/** Aparece no site e no editor, por isso não depende de nenhum dos dois. */
export default function NotFound() {
    return (
        <main
            style={{
                minHeight: '100vh',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 16,
                padding: 24,
                textAlign: 'center',
                fontFamily: 'var(--font-rubik)',
                color: '#18181b',
                backgroundColor: '#fff',
            }}
        >
            <h1 style={{ fontSize: 28, fontWeight: 700 }}>
                Página não encontrada
            </h1>
            <p>O endereço pode ter mudado ou não existir mais.</p>
            <Link
                href="/"
                style={{
                    color: '#b23636',
                    textDecoration: 'underline',
                    cursor: 'pointer',
                }}
            >
                Ir para o início
            </Link>
        </main>
    )
}
