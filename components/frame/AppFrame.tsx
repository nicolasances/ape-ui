import type { ReactNode } from 'react'
import { AppShell } from 'toto-design'
import { AppHeader } from './AppHeader'
import { AppSidebar } from './AppSidebar'

/**
 * The frame of every page of the app: AppShell, with the side menu as a sidebar on wide screens and the header with the menu button on phones.
 */
export function AppFrame({ children }: { children: ReactNode }) {

    return <AppShell header={<AppHeader />} sidebar={<AppSidebar />}>{children}</AppShell>
}
