import { ListItem } from 'toto-design'
import { ApeTask } from '../../apetasks/ApeTask'
import { durationOf, formatClock, formatDuration, rowTitle, startOf, statusOf } from '../../apetasks/taskPresentation'
import { StatusCircle } from './StatusCircle'

/** One task of the Today panel: status circle, "repo #issue: title", and "agent · start time · duration". It looks clickable but does nothing yet. */
export function TaskRow({ task, now }: { task: ApeTask, now: Date }) {

    const subtitle = `${task.agentType} · ${formatClock(startOf(task))} · ${formatDuration(durationOf(task, now))}`

    return <ListItem leading={<StatusCircle status={statusOf(task)} />} title={rowTitle(task)} subtitle={subtitle} onClick={() => {}} />
}
