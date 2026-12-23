import { GitHubRepo } from './GitHubRepo'

/** An open issue, as ape-tasks `GET /github/issues` and `/github/repos/{name}/issues` return it. */
export interface GitHubIssue {
    number: number              // The number of the issue in its repository.
    title: string               // The title of the issue.
    webURL: string              // The address of the issue on GitHub.
    createdAt: string           // ISO instant at which the issue was created.
    author: string              // The GitHub login of whoever created the issue.
    repo: GitHubRepo            // The repository the issue belongs to.
    isPullRequest: boolean      // Whether GitHub says this is a pull request. Pull requests are never shown.
}
