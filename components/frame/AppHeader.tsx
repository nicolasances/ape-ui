'use client'

import { usePathname } from 'next/navigation'
import { useState } from 'react'
import { Button, Icon, Row, SideMenu, SideMenuFooter, SideMenuSpacer } from 'toto-design'
import { APP_NAME } from '../../config/app'
import { pageTitle } from '../../nav/appNav'
import { AppMenuItems } from './AppMenuItems'
import { UserButton } from './UserButton'

/**
 * The header on phones: the title of the page, and a menu button that opens the same items and user button as the sidebar in an overlay.
 */
export function AppHeader() {

    const pathname = usePathname()
    const [menuOpen, setMenuOpen] = useState(false)

    return (
        <div className="w-full px-2">
            <Row gap="2" justify="between">
                <h1 className="pl-2 text-xl font-bold text-on-accent">{pageTitle(pathname, APP_NAME)}</h1>
                <Button icon={<Icon src="/icons/menu.svg" />} aria-label="Menu" variant="ghost" onClick={() => setMenuOpen(true)} />
            </Row>
            <SideMenu label="Main" variant="overlay" open={menuOpen} onClose={() => setMenuOpen(false)}>
                <AppMenuItems />
                <SideMenuSpacer />
                <SideMenuFooter>
                    <UserButton />
                </SideMenuFooter>
            </SideMenu>
        </div>
    )
}
