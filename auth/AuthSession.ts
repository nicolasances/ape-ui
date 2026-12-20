import { AuthAPI } from './AuthAPI'
import { buildAuthenticatedUser, type AuthenticatedUser } from './AuthenticatedUser'
import { GoogleSignIn } from './GoogleSignIn'
import { UserSessionStore } from './UserSessionStore'

/** Where the signed-in user is kept between visits. */
export interface SessionStore {
    load(): AuthenticatedUser | null
    save(user: AuthenticatedUser): void
    clear(): void
}

/** The auth backend: exchanges a Google credential for a Toto token, and checks a Toto token. */
export interface CredentialExchange {
    exchangeGoogleCredential(googleCredential: string): Promise<string>
    isTokenValid(totoToken: string): Promise<boolean>
}

/** The Google account side of sign-out. */
export interface GoogleAccount {
    disableAutoSelect(): void
}

/**
 * The session of the user: restores it on load, signs the user in with a Google credential, and signs them out.
 */
export class AuthSession {

    private readonly store: SessionStore
    private readonly api: CredentialExchange
    private readonly google: GoogleAccount

    /**
     * @param {SessionStore} store - Test seam only. Defaults to UserSessionStore.
     * @param {CredentialExchange} api - Test seam only. Defaults to AuthAPI.
     * @param {GoogleAccount} google - Test seam only. Defaults to GoogleSignIn.
     */
    constructor(store?: SessionStore, api?: CredentialExchange, google?: GoogleAccount) {

        this.store = store ?? new UserSessionStore()
        this.api = api ?? new AuthAPI()
        this.google = google ?? new GoogleSignIn()
    }

    /**
     * Restores the user of the last visit, if their token is still valid. A user whose token is no longer valid is forgotten.
     *
     * @returns {Promise<AuthenticatedUser | null>} The user, or null if the user has to sign in.
     */
    async restore(): Promise<AuthenticatedUser | null> {

        const savedUser = this.store.load()

        if (!savedUser) return null

        const valid = await this.api.isTokenValid(savedUser.idToken)

        if (valid) return savedUser

        this.store.clear()

        return null
    }

    /**
     * Signs the user in with the credential Google gave: exchanges it for a Toto token, and saves the user.
     *
     * @param {string} googleCredential - The Google ID token.
     *
     * @returns {Promise<AuthenticatedUser>} The signed-in user.
     */
    async signIn(googleCredential: string): Promise<AuthenticatedUser> {

        const totoToken = await this.api.exchangeGoogleCredential(googleCredential)

        const user = buildAuthenticatedUser(totoToken, googleCredential)

        this.store.save(user)

        return user
    }

    /**
     * Signs the user out: forgets them, and stops Google from signing them back in automatically.
     */
    signOut(): void {

        this.store.clear()
        this.google.disableAutoSelect()
    }
}
