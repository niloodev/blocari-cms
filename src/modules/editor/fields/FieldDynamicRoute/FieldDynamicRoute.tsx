'use client'

import { PropertyContainer } from '@/modules/editor/components/atoms'
import { FieldDynamicRouteProps } from './FieldDynamicRoute.types'
import { Button, Select, SelectItem } from '@/shared/libs/heroui'
import { useFieldDynamicRoute } from './FieldDynamicRoute.hook'
import { adapters } from '@/adapters'

export function FieldDynamicRoute({
    label,
    validator,
    value,
    onValueChange,
}: FieldDynamicRouteProps) {
    const {
        error,
        handleValueChange,
        handleAdaptorChange,
        adaptors,
        isDynamicRoute,
    } = useFieldDynamicRoute({
        validator,
        value,
        onValueChange,
    })

    const hasAdapters = Object.keys(adapters).length > 0

    return (
        <PropertyContainer label={label}>
            <div className="space-y-3">
                <div className="flex gap-2">
                    <Button
                        size="sm"
                        variant="solid"
                        aria-pressed={isDynamicRoute}
                        isDisabled={!hasAdapters}
                        color={isDynamicRoute ? 'success' : 'default'}
                        onPress={() => {
                            handleValueChange(Object.keys(adapters)[0] || '')
                        }}
                        className="min-w-[80px] flex-1"
                    >
                        Sim
                    </Button>
                    <Button
                        size="sm"
                        variant="solid"
                        aria-pressed={!isDynamicRoute}
                        color={!isDynamicRoute ? 'success' : 'default'}
                        onPress={() => handleValueChange('')}
                        className="min-w-[80px] flex-1"
                    >
                        Não
                    </Button>
                </div>

                {!hasAdapters && (
                    <p className="text-sm text-foreground-600">
                        Precisa de um adaptador registrado no projeto.
                    </p>
                )}

                {isDynamicRoute && (
                    <Select
                        size="sm"
                        label="Adaptador"
                        placeholder="Selecione um adaptador"
                        selectedKeys={value ? [value] : []}
                        onSelectionChange={handleAdaptorChange}
                    >
                        {adaptors.map(adaptor => (
                            <SelectItem key={adaptor.value}>
                                {adaptor.label}
                            </SelectItem>
                        ))}
                    </Select>
                )}
            </div>
            {error?.valid === false && (
                <p className="text-danger-500 text-sm mt-1">{error.message}</p>
            )}
        </PropertyContainer>
    )
}
