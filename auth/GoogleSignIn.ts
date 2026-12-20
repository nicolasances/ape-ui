/** The URL of the Google Identity Services library. */
const GSI_SCRIPT_URL = 'https://accounts.google.com/gsi/client'

/** The OAuth client ID of the app, from the Google Cloud console. */
const GOOGLE_CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID

/** The answer of Google after a sign-in. */
interface CredentialResponse {
    credential?: string     // The Google ID token.
}

/** The part of the Google Identity Services library this module uses. */
interface GoogleIdentity {
    initialize(config: { client_id?: string, auto_select: boolean, callback: (response: CredentialResponse) => void }): void
    renderButton(element: HTMLElement, options: object): void
    disableAutoSelect(): void
}

/** The library, once loaded on window. */
interface WindowWithGoogle {
    google?: { accounts: { id: GoogleIdentity } }
}

/** Thrown when the Google Identity Services library cannot be loaded, e.g. offline or blocked. */
export class GoogleSignInUnavailableError extends Error {

    constructor() {

        super('Google Sign-In could not be loaded')
    }
}

/**
 * Google Sign-In: loads the Google Identity Services library, renders Google's sign-in button and hands over the credential.
 */
export class GoogleSignIn {

    /**
     * Renders Google's sign-in button into an element.
     *
     * @param {HTMLElement} element - Where to render the button.
     * @param {(credential: string) => void} onCredential - Called with the Google ID token when the user has signed in with Google.
     *
     * @throws {GoogleSignInUnavailableError} When the library cannot be loaded.
     */
    async renderButton(element: HTMLElement, onCredential: (credential: string) => void): Promise<void> {

        const identity = await loadIdentity()

        identity.initialize({ client_id: GOOGLE_CLIENT_ID, auto_select: false, callback: response => response.credential && onCredential(response.credential) })
        identity.renderButton(element, { theme: 'outline', size: 'large', text: 'signin_with', shape: 'pill' })
    }

    /**
     * Stops Google from signing the user back in automatically, after a sign-out. Does nothing if the library is not loaded.
     */
    disableAutoSelect(): void {

        (window as WindowWithGoogle).google?.accounts.id.disableAutoSelect()
    }
}

/**
 * Loads the Google Identity Services library once, adding its script to the page if it is not there yet.
 *
 * @returns {Promise<GoogleIdentity>} The library.
 *
 * @throws {GoogleSignInUnavailableError} When the script fails to load.
 */
function loadIdentity(): Promise<GoogleIdentity> {

    const loaded = (window as WindowWithGoogle).google?.accounts.id

    if (loaded) return Promise.resolve(loaded)

    return new Promise((resolve, reject) => {

        const script = document.querySelector<HTMLScriptElement>(`script[src="${GSI_SCRIPT_URL}"]`) ?? addScript()

        script.addEventListener('load', () => resolve((window as WindowWithGoogle).google!.accounts.id))
        script.addEventListener('error', () => reject(new GoogleSignInUnavailableError()))
    })
}

/**
 * Adds the script of the Google Identity Services library to the page.
 *
 * @returns {HTMLScriptElement} The script element.
 */
function addScript(): HTMLScriptElement {

    const script = document.createElement('script')

    script.src = GSI_SCRIPT_URL
    script.async = true
    document.head.appendChild(script)

    return script
}
