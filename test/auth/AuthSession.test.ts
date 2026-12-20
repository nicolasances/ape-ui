import assert from 'node:assert/strict'
import { AuthSession, type CredentialExchange, type GoogleAccount, type SessionStore } from '../../auth/AuthSession'
import type { AuthenticatedUser } from '../../auth/AuthenticatedUser'
import { fakeJwt } from './tokens'

/** Keeps the user in memory. */
class FakeStore implements SessionStore {

    constructor(public user: AuthenticatedUser | null = null) {}

    load() { return this.user }

    save(user: AuthenticatedUser) { this.user = user }

    clear() { this.user = null }
}

/** Exchanges any credential for a fixed Toto token, and says every token is valid or none is. */
class FakeAuthAPI implements CredentialExchange {

    constructor(private readonly tokensValid = true, private readonly totoToken = fakeJwt({ user: 'maja@example.com' })) {}

    async exchangeGoogleCredential() { return this.totoToken }

    async isTokenValid() { return this.tokensValid }
}

/** Records whether auto select was disabled. */
class FakeGoogle implements GoogleAccount {

    autoSelectDisabled = false

    disableAutoSelect() { this.autoSelectDisabled = true }
}

const savedUser: AuthenticatedUser = { name: 'Maja', email: 'maja@example.com', idToken: 'toto-token' }

describe('AuthSession.restore', () => {

    it('finds no user when none was saved', async () => {
        assert.equal(await new AuthSession(new FakeStore(), new FakeAuthAPI(), new FakeGoogle()).restore(), null)
    })

    it('restores the saved user when its token is still valid', async () => {
        assert.deepEqual(await new AuthSession(new FakeStore(savedUser), new FakeAuthAPI(true), new FakeGoogle()).restore(), savedUser)
    })

    it('forgets the saved user when its token is no longer valid', async () => {

        const store = new FakeStore(savedUser)

        assert.equal(await new AuthSession(store, new FakeAuthAPI(false), new FakeGoogle()).restore(), null)
        assert.equal(store.user, null)
    })
})

describe('AuthSession.signIn', () => {

    it('exchanges the Google credential, then saves and returns the user', async () => {

        const store = new FakeStore()

        const user = await new AuthSession(store, new FakeAuthAPI(), new FakeGoogle()).signIn(fakeJwt({ name: 'Maja' }))

        assert.equal(user.name, 'Maja')
        assert.equal(user.email, 'maja@example.com')
        assert.deepEqual(store.user, user)
    })
})

describe('AuthSession.signOut', () => {

    it('forgets the user and stops Google from signing them back in', () => {

        const store = new FakeStore(savedUser)
        const google = new FakeGoogle()

        new AuthSession(store, new FakeAuthAPI(), google).signOut()

        assert.equal(store.user, null)
        assert.equal(google.autoSelectDisabled, true)
    })
})
