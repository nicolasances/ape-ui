import { Button, Icon, Stack } from 'toto-design'
import type { AuthenticatedUser } from '../../auth'
import { UserAvatar } from './UserAvatar'

interface UserPopoverProps {
    user: AuthenticatedUser     // The signed-in user.
    onSignOut: () => void       // Signs the user out.
}

/**
 * The account popover: a large avatar, who is signed in, and the Log off button.
 * It is placed by its parent, above the user button.
 */
export function UserPopover({ user, onSignOut }: UserPopoverProps) {

    return (
        <div role="dialog" aria-label="Account" className="absolute bottom-full left-0 right-0 mb-2 rounded-2xl bg-surface-raised p-4 shadow-lg z-modal">
            <Stack gap="3">
                <UserAvatar name={user.name} picture={user.picture} size="l" />
                <Stack gap="0-5">
                    <span className="text-xs text-secondary">Logged in as</span>
                    <span className="text-base font-semibold text-primary break-words">{user.name}</span>
                    <span className="text-sm text-secondary break-all">{user.email}</span>
                </Stack>
                <Button label="Log off" icon={<Icon src="/icons/logout.svg" />} variant="filled" onClick={onSignOut} />
            </Stack>
        </div>
    )
}
