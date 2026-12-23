import { configure } from '@testing-library/react'
import '@testing-library/jest-dom'

vi.mock('next/navigation', async importOriginal => {
    const actual = await importOriginal<typeof import('next/navigation')>()
    const { useRouter } =
        await vi.importActual<typeof import('next-router-mock')>(
            'next-router-mock',
        )
    const usePathname = vi.fn().mockImplementation(() => {
        const router = useRouter()
        return router.pathname
    })
    const useSearchParams = vi.fn().mockImplementation(() => {
        const router = useRouter()
        return new URLSearchParams(router.query?.toString())
    })
    return {
        ...actual,
        useRouter: vi.fn().mockImplementation(useRouter),
        usePathname,
        useSearchParams,
    }
})

beforeAll(() => {
    vi.clearAllMocks()
})

afterAll(async () => {
    vi.clearAllMocks()
    // O HeroUI carrega as animações sob demanda: espera o import terminar para
    // ele não atualizar estado depois que o jsdom já foi desmontado.
    await import('@heroui/dom-animation')
    await new Promise(resolve => setTimeout(resolve))
})

// O padrão de 1 s não basta para `dynamic()` com a máquina ocupada.
configure({ asyncUtilTimeout: 5000 })
