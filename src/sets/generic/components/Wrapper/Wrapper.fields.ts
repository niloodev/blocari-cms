import { setupDefaultFields, setupFields } from '@/shared/tools'
import { PuckComponentProps } from '@/shared/tools/setupFields/setupFields.types'

export interface WrapperProps extends PuckComponentProps {
    maxWidth: number
}

export const fields = setupFields<WrapperProps>({
    maxWidth: {
        label: 'Largura Máxima',
        type: 'number',
    },
})

export const defaultProps = setupDefaultFields<WrapperProps>({
    maxWidth: 1200,
})
