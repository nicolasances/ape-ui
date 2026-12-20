'use client'

import { Button, Card, Row, Stack } from 'toto-design'
import { useAuth } from '../../auth'

/**
 * The signed-in user's name and email, and the button to sign out.
 */
export function AccountCard() {

    const { user, signOut } = useAuth()

    return (
        <Card>
            <Row justify="between" wrap>
                <Stack gap="1">
                    <span className="text-base font-semibold text-primary">{user?.name}</span>
                    <span className="text-sm text-secondary">{user?.email}</span>
                </Stack>
                <Button label="Sign out" variant="ghost" onClick={signOut} />
            </Row>
        </Card>
    )
}
