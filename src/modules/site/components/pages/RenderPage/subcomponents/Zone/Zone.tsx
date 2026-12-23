import type { DropZoneProps } from '@measured/puck'
import { ZoneProps } from './Zone.types'

/** Blocos de uma zona. Um bloco que não existe mais é ignorado. */
export function Zone({
    blocks,
    zones,
    components,
    className,
    style,
}: ZoneProps) {
    return (
        <div className={className} style={style}>
            {blocks.map(({ type, props }) => {
                const config = components[type]
                if (!config) return null
                const Block = config.render

                return (
                    <Block
                        key={props.id}
                        {...config.defaultProps}
                        {...props}
                        puck={{
                            isEditing: false,
                            dragRef: null,
                            renderDropZone: ({
                                zone,
                                className,
                                style,
                            }: DropZoneProps) => (
                                <Zone
                                    blocks={zones[`${props.id}:${zone}`] ?? []}
                                    zones={zones}
                                    components={components}
                                    className={className}
                                    style={style}
                                />
                            ),
                        }}
                    />
                )
            })}
        </div>
    )
}
