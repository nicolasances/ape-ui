'use client'

import { useCallback, useRef, useState } from 'react'
import { useAuth } from '../../auth'
import { UserAvatar } from './UserAvatar'
import { UserPopover } from './UserPopover'
import { useDismiss } from './useDismiss'

// toto-design candidate: a user button with an account popover is generic, any Toto app with sign-in can use it.

/**
 * The signed-in user at the bottom of the side menu: avatar, "Logged in as" and the name.
 * It opens the account popover above it, with sign-out. Shows nothing when nobody is signed in.
 */
export function UserButton() {

    const { user, signOut } = useAuth()
    const [open, setOpen] = useState(false)
    const containerRef = useRef<HTMLDivElement>(null)
    const close = useCallback(() => setOpen(false), [])

    useDismiss(containerRef, open, close)

    if (!user) return null

    return (
        <div ref={containerRef} className="relative">
            {open && <UserPopover user={user} onSignOut={signOut} />}
            <button type="button" aria-haspopup="dialog" aria-expanded={open} onClick={() => setOpen(!open)} className={`flex w-full items-center gap-3 rounded-2xl border bg-surface-transparent p-2 text-left text-on-accent ${open ? 'border-highlight' : 'border-on-accent'}`}>
                <UserAvatar name={user.name} picture={user.picture} />
                <span className="flex min-w-0 flex-col">
                    <span className="text-xs text-on-sidebar-dim">Logged in as</span>
                    <span className="truncate text-sm font-semibold">{user.name}</span>
                </span>
            </button>
        </div>
    )
}
