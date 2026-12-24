import { GitHubIssue } from '../../github/GitHubIssue'

/** The path of the New coding task page. */
export const NEW_TASK_PATH = '/tasks/new'

/**
 * The path of the page with a repo selected and, on the confirm step, an issue picked, so reload and the browser back button keep both.
 *
 * @param {string} repoName - The name of the selected repo, or undefined for no selection.
 * @param {GitHubIssue} issue - The picked issue, or undefined for the list.
 *
 * @returns {string} "/tasks/new", "/tasks/new?repo=ape-tasks", "/tasks/new?issue=ape-ui/8" or "/tasks/new?repo=ape-ui&issue=ape-ui/8".
 */
export function newTaskPath(repoName?: string, issue?: GitHubIssue): string {

    const params: string[] = []

    if (repoName) params.push(`repo=${encodeURIComponent(repoName)}`)
    if (issue) params.push(`issue=${encodeURIComponent(issue.repo.name)}/${issue.number}`)

    const query = params.join('&')

    return query ? `${NEW_TASK_PATH}?${query}` : NEW_TASK_PATH
}
