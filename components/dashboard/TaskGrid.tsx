import { Button, Skeleton, Stack } from 'toto-design'
import { formatClock } from '../../apetasks/taskPresentation'
import { TodaysTasksState } from '../../dashboard/useTodaysTasks'
import { TaskTile } from './TaskTile'

/** The number of placeholder tiles on the first load. */
const PLACEHOLDER_COUNT = 6

/** The classes of the grid: 1 column on phones, 2 on tablets, 3 on desktops. Its rows have the height of their tallest tile. */
const GRID = 'grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3'

/** Today's tasks as tiles, most recent first, and the loading, empty and error states in their place. */
export function TaskGrid({ state, now, onRetry }: { state: TodaysTasksState, now: Date, onRetry: () => void }) {

    if (state.phase === 'loading') return (
        <div aria-busy="true" aria-label="Loading today's tasks" className={GRID}>
            {Array.from({ length: PLACEHOLDER_COUNT }, (_, index) => <Skeleton key={index} shape="block" className="h-40 w-full" />)}
        </div>
    )

    if (state.phase === 'error') return (
        <Stack gap="3" align="start">
            <p className="text-base text-primary">Couldn't load today's tasks.</p>
            <Button label="Retry" onClick={onRetry} />
        </Stack>
    )

    if (state.tasks.length === 0) return <p className="text-base text-secondary">No tasks today</p>

    return <div className={GRID}>{state.tasks.map(task => <TaskTile key={task.taskId} task={task} now={now} />)}</div>
}

/** The note under the Today heading when the last poll failed. */
export function RefreshNote({ state }: { state: TodaysTasksState }) {

    if (state.phase !== 'ready' || !state.refreshFailed) return null

    return <p role="status" className="text-sm text-secondary">{`Couldn't refresh, last updated ${formatClock(state.lastUpdated)}`}</p>
}
