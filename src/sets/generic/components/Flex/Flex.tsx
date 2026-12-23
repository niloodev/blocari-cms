import { FlexProps } from './Flex.fields'

export function Flex({
    direction,
    justify,
    align,
    wrap,
    gap,
    puck,
}: FlexProps) {
    return (
        <>
            {puck.renderDropZone({
                zone: 'flex-zone',
                style: {
                    display: 'flex',
                    flexDirection: direction,
                    justifyContent: justify,
                    alignItems: align,
                    flexWrap: wrap,
                    gap,
                },
            })}
        </>
    )
}
