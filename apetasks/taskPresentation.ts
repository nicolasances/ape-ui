import { ApeTask } from './ApeTask'

/** How a task is shown: running (blinking), completed, or errored. */
export type TaskStatusKind = 'running' | 'completed' | 'errored'

/**
 * Maps the status of ape-tasks to how the dashboard shows it.
 *
 * - REQUESTED and STARTED are running, COMPLETED is completed, ERRORED is errored.
 * - An unknown status is shown as errored, and logged.
 *
 * @param {ApeTask} task - The task.
 * @param {(message: string) => void} log - Where to log an unknown status. Defaults to the console.
 *
 * @returns {TaskStatusKind} How to show the task.
 */
export function statusOf(task: ApeTask, log: (message: string) => void = message => console.warn(message)): TaskStatusKind {

    if (task.status === 'REQUESTED' || task.status === 'STARTED') return 'running'
    if (task.status === 'COMPLETED') return 'completed'
    if (task.status === 'ERRORED') return 'errored'

    log(`Unknown status "${task.status}" on task ${task.taskId}: shown as errored`)

    return 'errored'
}

/**
 * @param {string} repoURL - The URL of the repository.
 *
 * @returns {string} The name of the repository: the last part of the URL, without ".git".
 */
export function repoName(repoURL: string): string {

    const lastPart = repoURL.replace(/\/+$/, '').split('/').pop() ?? repoURL

    return lastPart.replace(/\.git$/, '')
}

/** What a tile shows when the task has neither repo nor issue. */
export const UNKNOWN_ISSUE = 'Unknown issue'

/**
 * @param {ApeTask} task - The task.
 *
 * @returns {string} What the task has of "repo #issue": "repo #12", "repo" alone, or "Unknown issue" when there is no repo.
 */
export function issueLabel(task: ApeTask): string {

    if (!task.repoURL) return UNKNOWN_ISSUE

    const repo = repoName(task.repoURL)

    return task.issueNumber === undefined ? repo : `${repo} #${task.issueNumber}`
}

/** What a tile shows when the task has no issue title. */
export const NO_ISSUE_TITLE = 'No issue title'

/**
 * @param {ApeTask} task - The task.
 *
 * @returns {Date} When the task started: startedAt, or createdAt if it has not started yet.
 */
export function startOf(task: ApeTask): Date {

    return new Date(task.startedAt ?? task.createdAt)
}

/**
 * How long a task has run: from its start to endedAt for a stopped task, or to now for a running one. Never negative.
 *
 * @param {ApeTask} task - The task.
 * @param {Date} now - The current time.
 *
 * @returns {number} The duration in milliseconds.
 */
export function durationOf(task: ApeTask, now: Date): number {

    const end = task.endedAt ? new Date(task.endedAt) : now

    return Math.max(0, end.getTime() - startOf(task).getTime())
}

/**
 * @param {number} milliseconds - The duration.
 *
 * @returns {string} The duration as "45s", "12m" or "1h 05m".
 */
export function formatDuration(milliseconds: number): string {

    const totalSeconds = Math.floor(milliseconds / 1000)
    const totalMinutes = Math.floor(totalSeconds / 60)

    if (totalSeconds < 60) return `${totalSeconds}s`
    if (totalMinutes < 60) return `${totalMinutes}m`

    return `${Math.floor(totalMinutes / 60)}h ${String(totalMinutes % 60).padStart(2, '0')}m`
}

/**
 * @param {Date} date - A point in time.
 *
 * @returns {string} The local time as HH:mm.
 */
export function formatClock(date: Date): string {

    return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`
}
