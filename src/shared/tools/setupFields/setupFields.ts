import type { Fields, DefaultComponentProps } from '@measured/puck'
import { SetupFieldsProps, PuckComponentProps } from './setupFields.types'

/**
 * Declara os campos de um bloco, aceitando também os tipos customizados. Não os
 * resolve: quem troca o tipo pelo input é o editor (`resolveCustomFields`), para
 * a página pública não carregar os inputs.
 */
export const setupFields = <T extends DefaultComponentProps>(
    fields: SetupFieldsProps<T>,
) => fields as Fields<T>

/**
 * Configura os campos padrão para um componente.
 *
 * @template T - Tipo dos props do componente padrão.
 * @param {Omit<T, keyof PuckComponentProps>} fields - Os campos a serem configurados, omitindo os props do componente Puck.
 * @returns {Omit<T, keyof PuckComponentProps> & PuckComponentProps} - Os campos configurados com os props do componente Puck.
 */
export function setupDefaultFields<T extends DefaultComponentProps>(
    fields: Omit<T, keyof PuckComponentProps>,
): Omit<T, keyof PuckComponentProps> & PuckComponentProps {
    return {
        ...fields,
    } as Omit<T, keyof PuckComponentProps> & PuckComponentProps
}
