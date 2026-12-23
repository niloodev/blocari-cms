import Link from 'next/link'
import { ComponentProps } from 'react'

interface NextLinkProps extends ComponentProps<typeof Link> {
    /** No editor o clique seleciona o bloco em vez de navegar. */
    isEditing?: boolean
}

export function NextLink({ isEditing, ...props }: NextLinkProps) {
    if (!isEditing) return <Link {...props} />

    return (
        <span className={props.className} style={{ pointerEvents: 'none' }}>
            {props.children}
        </span>
    )
}
