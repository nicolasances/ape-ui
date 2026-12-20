'use client'

import type { ReactNode } from 'react'
import { AppShell, Loader, Screen } from 'toto-design'
import { useAuth, type AuthStatus } from './AuthContext'
import { LoginScreen } from './LoginScreen'

/**
 * Shows the app only to a signed-in user: the login screen to anyone else.
 */
export function AuthGuard({ children }: { children: ReactNode }) {

    const { status } = useAuth()

    return <AuthGate status={status} loginScreen={<LoginScreen />}>{children}</AuthGate>
}

/**
 * What to show for each status of the session: a loader while it is being restored, the login screen when signed out, the app when signed in.
 */
export function AuthGate({ status, loginScreen, children }: { status: AuthStatus, loginScreen: ReactNode, children: ReactNode }) {

    if (status === 'unauthenticated') return <>{loginScreen}</>

    if (status === 'loading') return <AppShell><Screen><Loader form="spinner" size="m" label="Signing in…" /></Screen></AppShell>

    return <>{children}</>
}
