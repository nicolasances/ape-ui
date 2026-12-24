'use client'

import { useRouter } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { Button, Skeleton, Stack } from 'toto-design'
import { ApeTasksAPI } from '../../apetasks/ApeTasksAPI'
import { markTaskStarted } from '../../dashboard/taskStartedNotice'
import { GitHubAPI } from '../../github/GitHubAPI'
import { GitHubIssue } from '../../github/GitHubIssue'
import { useLoaded } from '../../github/useLoaded'
import { ConfirmTaskStep } from './ConfirmTaskStep'
import { IssueRef, findIssue } from './issueRef'
import { StartTaskFlow, StartTaskState } from './StartTaskFlow'

/**
 * The picked issue of the URL, on its way to being started.
 *
 * - `known` is the issue when the page already has it in a list: it shows at once. Otherwise (reload, direct link) it is looked for in the open issues of its repo, because ape-tasks has no call for one issue. While loading a placeholder shows, and a failure shows a message with "Retry".
 * - An issue that is not in the answer (closed, does not exist, or not among the newest 50 open ones) shows "Issue not found" and a way back to the list.
 * - Starting is the one of StartTaskFlow. `onBusyChange` tells the owner whether a start is in flight, so it can block everything that would leave the step.
 * - When the task is started the app goes to the dashboard, unless the user already left this step (browser Back cannot be blocked): then the answer is ignored.
 */
export function PickedIssue({ issueRef, known, onCancel, onBusyChange }: { issueRef: IssueRef, known?: GitHubIssue, onCancel: () => void, onBusyChange: (busy: boolean) => void }) {

    const found = useLoaded(() => known ? Promise.resolve(known) : lookUp(issueRef), `picked:${issueRef.repoName}/${issueRef.number}:${known ? 'known' : 'unknown'}`)

    if (found.state.phase === 'loading') return <Placeholder />

    if (found.state.phase !== 'ready') return (
        <Stack gap="3" align="start">
            <p className="text-base text-primary">Couldn't load the issue.</p>
            <Button label="Retry" onClick={found.retry} />
        </Stack>
    )

    if (!found.state.data) return (
        <Stack gap="3" align="start">
            <p className="text-base text-primary">Issue not found</p>
            <Button label="Back to the issues" onClick={onCancel} />
        </Stack>
    )

    return <Starting issue={found.state.data} onCancel={onCancel} onBusyChange={onBusyChange} />
}

/** @returns {Promise<GitHubIssue | undefined>} The issue among the open issues of its repo, or undefined when it is not there. */
async function lookUp(issueRef: IssueRef): Promise<GitHubIssue | undefined> {

    return findIssue(await new GitHubAPI().getIssuesOfRepo(issueRef.repoName), issueRef)
}

/** The confirm step of an issue that was found, with the flow that starts its task. */
function Starting({ issue, onCancel, onBusyChange }: { issue: GitHubIssue, onCancel: () => void, onBusyChange: (busy: boolean) => void }) {

    const router = useRouter()
    const stillHere = useRef(true)
    const [state, setState] = useState<StartTaskState>({ phase: 'idle' })
    const [flow] = useState(() => new StartTaskFlow(new ApeTasksAPI(), () => { if (stillHere.current) { markTaskStarted(); router.push('/') } }, setState))
    const starting = state.phase === 'starting'

    useEffect(() => {

        stillHere.current = true

        return () => { stillHere.current = false }
    }, [])

    useEffect(() => {

        onBusyChange(starting)

        return () => onBusyChange(false)
    }, [starting, onBusyChange])

    return <ConfirmTaskStep issue={issue} state={state} now={new Date()} onConfirm={baseBranch => flow.confirm(issue, baseBranch)} onCancel={() => { if (flow.canClose) onCancel() }} />
}

/** Stands in for the step while the issue loads. */
function Placeholder() {

    return (
        <div aria-busy="true" aria-label="Loading the issue">
            <Stack gap="4">
                <Skeleton shape="line" className="h-6 w-1/3" />
                <Skeleton shape="block" className="h-32 w-full" />
            </Stack>
        </div>
    )
}
