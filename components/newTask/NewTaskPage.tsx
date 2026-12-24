'use client'

import { useRouter, useSearchParams } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { Button, Icon, Stack } from 'toto-design'
import { GitHubAPI, RepoNotFoundError } from '../../github/GitHubAPI'
import { GitHubIssue } from '../../github/GitHubIssue'
import { GitHubRepo } from '../../github/GitHubRepo'
import { useLoaded } from '../../github/useLoaded'
import { useRepoSearch } from '../../github/useRepoSearch'
import { IssuesPanel } from './IssuesPanel'
import { findIssue, formatIssueRef, parseIssueRef } from './issueRef'
import { newTaskPath } from './newTaskPath'
import { PickedIssue } from './PickedIssue'
import { RecentRepos } from './RecentRepos'
import { RepoSearch } from './RepoSearch'

/** The New coding task screen (F02): the header, the recent repos with the search on the row of the chips, and below them one of two steps: the issues, or, once one is clicked, the confirmation of the task. The selected repo (`?repo=`) and the picked issue (`?issue=`) are kept in the URL. */
export function NewTaskPage() {

    const router = useRouter()
    const params = useSearchParams()
    const repoName = params.get('repo') ?? undefined
    const issueRef = parseIssueRef(params.get('issue'))
    const api = new GitHubAPI()
    const search = useRepoSearch()
    const [starting, setStarting] = useState(false)
    const cameFromList = useRef(false)
    const focusAfterCancel = useRef<string | undefined>(undefined)
    const recentRepos = useLoaded(() => api.getRecentRepos(), 'recent-repos')
    const issues = useLoaded(() => repoName ? api.getIssuesOfRepo(repoName) : api.getLatestIssues(), `issues:${repoName ?? ''}`, error => error instanceof RepoNotFoundError)
    const known = issueRef && issues.state.phase === 'ready' ? findIssue(issues.state.data, issueRef) : undefined

    useEffect(() => {

        if (issueRef || !focusAfterCancel.current) return

        document.querySelector(`[data-issue-ref="${focusAfterCancel.current}"]`)?.closest('button')?.focus()
        focusAfterCancel.current = undefined
    }, [issueRef])

    const select = (repo: GitHubRepo) => { search.clear(); router.push(newTaskPath(repo.name)) }
    const pick = (issue: GitHubIssue) => { cameFromList.current = true; router.push(newTaskPath(repoName, issue)) }
    const cancel = () => {

        focusAfterCancel.current = issueRef && formatIssueRef(issueRef)

        if (cameFromList.current) router.back()
        else router.replace(newTaskPath(repoName))

        cameFromList.current = false
    }

    return (
        <Stack gap="6">
            <div inert={starting}>
                <Stack gap="6">
                    <PageHeader onBack={() => router.push('/')} />
                    <RecentRepos state={recentRepos.state} selectedName={repoName} onSelect={select} onRetry={recentRepos.retry}
                        search={<RepoSearch text={search.text} state={search.state} onTextChange={search.setText} onSelect={select} />} />
                </Stack>
            </div>
            {issueRef
                ? <PickedIssue issueRef={issueRef} known={known} onCancel={cancel} onBusyChange={setStarting} />
                : <IssuesPanel heading={repoName ? `Open issues in ${repoName}` : 'Latest issues'} emptyText={repoName ? `No open issues in ${repoName}` : 'No open issues'} state={issues.state} now={new Date()} onPick={pick} onRetry={issues.retry} onClear={repoName ? () => router.push(newTaskPath()) : undefined} />}
        </Stack>
    )
}

/** A round, outlined back control on the left, and the title and the secondary text centered. Back starts nothing. */
export function PageHeader({ onBack }: { onBack: () => void }) {

    return (
        <div className="relative">
            <div className="absolute left-0 top-0">
                <Button variant="primary" icon={<Icon src="/icons/arrow-back.svg" />} aria-label="Back to the dashboard" onClick={onBack} />
            </div>
            <Stack gap="1" align="center">
                <h1 className="text-2xl text-primary text-center">New coding task</h1>
                <p className="text-base text-secondary text-center">Pick an issue for an agent to implement</p>
            </Stack>
        </div>
    )
}
