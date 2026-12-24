/** The attributes of one result in the listbox. */
export interface OptionAttributes {
    id: string
    role: 'option'
    'aria-selected': boolean
}

/** @returns {string} The id of the option at `index` in the list `listId`. */
function optionId(listId: string, index: number): string {

    return `${listId}-option-${index}`
}

/**
 * The attributes of a result: its id (so the field can point to it), the option role, and whether it is the active one.
 *
 * @param {string} listId - The id of the list.
 * @param {number} index - The position of the result.
 * @param {number} activeIndex - The active result, or -1 if none.
 *
 * @returns {OptionAttributes} The attributes.
 */
export function optionAttributes(listId: string, index: number, activeIndex: number): OptionAttributes {

    return { id: optionId(listId, index), role: 'option', 'aria-selected': index === activeIndex }
}

/** @returns {string | undefined} The id for the field's `aria-activedescendant`, or undefined if no result is active. */
export function activeOptionId(listId: string, activeIndex: number): string | undefined {

    return activeIndex >= 0 ? optionId(listId, activeIndex) : undefined
}
