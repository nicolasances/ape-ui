import Link from 'next/link'
import { Icon, Row, SideMenu, SideMenuFooter, SideMenuHeader, SideMenuSpacer } from 'toto-design'
import { APP_NAME } from '../../config/app'
import { AppMenuItems } from './AppMenuItems'
import { UserButton } from './UserButton'

/**
 * The navigation on wide screens: a SideMenu sidebar with the app's brand block, the menu items and the user button at the bottom.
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
            <SideMenuSpacer />
            <SideMenuFooter>
                <UserButton />
            </SideMenuFooter>
        </SideMenu>
    )
}
