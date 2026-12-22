'use client'

import { RefObject, useEffect } from 'react'

/**
 * Whether a keyboard key closes the popover.
 *
 * @param {string} key - The `KeyboardEvent.key`.
 *
 * @returns {boolean} True for Escape.
 */
export function isDismissKey(key: string): boolean {

    return key === 'Escape'
}

/**
 * Calls `onDismiss` when, while `active`, the user presses Esc or clicks/taps outside `containerRef`.
 * Esc is also stopped from reaching an enclosing overlay, so it closes only the popover.
 *
 * @param {RefObject<HTMLElement | null>} containerRef - The element that holds the button and the popover.
 * @param {boolean} active - Whether the popover is open.
 * @param {() => void} onDismiss - Closes the popover.
 */
export function useDismiss(containerRef: RefObject<HTMLElement | null>, active: boolean, onDismiss: () => void) {

    useEffect(() => {

        if (!active) return

        const onPointerDown = (event: PointerEvent) => {

            if (containerRef.current && !containerRef.current.contains(event.target as Node)) onDismiss()
        }

        const onKeyDown = (event: KeyboardEvent) => {

            if (!isDismissKey(event.key)) return

            event.preventDefault()
            event.stopPropagation()
            onDismiss()
        }

        document.addEventListener('pointerdown', onPointerDown)
        document.addEventListener('keydown', onKeyDown, true)

        return () => {

            document.removeEventListener('pointerdown', onPointerDown)
            document.removeEventListener('keydown', onKeyDown, true)
        }
    }, [containerRef, active, onDismiss])
}
