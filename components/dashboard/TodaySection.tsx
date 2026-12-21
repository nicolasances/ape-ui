import { Row, Stack } from 'toto-design'
import { TodaysTasksState } from '../../dashboard/useTodaysTasks'
import { RefreshNote, TaskGrid } from './TaskGrid'

/** The "Today" heading with the date, the note of a failed refresh, and the grid of tiles. No card around it. */
export function TodaySection({ state, now, onRetry }: { state: TodaysTasksState, now: Date, onRetry: () => void }) {

    const date = now.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }).replace(',', '')

    return (
        <Stack gap="3">
            <Stack gap="1">
                <Row gap="3" align="end">
                    <h2 className="text-3xl font-bold text-primary">Today</h2>
                    <span className="text-sm text-secondary">{date}</span>
                </Row>
                <RefreshNote state={state} />
            </Stack>
            <TaskGrid state={state} now={now} onRetry={onRetry} />
        </Stack>
    )
}
