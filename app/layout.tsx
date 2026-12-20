import type { Metadata, Viewport } from 'next'
import type { ReactNode } from 'react'
import { Comfortaa } from 'next/font/google'
import 'toto-design/styles.css'
import './globals.css'
import { AuthGuard, AuthProvider } from '../auth'
import { AppFrame } from '../components/frame/AppFrame'
import { APP_DESCRIPTION, APP_NAME } from '../config/app'
import { THEME_COLOR } from '../config/theme'

export const metadata: Metadata = { title: APP_NAME, description: APP_DESCRIPTION, appleWebApp: { capable: true, title: APP_NAME, statusBarStyle: 'black-translucent' }, icons: { icon: '/app-icon.svg', apple: '/app-icon.svg' } }

/** viewport-fit=cover lets AppShell respect the safe areas (notch, home indicator). */
export const viewport: Viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover', themeColor: THEME_COLOR }

const comfortaa = Comfortaa({ subsets: ['latin'], variable: '--font-comfortaa' })

/**
 * Root layout of the app: the toto-design styles and font, sign-in, and the AppShell frame around every page.
 * A signed-out user sees the login screen instead of the frame.
 */
export default function RootLayout({ children }: { children: ReactNode }) {

    return (
        <html lang="en">
            <body className={comfortaa.variable}>
                <AuthProvider>
                    <AuthGuard>
                        <AppFrame>{children}</AppFrame>
                    </AuthGuard>
                </AuthProvider>
            </body>
        </html>
    )
}
