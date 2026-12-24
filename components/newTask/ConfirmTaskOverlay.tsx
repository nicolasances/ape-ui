'use client'

import { useRouter } from 'next/navigation'
import { KeyboardEvent, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { ApeTasksAPI } from '../../apetasks/ApeTasksAPI'
import { markTaskStarted } from '../../dashboard/taskStartedNotice'
import { GitHubIssue } from '../../github/GitHubIssue'
import { ConfirmTaskDialog } from './ConfirmTaskDialog'
import { FOCUSABLE, nextFocusIndex } from './focusTrap'
import { StartTaskFlow, StartTaskState } from './StartTaskFlow'

// toto-design candidate: toto-design has no dialog or modal (F02 TD6). This one is generic apart from its content, which is ConfirmTaskDialog.

/**
 * The confirmation overlay: a backdrop over the whole screen (the menu included) with the dialog centered on it.
 *
 * - Escape, Cancel and a click on the backdrop call `onClose`, except while the task is being started: the request cannot be undone, so they do nothing until ape-tasks answers.
 * - Confirming (button or Enter) starts the task through ape-tasks (see StartTaskFlow) and, once started, goes to the dashboard, which tells the user.
 * - If starting fails the overlay stays open, with the reason and "Try again".
 * - Focus starts on "Start coding task", stays inside while the overlay is open, and goes back to what had it (the clicked issue) when it closes.
 */
export function ConfirmTaskOverlay({ issue, onClose }: { issue: GitHubIssue, onClose: () => void }) {

    const router = useRouter()
    const backdropRef = useRef<HTMLDivElement>(null)
    const [state, setState] = useState<StartTaskState>({ phase: 'idle' })
    const [flow] = useState(() => new StartTaskFlow(new ApeTasksAPI(), () => { markTaskStarted(); router.push('/') }, setState))

    useEffect(() => {

        const before = document.activeElement as HTMLElement | null

        focusablesIn(backdropRef.current).at(-1)?.focus()

        return () => before?.focus()
    }, [])

    const close = () => { if (flow.canClose) onClose() }

    const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {

        if (event.key === 'Escape') return close()
        if (event.key !== 'Tab') return

        const focusables = focusablesIn(backdropRef.current)
        const index = nextFocusIndex(focusables.indexOf(document.activeElement as HTMLElement), focusables.length, event.shiftKey)

        event.preventDefault()
        focusables[index]?.focus()
    }

    return createPortal(
        <div ref={backdropRef} role="dialog" aria-modal="true" aria-labelledby="confirm-task-title" className="fixed inset-0 z-overlay flex items-center justify-center p-4" style={{backgroundColor: "rgba(0,0,0,0.82)"}} onKeyDown={onKeyDown} onClick={event => { if (event.target === event.currentTarget) close() }}>
            <div className="w-full max-w-md">
                <ConfirmTaskDialog issue={issue} starting={state.phase === 'starting'} errorMessage={state.phase === 'failed' ? state.message : undefined} onCancel={close} onConfirm={baseBranch => flow.confirm(issue, baseBranch)} />
            </div>
        </div>,
        document.body,
    )
}

/** @returns {HTMLElement[]} What the keyboard can reach inside the container, in tab order. */
function focusablesIn(container: HTMLElement | null): HTMLElement[] {

    return Array.from(container?.querySelectorAll<HTMLElement>(FOCUSABLE) ?? [])
}
