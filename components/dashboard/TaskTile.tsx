import { Card, Icon, Row, Stack } from 'toto-design'
import { ApeTask } from '../../apetasks/ApeTask'
import { durationOf, formatClock, formatDuration, issueLabel, NO_ISSUE_TITLE, UNKNOWN_ISSUE, startOf, statusOf } from '../../apetasks/taskPresentation'
import { StatusPill } from './StatusPill'

/**
 * One task of the dashboard: status pill and duration, "repo #issue", the issue title (2 lines at most), and the agent with its start time.
 * Dark while running, light once stopped. It looks clickable but does nothing yet.
 */
export function TaskTile({ task, now }: { task: ApeTask, now: Date }) {

    const status = statusOf(task)
    const running = status === 'running'
    const mutedClass = running ? 'text-on-sidebar-dim' : 'text-secondary'
    const label = issueLabel(task)

    return (
        <Card variant={running ? 'filled' : 'subtle'} onClick={() => {}} className="h-full">
            <Stack gap="2" className="h-full">
                <Row justify="between" gap="3">
                    <StatusPill status={status} />
                    <span className="text-2xl font-bold">{formatDuration(durationOf(task, now))}</span>
                </Row>
                <span className={`text-base ${label === UNKNOWN_ISSUE ? mutedClass : ''}`}>{label}</span>
                <span className={`text-lg line-clamp-2 grow text-left ${task.issueTitle ? '' : mutedClass}`}>{task.issueTitle || NO_ISSUE_TITLE}</span>
                <Row gap="2" className={`border-t pt-2 text-sm ${running ? 'border-on-accent' : 'border-default'}`}>
                    <Icon src="/icons/robot.svg" size="s" />
                    <span>{task.agentType}</span>
                    <span>{` | started ${formatClock(startOf(task))}`}</span>
                </Row>
            </Stack>
        </Card>
    )
}
