'use client'

import { Section, Stack } from 'toto-design'
import { statusOf } from '../../apetasks/taskPresentation'
import { useNow } from '../../dashboard/useNow'
import { useTodaysTasks } from '../../dashboard/useTodaysTasks'
import { SummaryLine } from './SummaryLine'
import { TodayPanel } from './TodayPanel'

/** The Agent Dashboard: how many agents are running, and today's task runs. Polls on its own. */
export function Dashboard() {

    const { state, retry } = useTodaysTasks()
    const runningCount = state.phase === 'ready' ? state.tasks.filter(task => statusOf(task) === 'running').length : undefined
    const now = useNow(runningCount !== undefined && runningCount > 0)

    return (
        <Stack gap="6">
            <SummaryLine runningCount={runningCount} failed={state.phase === 'error'} />
            <Section>
                <TodayPanel state={state} now={now} onRetry={retry} />
            </Section>
        </Stack>
    )
}
