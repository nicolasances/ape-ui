import { ApeTask } from './ApeTask'
import { buildMockTasks } from '../mocks/mockTasks'

/** Reads the tasks created in a range of time. Shaped after the target endpoint G1: GET /tasks?from=<ISO instant>&to=<ISO instant>. */
export type TasksSource = (from: string, to: string) => Promise<ApeTask[]>

/**
 * The client of ape-tasks.
 *
 * For now it reads a fixed dataset from `mocks/`, because the endpoints it needs do not exist yet (G1–G3 of F01).
 * To call the real backend, replace the default source with a call on toto-react's `TotoAPI` (`new TotoAPI(endpoint)`, API name `apeTasks`): nothing outside this class changes.
 */
export class ApeTasksAPI {

    private readonly source: TasksSource

    /**
     * @param {TasksSource} source - Test seam only. Defaults to the mock dataset.
     */
    constructor(source?: TasksSource) {

        this.source = source ?? (async () => buildMockTasks(new Date()))
    }

    /**
     * Reads the tasks created today, most recent first.
     *
     * Today is the local day of the browser. The day and the order are applied here, to whatever the source returns, so the rules hold even if the backend sends more.
     * The day is computed at every call, so after midnight the list starts over.
     *
     * @param {Date} now - The current time. Defaults to the system time.
     *
     * @returns {Promise<ApeTask[]>} Today's tasks, sorted by creation time, most recent first.
     */
    async getTodaysTasks(now: Date = new Date()): Promise<ApeTask[]> {

        const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate())
        const startOfTomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1)

        const tasks = await this.source(startOfToday.toISOString(), startOfTomorrow.toISOString())

        return tasks
            .filter(task => isCreatedBetween(task, startOfToday, startOfTomorrow))
            .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt))
    }
}

/**
 * @param {ApeTask} task - The task.
 * @param {Date} from - Start of the range, included.
 * @param {Date} to - End of the range, excluded.
 *
 * @returns {boolean} Whether the task was created in the range.
 */
function isCreatedBetween(task: ApeTask, from: Date, to: Date): boolean {

    const createdAt = Date.parse(task.createdAt)

    return createdAt >= from.getTime() && createdAt < to.getTime()
}
