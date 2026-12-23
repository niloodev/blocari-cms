/** Um campo dinâmico é gravado como `<ID-DO-CAMPO>`; o resto é endereço. */
export const isPlaceholder = (value: unknown): boolean =>
    typeof value === 'string' && /^<[^<>]+>$/.test(value.trim())
