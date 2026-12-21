import assert from 'node:assert/strict'
import { buildMockTasks } from '../../mocks/mockTasks'
import { ApeTasksAPI } from '../../apetasks/ApeTasksAPI'

describe('buildMockTasks', () => {

    const now = new Date(2026, 11, 21, 14, 30)

    it('gives 6 tasks created today and 1 created yesterday', async () => {

        const all = buildMockTasks(now)
        const today = await new ApeTasksAPI(async () => all).getTodaysTasks(now)

        assert.equal(all.length, 7)
        assert.equal(today.length, 6)
    })

    it('has 2 running tasks today: one REQUESTED and one STARTED', async () => {

        const today = await new ApeTasksAPI(async () => buildMockTasks(now)).getTodaysTasks(now)

        assert.deepEqual(today.filter(task => task.status === 'REQUESTED' || task.status === 'STARTED').map(task => task.status).sort(), ['REQUESTED', 'STARTED'])
    })

    it('covers completed, errored and a missing issue title', async () => {

        const today = await new ApeTasksAPI(async () => buildMockTasks(now)).getTodaysTasks(now)

        assert.equal(today.filter(task => task.status === 'COMPLETED').length, 3)
        assert.equal(today.filter(task => task.status === 'ERRORED').length, 1)
        assert.equal(today.filter(task => !task.issueTitle).length, 1)
    })

    it('still has tasks today when the current time is just after midnight', async () => {

        const justAfterMidnight = new Date(2026, 11, 21, 0, 5)
        const today = await new ApeTasksAPI(async () => buildMockTasks(justAfterMidnight)).getTodaysTasks(justAfterMidnight)

        assert.equal(today.length, 6)
    })
})
