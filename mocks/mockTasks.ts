import { ApeTask } from '../apetasks/ApeTask'

const MINUTE = 60 * 1000
const HOUR = 60 * MINUTE

/**
 * The fixed dataset behind the ape-tasks client, until the backend has the endpoints (G1–G3). Delete this folder to call the real backend.
 *
 * The dates are computed from `now` so there are always tasks "today": 6 created today (2 running, 1 errored, 3 completed of which 1 without issue title) and 1 created yesterday.
 *
 * @param {Date} now - The current time.
 *
 * @returns {ApeTask[]} The tasks, in no particular order.
 */
export function buildMockTasks(now: Date): ApeTask[] {

    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime()
    const elapsedToday = now.getTime() - startOfToday
    const at = (fractionOfToday: number) => new Date(startOfToday + Math.floor(elapsedToday * fractionOfToday)).toISOString()

    return [
        task('t1', 'REQUESTED', 'coder', 'ape-ui', 7, 'Add the settings screen', at(0.98)),
        task('t2', 'STARTED', 'coder', 'ape-tasks', 12, 'Add GET /tasks with a date range but this is also very long and even longer...', at(0.85), at(0.86)),
        task('t3', 'COMPLETED', 'reviewer', 'toto-ms-auth', 31, 'Refresh tokens before they expire', at(0.6), at(0.61), at(0.7)),
        task('t4', 'ERRORED', 'coder', 'toto-react', 4, 'Support Next 16 in TotoAPI', at(0.45), at(0.46), at(0.5)),
        task('t5', 'COMPLETED', 'coder', 'ape-ui', 5, undefined, at(0.3), at(0.31), at(0.4)),
        task('t6', 'COMPLETED', 'tester', 'ape-tasks', 9, 'Cover the status updates with tests', at(0.1), at(0.11), at(0.2)),
        task('t0', 'COMPLETED', 'coder', 'ape-ui', 3, 'Create the app from the template', new Date(startOfToday - 2 * HOUR).toISOString(), new Date(startOfToday - 2 * HOUR + MINUTE).toISOString(), new Date(startOfToday - HOUR).toISOString()),
    ]
}

/** One mock task. */
function task(id: string, status: ApeTask['status'], agentType: string, repo: string, issueNumber: number, issueTitle: string | undefined, createdAt: string, startedAt?: string, endedAt?: string): ApeTask {

    const repoURL = `https://github.com/nicolasances/${repo}.git`

    return { id, status, agentType, repoURL, issueURL: `https://github.com/nicolasances/${repo}/issues/${issueNumber}`, issueNumber, issueTitle, createdAt, startedAt, endedAt }
}
