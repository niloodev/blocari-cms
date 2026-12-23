import { useId } from 'react'
import { PropertyContainerProps } from './PropertyContainer.types'

/** Nomeia o grupo; cada input dentro dele ainda precisa do próprio nome. */
export function PropertyContainer({ label, children }: PropertyContainerProps) {
    const labelId = useId()

    return (
        <div
            role="group"
            aria-labelledby={label ? labelId : undefined}
            className="w-full p-[18px] border-y-[1px] border-solid border-content2"
            data-property-container
        >
            <div className="flex flex-col gap-[10px]">
                {label && (
                    <p
                        id={labelId}
                        className="text-foreground font-medium text-[14px] leading-[110%]"
                    >
                        {label}
                    </p>
                )}
                {children}
            </div>
        </div>
    )
}
