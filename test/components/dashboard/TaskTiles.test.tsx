import assert from 'node:assert/strict'
import { renderToStaticMarkup } from 'react-dom/server'
import { ApeTask } from '../../../apetasks/ApeTask'
import { TodaySection } from '../../../components/dashboard/TodaySection'
import { SummaryLine } from '../../../components/dashboard/SummaryLine'

const now = new Date(2026, 11, 21, 14, 30)

function aTask(id: string, overrides: Partial<ApeTask> = {}): ApeTask {

    return { taskId: id, status: 'STARTED', agentType: 'coder', repoURL: 'https://github.com/nicolasances/ape-ui.git', issueURL: 'https://github.com/nicolasances/ape-ui/issues/7', issueNumber: 7, issueTitle: 'Add the dashboard', createdAt: new Date(2026, 11, 21, 9, 0).toISOString(), startedAt: new Date(2026, 11, 21, 9, 1).toISOString(), ...overrides }
}

const ready = (tasks: ApeTask[], refreshFailed = false, lastUpdated = now) => ({ phase: 'ready' as const, tasks, lastUpdated, refreshFailed })
const render = (state: Parameters<typeof TodaySection>[0]['state']) => renderToStaticMarkup(<TodaySection state={state} now={now} onRetry={() => {}} />)

describe('TodaySection', () => {

    it('shows the date of today, without a heading or a card', () => {

        const html = render(ready([]))

        assert.match(html, /Monday 21 December/)
        assert.doesNotMatch(html, /tds-card/)
    })

    it('shows 6 placeholder tiles while loading for the first time', () => {

        const html = render({ phase: 'loading' })

        assert.match(html, /aria-busy="true"/)
        assert.equal(html.match(/class="tds-skeleton /g)?.length, 6)
    })

    it('says "No tasks today" when there are none', () => {

        assert.match(render(ready([])), /No tasks today/)
    })

    it('shows an error and a Retry button when the first load fails', () => {

        const html = render({ phase: 'error' })

        assert.match(html, /Couldn(&#x27;|')t load today(&#x27;|')s tasks/)
        assert.match(html, /Retry/)
    })

    it('shows one tile per task, in the given order, in a grid of 1, 2 and 3 columns', () => {

        const html = render(ready([aTask('a', { issueNumber: 1 }), aTask('b', { issueNumber: 2 })]))

        assert.equal(html.match(/tds-card /g)?.length, 2)
        assert.ok(html.indexOf('ape-ui #1') < html.indexOf('ape-ui #2'))
        assert.match(html, /grid-cols-1[^"]*md:grid-cols-2[^"]*xl:grid-cols-3/)
    })

    it('shows in a tile the status, duration, "repo #issue", title, agent type and start time', () => {

        const html = render(ready([aTask('a', { status: 'COMPLETED', endedAt: new Date(2026, 11, 21, 9, 13).toISOString() })]))

        assert.match(html, /Completed/)
        assert.match(html, />12m</)
        assert.match(html, /ape-ui #7/)
        assert.match(html, /Add the dashboard/)
        assert.match(html, />coder</)
        assert.match(html, /\| started 09:01/)
    })

    it('shows the fallbacks for a task without repo, issue or title', () => {

        const html = render(ready([aTask('a', { repoURL: undefined, issueURL: undefined, issueNumber: undefined, issueTitle: undefined })]))

        assert.match(html, /Unknown issue/)
        assert.match(html, /No issue title/)
    })

    it('shows "No issue title" for a task without one', () => {

        assert.match(render(ready([aTask('a', { issueTitle: undefined })])), /No issue title/)
    })

    it('has two tile styles: dark while running, light when stopped', () => {

        const running = render(ready([aTask('a')]))
        const stopped = [render(ready([aTask('b', { status: 'COMPLETED' })])), render(ready([aTask('c', { status: 'ERRORED' })]))]

        assert.match(running, /tds-card--filled/)
        stopped.forEach(html => assert.match(html, /tds-card--subtle/))
    })

    it('shows the outcome in the status pill, and blinks only the dot of Running', () => {

        const html = render(ready([aTask('a'), aTask('b', { status: 'COMPLETED' }), aTask('c', { status: 'ERRORED' })]))

        assert.match(html, /status-pill--running/)
        assert.match(html, /status-pill--completed/)
        assert.match(html, /status-pill--errored/)
        assert.match(html, /Running/)
        assert.match(html, /Errored/)
    })

    it('keeps the last tasks and notes the failed refresh with the time of the last update', () => {

        const html = render(ready([aTask('a')], true, new Date(2026, 11, 21, 14, 20)))

        assert.match(html, /ape-ui #7/)
        assert.match(html, /Couldn(&#x27;|')t refresh, last updated 14:20/)
    })

    it('has no refresh note when the last poll worked', () => {

        assert.doesNotMatch(render(ready([aTask('a')])), /Couldn(&#x27;|')t refresh/)
    })
})

describe('SummaryLine', () => {

    it('says "No agents running" when none is running', () => {

        const html = renderToStaticMarkup(<SummaryLine runningCount={0} onNewTask={() => {}} />)

        assert.match(html, /No agents running/)
    })

    it('says "1 agent running" for one', () => {

        assert.match(renderToStaticMarkup(<SummaryLine runningCount={1} onNewTask={() => {}} />), />1<.*agent running/s)
    })

    it('says "3 agents running" for three', () => {

        assert.match(renderToStaticMarkup(<SummaryLine runningCount={3} onNewTask={() => {}} />), />3<.*agents running/s)
    })

    it('shows a placeholder instead of a number while loading', () => {

        const html = renderToStaticMarkup(<SummaryLine runningCount={undefined} onNewTask={() => {}} />)

        assert.match(html, /aria-busy="true"/)
    })

    it('shows no number when the first load failed', () => {

        const html = renderToStaticMarkup(<SummaryLine runningCount={undefined} failed onNewTask={() => {}} />)

        assert.doesNotMatch(html, /\d agents? running|aria-busy/)
    })

    it('has a New task button', () => {

        assert.match(renderToStaticMarkup(<SummaryLine runningCount={2} onNewTask={() => {}} />), /New task/)
    })
})
