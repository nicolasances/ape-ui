import { Card, CardHeader, Icon, List, ListItem, Skeleton } from 'toto-design'
import { GitHubIssue } from '../../github/GitHubIssue'
import { formatAge } from '../../github/formatAge'
import { IssueGroup, issueCount } from './groupIssues'
import { formatIssueRef, issueRefOf } from './issueRef'

/** One card per repo: the repo icon and name, "· N issues", a link to the repo on GitHub, and one row per issue, clickable when `onPick` is given (`#number`, the title on 2 lines at most, the age). On phones the age moves under the title. */
export function IssueGroupCard({ group, now, onPick }: { group: IssueGroup, now: Date, onPick?: (issue: GitHubIssue) => void }) {

    const { repo, issues } = group

    return (
        <Card variant='raised' style='compressed'>
            <CardHeader band as="h3" title={`${repo.name}`} icon={<Icon src="/icons/repo.svg" size="s" />}
                trailing={<a href={repo.webURL} target="_blank" rel="noopener noreferrer" aria-label={`${repo.name} on GitHub`}><Icon src="/icons/open-in-new.svg" size="s" /></a>} />
            <List dividers>
                {issues.map(issue => <IssueRow key={issue.webURL} issue={issue} now={now} onPick={onPick} />)}
            </List>
        </Card>
    )
}

/** One issue row. The age is on the right from tablet up, and under the title on phones. ListItem's own title is one line only, so the issue title goes in its free content (2 lines at most), and the title prop stays empty. */
function IssueRow({ issue, now, onPick }: { issue: GitHubIssue, now: Date, onPick?: (issue: GitHubIssue) => void }) {

    const age = formatAge(issue.createdAt, now)

    return (
        <ListItem title="" onClick={onPick && (() => onPick(issue))}
            leading={<span className="text-base text-secondary">#{issue.number}</span>}
            trailing={<span className="hidden text-sm text-secondary shrink-0 md:inline">{age}</span>}>
            <p data-issue-ref={formatIssueRef(issueRefOf(issue))} className="text-base text-primary line-clamp-2">{issue.title}</p>
            <p className="text-sm text-secondary md:hidden">{age}</p>
        </ListItem>
    )
}

/** Two placeholder cards, each with a header line and the three placeholder rows of a loading List,, shown while the issues load. */
export function IssueGroupPlaceholders() {

    return (
        <>
            {[0, 1].map(card => (
                <Card key={card}>
                    <Skeleton shape="line" className="h-4 w-1/3" />
                    <List loading loadingLabel="Loading the issues" />
                </Card>
            ))}
        </>
    )
}
