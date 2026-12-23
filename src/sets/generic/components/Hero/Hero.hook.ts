import { useMotionValue } from 'motion/react'
import { useEffect, useRef } from 'react'

/**
 * Cria um leve efeito de paralaxe nos blocos/glow do Hero conforme o
 * movimento do mouse. Desativado em telas pequenas e fora do navegador
 * (ex.: durante a renderização no editor sem janela), e para quem pede menos
 * movimento. Usa motion values: mover o mouse não renderiza o React.
 */
export function useHeroParallax() {
    const ref = useRef<HTMLDivElement>(null)
    const x = useMotionValue(0)
    const y = useMotionValue(0)

    useEffect(() => {
        const nearestWindow = ref.current?.ownerDocument?.defaultView
        if (!nearestWindow || nearestWindow.innerWidth < 850) return
        if (
            nearestWindow.matchMedia('(prefers-reduced-motion: reduce)').matches
        )
            return

        const handleMouseMove = (event: MouseEvent) => {
            const { innerWidth, innerHeight } = nearestWindow
            x.set((event.clientX / innerWidth - 0.5) * 40)
            y.set((event.clientY / innerHeight - 0.5) * 40)
        }

        nearestWindow.addEventListener('mousemove', handleMouseMove)
        return () =>
            nearestWindow.removeEventListener('mousemove', handleMouseMove)
    }, [x, y])

    return { ref, x, y }
}
