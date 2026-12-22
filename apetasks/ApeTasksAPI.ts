import { TotoAPI } from 'toto-react'
import { endpoint } from '../config/endpoints'
import { ApeTask } from './ApeTask'

/** Reads the tasks created in a range of time. Shaped after ape-tasks: GET /tasks?from=<ISO instant>&to=<ISO instant>. */
export type TasksSource = (from: string, to: string) => Promise<ApeTask[]>

/** The part of toto-react's TotoAPI this client uses. */
export interface TasksHttpClient {
    fetch(api: string, path: string, options: RequestInit): Promise<Response>
}

/** Thrown when ape-tasks does not answer the list of tasks. */
export class ApeTasksAPIError extends Error {

    constructor(message: string) {

        super(message)
    }
}

/** The answer of GET /tasks. Only what is read is declared: unknown fields are ignored. */
interface TasksResponse {
    tasks?: ApeTask[]       // The tasks, most recent first.
}

/**
 * The client of ape-tasks.
 */
export class ApeTasksAPI {

    private readonly source: TasksSource

    /**
     * @param {TasksSource} source - Test seam only. Defaults to GET /tasks on ape-tasks, through toto-react's TotoAPI.
     */
    constructor(source?: TasksSource) {

        this.source = source ?? httpTasksSource(new TotoAPI(endpoint))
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
 * The source that calls ape-tasks: GET /tasks?from&to, reading `tasks` from the answer.
 *
 * @param {TasksHttpClient} http - The HTTP client, which adds the token of the signed-in user.
 *
 * @returns {TasksSource} The source.
 *
 * @throws {ApeTasksAPIError} (from the source) When ape-tasks answers with an error status, or without a list of tasks.
 */
export function httpTasksSource(http: TasksHttpClient): TasksSource {

    return async (from, to) => {

        const query = new URLSearchParams({ from, to })

        const response = await http.fetch('apeTasks', `/tasks?${query}`, { method: 'GET', headers: { Accept: 'application/json' } })

        if (!response.ok) throw new ApeTasksAPIError(`ape-tasks could not list the tasks (${response.status})`)

        const body = await response.json() as TasksResponse

        if (!Array.isArray(body.tasks)) throw new ApeTasksAPIError('ape-tasks answered without a list of tasks')

        return body.tasks.map(toApeTask)
    }
}

/**
 * Keeps only the fields the dashboard uses.
 *
 * @param {ApeTask} sent - A task as sent by ape-tasks.
 *
 * @returns {ApeTask} The task, without the unknown fields.
 */
function toApeTask(sent: ApeTask): ApeTask {

    const { taskId, status, agentType, repoURL, issueURL, issueNumber, issueTitle, createdAt, startedAt, endedAt } = sent

    return { taskId, status, agentType, repoURL, issueURL, issueNumber, issueTitle, createdAt, startedAt, endedAt }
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
