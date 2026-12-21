import { Button, Card, CardHeader, List, Stack } from 'toto-design'
import { formatClock } from '../../apetasks/taskPresentation'
import { TodaysTasksState } from '../../dashboard/useTodaysTasks'
import { TaskRow } from './TaskRow'

/** The card with today's tasks, most recent first, and its loading, empty, error and failed-refresh states. */
export function TodayPanel({ state, now, onRetry }: { state: TodaysTasksState, now: Date, onRetry: () => void }) {

    const date = now.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }).replace(',', '')

    return (
        <Card>
            <Stack gap="3">
                <CardHeader title="Today" trailing={<span className="text-sm text-secondary">{date}</span>} />
                <PanelBody state={state} now={now} onRetry={onRetry} />
            </Stack>
        </Card>
    )
}

/** What is under the header: placeholders, the error, or the tasks with the note of a failed refresh. */
function PanelBody({ state, now, onRetry }: { state: TodaysTasksState, now: Date, onRetry: () => void }) {

    if (state.phase === 'loading') return <List loading loadingLabel="Loading today's tasks" />

    if (state.phase === 'error') return (
        <Stack gap="3" align="start">
            <p className="text-base text-primary">Couldn't load today's tasks.</p>
            <Button label="Retry" onClick={onRetry} />
        </Stack>
    )

    return (
        <Stack gap="2">
            {state.refreshFailed && <p role="status" className="text-sm text-secondary">{`Couldn't refresh, last updated ${formatClock(state.lastUpdated)}`}</p>}
            <List empty={<p className="text-base text-secondary">No tasks today</p>}>
                {state.tasks.map(task => <TaskRow key={task.id} task={task} now={now} />)}
            </List>
        </Stack>
    )
}
