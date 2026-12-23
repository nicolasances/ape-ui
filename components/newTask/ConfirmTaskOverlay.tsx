'use client'

import { KeyboardEvent, useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { GitHubIssue } from '../../github/GitHubIssue'
import { ConfirmTaskDialog } from './ConfirmTaskDialog'
import { FOCUSABLE, nextFocusIndex } from './focusTrap'

// toto-design candidate: toto-design has no dialog or modal (F02 TD6). This one is generic apart from its content, which is ConfirmTaskDialog.

/**
 * The confirmation overlay: a backdrop over the whole screen (the menu included) with the dialog centered on it.
 *
 * - Escape, Cancel and a click on the backdrop call `onClose`. Confirming (button or Enter) calls `onClose` too: nothing else happens yet, the task is not started.
 * - Focus starts on "Start coding task", stays inside while the overlay is open, and goes back to what had it (the clicked issue) when it closes.
 */
export function ConfirmTaskOverlay({ issue, onClose }: { issue: GitHubIssue, onClose: () => void }) {

    const backdropRef = useRef<HTMLDivElement>(null)

    useEffect(() => {

        const before = document.activeElement as HTMLElement | null

        focusablesIn(backdropRef.current).at(-1)?.focus()

        return () => before?.focus()
    }, [])

    const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {

        if (event.key === 'Escape') return onClose()
        if (event.key !== 'Tab') return

        const focusables = focusablesIn(backdropRef.current)
        const index = nextFocusIndex(focusables.indexOf(document.activeElement as HTMLElement), focusables.length, event.shiftKey)

        event.preventDefault()
        focusables[index]?.focus()
    }

    return createPortal(
        <div ref={backdropRef} role="dialog" aria-modal="true" aria-labelledby="confirm-task-title" className="fixed inset-0 z-overlay flex items-center justify-center p-4" style={{backgroundColor: "rgba(0,0,0,0.82)"}} onKeyDown={onKeyDown} onClick={event => { if (event.target === event.currentTarget) onClose() }}>
            <div className="w-full max-w-md">
                <ConfirmTaskDialog issue={issue} onCancel={onClose} onConfirm={onClose} />
            </div>
        </div>,
        document.body,
    )
}

/** @returns {HTMLElement[]} What the keyboard can reach inside the container, in tab order. */
function focusablesIn(container: HTMLElement | null): HTMLElement[] {

    return Array.from(container?.querySelectorAll<HTMLElement>(FOCUSABLE) ?? [])
}
