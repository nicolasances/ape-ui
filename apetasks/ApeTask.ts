/** The statuses ape-tasks gives a task. */
export type ApeTaskStatus = 'REQUESTED' | 'STARTED' | 'COMPLETED' | 'ERRORED'

/** A task run by an agent, as the target ape-tasks endpoint (G1–G3 of F01) returns it. */
export interface ApeTask {
    id: string                  // The id of the task.
    status: ApeTaskStatus       // Where the task is: see ApeTaskStatus. An unknown status is treated as an error by the screen.
    agentType: string           // The type of agent running the task, e.g. "coder".
    repoURL: string             // The URL of the repository the task works on.
    issueURL: string            // The URL of the GitHub issue the task works on.
    issueNumber: number         // The number of that issue.
    issueTitle?: string         // The title of that issue. Missing when ape-tasks does not know it.
    createdAt: string           // ISO instant at which the task was created.
    startedAt?: string          // ISO instant at which the agent started. Missing until the task starts.
    endedAt?: string            // ISO instant at which the task stopped. Missing until it completes or errors.
}
