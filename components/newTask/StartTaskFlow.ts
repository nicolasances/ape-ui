import { ApeTasksAPI, StartTaskRejectedError } from '../../apetasks/ApeTasksAPI'
import { GitHubIssue } from '../../github/GitHubIssue'

/** What the user sees when starting fails for any reason other than a refusal of ape-tasks (including the network). */
export const FAILED_TO_START_MESSAGE = "Couldn't start the task. Try again."

/** The part of ApeTasksAPI the flow uses. */
export type TaskStarter = Pick<ApeTasksAPI, 'startCodingTask'>

/** Where the start of a task is. */
export type StartTaskState =
    | { phase: 'idle' }                         // Nothing was confirmed yet.
    | { phase: 'starting' }                     // POST /tasks was sent and has not answered.
    | { phase: 'failed', message: string }      // It failed. `message` is fit to show to the user.

/**
 * Starting a task from the confirmation overlay: one request at a time, and what the user is told when it fails.
 *
 * - Confirming while a start is in flight does nothing, so a double confirm sends one request.
 * - A refusal of ape-tasks (400) shows its message. Any other failure shows FAILED_TO_START_MESSAGE.
 * - After a failure, confirming again tries again.
 */
export class StartTaskFlow {

    state: StartTaskState = { phase: 'idle' }

    /**
     * @param {TaskStarter} starter - Starts the task.
     * @param {() => void} onStarted - Called once the task is started.
     * @param {(state: StartTaskState) => void} onChange - Called after every change of `state`.
     */
    constructor(private readonly starter: TaskStarter, private readonly onStarted: () => void, private readonly onChange: (state: StartTaskState) => void = () => {}) { }

    /** @returns {boolean} Whether the overlay may close: not while a start is in flight, because the request cannot be undone. */
    get canClose(): boolean {

        return this.state.phase !== 'starting'
    }

    /**
     * Starts the task. Ignored while another start is in flight.
     *
     * @param {GitHubIssue} issue - The issue to work on.
     * @param {string} baseBranch - The base branch, as typed.
     *
     * @returns {Promise<void>} Resolves when the start succeeded or failed. Never rejects.
     */
    async confirm(issue: GitHubIssue, baseBranch: string): Promise<void> {

        if (!this.canClose) return

        this.change({ phase: 'starting' })

        try {

            await this.starter.startCodingTask(issue, baseBranch)
        }
        catch (error) {

            return this.change({ phase: 'failed', message: error instanceof StartTaskRejectedError ? error.message : FAILED_TO_START_MESSAGE })
        }

        this.onStarted()
    }

    private change(state: StartTaskState) {

        this.state = state
        this.onChange(state)
    }
}
