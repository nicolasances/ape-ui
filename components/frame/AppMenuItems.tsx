'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Icon, SideMenuItem } from 'toto-design'
import { APP_NAV, isCurrentLink } from '../../nav/appNav'

/**
 * The items of the side menu, shared by the sidebar (wide screens) and the overlay (phones). The item of the page being shown is active.
 */
export function AppMenuItems() {

    const pathname = usePathname()

    return (
        <>
            {APP_NAV.map(item => <SideMenuItem key={item.href} label={item.label} href={item.href} as={Link} icon={<Icon src={item.icon} />} active={isCurrentLink(item.href, pathname)} />)}
        </>
    )
}
