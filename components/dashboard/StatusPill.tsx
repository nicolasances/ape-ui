import { TaskStatusKind } from '../../apetasks/taskPresentation'

/** The text of each status, which is also its text alternative. */
const LABELS: Record<TaskStatusKind, string> = { running: 'Running', completed: 'Completed', errored: 'Errored' }

/**
 * A pill with a dot and the status: lime while running (only its dot blinks), green when completed, red when errored.
 * The styles are in globals.css (`.status-pill`) and use toto-design tokens only. With reduced motion the dot does not blink.
 *
 * toto-design candidate: a status indicator is generic, and toto-design has none.
 */
export function StatusPill({ status }: { status: TaskStatusKind }) {

    return (
        <span className={`status-pill status-pill--${status} text-sm font-medium`}>
            <span aria-hidden="true" className="status-pill__dot" />
            {LABELS[status]}
        </span>
    )
}
