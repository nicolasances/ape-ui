import assert from 'node:assert/strict'
import { renderToStaticMarkup } from 'react-dom/server'
import { UserPopover } from '../../../components/frame/UserPopover'
import { isDismissKey } from '../../../components/frame/useDismiss'

const user = { name: 'Maja Jensen', email: 'maja@example.com', idToken: 'token' }

describe('UserPopover', () => {

    const html = renderToStaticMarkup(<UserPopover user={user} onSignOut={() => {}} />)

    it('is a dialog labelled Account', () => assert.match(html, /role="dialog"[^>]*aria-label="Account"|aria-label="Account"[^>]*role="dialog"/))

    it('shows who is logged in', () => {

        assert.match(html, /Logged in as/)
        assert.match(html, /Maja Jensen/)
        assert.match(html, /maja@example.com/)
    })

    it('has the Log off button', () => assert.match(html, /Log off/))

    it('shows the initial of the user when there is no picture', () => assert.match(html, />M</))
})

describe('isDismissKey', () => {

    it('closes on Escape', () => assert.equal(isDismissKey('Escape'), true))

    it('does not close on other keys', () => assert.equal(isDismissKey('Enter'), false))
})
