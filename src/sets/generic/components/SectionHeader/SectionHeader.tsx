'use client'

import * as m from 'motion/react-m'
import { SectionHeaderProps } from './SectionHeader.fields'
import { StyledSectionHeader } from './SectionHeader.styles'

const item = {
    hidden: { y: 20 },
    visible: { y: 0 },
}

export function SectionHeader({
    eyebrow,
    title,
    subtitle,
    align,
    puck: { dragRef, isEditing },
}: SectionHeaderProps) {
    return (
        <StyledSectionHeader
            ref={isEditing ? dragRef : null}
            $align={align}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.4 }}
            variants={{
                hidden: {},
                visible: { transition: { staggerChildren: 0.1 } },
            }}
        >
            {eyebrow && (
                <m.span className="eyebrow" variants={item}>
                    {eyebrow}
                </m.span>
            )}
            {title && <m.h2 variants={item}>{title}</m.h2>}
            {subtitle && <m.p variants={item}>{subtitle}</m.p>}
        </StyledSectionHeader>
    )
}
