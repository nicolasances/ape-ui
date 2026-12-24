'use client'

import { useRouter, useSearchParams } from 'next/navigation'
import { useState } from 'react'
import { Button, Icon, Stack } from 'toto-design'
import { GitHubAPI, RepoNotFoundError } from '../../github/GitHubAPI'
import { GitHubIssue } from '../../github/GitHubIssue'
import { GitHubRepo } from '../../github/GitHubRepo'
import { useLoaded } from '../../github/useLoaded'
import { useRepoSearch } from '../../github/useRepoSearch'
import { ConfirmTaskOverlay } from './ConfirmTaskOverlay'
import { IssuesPanel } from './IssuesPanel'
import { newTaskPath } from './newTaskPath'
import { RecentRepos } from './RecentRepos'
import { RepoSearch } from './RepoSearch'

/** The New coding task screen (F02): the header, the recent repos with the search on the row of the chips, and the issues. The selected repo is kept in the URL (`?repo=`). */
export function NewTaskPage() {

    const router = useRouter()
    const repoName = useSearchParams().get('repo') ?? undefined
    const api = new GitHubAPI()
    const search = useRepoSearch()
    const [pickedIssue, setPickedIssue] = useState<GitHubIssue>()
    const recentRepos = useLoaded(() => api.getRecentRepos(), 'recent-repos')
    const issues = useLoaded(() => repoName ? api.getIssuesOfRepo(repoName) : api.getLatestIssues(), `issues:${repoName ?? ''}`, error => error instanceof RepoNotFoundError)

    const select = (repo: GitHubRepo) => { search.clear(); router.push(newTaskPath(repo.name)) }

    return (
        <Stack gap="6">
            <PageHeader onBack={() => router.push('/')} />
            <RecentRepos state={recentRepos.state} selectedName={repoName} onSelect={select} onRetry={recentRepos.retry}
                search={<RepoSearch text={search.text} state={search.state} onTextChange={search.setText} onSelect={select} />} />
            <IssuesPanel heading={repoName ? `Open issues in ${repoName}` : 'Latest issues'} emptyText={repoName ? `No open issues in ${repoName}` : 'No open issues'} state={issues.state} now={new Date()} onPick={setPickedIssue} onRetry={issues.retry} onClear={repoName ? () => router.push(newTaskPath()) : undefined} />
            {pickedIssue && <ConfirmTaskOverlay issue={pickedIssue} onClose={() => setPickedIssue(undefined)} />}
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
