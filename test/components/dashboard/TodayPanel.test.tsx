import assert from 'node:assert/strict'
import { renderToStaticMarkup } from 'react-dom/server'
import { ApeTask } from '../../../apetasks/ApeTask'
import { TodayPanel } from '../../../components/dashboard/TodayPanel'
import { SummaryLine } from '../../../components/dashboard/SummaryLine'

const now = new Date(2026, 11, 21, 14, 30)

function aTask(id: string, overrides: Partial<ApeTask> = {}): ApeTask {

    return { id, status: 'STARTED', agentType: 'coder', repoURL: 'https://github.com/nicolasances/ape-ui.git', issueURL: 'https://github.com/nicolasances/ape-ui/issues/7', issueNumber: 7, issueTitle: 'Add the dashboard', createdAt: new Date(2026, 11, 21, 9, 0).toISOString(), startedAt: new Date(2026, 11, 21, 9, 1).toISOString(), ...overrides }
}

describe('TodayPanel', () => {

    it('shows the date of today in the header', () => {

        const html = renderToStaticMarkup(<TodayPanel state={{ phase: 'ready', tasks: [], lastUpdated: now, refreshFailed: false }} now={now} onRetry={() => {}} />)

        assert.match(html, /Today/)
        assert.match(html, /Monday 21 December/)
    })

    it('shows placeholders while loading for the first time', () => {

        const html = renderToStaticMarkup(<TodayPanel state={{ phase: 'loading' }} now={now} onRetry={() => {}} />)

        assert.match(html, /aria-busy="true"/)
    })

    it('says "No tasks today" when there are none', () => {

        const html = renderToStaticMarkup(<TodayPanel state={{ phase: 'ready', tasks: [], lastUpdated: now, refreshFailed: false }} now={now} onRetry={() => {}} />)

        assert.match(html, /No tasks today/)
    })

    it('shows an error and a Retry button when the first load fails', () => {

        const html = renderToStaticMarkup(<TodayPanel state={{ phase: 'error' }} now={now} onRetry={() => {}} />)

        assert.match(html, /Couldn(&#x27;|')t load today(&#x27;|')s tasks/)
        assert.match(html, /Retry/)
    })

    it('shows one row per task with title, agent type, start time and duration', () => {

        const tasks = [aTask('a'), aTask('b', { status: 'COMPLETED', issueNumber: 8, issueTitle: undefined, endedAt: new Date(2026, 11, 21, 9, 13).toISOString() })]

        const html = renderToStaticMarkup(<TodayPanel state={{ phase: 'ready', tasks, lastUpdated: now, refreshFailed: false }} now={now} onRetry={() => {}} />)

        assert.match(html, /ape-ui #7: Add the dashboard/)
        assert.match(html, /ape-ui #8(?!:)/)
        assert.match(html, /coder · 09:01 · 5h 29m/)
        assert.match(html, /coder · 09:01 · 12m/)
    })

    it('gives each row a text alternative for its status', () => {

        const tasks = [aTask('a'), aTask('b', { status: 'COMPLETED' }), aTask('c', { status: 'ERRORED' })]

        const html = renderToStaticMarkup(<TodayPanel state={{ phase: 'ready', tasks, lastUpdated: now, refreshFailed: false }} now={now} onRetry={() => {}} />)

        assert.match(html, /Running/)
        assert.match(html, /Completed/)
        assert.match(html, /Errored/)
    })

    it('keeps the last tasks and notes the failed refresh with the time of the last update', () => {

        const state = { phase: 'ready' as const, tasks: [aTask('a')], lastUpdated: new Date(2026, 11, 21, 14, 20), refreshFailed: true }

        const html = renderToStaticMarkup(<TodayPanel state={state} now={now} onRetry={() => {}} />)

        assert.match(html, /ape-ui #7/)
        assert.match(html, /Couldn(&#x27;|')t refresh, last updated 14:20/)
    })

    it('has no refresh note when the last poll worked', () => {

        const html = renderToStaticMarkup(<TodayPanel state={{ phase: 'ready', tasks: [aTask('a')], lastUpdated: now, refreshFailed: false }} now={now} onRetry={() => {}} />)

        assert.doesNotMatch(html, /Couldn(&#x27;|')t refresh/)
    })
})

describe('SummaryLine', () => {

    it('says "No agents running" when none is running', () => {

        const html = renderToStaticMarkup(<SummaryLine runningCount={0} />)

        assert.match(html, /No agents running/)
    })

    it('says "1 agent running" for one', () => {

        assert.match(renderToStaticMarkup(<SummaryLine runningCount={1} />), />1<.*agent running/s)
    })

    it('says "3 agents running" for three', () => {

        assert.match(renderToStaticMarkup(<SummaryLine runningCount={3} />), />3<.*agents running/s)
    })

    it('shows a placeholder instead of a number while loading', () => {

        const html = renderToStaticMarkup(<SummaryLine runningCount={undefined} />)

        assert.match(html, /aria-busy="true"/)
    })

    it('shows no number when the first load failed', () => {

        const html = renderToStaticMarkup(<SummaryLine runningCount={undefined} failed />)

        assert.doesNotMatch(html, /\d agents? running|aria-busy/)
    })

    it('has a New task button', () => {

        assert.match(renderToStaticMarkup(<SummaryLine runningCount={2} />), /New task/)
    })
})
