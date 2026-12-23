import { WrapperProps } from './Wrapper.fields'
import { StyledWrapper } from './Wrapper.styles'

export function Wrapper({ maxWidth, puck }: WrapperProps) {
    return (
        <StyledWrapper $maxWidth={maxWidth ?? 1200}>
            {puck.renderDropZone({ zone: 'wrapper-zone' })}
        </StyledWrapper>
    )
}
