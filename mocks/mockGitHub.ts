import { GitHubIssue } from '../github/GitHubIssue'
import { GitHubRepo } from '../github/GitHubRepo'

const OWNER = 'nicolasances'
const DAY = 24 * 60 * 60 * 1000

/** A repository of the user, with its real GitHub URLs. */
function repo(name: string, description: string | undefined, defaultBranch: string, pushedAt: string): GitHubRepo {

    return { owner: OWNER, name, description, cloneURL: `https://github.com/${OWNER}/${name}.git`, webURL: `https://github.com/${OWNER}/${name}`, defaultBranch, pushedAt }
}

/**
 * The fixed dataset behind the GitHub client, until the proxy exists (GH1–GH4 of F02). Delete this folder to call the real proxy.
 *
 * It has 8 repos (one with a default branch other than main, one without description) and issues spread over them: one repo with no open issues, one issue with a long title, and one pull request. The dates are computed from `now`.
 *
 * @param {Date} now - The current time.
 *
 * @returns {{ repos: GitHubRepo[], issues: GitHubIssue[] }} The repos and the open issues, in no particular order.
 */
export function buildMockGitHub(now: Date): { repos: GitHubRepo[], issues: GitHubIssue[] } {

    const daysAgo = (days: number) => new Date(now.getTime() - days * DAY).toISOString()

    const apeUI = repo('ape-ui', 'The control plane for agents in the Toto ecosystem', 'main', daysAgo(0.1))
    const apeTasks = repo('ape-tasks', 'The API that queues and tracks agent tasks', 'main', daysAgo(0.5))
    const totoReact = repo('toto-react', 'React building blocks for Toto apps', 'main', daysAgo(2))
    const totoUI = repo('toto-ui', 'The Toto design system and app templates', 'develop', daysAgo(3))
    const totoMsAuth = repo('toto-ms-auth', 'The authentication microservice', 'main', daysAgo(6))
    const sdlcSpecs = repo('sdlc-agent-specs', 'Coding standards and skills for the agents', 'main', daysAgo(9))
    const totoTerra = repo('toto-terra', 'Terraform for the Toto infrastructure', 'main', daysAgo(14))
    const totoTerraGke = repo('toto-terra-gke', undefined, 'main', daysAgo(20))

    const issue = (repo: GitHubRepo, number: number, title: string, createdDaysAgo: number, isPullRequest = false): GitHubIssue =>
        ({ number, title, webURL: `${repo.webURL}/${isPullRequest ? 'pull' : 'issues'}/${number}`, createdAt: daysAgo(createdDaysAgo), author: OWNER, repo, isPullRequest })

    return {
        repos: [apeUI, apeTasks, totoReact, totoUI, totoMsAuth, sdlcSpecs, totoTerra, totoTerraGke],
        issues: [
            issue(apeUI, 8, 'Implement F02 New Coding Task (start mocked)', 0.2),
            issue(apeUI, 9, 'Show the task detail with the log of the agent, the commits it made, the pull request it opened and how long each step took', 1),
            issue(apeUI, 5, 'Add a dark theme', 12),
            issue(apeTasks, 12, 'Add GET /tasks with a date range', 0.7),
            issue(apeTasks, 13, 'Fix: a task stays REQUESTED when the queue is down', 4),
            issue(apeTasks, 14, 'Bump the Node version', 3, true),
            issue(totoReact, 4, 'Support Next 16 in TotoAPI', 2),
            issue(totoUI, 21, 'Add a darker overlay token', 5),
            issue(totoUI, 22, 'A dialog component', 8),
            issue(totoMsAuth, 31, 'Refresh tokens before they expire', 7),
            issue(sdlcSpecs, 3, 'Document the review skill', 15),
            issue(totoTerra, 17, 'Move the state bucket to the new project', 18),
        ],
    }
}
