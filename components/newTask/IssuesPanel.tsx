import { Button, Icon, Row, Stack } from 'toto-design'
import { GitHubIssue } from '../../github/GitHubIssue'
import { LoadState } from '../../github/useLoaded'
import { IssueGroupCard, IssueGroupPlaceholders } from './IssueGroupCard'
import { groupIssuesByRepo, issueCount } from './groupIssues'

/**
 * The issues, laid out by repo: a large heading with the issue count on the right (and, with a repo selected, a clear control), then one card per repo.
 * Has its own loading (placeholder cards, no count), empty (a message, no card, no count) and error (message and Retry) states, and a not-found state (a message, no count, no Retry).
 */
export function IssuesPanel({ heading, emptyText, state, now, onPick, onRetry, onClear }: { heading: string, emptyText: string, state: LoadState<GitHubIssue[]>, now: Date, onPick: (issue: GitHubIssue) => void, onRetry: () => void, onClear?: () => void }) {

    const count = state.phase === 'ready' && state.data.length > 0 ? issueCount(state.data.length) : undefined

    return (
        <Stack gap="3">
            <Row gap="3" justify="between" align="center" className='pr-3'>
                <Row gap="2" align="center" >
                    {!onClear && <h2 className="text-xl text-primary">{heading}</h2>}
                    {onClear && 
                        <div className="flex cursor-pointer items-center text-base text-accent bg-surface-accent px-4 py-1 rounded-full" onClick={onClear}>
                            <div className="">{heading}</div>
                            <Icon src="/icons/close.svg" size='s' className='ml-4' />
                        </div>
                    }
                </Row>
                {count && <p className="text-sm text-secondary">{count}</p>}
            </Row>
            <Content state={state} emptyText={emptyText} now={now} onPick={onPick} onRetry={onRetry} />
        </Stack>
    )
}

/** The cards, or the placeholders, the empty message, or the error with its Retry. */
function Content({ state, emptyText, now, onPick, onRetry }: { state: LoadState<GitHubIssue[]>, emptyText: string, now: Date, onPick: (issue: GitHubIssue) => void, onRetry: () => void }) {

    if (state.phase === 'loading') return <IssueGroupPlaceholders />

    if (state.phase === 'not-found') return <p className="text-base text-secondary">Repository not found</p>

    if (state.phase === 'error') return (
        <Stack gap="3" align="start">
            <p className="text-base text-primary">Couldn't load the issues.</p>
            <Button label="Retry" onClick={onRetry} />
        </Stack>
    )

    if (state.data.length === 0) return <p className="text-base text-secondary">{emptyText}</p>

    return (
        <>
            {groupIssuesByRepo(state.data).map(group => <IssueGroupCard key={group.repo.name} group={group} now={now} onPick={onPick} />)}
        </>
    )
}
