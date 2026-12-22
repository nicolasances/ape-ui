'use client'

import { useRouter, useSearchParams } from 'next/navigation'
import { useState } from 'react'
import { Button, Icon, Row, Stack } from 'toto-design'
import { GitHubAPI } from '../../github/GitHubAPI'
import { GitHubIssue } from '../../github/GitHubIssue'
import { GitHubRepo } from '../../github/GitHubRepo'
import { useLoaded } from '../../github/useLoaded'
import { useRepoSearch } from '../../github/useRepoSearch'
import { ConfirmTaskOverlay } from './ConfirmTaskOverlay'
import { IssuesPanel } from './IssuesPanel'
import { newTaskPath } from './newTaskPath'
import { RecentRepos } from './RecentRepos'
import { RepoSearch } from './RepoSearch'
import { SelectedRepoBar } from './SelectedRepoBar'

/** The New coding task screen (F02): the header, the search, the recent repos, the selected repo, and the issues. The selected repo is kept in the URL (`?repo=`). */
export function NewTaskPage() {

    const router = useRouter()
    const repoName = useSearchParams().get('repo') ?? undefined
    const api = new GitHubAPI()
    const search = useRepoSearch()
    const [pickedIssue, setPickedIssue] = useState<GitHubIssue>()
    const recentRepos = useLoaded(() => api.getRecentRepos(), 'recent-repos')
    const selectedRepo = useLoaded(() => repoName ? api.getRepo(repoName) : Promise.resolve(undefined), `repo:${repoName ?? ''}`)
    const issues = useLoaded(() => repoName ? api.getIssuesOfRepo(repoName) : api.getLatestIssues(), `issues:${repoName ?? ''}`)

    const select = (repo: GitHubRepo) => { search.clear(); router.push(newTaskPath(repo.name)) }

    return (
        <Stack gap="6">
            <PageHeader onBack={() => router.push('/')} />
            <RepoSearch text={search.text} state={search.state} onTextChange={search.setText} onSelect={select} />
            <RecentRepos state={recentRepos.state} selectedName={repoName} onSelect={select} onRetry={recentRepos.retry} />
            {repoName && <SelectedRepoBar name={repoName} repo={selectedRepo.state.phase === 'ready' ? selectedRepo.state.data : undefined} onClear={() => router.push(newTaskPath())} />}
            <IssuesPanel heading={repoName ? `Open issues in ${repoName}` : 'Latest issues'} emptyText={repoName ? `No open issues in ${repoName}` : 'No open issues'} state={issues.state} now={new Date()} onPick={setPickedIssue} onRetry={issues.retry} />
            {pickedIssue && <ConfirmTaskOverlay issue={pickedIssue} onClose={() => setPickedIssue(undefined)} />}
        </Stack>
    )
}

/** The title, the secondary text, and the back control. Back starts nothing. */
export function PageHeader({ onBack }: { onBack: () => void }) {

    return (
        <Row gap="3" align="start">
            <Button variant="ghost" icon={<Icon src="/icons/arrow-back.svg" />} aria-label="Back to the dashboard" onClick={onBack} />
            <Stack gap="1">
                <h1 className="text-2xl text-primary">New coding task</h1>
                <p className="text-base text-secondary">Pick an issue for an agent to implement</p>
            </Stack>
        </Row>
    )
}
