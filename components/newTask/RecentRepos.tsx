import { ReactNode } from 'react'
import { Button, Icon, Row, SelectButton, Skeleton, Stack } from 'toto-design'
import { LoadState } from '../../github/useLoaded'
import { GitHubRepo } from '../../github/GitHubRepo'

/** The number of placeholder chips while loading. */
const PLACEHOLDER_COUNT = 6

/** The repos most recently pushed to, as outlined chips with a repo icon. Clicking one selects it, and the selected one is marked. The `search` sits on the row of the chips, at the right on tablet and desktop (aligned with the first row, also when they wrap), and above them on phones. Has its own loading, empty and error states. */
export function RecentRepos({ state, selectedName, onSelect, onRetry, search }: { state: LoadState<GitHubRepo[]>, selectedName?: string, onSelect: (repo: GitHubRepo) => void, onRetry: () => void, search: ReactNode }) {

    return (
        <Stack gap="2">
            <h2 className="text-sm text-secondary">Recent repositories</h2>
            <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                <div className="min-w-0 flex-1">
                    <Content state={state} selectedName={selectedName} onSelect={onSelect} onRetry={onRetry} />
                </div>
                <div className="order-first w-full md:order-last md:w-1/4 md:shrink-0">{search}</div>
            </div>
        </Stack>
    )
}

/** The chips, or the placeholder, the empty message or the error with its Retry. */
function Content({ state, selectedName, onSelect, onRetry }: { state: LoadState<GitHubRepo[]>, selectedName?: string, onSelect: (repo: GitHubRepo) => void, onRetry: () => void }) {

    if (state.phase === 'loading') return (
        <Row gap="2" wrap>
            <div aria-busy="true" aria-label="Loading the recent repositories" className="flex flex-wrap gap-2">
                {Array.from({ length: PLACEHOLDER_COUNT }, (_, index) => <Skeleton key={index} shape="block" className="h-8 w-28" />)}
            </div>
        </Row>
    )

    if (state.phase === 'error' || state.phase === 'not-found') return (
        <Row gap="3" wrap>
            <p className="text-base text-primary">Couldn't load the recent repositories.</p>
            <Button label="Retry" size="s" onClick={onRetry} />
        </Row>
    )

    if (state.data.length === 0) return <p className="text-base text-secondary">No repositories</p>

    return (
        <Row gap="2" wrap>
            {state.data.map(repo => <SelectButton key={repo.name} label={repo.name} icon={<Icon src="/icons/repo.svg" />} selected={repo.name === selectedName} aria-pressed={repo.name === selectedName} onClick={() => onSelect(repo)} />)}
        </Row>
    )
}
