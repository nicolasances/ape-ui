import assert from 'node:assert/strict'
import { renderToStaticMarkup } from 'react-dom/server'
import { AuthGate } from '../../auth/AuthGuard'

describe('AuthGate', () => {

    const loginScreen = <p>Sign in</p>

    it('shows a loader while the session is being restored', () => {

        const html = renderToStaticMarkup(<AuthGate status="loading" loginScreen={loginScreen}><p>Secret</p></AuthGate>)

        assert.match(html, /tds-loader/)
        assert.doesNotMatch(html, /Secret|Sign in/)
    })

    it('shows the login screen when signed out', () => {

        const html = renderToStaticMarkup(<AuthGate status="unauthenticated" loginScreen={loginScreen}><p>Secret</p></AuthGate>)

        assert.match(html, /Sign in/)
        assert.doesNotMatch(html, /Secret/)
    })

    it('shows the app when signed in', () => {

        const html = renderToStaticMarkup(<AuthGate status="authenticated" loginScreen={loginScreen}><p>Secret</p></AuthGate>)

        assert.match(html, /Secret/)
        assert.doesNotMatch(html, /Sign in/)
    })
})
