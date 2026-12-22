'use client'

import { useState } from 'react'

// toto-design candidate: a round user avatar (picture with initial fallback) is generic, any Toto app with a signed-in user can use it.

export type UserAvatarSize = 'm' | 'l'

interface UserAvatarProps {
    name: string                // The user's name: its first letter is shown when there is no picture.
    picture?: string            // URL of the profile picture, if any.
    size?: UserAvatarSize       // 'm' next to a label, 'l' in the popover. Default 'm'.
}

const SIZE_CLASS: Record<UserAvatarSize, string> = { m: 'h-8 w-8 text-sm', l: 'h-12 w-12 text-xl' }

/**
 * The first letter of a name, upper case, or '?' when the name is empty.
 *
 * @param {string} name - The user's name.
 *
 * @returns {string} The initial.
 */
export function initialOf(name: string): string {

    const first = name.trim().charAt(0)

    return first ? first.toUpperCase() : '?'
}

/**
 * A round avatar with the user's profile picture, ringed with the highlight color.
 * Without a picture, or when it fails to load, it shows the user's initial.
 */
export function UserAvatar({ name, picture, size = 'm' }: UserAvatarProps) {

    const [failedPicture, setFailedPicture] = useState<string | undefined>(undefined)

    const showPicture = !!picture && picture !== failedPicture

    return (
        <span className={`inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-highlight bg-surface-accent font-semibold text-on-accent ${SIZE_CLASS[size]}`}>
            {showPicture
                ? <img src={picture} alt="" referrerPolicy="no-referrer" className="h-full w-full object-cover" onError={() => setFailedPicture(picture)} />
                : <span aria-hidden="true">{initialOf(name)}</span>}
        </span>
    )
}
