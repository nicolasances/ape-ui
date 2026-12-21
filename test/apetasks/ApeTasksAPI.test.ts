import assert from 'node:assert/strict'
import { ApeTasksAPI } from '../../apetasks/ApeTasksAPI'
import { ApeTask } from '../../apetasks/ApeTask'

/** A task created at the given time, with the other fields filled in. */
function taskCreatedAt(id: string, createdAt: Date): ApeTask {

    return { id, status: 'STARTED', agentType: 'coder', repoURL: 'https://github.com/acme/shop.git', issueURL: 'https://github.com/acme/shop/issues/1', issueNumber: 1, issueTitle: 'A title', createdAt: createdAt.toISOString() }
}

describe('ApeTasksAPI.getTodaysTasks', () => {

    const now = new Date(2026, 11, 21, 14, 30)

    it('drops the tasks created before today, even when still running', async () => {

        const yesterdayEvening = new Date(2026, 11, 20, 23, 59)
        const api = new ApeTasksAPI(async () => [taskCreatedAt('old', yesterdayEvening), taskCreatedAt('new', new Date(2026, 11, 21, 8, 0))])

        const tasks = await api.getTodaysTasks(now)

        assert.deepEqual(tasks.map(task => task.id), ['new'])
    })

    it('keeps a task created at local midnight and drops one created at the next midnight', async () => {

        const api = new ApeTasksAPI(async () => [taskCreatedAt('midnight', new Date(2026, 11, 21, 0, 0)), taskCreatedAt('tomorrow', new Date(2026, 11, 22, 0, 0))])

        const tasks = await api.getTodaysTasks(now)

        assert.deepEqual(tasks.map(task => task.id), ['midnight'])
    })

    it('sorts the tasks by creation time, most recent first', async () => {

        const api = new ApeTasksAPI(async () => [taskCreatedAt('a', new Date(2026, 11, 21, 9, 0)), taskCreatedAt('c', new Date(2026, 11, 21, 13, 0)), taskCreatedAt('b', new Date(2026, 11, 21, 11, 0))])

        const tasks = await api.getTodaysTasks(now)

        assert.deepEqual(tasks.map(task => task.id), ['c', 'b', 'a'])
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
