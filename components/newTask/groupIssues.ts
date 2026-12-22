import { GitHubIssue } from '../../github/GitHubIssue'
import { GitHubRepo } from '../../github/GitHubRepo'

/** The issues of one repo, as one card shows them. */
export interface IssueGroup {
    repo: GitHubRepo            // The repo of the group.
    issues: GitHubIssue[]       // Its issues, newest first.
}

/**
 * Lays issues out by repo. It never adds, drops or changes an issue.
 *
 * Rules:
 * - One group per repo (by name).
 * - Issues are newest first inside a group.
 * - Groups are ordered by their newest issue, newest first.
 *
 * @param {GitHubIssue[]} issues - The issues to show, in any order.
 *
 * @returns {IssueGroup[]} The groups.
 */
export function groupIssuesByRepo(issues: GitHubIssue[]): IssueGroup[] {

    const byRepo = new Map<string, IssueGroup>()

    for (const issue of newestFirst(issues)) {

        const group = byRepo.get(issue.repo.name) ?? { repo: issue.repo, issues: [] }

        group.issues.push(issue)
        byRepo.set(issue.repo.name, group)
    }

    return [...byRepo.values()]
}

/**
 * Sorts issues newest first, without touching the original list. The sort is stable, so equal dates keep their order.
 *
 * @param {GitHubIssue[]} issues - The issues.
 *
 * @returns {GitHubIssue[]} A sorted copy.
 */
function newestFirst(issues: GitHubIssue[]): GitHubIssue[] {

    return [...issues].sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt))
}

/**
 * The count as the page words it: "1 issue", "3 issues".
 *
 * @param {number} count - How many issues.
 *
 * @returns {string} The count with its noun.
 */
export function issueCount(count: number): string {

    return count === 1 ? '1 issue' : `${count} issues`
}
