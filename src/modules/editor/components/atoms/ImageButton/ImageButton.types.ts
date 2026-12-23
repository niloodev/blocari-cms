export interface ImageButtonProps {
    name: string
    image: {
        src: string
        width: number
        height: number
        unoptimized?: boolean
    }
    selected?: boolean
    /** Estado de quem alterna a seleção; sem ele, é um botão comum. */
    isPressed?: boolean
    onPress?: () => void
}
