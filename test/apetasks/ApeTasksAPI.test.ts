import assert from 'node:assert/strict'
import { ApeTasksAPI, ApeTasksAPIError, httpTasksSource, StartTaskRejectedError, TasksHttpClient } from '../../apetasks/ApeTasksAPI'
import { ApeTask } from '../../apetasks/ApeTask'
import { GitHubIssue } from '../../github/GitHubIssue'

/** A task created at the given time, with the other fields filled in. */
function taskCreatedAt(id: string, createdAt: Date): ApeTask {

    return { taskId: id, status: 'STARTED', agentType: 'coder', repoURL: 'https://github.com/acme/shop.git', issueURL: 'https://github.com/acme/shop/issues/1', issueNumber: 1, issueTitle: 'A title', createdAt: createdAt.toISOString() }
}

describe('ApeTasksAPI.getTodaysTasks', () => {

    const now = new Date(2026, 11, 21, 14, 30)

    it('drops the tasks created before today, even when still running', async () => {

        const yesterdayEvening = new Date(2026, 11, 20, 23, 59)
        const api = new ApeTasksAPI(async () => [taskCreatedAt('old', yesterdayEvening), taskCreatedAt('new', new Date(2026, 11, 21, 8, 0))])

        const tasks = await api.getTodaysTasks(now)

        assert.deepEqual(tasks.map(task => task.taskId), ['new'])
    })

    it('keeps a task created at local midnight and drops one created at the next midnight', async () => {

        const api = new ApeTasksAPI(async () => [taskCreatedAt('midnight', new Date(2026, 11, 21, 0, 0)), taskCreatedAt('tomorrow', new Date(2026, 11, 22, 0, 0))])

        const tasks = await api.getTodaysTasks(now)

        assert.deepEqual(tasks.map(task => task.taskId), ['midnight'])
    })

    it('sorts the tasks by creation time, most recent first', async () => {

        const api = new ApeTasksAPI(async () => [taskCreatedAt('a', new Date(2026, 11, 21, 9, 0)), taskCreatedAt('c', new Date(2026, 11, 21, 13, 0)), taskCreatedAt('b', new Date(2026, 11, 21, 11, 0))])

        const tasks = await api.getTodaysTasks(now)

        assert.deepEqual(tasks.map(task => task.taskId), ['c', 'b', 'a'])
    })

    it('asks the source for the range of the local day', async () => {

        let askedFrom = '', askedTo = ''
        const api = new ApeTasksAPI(async (from, to) => { askedFrom = from; askedTo = to; return [] })

        await api.getTodaysTasks(now)

        assert.equal(askedFrom, new Date(2026, 11, 21, 0, 0).toISOString())
        assert.equal(askedTo, new Date(2026, 11, 22, 0, 0).toISOString())
    })

    it('returns an empty list when there are no tasks', async () => {

        const api = new ApeTasksAPI(async () => [])

        assert.deepEqual(await api.getTodaysTasks(now), [])
    })

    it('lets a failure of the source reach the caller', async () => {

        const api = new ApeTasksAPI(async () => { throw new Error('down') })

        await assert.rejects(api.getTodaysTasks(now), /down/)
    })
})

/** An HTTP client that answers the given body and status, and records the call. */
function clientAnswering(body: unknown, status = 200): TasksHttpClient & { calls: { api: string, path: string, options: RequestInit }[] } {

    const calls: { api: string, path: string, options: RequestInit }[] = []

    return { calls, fetch: async (api, path, options) => { calls.push({ api, path, options }); return new Response(JSON.stringify(body), { status }) } }
}

describe('httpTasksSource', () => {

    const from = new Date(2026, 11, 21, 0, 0).toISOString()
    const to = new Date(2026, 11, 22, 0, 0).toISOString()

    it('calls GET /tasks on apeTasks with the range as from and to', async () => {

        const http = clientAnswering({ tasks: [] })

        await httpTasksSource(http)(from, to)

        assert.equal(http.calls.length, 1)
        assert.equal(http.calls[0].api, 'apeTasks')
        assert.equal(http.calls[0].options.method, 'GET')

        const url = new URL(http.calls[0].path, 'http://x')

        assert.equal(url.pathname, '/tasks')
        assert.equal(url.searchParams.get('from'), from)
        assert.equal(url.searchParams.get('to'), to)
    })

    it('reads the tasks of the answer', async () => {

        const sent = { taskId: 'a', status: 'COMPLETED', agentType: 'agent-coder', repoURL: 'https://github.com/acme/shop.git', issueURL: 'https://github.com/acme/shop/issues/3', issueNumber: 3, issueTitle: 'T', createdAt: from, startedAt: from, endedAt: to }

        const tasks = await httpTasksSource(clientAnswering({ tasks: [sent] }))(from, to)

        assert.deepEqual(tasks, [sent])
    })

    it('ignores the fields it does not know', async () => {

        const tasks = await httpTasksSource(clientAnswering({ tasks: [{ taskId: 'a', status: 'STARTED', agentType: 'agent-coder', createdAt: from, taskType: 'coding', extra: 1 }], page: 1 }))(from, to)

        assert.equal('taskType' in tasks[0], false)
        assert.equal('extra' in tasks[0], false)
    })

    it('accepts tasks without repo, issue or title', async () => {

        const tasks = await httpTasksSource(clientAnswering({ tasks: [{ taskId: 'old', status: 'COMPLETED', agentType: 'agent-coder', createdAt: from }] }))(from, to)

        assert.equal(tasks[0].taskId, 'old')
        assert.equal(tasks[0].repoURL, undefined)
        assert.equal(tasks[0].issueNumber, undefined)
    })

    it('fails on an error status', async () => {

        await assert.rejects(httpTasksSource(clientAnswering({ message: 'bad' }, 400))(from, to), /400/)
        await assert.rejects(httpTasksSource(clientAnswering({}, 500))(from, to), /500/)
    })

    it('fails on an answer without a list of tasks', async () => {

        await assert.rejects(httpTasksSource(clientAnswering({}))(from, to), /list of tasks/)
    })

    it('lets a network failure reach the caller', async () => {

        const http: TasksHttpClient = { fetch: async () => { throw new Error('offline') } }

        await assert.rejects(httpTasksSource(http)(from, to), /offline/)
    })
})

/** An issue of a repo whose default branch is "develop". */
const issue: GitHubIssue = {
    number: 21,
    title: 'Add a darker overlay token',
    webURL: 'https://github.com/acme/shop/issues/21',
    createdAt: '2026-12-20T10:00:00Z',
    author: 'acme',
    isPullRequest: false,
    repo: { owner: 'acme', name: 'shop', cloneURL: 'https://github.com/acme/shop.git', webURL: 'https://github.com/acme/shop', defaultBranch: 'develop', pushedAt: '2026-12-20T10:00:00Z' },
}

describe('ApeTasksAPI.startCodingTask', () => {

    it('calls POST /tasks on apeTasks with the coding payload, as JSON', async () => {

        const http = clientAnswering({ taskId: 't1', taskFile: 'f' })

        await new ApeTasksAPI(async () => [], http).startCodingTask(issue, 'release/1.0')

        assert.equal(http.calls.length, 1)
        assert.equal(http.calls[0].api, 'apeTasks')
        assert.equal(http.calls[0].path, '/tasks')
        assert.equal(http.calls[0].options.method, 'POST')
        assert.equal((http.calls[0].options.headers as Record<string, string>)['Content-Type'], 'application/json')
        assert.deepEqual(JSON.parse(http.calls[0].options.body as string), { type: 'coding', payload: { repoURL: 'https://github.com/acme/shop.git', issueURL: 'https://github.com/acme/shop/issues/21', baseBranch: 'release/1.0' } })
    })

    it('trims the base branch', async () => {

        const http = clientAnswering({ taskId: 't1' })

        await new ApeTasksAPI(async () => [], http).startCodingTask(issue, '  release/1.0 \n')

        assert.equal(JSON.parse(http.calls[0].options.body as string).payload.baseBranch, 'release/1.0')
    })

    it('sends the default branch of the repo when the base branch is empty or blank', async () => {

        const http = clientAnswering({ taskId: 't1' })
        const api = new ApeTasksAPI(async () => [], http)

        await api.startCodingTask(issue, '')
        await api.startCodingTask(issue, '   ')

        assert.equal(JSON.parse(http.calls[0].options.body as string).payload.baseBranch, 'develop')
        assert.equal(JSON.parse(http.calls[1].options.body as string).payload.baseBranch, 'develop')
    })

    it('returns the id of the started task', async () => {

        const started = await new ApeTasksAPI(async () => [], clientAnswering({ taskId: 't1', taskFile: 'f' })).startCodingTask(issue, 'main')

        assert.equal(started.taskId, 't1')
    })

    it('rejects with the message of the service on a 400', async () => {

        const api = new ApeTasksAPI(async () => [], clientAnswering({ code: 400, message: 'baseBranch must not be blank' }, 400))

        await assert.rejects(api.startCodingTask(issue, 'main'), (error: Error) => error instanceof StartTaskRejectedError && error.message === 'baseBranch must not be blank')
    })

    it('rejects with a generic error on other statuses', async () => {

        const api = new ApeTasksAPI(async () => [], clientAnswering({ message: 'boom' }, 500))

        await assert.rejects(api.startCodingTask(issue, 'main'), (error: Error) => error instanceof ApeTasksAPIError && !(error instanceof StartTaskRejectedError) && /500/.test(error.message))
    })

    it('rejects with a generic error on a 400 without a message', async () => {

        const api = new ApeTasksAPI(async () => [], clientAnswering({}, 400))

        await assert.rejects(api.startCodingTask(issue, 'main'), (error: Error) => error instanceof ApeTasksAPIError && !(error instanceof StartTaskRejectedError))
    })

    it('rejects when the answer has no task id', async () => {

        const api = new ApeTasksAPI(async () => [], clientAnswering({}))

        await assert.rejects(api.startCodingTask(issue, 'main'), /task id/)
    })

    it('lets a network failure reach the caller', async () => {

        const api = new ApeTasksAPI(async () => [], { fetch: async () => { throw new Error('offline') } })

        await assert.rejects(api.startCodingTask(issue, 'main'), /offline/)
    })
})
