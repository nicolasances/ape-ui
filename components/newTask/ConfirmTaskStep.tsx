'use client'

import { KeyboardEvent, useEffect, useId, useRef, useState } from 'react'
import { Button, Icon, Row, Stack, TextInput } from 'toto-design'
import { GitHubIssue } from '../../github/GitHubIssue'
import { IssueGroupCard } from './IssueGroupCard'
import { StartTaskState } from './StartTaskFlow'

/**
 * The second step of the page: "Start a coding task on", the repo card with only the picked issue, the base branch (a subtle field filled in with the repo's default branch, a quarter wide on tablet and desktop) and, on the left, the round confirm (✓) and cancel (✕) buttons.
 *
 * It only shows the step and reports what the user does. What confirming and cancelling do is up to the owner.
 *
 * - Focus starts on the confirm button. Enter confirms from the button (natively) and from the base branch field, with the branch as typed.
 * - Escape cancels, except while starting.
 * - `state`: while starting, the confirm button shows its loader and cancel is disabled. After a failure the message shows, announced, between the field and the buttons, and the confirm button reads "Try again".
 */
export function ConfirmTaskStep({ issue, state, now, onConfirm, onCancel }: { issue: GitHubIssue, state: StartTaskState, now: Date, onConfirm: (baseBranch: string) => void, onCancel: () => void }) {

    const [baseBranch, setBaseBranch] = useState(issue.repo.defaultBranch)
    const helperId = useId()
    const confirmRef = useRef<HTMLSpanElement>(null)
    const starting = state.phase === 'starting'
    const failed = state.phase === 'failed'

    // toto-design's Button takes no ref, so the confirm button is reached through a layout-neutral wrapper
    useEffect(() => { confirmRef.current?.querySelector<HTMLButtonElement>('button')?.focus() }, [])

    useEffect(() => {

        const cancelOnEscape = (event: globalThis.KeyboardEvent) => { if (event.key === 'Escape' && !starting) onCancel() }

        document.addEventListener('keydown', cancelOnEscape)

        return () => document.removeEventListener('keydown', cancelOnEscape)
    }, [starting, onCancel])

    const confirmOnEnter = (event: KeyboardEvent<HTMLInputElement>) => {

        if (event.key !== 'Enter') return

        event.preventDefault()
        onConfirm(baseBranch)
    }

    return (
        <Stack gap="4">
            <h2 className="text-xl text-primary">Start a coding task on</h2>
            <IssueGroupCard group={{ repo: issue.repo, issues: [issue] }} now={now} />
            <Stack gap="1">
                <div className="w-full md:w-1/4">
                    <TextInput label="Base branch" variant="subtle" leadingIcon={<Icon src="/icons/branch.svg" />} value={baseBranch} autoComplete="off" aria-describedby={helperId} onChange={event => setBaseBranch(event.target.value)} onKeyDown={confirmOnEnter} />
                </div>
                <p id={helperId} className="text-sm text-secondary">The repo's default branch. Type another one to override it.</p>
            </Stack>
            {failed && <p role="alert" className="text-base text-danger">{state.message}</p>}
            <Row gap="3" justify="start">
                <Button icon={<Icon src="/icons/close.svg" />} aria-label="Cancel" variant="primary" disabled={starting} onClick={onCancel} />
                <span ref={confirmRef} className="contents">
                    <Button icon={<Icon src="/icons/check.svg" />} aria-label={failed ? 'Try again' : 'Start coding task'} variant="filled" loading={starting} onClick={() => onConfirm(baseBranch)} />
                </span>
            </Row>
        </Stack>
    )
}
