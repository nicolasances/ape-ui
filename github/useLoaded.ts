'use client'

import { useCallback, useEffect, useRef, useState } from 'react'

/** What a list that loads on its own shows. */
export type LoadState<T> =
    | { phase: 'loading' }                  // Waiting for the answer.
    | { phase: 'error' }                    // The load failed.
    | { phase: 'not-found' }                // The load failed because what was asked for does not exist. Retrying will not help.
    | { phase: 'ready', data: T }           // The answer.

/**
 * Loads something when `key` changes, and again on `retry`.
 *
 * Only the answer to the latest request is shown: when `key` changes (or `retry` is called) before an answer arrives, that answer is dropped.
 *
 * @param {() => Promise<T>} load - Does the load. It may use the values `key` is made of.
 * @param {string} key - What the load depends on. A new key starts a new load.
 * @param {(error: unknown) => boolean} isNotFound - Tells whether a failure means "does not exist", which has its own state. Defaults to never.
 *
 * @returns {{ state: LoadState<T>, retry: () => void }} The state, and a function that loads again.
 */
export function useLoaded<T>(load: () => Promise<T>, key: string, isNotFound: (error: unknown) => boolean = () => false): { state: LoadState<T>, retry: () => void } {

    const [state, setState] = useState<LoadState<T>>({ phase: 'loading' })
    const [attempt, setAttempt] = useState(0)
    const loadRef = useRef(load)

    loadRef.current = load

    useEffect(() => {

        let stale = false

        setState({ phase: 'loading' })

        loadRef.current().then(
            data => { if (!stale) setState({ phase: 'ready', data }) },
            error => { if (!stale) setState({ phase: isNotFound(error) ? 'not-found' : 'error' }) },
        )

        return () => { stale = true }
    }, [key, attempt])

    const retry = useCallback(() => setAttempt(previous => previous + 1), [])

    return { state, retry }
}
