import Cookies from 'universal-cookie'
import type { AuthenticatedUser } from './AuthenticatedUser'

/** The part of localStorage the store uses. */
export interface KeyValueStorage {
    getItem(key: string): string | null
    setItem(key: string, value: string): void
    removeItem(key: string): void
}

/** The part of universal-cookie the store uses. */
export interface CookieJar {
    get(name: string): unknown
    set(name: string, value: unknown, options?: object): void
    remove(name: string, options?: object): void
}

/** The name of the cookie and of the localStorage entry. toto-react's TotoAPI reads the token from this cookie, so it must stay `user`. */
const USER_KEY = 'user'

/** The cookie applies to the whole app. */
const COOKIE_OPTIONS = { path: '/' }

/**
 * Keeps the signed-in user between visits, in localStorage and in the `user` cookie.
 *
 * localStorage is the source of truth: it outlives the cookie. The cookie is where toto-react's TotoAPI reads the token for each API call, so it is written again on every load.
 */
export class UserSessionStore {

    private readonly storage: KeyValueStorage
    private readonly cookies: CookieJar

    /**
     * @param {KeyValueStorage} storage - Test seam only. Defaults to the browser's localStorage.
     * @param {CookieJar} cookies - Test seam only. Defaults to the browser's cookies.
     */
    constructor(storage?: KeyValueStorage, cookies?: CookieJar) {

        this.storage = storage ?? window.localStorage
        this.cookies = cookies ?? new Cookies()
    }

    /**
     * The user saved by the last sign-in, if any. Also writes the user back into the cookie.
     *
     * @returns {AuthenticatedUser | null} The user, or null if none was saved or the saved entry cannot be read.
     */
    load(): AuthenticatedUser | null {

        const saved = this.storage.getItem(USER_KEY)

        if (!saved) return null

        const user = parseUser(saved)

        if (user) this.cookies.set(USER_KEY, user, COOKIE_OPTIONS)

        return user
    }

    /**
     * Saves the user who just signed in.
     *
     * @param {AuthenticatedUser} user - The user.
     */
    save(user: AuthenticatedUser): void {

        this.storage.setItem(USER_KEY, JSON.stringify(user))
        this.cookies.set(USER_KEY, user, COOKIE_OPTIONS)
    }

    /**
     * Forgets the user, on sign-out or when the token is no longer valid.
     */
    clear(): void {

        this.storage.removeItem(USER_KEY)
        this.cookies.remove(USER_KEY, COOKIE_OPTIONS)
    }
}

/**
 * Reads a saved user.
 *
 * @param {string} saved - The saved JSON.
 *
 * @returns {AuthenticatedUser | null} The user, or null if the JSON is broken: the user then simply signs in again.
 */
function parseUser(saved: string): AuthenticatedUser | null {

    try {

        return JSON.parse(saved) as AuthenticatedUser

    } catch {

        return null
    }
}
