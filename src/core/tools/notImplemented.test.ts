import { imageModels } from '@/core/models/images/api'
import { pageModels } from '@/core/models/pages/api'

describe('Tools: notImplemented', () => {
    it.each(Object.entries({ ...imageModels, ...pageModels }))(
        'should make %s fail in api mode instead of faking success',
        async (name, method) => {
            await expect((method as () => Promise<unknown>)()).rejects.toThrow(
                `Modo api: ${name} não implementado`,
            )
        },
    )
})
