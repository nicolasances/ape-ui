/** The selector of what the keyboard can reach. */
export const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'

/**
 * Where Tab goes inside a trapped area: to the next focusable element, and from the last back to the first (Shift+Tab: the other way).
 *
 * @param {number} current - The index of the focused element, or -1 if focus is outside the area.
 * @param {number} count - How many focusable elements the area has.
 * @param {boolean} backwards - Whether Shift is held.
 *
 * @returns {number} The index to focus, or -1 if there is nothing to focus.
 */
export function nextFocusIndex(current: number, count: number, backwards: boolean): number {

    if (count === 0) return -1
    if (current < 0) return backwards ? count - 1 : 0

    return backwards ? (current - 1 + count) % count : (current + 1) % count
}
