import assert from 'node:assert/strict'
import { AuthAPI, AuthAPIError, type AuthHttpClient } from '../../auth/AuthAPI'

/** A call recorded by FakeHttp. */
interface RecordedCall {
    api: string             // The API name passed to fetch.
    path: string            // The path passed to fetch.
    options: RequestInit    // The options passed to fetch.
}

/** Answers every call with the same response, and records the calls. */
class FakeHttp implements AuthHttpClient {

    calls: RecordedCall[] = []

    constructor(private readonly status: number, private readonly body: unknown) {}

    async fetch(api: string, path: string, options: RequestInit) {

        this.calls.push({ api, path, options })

        return new Response(JSON.stringify(this.body), { status: this.status })
    }
}

describe('AuthAPI.exchangeGoogleCredential', () => {

    it('sends the Google credential as bearer token to /token and returns the Toto token', async () => {

        const http = new FakeHttp(200, { token: 'toto-token' })

        const token = await new AuthAPI(http).exchangeGoogleCredential('google-credential')

        assert.equal(token, 'toto-token')
        assert.equal(http.calls[0].api, 'auth')
        assert.equal(http.calls[0].path, '/token')
        assert.equal((http.calls[0].options.headers as Record<string, string>).Authorization, 'Bearer google-credential')
    })

    it('fails with an AuthAPIError when the auth service refuses the credential', async () => {
        await assert.rejects(new AuthAPI(new FakeHttp(401, {})).exchangeGoogleCredential('bad'), AuthAPIError)
    })

    it('fails with an AuthAPIError when the answer has no token', async () => {
        await assert.rejects(new AuthAPI(new FakeHttp(200, {})).exchangeGoogleCredential('google-credential'), AuthAPIError)
    })
})

describe('AuthAPI.isTokenValid', () => {

    it('posts the Toto token to /verify', async () => {

        const http = new FakeHttp(200, { user: 'maja@example.com' })

        await new AuthAPI(http).isTokenValid('toto-token')

        assert.equal(http.calls[0].path, '/verify')
        assert.equal(http.calls[0].options.method, 'POST')
        assert.equal((http.calls[0].options.headers as Record<string, string>).Authorization, 'Bearer toto-token')
    })

    it('accepts a token the auth service verifies', async () => {
        assert.equal(await new AuthAPI(new FakeHttp(200, { user: 'maja@example.com' })).isTokenValid('toto-token'), true)
    })

    it('rejects an expired token', async () => {
        assert.equal(await new AuthAPI(new FakeHttp(200, { name: 'TokenExpiredError' })).isTokenValid('toto-token'), false)
    })

    it('rejects a token the auth service refuses', async () => {
        assert.equal(await new AuthAPI(new FakeHttp(401, {})).isTokenValid('toto-token'), false)
    })
})
