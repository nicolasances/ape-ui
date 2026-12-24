import { SearchState } from '../../github/DebouncedSearch'
import { GitHubRepo } from '../../github/GitHubRepo'
import { formatAge } from '../../github/formatAge'
import { RepoSuggestionRow } from './RepoSuggestionRow'
import { optionAttributes } from './optionAttributes'

interface RepoSuggestionsProps {
    id: string
    state: SearchState<GitHubRepo>
    typed: string                               // The text typed in the search field.
    activeIndex: number                         // The highlighted result, or -1 if none. Shared by keyboard and mouse.
    onActivate: (index: number) => void
    onSelect: (repo: GitHubRepo) => void
}

/** The dropdown of the repository search, under the field and aligned to its right edge: wider than the field on tablet and desktop, as wide as the field on phones. A raised surface with rounded corners and a shadow. Shows the results as a listbox, one line each, or "Searching…", "No repositories match" or "Search failed". Shows nothing while idle. */
export function RepoSuggestions({ id, state, typed, activeIndex, onActivate, onSelect }: RepoSuggestionsProps) {

    if (state.phase === 'idle') return null

    return (
        <div id={id} className="absolute right-0 top-full mt-1 w-full md:w-screen md:max-w-lg z-raised-2 bg-surface-raised rounded-lg shadow-md p-2">
            <Content id={id} state={state} typed={typed} activeIndex={activeIndex} onActivate={onActivate} onSelect={onSelect} />
        </div>
    )
}

/** The inside of the dropdown. */
function Content({ id, state, typed, activeIndex, onActivate, onSelect }: Omit<RepoSuggestionsProps, 'state'> & { state: Exclude<SearchState<GitHubRepo>, { phase: 'idle' }> }) {

    if (state.phase === 'loading') return <p role="status" className="text-base text-secondary p-3">Searching…</p>
    if (state.phase === 'error') return <p role="status" className="text-base text-primary p-3">Search failed</p>
    if (state.results.length === 0) return <p role="status" className="text-base text-secondary p-3">No repositories match</p>

    const now = new Date()

    return (
        <ul role="listbox" aria-label="Repositories">
            {state.results.map((repo, index) => <RepoSuggestionRow key={repo.name} repo={repo} typed={typed.trim()} age={formatAge(repo.pushedAt, now)} active={index === activeIndex} attributes={optionAttributes(id, index, activeIndex)} onActivate={() => onActivate(index)} onSelect={() => onSelect(repo)} />)}
        </ul>
    )
}
