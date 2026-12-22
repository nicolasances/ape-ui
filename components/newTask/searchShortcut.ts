'use client'

import { RefObject, useEffect } from 'react'

/** The part of a keyboard event the shortcut looks at. */
export interface ShortcutKey {
    key: string                 // The key pressed.
    ctrlKey: boolean            // Whether Ctrl is held.
    metaKey: boolean            // Whether Cmd / Windows is held.
    altKey: boolean             // Whether Alt is held.
    targetTag: string           // The tag name of the element that has the focus, in upper case.
    targetEditable: boolean     // Whether that element is a rich-text editing area (contenteditable).
}

/** The elements in which "/" is text, not a shortcut. */
const TYPING_TAGS = ['INPUT', 'TEXTAREA', 'SELECT']

/**
 * Whether a key press is the "/" shortcut that focuses the repository search.
 *
 * Rules:
 * - Only "/" alone counts: with Ctrl, Cmd or Alt it is left to the browser.
 * - Not while typing in a field (input, textarea, select, contenteditable).
 * - Not while the confirmation overlay is open.
 *
 * @param {ShortcutKey} press - The key press.
 * @param {boolean} overlayOpen - Whether the confirmation overlay is open.
 *
 * @returns {boolean} True when the search should take the focus.
 */
export function isSearchShortcut(press: ShortcutKey, overlayOpen: boolean): boolean {

    if (overlayOpen || press.key !== '/') return false
    if (press.ctrlKey || press.metaKey || press.altKey) return false

    return !TYPING_TAGS.includes(press.targetTag) && !press.targetEditable
}

/**
 * Focuses the element of `inputRef` when "/" is pressed anywhere on the page (see `isSearchShortcut`).
 *
 * @param {RefObject<HTMLInputElement | null>} inputRef - The search field.
 * @param {boolean} overlayOpen - Whether the confirmation overlay is open: the shortcut is off then.
 */
export function useSearchShortcut(inputRef: RefObject<HTMLInputElement | null>, overlayOpen: boolean) {

    useEffect(() => {

        const onKeyDown = (event: KeyboardEvent) => {

            const target = event.target instanceof HTMLElement ? event.target : undefined
            const press = { key: event.key, ctrlKey: event.ctrlKey, metaKey: event.metaKey, altKey: event.altKey, targetTag: target?.tagName ?? '', targetEditable: target?.isContentEditable ?? false }

            if (!isSearchShortcut(press, overlayOpen)) return

            event.preventDefault()
            inputRef.current?.focus()
        }

        document.addEventListener('keydown', onKeyDown)

        return () => document.removeEventListener('keydown', onKeyDown)
    }, [inputRef, overlayOpen])
}
