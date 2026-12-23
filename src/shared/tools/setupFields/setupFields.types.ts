import type {
    DefaultComponentProps,
    Field,
    BaseField,
    PuckContext,
    DropZoneProps,
} from '@measured/puck'

export type PuckComponentProps = {
    puck: Omit<PuckContext, 'renderDropZone'> & {
        renderDropZone: (props: DropZoneProps) => React.ReactNode
    }
}

/** Tipos que o Puck não tem. O editor sabe desenhá-los (`customFields`). */
export type CustomFieldType =
    | 'color'
    | 'images'
    | 'collection-images'
    | 'dynamic-adaptor'
    | 'adaptor'

export type ExtendedField =
    | Field
    | (BaseField & {
          type: CustomFieldType
      })

export type SetupFieldsProps<T extends DefaultComponentProps> = {
    [K in keyof T]?: ExtendedField
}
