import {
    PublishButton,
    ViewportButtons,
    PageStatus,
    DynamicRouteHelper,
    LogoutButton,
} from '@/modules/editor/components/molecules'
import { headerHeight } from './Header.constants'
import { ThemeToggle } from '@/core/components/molecules'

export function Header() {
    return (
        <header
            className={`min-h-[${headerHeight}] max-h-[${headerHeight}] bg-content1 p-2 flex items-center justify-between`}
        >
            <div className="w-[295px] h-full gap-1 flex">
                <LogoutButton />
                <ThemeToggle />
            </div>
            <PageStatus />
            <DynamicRouteHelper />
            <ViewportButtons />
            <PublishButton />
        </header>
    )
}
