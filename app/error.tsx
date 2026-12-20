'use client'

import { ErrorScreen } from '../components/ErrorScreen'

/**
 * Shown inside the frame when a page throws. reset renders the page again.
 */
export default function PageError({ reset }: { error: Error, reset: () => void }) {

    return <ErrorScreen onRetry={reset} />
}
