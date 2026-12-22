import { Button, List, ListItem, Stack } from 'toto-design'
import { GitHubIssue } from '../../github/GitHubIssue'
import { formatAge } from '../../github/formatAge'
import { LoadState } from '../../github/useLoaded'

/** One issue per row: "repo #number", the title (2 lines at most), and the age. Rows are clickable. Has its own loading, empty and error states. */
export function IssuesPanel({ heading, emptyText, state, now, onPick, onRetry }: { heading: string, emptyText: string, state: LoadState<GitHubIssue[]>, now: Date, onPick: (issue: GitHubIssue) => void, onRetry: () => void }) {

    return (
        <Stack gap="2">
            <h2 className="text-sm text-secondary">{heading}</h2>
            {state.phase === 'error' ? <ErrorNote onRetry={onRetry} /> : (
                <List loading={state.phase === 'loading'} loadingLabel="Loading the issues" empty={<p className="text-base text-secondary">{emptyText}</p>}>
                    {state.phase === 'ready' && state.data.map(issue => <IssueRow key={issue.webURL} issue={issue} now={now} onPick={onPick} />)}
                </List>
            )}
        </Stack>
    )
}

/** One row of the issues list. */
function IssueRow({ issue, now, onPick }: { issue: GitHubIssue, now: Date, onPick: (issue: GitHubIssue) => void }) {

    return (
        <ListItem title={`${issue.repo.name} #${issue.number}`} trailing={<span className="text-sm text-secondary shrink-0">{formatAge(issue.createdAt, now)}</span>} onClick={() => onPick(issue)}>
            <p className="text-base text-primary line-clamp-2">{issue.title}</p>
        </ListItem>
    )
}

/** The message of a failed load, with Retry. */
function ErrorNote({ onRetry }: { onRetry: () => void }) {

    return (
        <Stack gap="3" align="start">
            <p className="text-base text-primary">Couldn't load the issues.</p>
            <Button label="Retry" onClick={onRetry} />
        </Stack>
    )
}
