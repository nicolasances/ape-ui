'use client'

import { KeyboardEvent, useEffect, useId, useState } from 'react'
import { SearchInput } from 'toto-design'
import { SearchState } from '../../github/DebouncedSearch'
import { GitHubRepo } from '../../github/GitHubRepo'
import { RepoSuggestions } from './RepoSuggestions'
import { activeOptionId } from './optionAttributes'
import { suggestionKeyAction } from './suggestionKeys'

/**
 * The repository search: toto-design's `SearchInput` (the "/" hint and shortcut are built in), and a dropdown of suggestions under it, aligned to its right edge. The field has no visible label, but its accessible name is "Find a repository".
 *
 * Up and Down move through the suggestions, Enter selects the active one, Escape closes the dropdown. A click selects too. Choosing a suggestion calls `onSelect`: the owner then empties the field.
 * The field is a combobox: it announces the open list, and `aria-activedescendant` points to the active suggestion so screen readers announce it. Keyboard and mouse share the one active suggestion.
 */
export function RepoSearch({ text, state, onTextChange, onSelect }: { text: string, state: SearchState<GitHubRepo>, onTextChange: (text: string) => void, onSelect: (repo: GitHubRepo) => void }) {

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
            <SearchInput aria-label="Find a repository" autoComplete="off" value={text}
                role="combobox" aria-expanded={showing} aria-controls={listId} aria-autocomplete="list" aria-activedescendant={showing ? activeOptionId(listId, activeIndex) : undefined}
                onChange={event => { setOpen(true); onTextChange(event.target.value) }} onKeyDown={onKeyDown} />
            {showing && <RepoSuggestions id={listId} state={state} typed={text} activeIndex={activeIndex} onActivate={setActiveIndex} onSelect={onSelect} />}
        </div>
    )
}
