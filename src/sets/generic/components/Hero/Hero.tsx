'use client'

import { HeroProps } from './Hero.fields'
import { useHeroParallax } from './Hero.hook'
import { FloatingBlock } from './subcomponents/FloatingBlock'
import {
    StyledHero,
    StyledGlow,
    StyledContent,
    StyledEyebrow,
    StyledTitle,
    StyledSubtitle,
    StyledActions,
} from './Hero.styles'

const blocks = [
    { color: '#e55b5b', size: 64, top: '18%', left: '12%', depth: 1.4 },
    { color: '#ec7e7e', size: 40, top: '26%', left: '82%', depth: 0.8 },
    { color: '#b83636', size: 52, top: '70%', left: '16%', depth: 1 },
    { color: '#f4a0a0', size: 34, top: '74%', left: '84%', depth: 0.6 },
]

export function Hero({ eyebrow, title, highlight, subtitle, puck }: HeroProps) {
    const { ref, x, y } = useHeroParallax()

    return (
        <StyledHero ref={ref}>
            <StyledGlow
                style={{ x, y }}
                initial={{ opacity: 0, scale: 0.6 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 1, ease: 'easeOut' }}
            />

            {blocks.map((block, index) => (
                <FloatingBlock
                    key={index}
                    {...block}
                    index={index}
                    x={x}
                    y={y}
                />
            ))}

            <StyledContent
                initial="hidden"
                animate="visible"
                variants={{
                    hidden: {},
                    visible: { transition: { staggerChildren: 0.12 } },
                }}
            >
                {eyebrow && (
                    <StyledEyebrow
                        variants={{
                            hidden: { y: 16 },
                            visible: { y: 0 },
                        }}
                    >
                        {eyebrow}
                    </StyledEyebrow>
                )}

                <StyledTitle
                    variants={{
                        hidden: { y: 24 },
                        visible: { y: 0 },
                    }}
                >
                    {title} {highlight && <span>{highlight}</span>}
                </StyledTitle>

                {subtitle && (
                    <StyledSubtitle
                        variants={{
                            hidden: { y: 24 },
                            visible: { y: 0 },
                        }}
                    >
                        {subtitle}
                    </StyledSubtitle>
                )}

                <StyledActions
                    variants={{
                        hidden: { y: 24 },
                        visible: { y: 0 },
                    }}
                >
                    {puck.renderDropZone({
                        zone: 'hero-actions',
                        style: {
                            display: 'flex',
                            flexWrap: 'wrap',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '16px',
                            width: '100%',
                        },
                    })}
                </StyledActions>
            </StyledContent>
        </StyledHero>
    )
}
