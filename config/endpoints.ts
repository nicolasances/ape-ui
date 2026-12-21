/** The backend APIs the app calls. Add a name here, and its environment variable below, for each new API. */
export type ApiName = 'auth' | 'apeTasks'

/**
 * The base URL of each API, from the environment.
 *
 * Next.js inlines NEXT_PUBLIC_* variables at build time, and only when they are written out in full: keep each one spelled out, never build its name.
 */
const ENDPOINTS: Record<ApiName, string | undefined> = {
    auth: process.env.NEXT_PUBLIC_AUTH_API_ENDPOINT,
    apeTasks: process.env.NEXT_PUBLIC_APE_TASKS_API_ENDPOINT,
}

/**
 * The base URL of an API. Pass it to toto-react's TotoAPI as its endpoint resolver.
 *
 * @param {string} api - The name of the API.
 *
 * @returns {string | undefined} The base URL, or undefined if the environment does not set it.
 */
export function endpoint(api: string): string | undefined {

    return ENDPOINTS[api as ApiName]
}
