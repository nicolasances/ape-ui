import Link from 'next/link'
import { Icon, Row, SideMenu, SideMenuHeader } from 'toto-design'
import { APP_NAME } from '../../config/app'
import { AppMenuItems } from './AppMenuItems'

/**
 * The navigation on wide screens: a SideMenu sidebar with the app's brand block and the menu items.
 */
export function AppSidebar() {

    return (
        <SideMenu label="Main">
            <SideMenuHeader>
                <Link href="/" className="no-underline">
                    <Row gap="2">
                        <Icon src="/app-icon.svg" size="l" color="highlight" />
                        <span className="text-2xl font-bold text-highlight pt-3">{APP_NAME}</span>
                    </Row>
                </Link>
            </SideMenuHeader>
            <AppMenuItems />
        </SideMenu>
    )
}
