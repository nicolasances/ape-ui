import { KeyboardEvent, useState } from 'react'
import { Button, Card, Icon, Stack, TextInput, Row, Label } from 'toto-design'
import { GitHubIssue } from '../../github/GitHubIssue'

/**
 * The card of the confirmation: "Start coding task?", the repo, the issue with a link to it, the base branch (filled in with the repo's default branch), Cancel and "Start coding task".
 *
 * Enter in the base branch field confirms, like the button. It only calls `onConfirm` with the base branch as typed: what confirming does is up to the owner.
 *
 * - `starting`: "Start coding task" shows a loader and Cancel is disabled. The owner ignores confirming meanwhile.
 * - `errorMessage`: shown under the field, and the button reads "Try again".
 */
export function ConfirmTaskDialog({ issue, starting = false, errorMessage, onCancel, onConfirm }: { issue: GitHubIssue, starting?: boolean, errorMessage?: string, onCancel: () => void, onConfirm: (baseBranch: string) => void }) {

    const [baseBranch, setBaseBranch] = useState(issue.repo.defaultBranch)

    const confirmOnEnter = (event: KeyboardEvent<HTMLInputElement>) => {

        if (event.key !== 'Enter') return

        event.preventDefault()
        onConfirm(baseBranch)
    }

    return (
        <div className='text-accent'>
            <Stack gap="4" justify='center' align='center'>
                <Icon src='/app-icon.svg' size='3xl' color='accent'/>
                <h2 id="confirm-task-title" className="text-xl">Start a coding task?</h2>
                <Stack gap="1" align='center'>
                    <p className="text-base">Repo - <b className='text-highlight'>{issue.repo.name}</b></p>
                    <Row gap="2" align="center" justify='center'>
                        <p className="text-base text-center">{`#${issue.number} ${issue.title}`}</p>
                        <a href={issue.webURL} target="_blank" rel="noopener noreferrer" aria-label={`Issue #${issue.number} on GitHub`} className="shrink-0"><Icon src="/icons/open-in-new.svg" size="s" /></a>
                    </Row>
                </Stack>
                <TextInput tone="on-dark"label="Base branch" value={baseBranch} autoComplete="off" onChange={event => setBaseBranch(event.target.value)} onKeyDown={confirmOnEnter} />
                {errorMessage && <p role="alert" className="text-base text-danger">{errorMessage}</p>}
                <Row gap="3" justify="end" className='pt-4'>
                    <Button label="Cancel" variant="primary" disabled={starting} onClick={onCancel} />
                    <Button label={errorMessage ? 'Try again' : 'Start coding task'} variant="filled" loading={starting} onClick={() => onConfirm(baseBranch)} />
                </Row>
            </Stack>
        </div>
    )
}
