import { TotoAPI } from 'toto-react'
import { endpoint } from '../config/endpoints'

/** The part of toto-react's TotoAPI this client uses. */
export interface AuthHttpClient {
    fetch(api: string, path: string, options: RequestInit, noHeaderOverride: boolean): Promise<Response>
}

/** Thrown when toto-ms-auth does not give a Toto token for a Google credential. */
export class AuthAPIError extends Error {

    constructor(message: string) {

        super(message)
    }
}

/** The answer of /token. */
interface TokenResponse {
    token?: string          // The Toto token.
}

/** The answer of /verify. An expired token is answered with the name of the error. */
interface VerifyResponse {
    name?: string           // 'TokenExpiredError' when the token has expired.
}

/** What /verify answers for an expired token. */
const TOKEN_EXPIRED = 'TokenExpiredError'

/**
 * The client of toto-ms-auth: turns a Google credential into a Toto token, and checks that a Toto token is still valid.
 */
export class AuthAPI {

    private readonly http: AuthHttpClient

    /**
     * @param {AuthHttpClient} http - Test seam only. Defaults to toto-react's TotoAPI, with the app's endpoints.
     */
    constructor(http?: AuthHttpClient) {

        this.http = http ?? new TotoAPI(endpoint)
    }

    /**
     * Exchanges the Google credential received at sign-in for a Toto token.
     *
     * @param {string} googleCredential - The Google ID token.
     *
     * @returns {Promise<string>} The Toto token.
     *
     * @throws {AuthAPIError} When toto-ms-auth refuses the credential or answers without a token.
     */
    async exchangeGoogleCredential(googleCredential: string): Promise<string> {

        const response = await this.http.fetch('auth', '/token', { method: 'GET', headers: bearerHeaders(googleCredential) }, true)

        if (!response.ok) throw new AuthAPIError(`toto-ms-auth refused the Google credential (${response.status})`)

        const body = await response.json() as TokenResponse

        if (!body.token) throw new AuthAPIError('toto-ms-auth answered without a token')

        return body.token
    }

    /**
     * Checks with toto-ms-auth that a Toto token is still valid.
     *
     * @param {string} totoToken - The Toto token.
     *
     * @returns {Promise<boolean>} false if toto-ms-auth refuses the token or says it has expired.
     */
    async isTokenValid(totoToken: string): Promise<boolean> {

        const response = await this.http.fetch('auth', '/verify', { method: 'POST', headers: bearerHeaders(totoToken) }, true)

        if (!response.ok) return false

        const body = await response.json() as VerifyResponse

        return body.name !== TOKEN_EXPIRED
    }
}

/**
 * The headers of a call to toto-ms-auth.
 *
 * @param {string} token - The token to send as bearer token.
 *
 * @returns {Record<string, string>} The headers.
 */
function bearerHeaders(token: string): Record<string, string> {

    return { Accept: 'application/json', Authorization: `Bearer ${token}` }
}
