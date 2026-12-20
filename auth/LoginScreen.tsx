'use client'

import { useEffect, useRef, useState } from 'react'
import { AppShell, Icon, Screen, Stack } from 'toto-design'
import { APP_NAME } from '../config/app'
import { useAuth } from './AuthContext'
import { GoogleSignIn } from './GoogleSignIn'

/**
 * The screen of a signed-out user: the app's name and Google's sign-in button. Tells the user when sign-in fails.
 */
export function LoginScreen() {

    const { signIn } = useAuth()
    const buttonRef = useRef<HTMLDivElement>(null)
    const [error, setError] = useState<string | null>(null)

    useEffect(() => {

        if (!buttonRef.current) return

        const onCredential = (credential: string) => signIn(credential).catch(() => setError('Sign-in failed. Try again.'))

        new GoogleSignIn().renderButton(buttonRef.current, onCredential).catch(() => setError('Google Sign-In could not be loaded. Check your connection and reload.'))

    }, [signIn])

    return (
        <AppShell>
            <Screen>
                <Stack gap="6" align="center" className="pt-16">
                    <Icon src="/app-icon.svg" color="highlight" className="h-16 w-16" />
                    <Stack gap="2" align="center">
                        <h1 className="text-3xl font-bold text-primary">Welcome to {APP_NAME}</h1>
                        <p className="text-base text-secondary">Sign in to continue</p>
                    </Stack>
                    <div ref={buttonRef} />
                    {error && <p role="alert" className="text-base font-semibold text-danger">{error}</p>}
                </Stack>
            </Screen>
        </AppShell>
    )
}
