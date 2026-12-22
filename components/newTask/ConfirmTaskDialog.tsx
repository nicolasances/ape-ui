import { KeyboardEvent, useState } from 'react'
import { Button, Card, Icon, Stack, TextInput, Row } from 'toto-design'
import { GitHubIssue } from '../../github/GitHubIssue'

/**
 * The card of the confirmation: "Start coding task?", the repo, the issue with a link to it, the base branch (filled in with the repo's default branch), Cancel and "Start coding task".
 *
 * Enter in the base branch field confirms, like the button. It only calls `onConfirm`: what confirming does is up to the owner.
 */
export function ConfirmTaskDialog({ issue, onCancel, onConfirm }: { issue: GitHubIssue, onCancel: () => void, onConfirm: () => void }) {

    const [baseBranch, setBaseBranch] = useState(issue.repo.defaultBranch)

    const confirmOnEnter = (event: KeyboardEvent<HTMLInputElement>) => {

        if (event.key !== 'Enter') return

        event.preventDefault()
        onConfirm()
    }

    return (
        <Card padding="6" variant="filled">
            <Stack gap="4">
                <h2 id="confirm-task-title" className="text-xl text-primary">Start a coding task?</h2>
                <Stack gap="1">
                    <p className="text-sm text-secondary">{issue.repo.name}</p>
                    <Row gap="2" align="start">
                        <p className="text-base text-primary">{`#${issue.number} ${issue.title}`}</p>
                        <a href={issue.webURL} target="_blank" rel="noopener noreferrer" aria-label={`Issue #${issue.number} on GitHub`} className="shrink-0 text-highlight"><Icon src="/icons/open-in-new.svg" size="s" /></a>
                    </Row>
                </Stack>
                <TextInput label="Base branch" value={baseBranch} autoComplete="off" onChange={event => setBaseBranch(event.target.value)} onKeyDown={confirmOnEnter} />
                <Row gap="3" justify="end">
                    <Button label="Cancel" variant="ghost" onClick={onCancel} />
                    <Button label="Start coding task" variant="filled" onClick={onConfirm} />
                </Row>
            </Stack>
        </Card>
    )
}
