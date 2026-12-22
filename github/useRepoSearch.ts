'use client'

import { useEffect, useMemo, useState } from 'react'
import { DebouncedSearch, SearchState } from './DebouncedSearch'
import { GitHubAPI } from './GitHubAPI'
import { GitHubRepo } from './GitHubRepo'

/**
 * The state of the repository search field: its text and what it suggests.
 *
 * @returns {{ text: string, state: SearchState<GitHubRepo>, setText: (text: string) => void, clear: () => void }} The text, the suggestions state, a function for typing and one that empties the field.
 */
export function useRepoSearch(): { text: string, state: SearchState<GitHubRepo>, setText: (text: string) => void, clear: () => void } {

    const [text, setTextState] = useState('')
    const [state, setState] = useState<SearchState<GitHubRepo>>({ phase: 'idle' })
    const search = useMemo(() => new DebouncedSearch<GitHubRepo>(typed => new GitHubAPI().searchRepos(typed), setState), [])

    useEffect(() => () => search.dispose(), [search])

    return {
        text,
        state,
        setText: typed => { setTextState(typed); search.type(typed) },
        clear: () => { setTextState(''); search.reset() },
    }
}
