import assert from 'node:assert/strict'
import { ApeTasksAPIError, StartTaskRejectedError } from '../../../apetasks/ApeTasksAPI'
import { GitHubIssue } from '../../../github/GitHubIssue'
import { FAILED_TO_START_MESSAGE, StartTaskFlow, TaskStarter } from '../../../components/newTask/StartTaskFlow'

const issue = { number: 1, title: 'T', webURL: 'https://github.com/a/b/issues/1', repo: { name: 'b', cloneURL: 'https://github.com/a/b.git', defaultBranch: 'main' } } as GitHubIssue

/** A starter whose call stays pending until `finish` or `fail` is called. */
function pendingStarter() {

    const calls: { issue: GitHubIssue, baseBranch: string }[] = []
    let settle: { resolve: () => void, reject: (error: Error) => void } = { resolve: () => {}, reject: () => {} }
    const starter: TaskStarter = { startCodingTask: (issue, baseBranch) => { calls.push({ issue, baseBranch }); return new Promise((resolve, reject) => { settle = { resolve: () => resolve({ taskId: 't' }), reject } }) } }

    return { starter, calls, finish: () => settle.resolve(), fail: (error: Error) => settle.reject(error) }
}

describe('StartTaskFlow', () => {

    it('starts idle', () => {

        const flow = new StartTaskFlow(pendingStarter().starter, () => {})

        assert.deepEqual(flow.state, { phase: 'idle' })
    })

    it('is starting while ape-tasks has not answered, and passes the issue and branch on', () => {

        const { starter, calls } = pendingStarter()
        const flow = new StartTaskFlow(starter, () => {})

        void flow.confirm(issue, 'develop')

        assert.equal(flow.state.phase, 'starting')
        assert.deepEqual(calls, [{ issue, baseBranch: 'develop' }])
    })

    it('sends only one request when confirmed twice while starting', () => {

        const { starter, calls } = pendingStarter()
        const flow = new StartTaskFlow(starter, () => {})

        void flow.confirm(issue, 'main')
        void flow.confirm(issue, 'main')

        assert.equal(calls.length, 1)
    })

    it('calls onStarted once the task is started', async () => {

        const { starter, finish } = pendingStarter()
        let started = 0
        const flow = new StartTaskFlow(starter, () => { started++ })

        const done = flow.confirm(issue, 'main')
        finish()
        await done

        assert.equal(started, 1)
    })

    it('fails with the message of the service on a rejection', async () => {

        const { starter, fail } = pendingStarter()
        let started = 0
        const flow = new StartTaskFlow(starter, () => { started++ })

        const done = flow.confirm(issue, 'main')
        fail(new StartTaskRejectedError('baseBranch must not be blank'))
        await done

        assert.deepEqual(flow.state, { phase: 'failed', message: 'baseBranch must not be blank' })
        assert.equal(started, 0)
    })

    it('fails with a generic message on any other failure, network included', async () => {

        for (const error of [new ApeTasksAPIError('ape-tasks could not start the task (500)'), new TypeError('Failed to fetch')]) {

            const { starter, fail } = pendingStarter()
            const flow = new StartTaskFlow(starter, () => {})

            const done = flow.confirm(issue, 'main')
            fail(error)
            await done

            assert.deepEqual(flow.state, { phase: 'failed', message: FAILED_TO_START_MESSAGE })
        }
    })

    it('can try again after a failure', async () => {

        const { starter, calls, fail } = pendingStarter()
        const flow = new StartTaskFlow(starter, () => {})

        const first = flow.confirm(issue, 'main')
        fail(new Error('offline'))
        await first
        void flow.confirm(issue, 'main')

        assert.equal(flow.state.phase, 'starting')
        assert.equal(calls.length, 2)
    })

    it('tells the listener at every change', async () => {

        const { starter, finish } = pendingStarter()
        const phases: string[] = []
        const flow = new StartTaskFlow(starter, () => {}, state => phases.push(state.phase))

        const done = flow.confirm(issue, 'main')
        finish()
        await done

        assert.deepEqual(phases, ['starting'])
    })

    it('only lets the overlay close when it is not starting', () => {

        const flow = new StartTaskFlow(pendingStarter().starter, () => {})

        assert.equal(flow.canClose, true)

        void flow.confirm(issue, 'main')

        assert.equal(flow.canClose, false)
    })
})
