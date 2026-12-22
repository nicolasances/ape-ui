'use client'

import { KeyboardEvent, RefObject, useEffect, useId, useState } from 'react'
import { Icon, TextInput } from 'toto-design'
import { SearchState } from '../../github/DebouncedSearch'
import { GitHubRepo } from '../../github/GitHubRepo'
import { RepoSuggestions } from './RepoSuggestions'
import { suggestionKeyAction } from './suggestionKeys'

/**
 * The repository search: a compact "Search" pill with a "/" key hint, and a dropdown of suggestions under it, aligned to its right edge. The field has no visible label, but its accessible name is "Find a repository".
 *
 * Up and Down move through the suggestions, Enter selects the active one, Escape closes the dropdown. A click selects too. Choosing a suggestion calls `onSelect`: the owner then empties the field.
 * The field is a combobox: it announces the open list, and the active suggestion is announced in a live region.
 */
export function RepoSearch({ inputRef, text, state, onTextChange, onSelect }: { inputRef: RefObject<HTMLInputElement | null>, text: string, state: SearchState<GitHubRepo>, onTextChange: (text: string) => void, onSelect: (repo: GitHubRepo) => void }) {

    const listId = useId()
    const [open, setOpen] = useState(true)
    const [activeIndex, setActiveIndex] = useState(-1)
    const suggestions = state.phase === 'ready' ? state.results : []
    const showing = open && state.phase !== 'idle'

    useEffect(() => { setActiveIndex(-1) }, [state])

    const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {

        const action = suggestionKeyAction(event.key, activeIndex, suggestions.length)

        if (!action || !showing) return

        event.preventDefault()

        if (action.kind === 'move') setActiveIndex(action.activeIndex)
        if (action.kind === 'select') onSelect(suggestions[activeIndex])
        if (action.kind === 'close') setOpen(false)
    }

    return (
        <div className="relative" onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false) }}>
            <TextInput ref={inputRef} aria-label="Find a repository" type="search" autoComplete="off" placeholder="Search" leadingIcon={<Icon src="/icons/search.svg" />} trailing={<kbd className="text-sm text-secondary">/</kbd>} value={text}
                role="combobox" aria-expanded={showing} aria-controls={listId} aria-autocomplete="list"
                onChange={event => { setOpen(true); onTextChange(event.target.value) }} onKeyDown={onKeyDown} />
            {showing && <RepoSuggestions id={listId} state={state} activeIndex={activeIndex} onSelect={onSelect} />}
            <p role="status" className="sr-only">{activeIndex >= 0 ? `${suggestions[activeIndex].name}, ${activeIndex + 1} of ${suggestions.length}` : ''}</p>
        </div>
    )
}
