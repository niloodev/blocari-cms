import { MotionValue, useTransform } from 'motion/react'
import { StyledFloatingBlock } from '../../Hero.styles'

interface FloatingBlockProps {
    color: string
    size: number
    top: string
    left: string
    depth: number
    index: number
    x: MotionValue<number>
    y: MotionValue<number>
}

export function FloatingBlock({
    color,
    size,
    top,
    left,
    depth,
    index,
    x,
    y,
}: FloatingBlockProps) {
    const delay = 0.3 + index * 0.1

    return (
        <StyledFloatingBlock
            $color={color}
            $size={size}
            $top={top}
            $left={left}
            style={{
                x: useTransform(x, value => value * depth),
                y: useTransform(y, value => value * depth),
            }}
            initial={{ scale: 0 }}
            animate={{ scale: 1, rotate: [0, 8, -6, 0] }}
            transition={{
                scale: { duration: 0.6, delay, type: 'spring' },
                // Para antes de 5 s: movimento sem fim precisaria de um botão de
                // pausa (WCAG 2.2.2).
                rotate: { duration: 4 + index * 0.25, ease: 'easeInOut' },
            }}
        />
    )
}
