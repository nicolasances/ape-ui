/** A destination of the app's side menu. */
export interface NavItem {
    label: string       // The text of the item, also the title of the page in the header.
    href: string        // The path of the page.
    icon: string        // The URL of the item's SVG icon, under public/.
}

/**
 * The side menu of the app, in the order it is shown. Home comes first and Settings last: add new pages in between.
 */
export const APP_NAV: NavItem[] = [
    { label: 'Home', href: '/', icon: '/icons/home.svg' },
    { label: 'Settings', href: '/settings', icon: '/icons/settings.svg' },
]

/**
 * Tells whether a link points to the page being shown.
 *
 * Rules:
 * - Home is current on the home page only.
 * - Any other link is current on its own page and on the pages under it (Settings is current on /settings/account).
 *
 * @param {string} href - The path of the link.
 * @param {string} pathname - The path of the page being shown.
 *
 * @returns {boolean} true if the link is current.
 */
export function isCurrentLink(href: string, pathname: string): boolean {

    if (href === '/') return pathname === '/'

    return pathname === href || pathname.startsWith(`${href}/`)
}

/**
 * Finds the menu item of the page being shown.
 *
 * @param {string} pathname - The path of the page being shown.
 *
 * @returns {NavItem | undefined} The item, or undefined if the page is not in the menu.
 */
export function currentNavItem(pathname: string): NavItem | undefined {

    return APP_NAV.find(item => isCurrentLink(item.href, pathname))
}

/**
 * The title shown in the header on phones: the label of the current menu item, or the app name on a page that is not in the menu.
 *
 * @param {string} pathname - The path of the page being shown.
 * @param {string} appName - The name of the app.
 *
 * @returns {string} The title.
 */
export function pageTitle(pathname: string, appName: string): string {

    return currentNavItem(pathname)?.label ?? appName
}
