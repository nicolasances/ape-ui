/** The path of the New coding task page. */
export const NEW_TASK_PATH = '/tasks/new'

/**
 * The path of the page with a repo selected, so reload and the browser back button keep the selection.
 *
 * @param {string} repoName - The name of the selected repo, or undefined for no selection.
 *
 * @returns {string} "/tasks/new" or "/tasks/new?repo=ape-tasks".
 */
export function newTaskPath(repoName?: string): string {

    return repoName ? `${NEW_TASK_PATH}?repo=${encodeURIComponent(repoName)}` : NEW_TASK_PATH
}
