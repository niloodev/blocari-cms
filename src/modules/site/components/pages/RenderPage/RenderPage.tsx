'use client'

import { BlocksMotion } from '@/shared/components/atoms'
import { sets } from '@/sets'
import { RenderPageProps } from './RenderPage.types'
import { Zone } from './subcomponents/Zone'

/**
 * Página pública. Substitui o `Render` do Puck, que levaria o editor inteiro
 * para o navegador, e gera o mesmo HTML.
 */
export function RenderPage({ content }: RenderPageProps) {
    return (
        <BlocksMotion>
            <Zone
                blocks={content.content ?? []}
                zones={content.zones ?? {}}
                components={sets}
            />
        </BlocksMotion>
    )
}
