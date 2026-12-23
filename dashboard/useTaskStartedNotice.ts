'use client'

import { useEffect, useState } from 'react'
import { consumeTaskStarted } from './taskStartedNotice'

/** How long the notice stays on screen. */
const NOTICE_MS = 5000

/**
 * Whether to show "Task started": true for a few seconds when the user lands on the dashboard right after starting a task, false on a normal visit or a reload.
 *
 * @returns {boolean} Whether the notice is visible.
 */
export function useTaskStartedNotice(): boolean {

    const [visible, setVisible] = useState(false)

    useEffect(() => {

        if (consumeTaskStarted()) setVisible(true)
    }, [])

    useEffect(() => {

        if (!visible) return

        const timer = window.setTimeout(() => setVisible(false), NOTICE_MS)

        return () => window.clearTimeout(timer)
    }, [visible])

    return visible
}
