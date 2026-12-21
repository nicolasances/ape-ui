'use client'

import { useEffect, useState } from 'react'

/**
 * The current time, refreshed every second while `ticking`.
 *
 * @param {boolean} ticking - Whether to refresh. Pass false when nothing on screen depends on the seconds.
 *
 * @returns {Date} The current time, as of the last tick.
 */
export function useNow(ticking: boolean): Date {

    const [now, setNow] = useState(() => new Date())

    useEffect(() => {

        if (!ticking) return

        setNow(new Date())

        const timer = window.setInterval(() => setNow(new Date()), 1000)

        return () => window.clearInterval(timer)
    }, [ticking])

    return now
}
