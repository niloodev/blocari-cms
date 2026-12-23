/* eslint-disable @typescript-eslint/no-explicit-any */
import { useId } from 'react'
import { useDroppable, useDndMonitor } from '@dnd-kit/core'
import { FieldTextProps } from './FieldText.types'

function isAcceptedDropItem(item: any): boolean {
    if (!item || !item.id) return false

    const acceptedTypes = ['string', 'number', 'boolean']
    return acceptedTypes.includes(item.type)
}

export function useFieldText({
    value,
    onValueChange,
    validator,
}: FieldTextProps) {
    const error = validator?.(value)

    // Pelo valor, dois campos iguais (ou vazios) receberiam o mesmo item.
    const dropId = `field-text-drop-zone-${useId()}`

    const { setNodeRef, isOver } = useDroppable({
        id: dropId,
    })

    useDndMonitor({
        onDragEnd: event => {
            const { active, over } = event

            if (over?.id === dropId) {
                const item = active.data.current
                if (item && isAcceptedDropItem(item)) {
                    const placeholder = `<${item.id}>`
                    const newValue = (value ?? '') + placeholder
                    onValueChange?.(newValue)
                }
            }
        },
    })

    return {
        isOver,
        setNodeRef,
        error,
    }
}
