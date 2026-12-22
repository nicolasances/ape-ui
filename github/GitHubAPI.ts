import { buildMockGitHub } from '../mocks/mockGitHub'
import { GitHubIssue } from './GitHubIssue'
import { GitHubRepo } from './GitHubRepo'

/** How many repos the recent repositories show. */
export const RECENT_REPOS_LIMIT = 6

/** How many suggestions the repository search gives. */
export const SEARCH_RESULTS_LIMIT = 8

/** How many issues "Latest issues" shows. */
export const LATEST_ISSUES_LIMIT = 10

/** How many issues of one repo are shown. */
export const REPO_ISSUES_LIMIT = 50

/** Where the client reads the user's repos and open issues from. The mock, until the proxy (GH1–GH4) exists. */
export interface GitHubSource {
    repos: () => Promise<GitHubRepo[]>              // All the user's repos, in no particular order.
    openIssues: () => Promise<GitHubIssue[]>        // All the open issues in the user's repos, in no particular order.
}

/**
 * The client of the GitHub proxy.
 *
 * For now it reads a fixed dataset from `mocks/`, because the proxy does not exist yet (GH1–GH4 of F02).
 * To call the real proxy, replace the default source with calls on toto-react's `TotoAPI` (`new TotoAPI(endpoint)`) and delete `mocks/mockGitHub.ts`: nothing outside this class changes.
 * The order and the limits are applied here, to whatever the source returns, so the rules hold even if the backend sends more.
 */
export class GitHubAPI {

    private readonly source: GitHubSource

    /**
     * @param {GitHubSource} source - Test seam only. Defaults to the mock dataset.
     */
    constructor(source?: GitHubSource) {

        this.source = source ?? mockSource()
    }

    /**
     * GH1: the repos most recently pushed to.
     *
     * @returns {Promise<GitHubRepo[]>} At most 6 repos, most recently pushed first.
     */
    async getRecentRepos(): Promise<GitHubRepo[]> {

        const repos = await this.source.repos()

        return repos.sort((a, b) => Date.parse(b.pushedAt) - Date.parse(a.pushedAt)).slice(0, RECENT_REPOS_LIMIT)
    }

    /**
     * GH2: the user's repos whose name matches a text.
     *
     * @param {string} text - What the user typed. Matched anywhere in the name, ignoring case and surrounding spaces.
     *
     * @returns {Promise<GitHubRepo[]>} At most 8 repos, most recently pushed first.
     */
    async searchRepos(text: string): Promise<GitHubRepo[]> {

        const wanted = text.trim().toLowerCase()
        const repos = await this.source.repos()

        return repos.filter(repo => repo.name.toLowerCase().includes(wanted)).sort((a, b) => Date.parse(b.pushedAt) - Date.parse(a.pushedAt)).slice(0, SEARCH_RESULTS_LIMIT)
    }

    /**
     * GH3: the newest open issues in the user's repos.
     *
     * @returns {Promise<GitHubIssue[]>} At most 10 issues, newest first, without pull requests.
     */
    async getLatestIssues(): Promise<GitHubIssue[]> {

        const issues = await this.source.openIssues()

        return newestIssues(issues).slice(0, LATEST_ISSUES_LIMIT)
    }

    /**
     * GH4: the open issues of one repo.
     *
     * @param {string} repoName - The name of the repo, e.g. "ape-tasks".
     *
     * @returns {Promise<GitHubIssue[]>} At most 50 issues, newest first, without pull requests.
     */
    async getIssuesOfRepo(repoName: string): Promise<GitHubIssue[]> {

        const issues = await this.source.openIssues()

        return newestIssues(issues.filter(issue => issue.repo.name === repoName)).slice(0, REPO_ISSUES_LIMIT)
    }

    /**
     * Finds one of the user's repos by its exact name, e.g. to restore the selection kept in the URL.
     *
     * @param {string} repoName - The name of the repo.
     *
     * @returns {Promise<GitHubRepo | undefined>} The repo, or undefined if the user has none with that name.
     */
    async getRepo(repoName: string): Promise<GitHubRepo | undefined> {

        const repos = await this.source.repos()

        return repos.find(repo => repo.name === repoName)
    }
}

/**
 * @param {GitHubIssue[]} issues - Issues in any order.
 *
 * @returns {GitHubIssue[]} The issues that are not pull requests, newest first.
 */
function newestIssues(issues: GitHubIssue[]): GitHubIssue[] {

    return issues.filter(issue => !issue.isPullRequest).sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt))
}

/** @returns {GitHubSource} A source that reads the mock dataset, built when it is read so its dates are relative to now. */
function mockSource(): GitHubSource {

    return { repos: async () => buildMockGitHub(new Date()).repos, openIssues: async () => buildMockGitHub(new Date()).issues }
}
