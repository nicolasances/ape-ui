/** A piece of a repo name: the part that matches the typed text, or the rest. */
export interface NamePart {
    text: string
    matched: boolean
}

/**
 * Splits a repo name around the typed text, so the match can be shown in a different weight.
 *
 * Rules:
 * - The match ignores upper and lower case, can be anywhere in the name, and is the first one. The parts keep the case of the name.
 * - If the typed text is empty or not in the name, the whole name is one unmatched part.
 *
 * @param {string} name - The repo name.
 * @param {string} typed - The text typed in the search field.
 *
 * @returns {NamePart[]} The parts, in order, without empty ones.
 */
export function splitName(name: string, typed: string): NamePart[] {

    const start = typed === '' ? -1 : name.toLowerCase().indexOf(typed.toLowerCase())

    if (start < 0) return [{ text: name, matched: false }]

    const end = start + typed.length
    const parts = [{ text: name.slice(0, start), matched: false }, { text: name.slice(start, end), matched: true }, { text: name.slice(end), matched: false }]

    return parts.filter(part => part.text !== '')
}
