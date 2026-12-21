import { TaskStatusKind } from '../../apetasks/taskPresentation'

/** The text alternative of each status. */
const LABELS: Record<TaskStatusKind, string> = { running: 'Running', completed: 'Completed', errored: 'Errored' }

/**
 * A small circle that shows how a task is: blinking lime while running, green when completed, red when errored.
 * The styles are in globals.css (`.status-circle`) and use toto-design tokens only. With reduced motion the running circle does not blink.
 *
 * toto-design candidate: a status indicator is generic, and toto-design has none.
 */
export function StatusCircle({ status }: { status: TaskStatusKind }) {

    return <span role="img" aria-label={LABELS[status]} className={`status-circle status-circle--${status} h-3 w-3`} />
}
