import assert from 'node:assert/strict'
import { renderToStaticMarkup } from 'react-dom/server'
import { ConfirmTaskDialog } from '../../../components/newTask/ConfirmTaskDialog'
import { nextFocusIndex } from '../../../components/newTask/focusTrap'
import { fixtureGitHubAPI } from '../../fixtures/fakeGitHub'

const noop = () => {}

describe('ConfirmTaskDialog', () => {

    it('shows the repo, "#number title", a link to the issue and the default branch of the repo', async () => {

        const [issue] = await fixtureGitHubAPI().getIssuesOfRepo('toto-ui')

        const html = renderToStaticMarkup(<ConfirmTaskDialog issue={issue} onCancel={noop} onConfirm={noop} />)

        assert.match(html, /Start a coding task\?/)
        assert.match(html, />toto-ui</)
        assert.match(html, /#21 Add a darker overlay token/)
        assert.match(html, /href="https:\/\/github.com\/nicolasances\/toto-ui\/issues\/21"/)
        assert.match(html, /Base branch/)
        assert.match(html, /value="develop"/)
    })

    it('has Cancel and "Start coding task", with the start button last so focus can start on it', async () => {

        const [issue] = await fixtureGitHubAPI().getIssuesOfRepo('ape-ui')

        const html = renderToStaticMarkup(<ConfirmTaskDialog issue={issue} onCancel={noop} onConfirm={noop} />)

        assert.ok(html.indexOf('Cancel') < html.indexOf('Start coding task'))
    })

    it('shows the reason and "Try again" instead of "Start coding task" when starting failed', async () => {

        const [issue] = await fixtureGitHubAPI().getIssuesOfRepo('ape-ui')

        const html = renderToStaticMarkup(<ConfirmTaskDialog issue={issue} errorMessage="baseBranch must not be blank" onCancel={noop} onConfirm={noop} />)

        assert.match(html, /role="alert"[^>]*>baseBranch must not be blank</)
        assert.match(html, /Try again/)
        assert.doesNotMatch(html, /Start coding task</)
    })

    it('disables Cancel and shows the loader on the start button while starting', async () => {

        const [issue] = await fixtureGitHubAPI().getIssuesOfRepo('ape-ui')

        const html = renderToStaticMarkup(<ConfirmTaskDialog issue={issue} starting onCancel={noop} onConfirm={noop} />)

        assert.match(html, /<button[^>]*disabled[^>]*>(?:(?!<\/button>).)*Cancel/s)
        assert.match(html, /aria-busy="true"/)
    })

    it('shows neither an error nor a loader before anything is confirmed', async () => {

        const [issue] = await fixtureGitHubAPI().getIssuesOfRepo('ape-ui')

        const html = renderToStaticMarkup(<ConfirmTaskDialog issue={issue} onCancel={noop} onConfirm={noop} />)

        assert.doesNotMatch(html, /role="alert"/)
        assert.doesNotMatch(html, /aria-busy="true"/)
    })
})

describe('nextFocusIndex', () => {

    it('goes forward and wraps from the last to the first', () => {

        assert.equal(nextFocusIndex(0, 4, false), 1)
        assert.equal(nextFocusIndex(3, 4, false), 0)
    })

    it('goes backwards with Shift and wraps from the first to the last', () => {

        assert.equal(nextFocusIndex(2, 4, true), 1)
        assert.equal(nextFocusIndex(0, 4, true), 3)
    })

    it('enters the area from outside, at the first or the last', () => {

        assert.equal(nextFocusIndex(-1, 4, false), 0)
        assert.equal(nextFocusIndex(-1, 4, true), 3)
    })

    it('has nowhere to go without focusable elements', () => {

        assert.equal(nextFocusIndex(-1, 0, false), -1)
    })
})
