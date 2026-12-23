'use client'

import { useRouter } from 'next/navigation'
import { Stack } from 'toto-design'
import { statusOf } from '../../apetasks/taskPresentation'
import { useNow } from '../../dashboard/useNow'
import { useTaskStartedNotice } from '../../dashboard/useTaskStartedNotice'
import { useTodaysTasks } from '../../dashboard/useTodaysTasks'
import { SummaryLine } from './SummaryLine'
import { TaskStartedNotice } from './TaskStartedNotice'
import { TodaySection } from './TodaySection'

/** The Agent Dashboard: how many agents are running, and today's task runs. Polls on its own. */
export function Dashboard() {

    const router = useRouter()
    const taskStarted = useTaskStartedNotice()
    const { state, retry } = useTodaysTasks()
    const runningCount = state.phase === 'ready' ? state.tasks.filter(task => statusOf(task) === 'running').length : undefined
    const now = useNow(runningCount !== undefined && runningCount > 0)

    return (
        <Stack gap="6">
            <TaskStartedNotice visible={taskStarted} />
            <SummaryLine runningCount={runningCount} failed={state.phase === 'error'} onNewTask={() => router.push('/tasks/new')} />
            <TodaySection state={state} now={now} onRetry={retry} />
        </Stack>
    )
}
