'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { ApeTasksAPI } from '../apetasks/ApeTasksAPI'
import { ApeTask } from '../apetasks/ApeTask'
import { PollingLoop } from './PollingLoop'

/** Time between two polls of today's tasks. */
const POLL_INTERVAL_MS = 10_000

/** What the dashboard shows of today's tasks. */
export type TodaysTasksState =
    | { phase: 'loading' }                                                                         // The first load has not answered yet.
    | { phase: 'error' }                                                                           // The first load failed.
    | { phase: 'ready', tasks: ApeTask[], lastUpdated: Date, refreshFailed: boolean }             // Tasks loaded. refreshFailed: the last poll failed and the tasks are from an earlier one.

/**
 * Today's tasks, polled every 10 s while the tab is visible.
 *
 * - The first load shows `loading`. Later polls refresh quietly.
 * - A failed first load shows `error`. A failed later poll keeps the last tasks and sets `refreshFailed`.
 *
 * @returns {{ state: TodaysTasksState, retry: () => void }} The state, and a function that tries the first load again.
 */
export function useTodaysTasks(): { state: TodaysTasksState, retry: () => void } {

    const [state, setState] = useState<TodaysTasksState>({ phase: 'loading' })
    const loopRef = useRef<PollingLoop | undefined>(undefined)

    useEffect(() => {

        const api = new ApeTasksAPI()

        const poll = async () => {

            try {
                const tasks = await api.getTodaysTasks()

                setState({ phase: 'ready', tasks, lastUpdated: new Date(), refreshFailed: false })
            }
            catch {
                setState(previous => previous.phase === 'ready' ? { ...previous, refreshFailed: true } : { phase: 'error' })
            }
        }

        const loop = new PollingLoop(poll, POLL_INTERVAL_MS)

        loopRef.current = loop
        loop.start()

        return () => loop.stop()
    }, [])

    const retry = useCallback(() => {

        setState({ phase: 'loading' })
        loopRef.current?.pollNow()
    }, [])

    return { state, retry }
}
