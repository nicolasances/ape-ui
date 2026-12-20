import { jwtDecode } from 'jwt-decode'

/** The signed-in user, as kept in the `user` cookie and localStorage entry. */
export interface AuthenticatedUser {
    name: string            // Display name: the Google profile name when known, otherwise the email.
    email: string           // The user's email, as carried by the Toto token.
    picture?: string        // URL of the Google profile picture, when Google gave one.
    idToken: string         // The Toto token, sent as bearer token to the backend APIs.
}

/** The claims of the Toto token this module reads. */
interface TotoTokenClaims {
    user?: string           // The user's email.
}

/** The fields of the Google ID token (credential) this module reads. */
interface GoogleProfile {
    name?: string           // The Google display name.
    picture?: string        // The Google profile picture URL.
}

/** Thrown when the Toto token does not say who the user is. */
export class InvalidTotoTokenError extends Error {

    constructor() {

        super('The Toto token carries no user')
    }
}

/**
 * Builds the signed-in user from the Toto token, with the name and picture of the Google profile.
 *
 * Rules:
 * - The email always comes from the Toto token (`user` claim).
 * - The name is the Google display name, or the email when Google gave none.
 * - A Google credential that cannot be decoded is ignored: sign-in must not fail because of the profile.
 *
 * @param {string} totoToken - The Toto token returned by toto-ms-auth.
 * @param {string} googleCredential - The Google ID token received at sign-in, if any.
 *
 * @returns {AuthenticatedUser} The user.
 */
export function buildAuthenticatedUser(totoToken: string, googleCredential?: string): AuthenticatedUser {

    const email = jwtDecode<TotoTokenClaims>(totoToken).user

    if (!email) throw new InvalidTotoTokenError()

    const profile = decodeGoogleProfile(googleCredential)

    const user: AuthenticatedUser = { name: profile.name || email, email, idToken: totoToken }

    if (profile.picture) user.picture = profile.picture

    return user
}

/**
 * Reads the name and picture from a Google ID token.
 *
 * @param {string} googleCredential - The Google ID token, if any.
 *
 * @returns {GoogleProfile} The fields found, or none if the token is missing or cannot be decoded.
 */
function decodeGoogleProfile(googleCredential?: string): GoogleProfile {

    if (!googleCredential) return {}

    try {

        const decoded = jwtDecode<GoogleProfile>(googleCredential)

        return { name: decoded.name, picture: decoded.picture }

    } catch {

        return {}
    }
}
