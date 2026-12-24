import { List, ListItem } from 'toto-design'
import { SearchState } from '../../github/DebouncedSearch'
import { GitHubRepo } from '../../github/GitHubRepo'

/** The dropdown of the repository search, under the pill and aligned to its right edge: the suggestions (name, and the description in secondary text), or "Searching…", "No repositories match" or "Search failed". Shows nothing while idle. */
export function RepoSuggestions({ id, state, activeIndex, onSelect }: { id: string, state: SearchState<GitHubRepo>, activeIndex: number, onSelect: (repo: GitHubRepo) => void }) {

    if (state.phase === 'idle') return null

    return (
        <div id={id} className="absolute right-0 top-full mt-1 w-max max-w-xs min-w-full z-raised-2 bg-surface-raised rounded-lg shadow-md p-2">
            <Content state={state} activeIndex={activeIndex} onSelect={onSelect} />
        </div>
    )
}

/** The inside of the dropdown. */
function Content({ state, activeIndex, onSelect }: { state: Exclude<SearchState<GitHubRepo>, { phase: 'idle' }>, activeIndex: number, onSelect: (repo: GitHubRepo) => void }) {

    if (state.phase === 'loading') return <p role="status" className="text-base text-secondary p-3">Searching…</p>
    if (state.phase === 'error') return <p role="status" className="text-base text-primary p-3">Search failed</p>
    if (state.results.length === 0) return <p role="status" className="text-base text-secondary p-3">No repositories match</p>

    return (
        <List>
            {state.results.map((repo, index) => <ListItem key={repo.name} title={repo.name} subtitle={repo.description} className={index === activeIndex ? 'bg-state-hover' : undefined} onClick={() => onSelect(repo)} />)}
        </List>
    )
}
