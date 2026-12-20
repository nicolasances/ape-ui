import { Card, Row, Screen, Section, Stack } from 'toto-design'
import { APP_NAME, APP_VERSION } from '../../config/app'
import { AccountCard } from './AccountCard'

export const metadata = { title: `Settings - ${APP_NAME}` }

/**
 * The Settings page: the signed-in user with sign-out, and information about the app.
 */
export default function SettingsPage() {

    return (
        <Screen>
            <Stack gap="6">
                <h1 className="text-3xl font-bold text-primary">Settings</h1>
                <Section title="Account">
                    <AccountCard />
                </Section>
                <Section title="About">
                    <Card>
                        <Row justify="between">
                            <span className="text-base text-primary">{APP_NAME}</span>
                            <span className="text-sm text-secondary">Version {APP_VERSION}</span>
                        </Row>
                    </Card>
                </Section>
            </Stack>
        </Screen>
    )
}
