/** Where the flag lives. sessionStorage: it survives the navigation to the dashboard, and is gone with the tab. */
const KEY = 'ape.taskStarted'

/** The part of the Storage API the flag uses. */
export interface FlagStorage {
    getItem(key: string): string | null
    setItem(key: string, value: string): void
    removeItem(key: string): void
}

/**
 * Remembers that a task was just started, so the dashboard shows "Task started" once when the user lands on it.
 *
 * @param {FlagStorage} storage - Test seam only. Defaults to the browser's sessionStorage.
 */
export function markTaskStarted(storage: FlagStorage = sessionStorage): void {

    storage.setItem(KEY, '1')
}

/**
 * Reads the flag and clears it, so a reload or a later visit does not show the notice again.
 *
 * @param {FlagStorage} storage - Test seam only. Defaults to the browser's sessionStorage.
 *
 * @returns {boolean} Whether a task was started since the last call.
 */
export function consumeTaskStarted(storage: FlagStorage = sessionStorage): boolean {

    const started = storage.getItem(KEY) !== null

    storage.removeItem(KEY)

    return started
}
