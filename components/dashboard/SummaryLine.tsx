import { Button, Icon, Row, Skeleton } from 'toto-design'

/** The running count and the "New task" button, on one line. Without a count it shows a placeholder, or nothing if the first load `failed`. "New task" calls `onNewTask`. */
export function SummaryLine({ runningCount, failed = false, onNewTask }: { runningCount: number | undefined, failed?: boolean, onNewTask: () => void }) {

    return (
        <Row justify="between" gap="3">
            <RunningCount runningCount={runningCount} failed={failed} />
            <Button label="New task" icon={<Icon src="/icons/plus.svg" />} className="shrink-0" onClick={onNewTask} />
        </Row>
    )
}

/** "3 agents running" with a large number, "1 agent running", or "No agents running". */
function RunningCount({ runningCount, failed }: { runningCount: number | undefined, failed: boolean }) {

    if (runningCount === undefined && failed) return null

    if (runningCount === undefined) return <div aria-busy="true" aria-label="Loading the running agents"><Skeleton className="h-8 w-40" /></div>

    if (runningCount === 0) return <p className="text-2xl text-primary">No agents running</p>

    return (
        <Row gap="0" align="end">
            <div className="text-lg font-bold text-highlight bg-surface-accent px-3 py-1 rounded-tl-2xl rounded-bl-2xl">{runningCount}</div>
            <div className="text-lg  text-primary bg-surface-raised px-3 py-1 rounded-tr-2xl rounded-br-2xl">{runningCount === 1 ? 'agent running' : 'agents running'}</div>
        </Row>
    )
}
