/** Ocupa um método que ainda não existe: falhar é melhor que fingir sucesso. */
export const notImplemented = (name: string) => async (): Promise<never> => {
    throw new Error(`Modo api: ${name} não implementado`)
}
