'use client'

import { useRouter } from 'next/navigation'
import { Button, Icon, Row, Stack } from 'toto-design'
import { GitHubAPI } from '../../github/GitHubAPI'
import { useLoaded } from '../../github/useLoaded'
import { IssuesPanel } from './IssuesPanel'
import { RecentRepos } from './RecentRepos'

/** The New coding task screen (F02): the header, the recent repos and the latest open issues. */
export function NewTaskPage() {

    const router = useRouter()
    const api = new GitHubAPI()
    const recentRepos = useLoaded(() => api.getRecentRepos(), 'recent-repos')
    const latestIssues = useLoaded(() => api.getLatestIssues(), 'latest-issues')

    return (
        <Stack gap="6">
            <PageHeader onBack={() => router.push('/')} />
            <RecentRepos state={recentRepos.state} onSelect={() => {}} onRetry={recentRepos.retry} />
            <IssuesPanel heading="Latest issues" emptyText="No open issues" state={latestIssues.state} now={new Date()} onPick={() => {}} onRetry={latestIssues.retry} />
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
