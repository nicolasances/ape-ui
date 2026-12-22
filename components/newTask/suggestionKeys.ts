/** What a key does in the list of suggestions. */
export type SuggestionKeyAction =
    | { kind: 'move', activeIndex: number }     // Up or Down: the new active suggestion.
    | { kind: 'select' }                        // Enter on an active suggestion.
    | { kind: 'close' }                         // Escape.

/**
 * Decides what a key does while the suggestions are open.
 *
 * Rules:
 * - Down goes to the next suggestion and wraps to the first. Up goes to the previous and wraps to the last. From no active suggestion, Down goes to the first and Up to the last.
 * - Enter selects only when a suggestion is active.
 * - Escape closes.
 *
 * @param {string} key - The `key` of the keyboard event.
 * @param {number} activeIndex - The active suggestion, or -1 if none.
 * @param {number} count - How many suggestions there are.
 *
 * @returns {SuggestionKeyAction | undefined} The action, or undefined if the key does nothing here.
 */
export function suggestionKeyAction(key: string, activeIndex: number, count: number): SuggestionKeyAction | undefined {

    if (key === 'Escape') return { kind: 'close' }
    if (key === 'Enter') return activeIndex >= 0 && activeIndex < count ? { kind: 'select' } : undefined

    if (count === 0) return undefined
    if (key === 'ArrowDown') return { kind: 'move', activeIndex: (activeIndex + 1) % count }
    if (key === 'ArrowUp') return { kind: 'move', activeIndex: activeIndex <= 0 ? count - 1 : activeIndex - 1 }

    return undefined
}
