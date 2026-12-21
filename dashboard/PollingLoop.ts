/** What the loop needs from the page. A test seam: the default is the browser. */
export interface PollingEnvironment {
    isVisible(): boolean                                                // Whether the tab is visible.
    setInterval(callback: () => void, ms: number): number               // Starts a repeating timer.
    clearInterval(timer: number): void                                  // Stops a repeating timer.
    listenToVisibility(callback: () => void): () => void                // Calls back when the tab is shown or hidden. Returns the function that stops listening.
}

/** The page of the browser. */
const BROWSER: PollingEnvironment = {
    isVisible: () => document.visibilityState === 'visible',
    setInterval: (callback, ms) => window.setInterval(callback, ms),
    clearInterval: timer => window.clearInterval(timer),
    listenToVisibility: callback => {

        document.addEventListener('visibilitychange', callback)

        return () => document.removeEventListener('visibilitychange', callback)
    },
}

/**
 * Runs a task right away and then at a fixed interval, only while the tab is visible.
 *
 * - Polls right away when started on a visible tab, and when the tab becomes visible again.
 * - Does not poll while the tab is hidden.
 * - Only one poll at a time: a poll is skipped if the previous one has not finished.
 */
export class PollingLoop {

    private timer: number | undefined
    private stopListening: (() => void) | undefined
    private polling = false

    /**
     * @param {() => Promise<void>} task - What to run at each poll. It handles its own errors.
     * @param {number} intervalMs - Time between polls.
     * @param {PollingEnvironment} page - Test seam only. Defaults to the browser.
     */
    constructor(private readonly task: () => Promise<void>, private readonly intervalMs: number, private readonly page: PollingEnvironment = BROWSER) {}

    /** Starts polling. */
    start(): void {

        this.stopListening = this.page.listenToVisibility(() => this.onVisibilityChange())

        if (this.page.isVisible()) this.startTimer()
    }

    /** Stops polling and listening to the tab. */
    stop(): void {

        this.stopTimer()
        this.stopListening?.()
        this.stopListening = undefined
    }

    /** Polls now, unless a poll is already running. */
    pollNow(): void {

        if (this.polling) return

        this.polling = true

        this.task()
            .catch(() => {})
            .finally(() => { this.polling = false })
    }

    /** Polls right away and every interval from now. */
    private startTimer(): void {

        this.stopTimer()
        this.pollNow()
        this.timer = this.page.setInterval(() => { if (this.page.isVisible()) this.pollNow() }, this.intervalMs)
    }

    /** Stops the repeating timer. */
    private stopTimer(): void {

        if (this.timer !== undefined) this.page.clearInterval(this.timer)

        this.timer = undefined
    }

    /** Pauses when the tab is hidden and polls right away when it is shown. */
    private onVisibilityChange(): void {

        if (this.page.isVisible()) this.startTimer()
        else this.stopTimer()
    }
}
