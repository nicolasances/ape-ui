/** What the search shows. */
export type SearchState<T> =
    | { phase: 'idle' }                     // Too little typed: nothing to show.
    | { phase: 'loading' }                  // Waiting for the typing to pause, or for the answer.
    | { phase: 'ready', results: T[] }      // The answer to the latest text.
    | { phase: 'error' }                    // The search for the latest text failed.

/** Time the typing must pause before a search starts. */
export const SEARCH_DELAY_MS = 300

/** The least characters (after trimming) that start a search. */
export const SEARCH_MIN_LENGTH = 2

/**
 * Searches as the user types: only once the typing has paused, only from a minimum length, and only the answer to the latest text is ever reported.
 *
 * Each `type` and `reset` starts a new generation. A search that answers (or fails) after a newer generation started is dropped, so an older answer arriving last never replaces a newer one.
 */
export class DebouncedSearch<T> {

    private generation = 0
    private timer: ReturnType<typeof setTimeout> | undefined

    /**
     * @param {(text: string) => Promise<T[]>} search - Does the search for a text.
     * @param {(state: SearchState<T>) => void} onChange - Called with every new state.
     * @param {number} delayMs - How long the typing must pause. Defaults to 300 ms.
     */
    constructor(private readonly search: (text: string) => Promise<T[]>, private readonly onChange: (state: SearchState<T>) => void, private readonly delayMs: number = SEARCH_DELAY_MS) { }

    /**
     * The user typed. Any search still waiting or running for an older text is dropped.
     *
     * @param {string} text - The whole text of the field.
     */
    type(text: string): void {

        const wanted = text.trim()
        const generation = this.startGeneration()

        if (wanted.length < SEARCH_MIN_LENGTH) return this.onChange({ phase: 'idle' })

        this.onChange({ phase: 'loading' })
        this.timer = setTimeout(() => this.run(wanted, generation), this.delayMs)
    }

    /** Forgets the text: drops what is waiting or running and goes back to idle. */
    reset(): void {

        this.startGeneration()
        this.onChange({ phase: 'idle' })
    }

    /** Drops what is waiting or running, without reporting. For when the owner goes away. */
    dispose(): void {

        this.startGeneration()
    }

    /** @returns {number} The new generation: the only one whose answer is still reported. */
    private startGeneration(): number {

        clearTimeout(this.timer)

        return ++this.generation
    }

    /** Runs the search and reports its answer, unless a newer generation started meanwhile. */
    private async run(text: string, generation: number): Promise<void> {

        try {
            const results = await this.search(text)

            if (generation === this.generation) this.onChange({ phase: 'ready', results })
        }
        catch {
            if (generation === this.generation) this.onChange({ phase: 'error' })
        }
    }
}
