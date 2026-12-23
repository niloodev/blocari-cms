import { LazyMotion, MotionConfig } from 'motion/react'

const loadFeatures = () =>
    import('./BlocksMotion.features').then(module => module.default)

/**
 * Animações dos blocos. Eles usam `motion/react-m`, e o motor chega depois da
 * página: sem este componente em volta, nada se move.
 */
export function BlocksMotion({ children }: { children: React.ReactNode }) {
    return (
        <LazyMotion features={loadFeatures}>
            <MotionConfig reducedMotion="user">{children}</MotionConfig>
        </LazyMotion>
    )
}
