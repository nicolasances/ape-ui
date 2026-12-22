import assert from 'node:assert/strict'
import { ApeTask } from '../../apetasks/ApeTask'
import { durationOf, formatClock, formatDuration, repoName, issueLabel, startOf, statusOf } from '../../apetasks/taskPresentation'

function aTask(overrides: Partial<ApeTask> = {}): ApeTask {

    return { taskId: 't', status: 'STARTED', agentType: 'coder', repoURL: 'https://github.com/nicolasances/ape-ui.git', issueURL: 'https://github.com/nicolasances/ape-ui/issues/7', issueNumber: 7, issueTitle: 'Add the dashboard', createdAt: new Date(2026, 11, 21, 9, 0).toISOString(), ...overrides }
}

describe('statusOf', () => {

    it('treats REQUESTED and STARTED as running', () => {

        assert.equal(statusOf(aTask({ status: 'REQUESTED' })), 'running')
        assert.equal(statusOf(aTask({ status: 'STARTED' })), 'running')
    })

    it('maps COMPLETED to completed and ERRORED to errored', () => {

        assert.equal(statusOf(aTask({ status: 'COMPLETED' })), 'completed')
        assert.equal(statusOf(aTask({ status: 'ERRORED' })), 'errored')
    })

    it('shows an unknown status as errored', () => {

        assert.equal(statusOf(aTask({ status: 'WEIRD' as ApeTask['status'] }), () => {}), 'errored')
    })

    it('logs an unknown status', () => {

        const logged: string[] = []

        statusOf(aTask({ status: 'WEIRD' as ApeTask['status'] }), message => logged.push(message))

        assert.equal(logged.length, 1)
        assert.match(logged[0], /WEIRD/)
    })
})

describe('repoName', () => {

    it('is the last part of the URL without .git', () => {

        assert.equal(repoName('https://github.com/nicolasances/ape-ui.git'), 'ape-ui')
    })

    it('works without .git and with a trailing slash', () => {

        assert.equal(repoName('https://github.com/nicolasances/ape-ui/'), 'ape-ui')
    })
})

describe('issueLabel', () => {

    it('is "repo #issue"', () => {

        assert.equal(issueLabel(aTask()), 'ape-ui #7')
    })

    it('shows the repo alone when there is no issue number', () => {

        assert.equal(issueLabel(aTask({ issueNumber: undefined })), 'ape-ui')
    })

    it('shows "Unknown issue" when there is no repo', () => {

        assert.equal(issueLabel(aTask({ repoURL: undefined, issueNumber: undefined })), 'Unknown issue')
    })
})

describe('startOf', () => {

    it('is startedAt when the task has started', () => {

        const startedAt = new Date(2026, 11, 21, 9, 5)

        assert.equal(startOf(aTask({ startedAt: startedAt.toISOString() })).getTime(), startedAt.getTime())
    })

    it('is createdAt when the task has not started', () => {

        assert.equal(startOf(aTask({ status: 'REQUESTED' })).getTime(), new Date(2026, 11, 21, 9, 0).getTime())
    })
})

describe('durationOf', () => {

    const now = new Date(2026, 11, 21, 10, 0)

    it('runs until now for a running task', () => {

        assert.equal(durationOf(aTask({ startedAt: new Date(2026, 11, 21, 9, 30).toISOString() }), now), 30 * 60 * 1000)
    })

    it('is fixed at endedAt for a stopped task', () => {

        const task = aTask({ status: 'COMPLETED', startedAt: new Date(2026, 11, 21, 9, 0).toISOString(), endedAt: new Date(2026, 11, 21, 9, 12).toISOString() })

        assert.equal(durationOf(task, now), 12 * 60 * 1000)
    })

    it('counts from the creation time for a task that has not started', () => {

        assert.equal(durationOf(aTask({ status: 'REQUESTED' }), now), 60 * 60 * 1000)
    })

    it('is never negative', () => {

        assert.equal(durationOf(aTask({ createdAt: new Date(2026, 11, 21, 11, 0).toISOString() }), now), 0)
    })
})

describe('formatDuration', () => {

    it('shows seconds under a minute', () => {

        assert.equal(formatDuration(45 * 1000), '45s')
    })

    it('shows minutes under an hour', () => {

        assert.equal(formatDuration(12 * 60 * 1000 + 59 * 1000), '12m')
    })

    it('shows hours and two-digit minutes from an hour', () => {

        assert.equal(formatDuration((60 + 5) * 60 * 1000), '1h 05m')
    })
})

describe('formatClock', () => {

    it('is HH:mm in local time', () => {

        assert.equal(formatClock(new Date(2026, 11, 21, 7, 4)), '07:04')
    })
})
