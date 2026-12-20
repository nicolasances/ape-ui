'use client'

import 'toto-design/styles.css'
import './globals.css'
import { AppShell } from 'toto-design'
import { ErrorScreen } from '../components/ErrorScreen'

/**
 * Shown when the root layout itself fails. It replaces the whole document, so it brings its own html, body, styles and AppShell.
 */
export default function GlobalError({ reset }: { error: Error, reset: () => void }) {

    return (
        <html lang="en">
            <body>
                <AppShell>
                    <ErrorScreen onRetry={reset} />
                </AppShell>
            </body>
        </html>
    )
}
