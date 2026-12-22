'use client'

import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import type { AuthenticatedUser } from './AuthenticatedUser'
import { AuthSession } from './AuthSession'

/** Where the session stands: being restored, signed out, or signed in. */
export type AuthStatus = 'loading' | 'unauthenticated' | 'authenticated'

/** What useAuth gives. */
export interface AuthState {
    status: AuthStatus                                      // Where the session stands.
    user: AuthenticatedUser | null                          // The signed-in user, or null.
    signIn: (googleCredential: string) => Promise<void>     // Signs in with the credential Google gave. Rejects if the auth service refuses it.
    signOut: () => void                                     // Signs out.
}

export const AuthContext = createContext<AuthState | undefined>(undefined)

/** Thrown when useAuth is called outside AuthProvider. */
class MissingAuthProviderError extends Error {

    constructor() {

        super('useAuth must be used inside AuthProvider')
    }
}

/**
 * Holds the session of the user for the whole app. On load it restores the user of the last visit.
 *
 * A failure to reach the auth service on load signs the user out: they sign in again.
 */
export function AuthProvider({ children }: { children: ReactNode }) {

    const session = useRef<AuthSession | null>(null)
    const [user, setUser] = useState<AuthenticatedUser | null>(null)
    const [status, setStatus] = useState<AuthStatus>('loading')

    /** The session, created on first use: it needs the browser, so it cannot be created during server rendering. */
    const currentSession = () => session.current ??= new AuthSession()

    /** Shows the user as signed in, or as signed out when there is none. */
    const showUser = (signedInUser: AuthenticatedUser | null) => {

        setUser(signedInUser)
        setStatus(signedInUser ? 'authenticated' : 'unauthenticated')
    }

    useEffect(() => {

        currentSession().restore().then(showUser, (error: unknown) => {

            console.error('Could not restore the session', error)
            showUser(null)
        })

    }, [])

    const signIn = async (googleCredential: string) => showUser(await currentSession().signIn(googleCredential))

    const signOut = () => {

        currentSession().signOut()
        showUser(null)
    }

    return <AuthContext.Provider value={{ status, user, signIn, signOut }}>{children}</AuthContext.Provider>
}

/**
 * The session of the user: status, user, signIn and signOut.
 *
 * @returns {AuthState} The session.
 */
export function useAuth(): AuthState {

    const state = useContext(AuthContext)

    if (!state) throw new MissingAuthProviderError()

    return state
}
