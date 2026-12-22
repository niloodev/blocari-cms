import { imageModels } from './api'

describe('API: Images', () => {
    it.each(Object.entries(imageModels))(
        '%s should fail instead of pretending to work',
        async (name, method) => {
            await expect((method as () => Promise<never>)()).rejects.toThrow(
                `Modo api: ${name} não implementado`,
            )
        },
    )
})
