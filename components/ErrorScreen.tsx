import { Button, Screen, Stack } from 'toto-design'

/**
 * What the user sees when a page fails: a short message and a button to try again. Shared by app/error.tsx and app/global-error.tsx.
 */
export function ErrorScreen({ onRetry }: { onRetry: () => void }) {

    return (
        <Screen>
            <Stack gap="4" align="start">
                <h1 className="text-3xl font-bold text-primary">Something went wrong</h1>
                <p className="text-base text-primary">The page could not be shown. Try again, and if it keeps failing, reload the app.</p>
                <Button label="Try again" onClick={onRetry} />
            </Stack>
        </Screen>
    )
}
