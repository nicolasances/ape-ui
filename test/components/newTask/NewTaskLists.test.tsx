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

        const html = renderToStaticMarkup(<RecentRepos state={{ phase: 'ready', data: repos }} selectedName="ape-tasks" onSelect={noop} onRetry={noop} search={null} />)

        assert.match(html, /ape-ui/)
        assert.equal(html.match(/aria-pressed="true"/g)?.length, 1)
        assert.match(html, /aria-pressed="true"[^>]*>.*ape-tasks/s)
    })

    it('shows a repo icon on every chip', async () => {

        const repos = await fixtureGitHubAPI().getRecentRepos()

        const html = renderToStaticMarkup(<RecentRepos state={{ phase: 'ready', data: repos }} onSelect={noop} onRetry={noop} search={null} />)

        const chips = html.split('<button').slice(1)

        assert.equal(chips.length, repos.length)
        chips.forEach(chip => assert.match(chip, /repo\.svg/))
    })

    it('shows busy placeholders while loading', () => {

        const html = renderToStaticMarkup(<RecentRepos state={{ phase: 'loading' }} onSelect={noop} onRetry={noop} search={null} />)

        assert.match(html, /aria-busy="true"/)
        assert.equal(html.match(/class="tds-skeleton /g)?.length, 6)
    })

    it('shows a short message and Retry when loading fails', () => {

        const html = renderToStaticMarkup(<RecentRepos state={{ phase: 'error' }} onSelect={noop} onRetry={noop} search={null} />)

        assert.match(html, /Couldn.*t load the recent repositories/)
        assert.match(html, /Retry/)
    })

    it('says so when there are no repos', () => {

        assert.match(renderToStaticMarkup(<RecentRepos state={{ phase: 'ready', data: [] }} onSelect={noop} onRetry={noop} search={null} />), /No repositories/)
    })
})

