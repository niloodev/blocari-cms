import { setupDefaultFields, setupFields } from './setupFields'
import { defaultPuckContext } from './setupFields.constants'
import { DropZoneProps } from '@measured/puck'

describe('Tools: setupFields', () => {
    it('should return empty when no fields are provided', () => {
        const fields = setupFields({})
        expect(fields).toEqual({})
    })

    it('should return same fields when no custom is provided', () => {
        const fields = setupFields({
            text: {
                type: 'text',
            },
        })
        expect(fields).toEqual({ text: { type: 'text' } })
    })

    it('should keep custom types for the editor to resolve', () => {
        const color = { type: 'color' as const, label: 'Cor' }
        expect(setupFields({ color })).toEqual({ color })
    })
})

describe('Tools: setupDefaultFields', () => {
    it('should return empty when no fields are provided', () => {
        const fields = setupDefaultFields({})
        expect(fields).toEqual({})
    })

    it('should return same fields when no custom is provided', () => {
        const fields = setupDefaultFields({
            text: { type: 'text' },
        })

        expect(fields).toEqual({
            text: { type: 'text' },
        })
    })
})

describe('Constants: defaultPuckContext', () => {
    it('should return null on renderDropZone', () => {
        expect(
            defaultPuckContext.puck.renderDropZone({} as DropZoneProps),
        ).toBeNull()
    })
})
