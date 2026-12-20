import assert from 'node:assert/strict'
import { UserSessionStore, type CookieJar, type KeyValueStorage } from '../../auth/UserSessionStore'
import type { AuthenticatedUser } from '../../auth/AuthenticatedUser'

/** An in-memory localStorage. */
class FakeStorage implements KeyValueStorage {

    values = new Map<string, string>()

    getItem(key: string) { return this.values.get(key) ?? null }

    setItem(key: string, value: string) { this.values.set(key, value) }

    removeItem(key: string) { this.values.delete(key) }
}

/** An in-memory cookie jar. */
class FakeCookies implements CookieJar {

    values = new Map<string, unknown>()

    get(name: string) { return this.values.get(name) }

    set(name: string, value: unknown) { this.values.set(name, value) }

    remove(name: string) { this.values.delete(name) }
}

describe('UserSessionStore', () => {

    const user: AuthenticatedUser = { name: 'Maja', email: 'maja@example.com', idToken: 'token' }

    it('finds no user when nothing was saved', () => {
        assert.equal(new UserSessionStore(new FakeStorage(), new FakeCookies()).load(), null)
    })

    it('loads the user it saved', () => {

        const store = new UserSessionStore(new FakeStorage(), new FakeCookies())

        store.save(user)

        assert.deepEqual(store.load(), user)
    })

    it('puts the user in the user cookie, where toto-react TotoAPI reads the token', () => {

        const cookies = new FakeCookies()

        new UserSessionStore(new FakeStorage(), cookies).save(user)

        assert.deepEqual(cookies.get('user'), user)
    })

    it('restores the cookie from localStorage on load, as cookies may expire before localStorage', () => {

        const storage = new FakeStorage()
        const cookies = new FakeCookies()

        new UserSessionStore(storage, new FakeCookies()).save(user)
        new UserSessionStore(storage, cookies).load()

        assert.deepEqual(cookies.get('user'), user)
    })

    it('forgets the user on clear', () => {

        const storage = new FakeStorage()
        const cookies = new FakeCookies()
        const store = new UserSessionStore(storage, cookies)

        store.save(user)
        store.clear()

        assert.equal(store.load(), null)
        assert.equal(cookies.get('user'), undefined)
    })

    it('treats an unreadable saved user as no user', () => {

        const storage = new FakeStorage()

        storage.setItem('user', '{broken')

        assert.equal(new UserSessionStore(storage, new FakeCookies()).load(), null)
    })
})
