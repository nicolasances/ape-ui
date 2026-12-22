/** The statuses ape-tasks gives a task. */
export type ApeTaskStatus = 'REQUESTED' | 'STARTED' | 'COMPLETED' | 'ERRORED'

/** A task run by an agent: the fields of ape-tasks' GET /tasks that the dashboard uses. Other fields are ignored. */
export interface ApeTask {
    taskId: string              // The id of the task.
    status: ApeTaskStatus       // Where the task is: see ApeTaskStatus. An unknown status is treated as an error by the screen.
    agentType: string           // The type of agent running the task, e.g. "agent-coder". Shown as sent.
    repoURL?: string            // The URL of the repository the task works on. Missing on tasks created before ape-tasks 1.7.0.
    issueURL?: string           // The URL of the GitHub issue the task works on. Missing on tasks created before ape-tasks 1.7.0.
    issueNumber?: number        // The number of that issue. Missing on tasks created before ape-tasks 1.7.0.
    issueTitle?: string         // The title of that issue. Missing when ape-tasks does not know it.
    createdAt: string           // ISO instant at which the task was created.
    startedAt?: string          // ISO instant at which the agent started. Missing until the task starts.
    endedAt?: string            // ISO instant at which the task stopped. Missing until it completes or errors.
}
