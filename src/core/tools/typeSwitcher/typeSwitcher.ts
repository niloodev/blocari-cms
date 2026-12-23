import { ITypeSwitcherProps, Types } from './typeSwitcher.types'

/**
 * Função que retorna um objeto ou função baseado no tipo de ambiente configurado
 * @param props - Propriedades contendo o objeto switch com as opções para cada tipo
 * @param props.switch - Objeto que mapeia cada tipo ('standalone' | 'api') para um objeto ou função
 * @returns O objeto ou função correspondente ao tipo de ambiente atual
 * @example
 * ```typescript
 * const result = typeSwitcher({
 *   switch: {
 *     standalone: { foo: 'bar' },
 *     api: () => ({ foo: 'baz' })
 *   }
 * });
 * ```
 */
export const typeSwitcher = <T>(props: ITypeSwitcherProps<T>) => {
    // Vazio também vale como ausente: é o que o docker compose repassa.
    const type = process.env.TYPE || 'standalone'
    if (!Object.hasOwn(props.switch, type))
        throw new Error(`TYPE inválido: "${type}". Use "standalone" ou "api"`)

    return props.switch[type as Types]
}
