import type { ComponentConfig, Data } from '@measured/puck'
import type { CSSProperties } from 'react'

export interface ZoneProps {
    blocks: Data['content']
    zones: NonNullable<Data['zones']>
    /* eslint-disable-next-line @typescript-eslint/no-explicit-any --
       cada bloco tem as próprias props, e o banco não as descreve */
    components: Record<string, ComponentConfig<any>>
    className?: string
    style?: CSSProperties
}
