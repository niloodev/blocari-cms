import { pageModels } from './api'

describe('API: Pages', () => {
    it.each(Object.entries(pageModels))(
        '%s should fail instead of pretending to work',
        async (name, method) => {
            await expect((method as () => Promise<never>)()).rejects.toThrow(
                `Modo api: ${name} não implementado`,
            )
        },
    )
})
