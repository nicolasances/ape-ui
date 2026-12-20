import { Card, CardHeader, Screen, Stack } from 'toto-design'
import { APP_NAME } from '../config/app'

/**
 * The home page. A placeholder: replace it with the first screen of the app.
 */
export default function HomePage() {

    return (
        <Screen>
            <Stack gap="6">
                <h1 className="text-3xl font-bold text-primary">{APP_NAME}</h1>
                <Card>
                    <Stack gap="2">
                        <CardHeader title="Start here" />
                        <p className="text-base text-primary">This is the home page. Replace this card with the first screen of your app.</p>
                        <p className="text-sm text-secondary">Add a page under app/ and its item in nav/appNav.ts. CLAUDE.md explains how screens are built.</p>
                    </Stack>
                </Card>
            </Stack>
        </Screen>
    )
}
