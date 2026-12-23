import assert from 'node:assert/strict'
import { renderToStaticMarkup } from 'react-dom/server'
import { IssuesPanel } from '../../../components/newTask/IssuesPanel'
import { PageHeader } from '../../../components/newTask/NewTaskPage'
import { RecentRepos } from '../../../components/newTask/RecentRepos'
import { fixtureGitHubAPI } from '../../fixtures/fakeGitHub'

const noop = () => {}

describe('PageHeader', () => {

    it('shows the title, the secondary text and a labelled back control', () => {

        const html = renderToStaticMarkup(<PageHeader onBack={noop} />)

        assert.match(html, /New coding task/)
        assert.match(html, /Pick an issue for an agent to implement/)
        assert.match(html, /aria-label="Back to the dashboard"/)
    })

    it('centers the title and the secondary text', () => {

        const html = renderToStaticMarkup(<PageHeader onBack={noop} />)

        assert.match(html, /<h1[^>]*text-center/)
        assert.match(html, /<p[^>]*text-center[^>]*>Pick an issue/)
    })
})

describe('RecentRepos', () => {

    it('shows a chip per repo and marks the selected one as pressed', async () => {

        const repos = await fixtureGitHubAPI().getRecentRepos()

        const html = renderToStaticMarkup(<RecentRepos state={{ phase: 'ready', data: repos }} selectedName="ape-tasks" onSelect={noop} onRetry={noop} />)

        assert.match(html, /ape-ui/)
        assert.equal(html.match(/aria-pressed="true"/g)?.length, 1)
        assert.match(html, /aria-pressed="true"[^>]*>.*ape-tasks/s)
    })

    it('shows a repo icon on every chip', async () => {

        const repos = await fixtureGitHubAPI().getRecentRepos()

        const html = renderToStaticMarkup(<RecentRepos state={{ phase: 'ready', data: repos }} onSelect={noop} onRetry={noop} />)

        const chips = html.split('<button').slice(1)

        assert.equal(chips.length, repos.length)
        chips.forEach(chip => assert.match(chip, /repo\.svg/))
    })

    it('shows busy placeholders while loading', () => {

        const html = renderToStaticMarkup(<RecentRepos state={{ phase: 'loading' }} onSelect={noop} onRetry={noop} />)

        assert.match(html, /aria-busy="true"/)
        assert.equal(html.match(/class="tds-skeleton /g)?.length, 6)
    })

    it('shows a short message and Retry when loading fails', () => {

        const html = renderToStaticMarkup(<RecentRepos state={{ phase: 'error' }} onSelect={noop} onRetry={noop} />)

        assert.match(html, /Couldn.*t load the recent repositories/)
        assert.match(html, /Retry/)
    })

    it('says so when there are no repos', () => {

        assert.match(renderToStaticMarkup(<RecentRepos state={{ phase: 'ready', data: [] }} onSelect={noop} onRetry={noop} />), /No repositories/)
    })
})

describe('IssuesPanel', () => {

    const now = new Date()
    const render = (state: Parameters<typeof IssuesPanel>[0]['state'], onClear?: () => void) => renderToStaticMarkup(<IssuesPanel heading="Latest issues" emptyText="No open issues" state={state} now={now} onPick={noop} onRetry={noop} onClear={onClear} />)

    it('shows the heading, the count, and one card per repo with its issues', async () => {

        const issues = await fixtureGitHubAPI().getLatestIssues()

        const html = render({ phase: 'ready', data: issues })

        assert.match(html, /<h2[^>]*>Latest issues/)
        assert.match(html, /10 issues/)
        assert.equal(html.match(/<h3/g)?.length, new Set(issues.map(issue => issue.repo.name)).size)
        assert.equal(html.match(/<li/g)?.length, 10)
        assert.match(html, /#8/)
        assert.match(html, /Implement F02 New Coding Task/)
        assert.match(html, /ago|just now/)
    })

    it('says "1 issue" in the heading and in the card header for a single issue', async () => {

        const [issue] = await fixtureGitHubAPI().getLatestIssues()

        const html = render({ phase: 'ready', data: [issue] })

        assert.match(html, /<p[^>]*>1 issue<\/p>/)
        assert.match(html, new RegExp(`${issue.repo.name} · 1 issue`))
    })

    it('links each card to its repo on GitHub, labelled', async () => {

        const html = render({ phase: 'ready', data: await fixtureGitHubAPI().getIssuesOfRepo('ape-tasks') })

        assert.match(html, /href="https:\/\/github.com\/nicolasances\/ape-tasks"/)
        assert.match(html, /aria-label="ape-tasks on GitHub"/)
    })

    it('cuts a long title at two lines', async () => {

        const issues = await fixtureGitHubAPI().getIssuesOfRepo('ape-ui')

        assert.match(render({ phase: 'ready', data: issues }), /line-clamp-2/)
    })

    it('has no clear control without a selected repo, and has a labelled one with it', async () => {

        const state = { phase: 'ready' as const, data: await fixtureGitHubAPI().getIssuesOfRepo('ape-ui') }

        assert.doesNotMatch(render(state), /Clear the selected repository/)
        assert.match(render(state, noop), /aria-label="Clear the selected repository"/)
    })

    it('says "Repository not found" under the heading, with no count and no Retry, and keeps the clear control', () => {

        const html = render({ phase: 'not-found' }, noop)

        assert.match(html, /<h2[^>]*>Latest issues/)
        assert.match(html, /Repository not found/)
        assert.doesNotMatch(html, /Retry/)
        assert.doesNotMatch(html, /Couldn't load the issues/)
        assert.doesNotMatch(html, /issues?<\/p>/)
        assert.match(html, /aria-label="Clear the selected repository"/)
    })

    it('shows two placeholder cards and no count while loading', () => {

        const html = render({ phase: 'loading' })

        assert.match(html, /aria-busy="true"/)
        assert.equal(html.match(/aria-label="Loading the issues"/g)?.length, 2)
        assert.doesNotMatch(html, /\d+ issues?</)
    })

    it('shows the empty text, no card and no count when there are no issues', () => {

        const html = render({ phase: 'ready', data: [] })

        assert.match(html, /No open issues/)
        assert.doesNotMatch(html, /<h3|\d+ issues?</)
    })

    it('shows the error and Retry when loading fails', () => {

        const html = render({ phase: 'error' })

        assert.match(html, /Couldn.*t load the issues/)
        assert.match(html, /Retry/)
    })
})
