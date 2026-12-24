import { GitHubIssue } from '../../github/GitHubIssue'

/** Which issue is picked: the repo it belongs to and its number. */
export interface IssueRef {
    repoName: string        // The name of the repo the issue belongs to, e.g. "ape-ui".
    number: number          // The number of the issue in that repo.
}

/**
 * @param {GitHubIssue} issue - An issue.
 *
 * @returns {IssueRef} Its reference.
 */
export function issueRefOf(issue: GitHubIssue): IssueRef {

    return { repoName: issue.repo.name, number: issue.number }
}

/**
 * The reference of an issue as it is written in the URL.
 *
 * @param {IssueRef} ref - The reference.
 *
 * @returns {string} "<repo>/<number>", e.g. "ape-ui/8".
 */
export function formatIssueRef(ref: IssueRef): string {

    return `${ref.repoName}/${ref.number}`
}

/**
 * Reads the reference of an issue from the URL.
 *
 * @param {string | null | undefined} text - The value of `?issue=`, e.g. "ape-ui/8".
 *
 * @returns {IssueRef | undefined} The reference, or undefined when there is none or it is not "<repo>/<number>".
 */
export function parseIssueRef(text: string | null | undefined): IssueRef | undefined {

    const match = text?.match(/^([^/]+)\/(\d+)$/)

    if (!match) return undefined

    return { repoName: match[1], number: Number(match[2]) }
}

/**
 * @param {GitHubIssue[]} issues - The issues of a repo, or the latest ones.
 * @param {IssueRef} ref - The issue to find.
 *
 * @returns {GitHubIssue | undefined} The issue with that repo and number, or undefined when it is not among them.
 */
export function findIssue(issues: GitHubIssue[], ref: IssueRef): GitHubIssue | undefined {

    return issues.find(issue => issue.repo.name === ref.repoName && issue.number === ref.number)
}
