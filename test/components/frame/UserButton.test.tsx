import assert from 'node:assert/strict'
import { renderToStaticMarkup } from 'react-dom/server'
import { UserButton } from '../../../components/frame/UserButton'
import { AuthContext } from '../../../auth/AuthContext'

const user = { name: 'Maja Jensen', email: 'maja@example.com', idToken: 'token' }

const render = (signedIn: boolean) => renderToStaticMarkup(
    <AuthContext.Provider value={{ status: signedIn ? 'authenticated' : 'unauthenticated', user: signedIn ? user : null, signIn: () => {}, signOut: () => {} } as never}>
        <UserButton />
    </AuthContext.Provider>
)

describe('UserButton', () => {

    it('shows the avatar initial, the label and the name, with the popover closed', () => {

        const html = render(true)

        assert.match(html, /Logged in as/)
        assert.match(html, /Maja Jensen/)
        assert.match(html, /aria-haspopup="dialog"/)
        assert.match(html, /aria-expanded="false"/)
        assert.doesNotMatch(html, /role="dialog"/)
    })

    it('cuts a long name with an ellipsis', () => assert.match(render(true), /truncate/))

    it('shows nothing when nobody is signed in', () => assert.equal(render(false), ''))
})
