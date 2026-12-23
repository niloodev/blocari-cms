import { ComponentConfig, CustomField, Field, Fields } from '@measured/puck'
import { customFields } from './fields'

const isCustom = (type: string): type is keyof typeof customFields =>
    type in customFields

/** Troca os tipos que o Puck não conhece pelo input correspondente. */
export const resolveCustomFields = (fields: Fields = {}): Fields =>
    Object.fromEntries(
        Object.entries(fields).map(([name, field]: [string, Field]) => [
            name,
            isCustom(field.type)
                ? {
                      // Rótulo, validator e o resto do campo seguem junto.
                      ...field,
                      type: 'custom' as const,
                      // O input recebe o campo original, com o tipo do bloco.
                      render: customFields[
                          field.type
                      ] as unknown as CustomField['render'],
                  }
                : field,
        ]),
    )

/** Aplica `resolveCustomFields` a todos os blocos. */
export const resolveBlocks = <T extends ComponentConfig>(
    blocks: Record<string, T>,
): Record<string, T> =>
    Object.fromEntries(
        Object.entries(blocks).map(([name, block]) => [
            name,
            { ...block, fields: resolveCustomFields(block.fields) },
        ]),
    )
