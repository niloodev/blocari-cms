import { Field } from '@measured/puck'
import { customFields } from './fields'
import { resolveBlocks, resolveCustomFields } from './resolveCustomFields'

const color = { type: 'color', label: 'Cor', validator: vi.fn() }
// Os tipos customizados não existem nos tipos do Puck.
const fields = { color: color as unknown as Field, text: { type: 'text' } }

describe('Fields: resolveCustomFields', () => {
    it('should swap only the custom types, keeping their config', () => {
        expect(resolveCustomFields(fields as never)).toEqual({
            color: { ...color, type: 'custom', render: customFields.color },
            text: { type: 'text' },
        })
    })

    it('should resolve every block, with or without fields', () => {
        const render = () => null as never
        const blocks = resolveBlocks({
            a: { render, fields: fields as never },
            b: { render },
        })
        expect(blocks.a.fields?.color).toMatchObject({ type: 'custom' })
        expect(blocks.b.fields).toEqual({})
    })
})
