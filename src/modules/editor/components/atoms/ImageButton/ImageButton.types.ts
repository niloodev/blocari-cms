export interface ImageButtonProps {
    name: string
    image: {
        src: string
        width: number
        height: number
        unoptimized?: boolean
    }
    selected?: boolean
    onPress?: () => void
}
