import { Icon, Row } from 'toto-design'

// toto-design candidate: a short-lived status message is generic (a toast). toto-design has none yet.

/** "Task started", announced to screen readers. The live region is always rendered, so the text is announced when it appears. */
export function TaskStartedNotice({ visible }: { visible: boolean }) {

    return (
        <div role="status" aria-live="polite">
            {visible && (
                <Row gap="2" align="center" className="text-base text-primary bg-surface-raised px-4 py-2 rounded-full w-fit">
                    <Icon src="/icons/check.svg" size="s" />
                    <span>Task started</span>
                </Row>
            )}
        </div>
    )
}
