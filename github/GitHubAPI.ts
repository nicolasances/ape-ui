import { TotoAPI } from 'toto-react'
import { endpoint } from '../config/endpoints'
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

/** The GitHub user whose repos the app works with. Issues in repos of other owners are not shown. */
export const OWN_GITHUB_OWNER = 'nicolasances'

/** The part of toto-react's TotoAPI this client uses. */
export interface GitHubHttpClient {
    fetch(api: string, path: string, options: RequestInit): Promise<Response>
}

/** Thrown when ape-tasks does not answer a GitHub call as expected. */
export class GitHubAPIError extends Error {

    constructor(message: string) {

        super(message)
    }
}

/** Thrown when the repo asked for does not exist, or is private: ape-tasks answers 404. */
export class RepoNotFoundError extends GitHubAPIError {

    constructor(repoName: string) {

        super(`The repository ${repoName} was not found`)
    }
}

/** The answers of ape-tasks. Only what is read is declared: unknown fields are ignored. */
interface ReposResponse { repos?: GitHubRepo[] }
interface IssuesResponse { issues?: GitHubIssue[] }

/**
 * The client of the GitHub proxy of ape-tasks (`/github/...`), through toto-react's TotoAPI, which adds the token of the signed-in user.
 *
 * The order, the limits and the pull request filter are applied here too, to whatever ape-tasks returns, so the rules hold even if the backend sends more.
 */
export class GitHubAPI {

    private readonly http: GitHubHttpClient

    /**
     * @param {GitHubHttpClient} http - Test seam only. Defaults to toto-react's TotoAPI on the endpoint of the app.
     */
    constructor(http?: GitHubHttpClient) {

        this.http = http ?? new TotoAPI(endpoint)
    }

    /**
     * GET /github/repos?limit=6: the repos most recently pushed to.
     *
     * @returns {Promise<GitHubRepo[]>} At most 6 repos, most recently pushed first.
     *
     * @throws {GitHubAPIError} When ape-tasks answers with an error status, or without a list of repos.
     */
    async getRecentRepos(): Promise<GitHubRepo[]> {

        return mostRecentlyPushed(await this.readRepos(`/github/repos?limit=${RECENT_REPOS_LIMIT}`)).slice(0, RECENT_REPOS_LIMIT)
    }

    /**
     * GET /github/repos?name=<text>&limit=8: the repos whose name matches a text. Matching is the backend's job.
     *
     * @param {string} text - What the user typed. Surrounding spaces are ignored. An empty text gives no repos, without a call: the backend refuses it.
     *
     * @returns {Promise<GitHubRepo[]>} At most 8 repos, most recently pushed first.
     *
     * @throws {GitHubAPIError} When ape-tasks answers with an error status, or without a list of repos.
     */
    async searchRepos(text: string): Promise<GitHubRepo[]> {

        const name = text.trim()

        if (name === '') return []

        return mostRecentlyPushed(await this.readRepos(`/github/repos?name=${encodeURIComponent(name)}&limit=${SEARCH_RESULTS_LIMIT}`)).slice(0, SEARCH_RESULTS_LIMIT)
    }

    /**
     * GET /github/issues?limit=10: the newest open issues the user created.
     *
     * @returns {Promise<GitHubIssue[]>} At most 10 issues in the user's own repos, newest first, without pull requests.
     *
     * @throws {GitHubAPIError} When ape-tasks answers with an error status, or without a list of issues.
     */
    async getLatestIssues(): Promise<GitHubIssue[]> {

        const issues = await this.readIssues(`/github/issues?limit=${LATEST_ISSUES_LIMIT}`)

        return newestIssues(issues.filter(issue => issue.repo.owner === OWN_GITHUB_OWNER)).slice(0, LATEST_ISSUES_LIMIT)
    }

    /**
     * GET /github/repos/{name}/issues?limit=50: the open issues of one repo.
     *
     * @param {string} repoName - The name of the repo, e.g. "ape-tasks".
     *
     * @returns {Promise<GitHubIssue[]>} At most 50 issues, newest first, without pull requests.
     *
     * @throws {RepoNotFoundError} When the repo does not exist or is private (404).
     * @throws {GitHubAPIError} For any other error status, or an answer without a list of issues.
     */
    async getIssuesOfRepo(repoName: string): Promise<GitHubIssue[]> {

        const issues = await this.readIssues(`/github/repos/${encodeURIComponent(repoName)}/issues?limit=${REPO_ISSUES_LIMIT}`, repoName)

        return newestIssues(issues).slice(0, REPO_ISSUES_LIMIT)
    }

    private async readRepos(path: string): Promise<GitHubRepo[]> {

        const body = await this.get<ReposResponse>(path)

        if (!Array.isArray(body.repos)) throw new GitHubAPIError('ape-tasks answered without a list of repos')

        return body.repos
    }

    private async readIssues(path: string, repoName?: string): Promise<GitHubIssue[]> {

        const body = await this.get<IssuesResponse>(path, repoName)

        if (!Array.isArray(body.issues)) throw new GitHubAPIError('ape-tasks answered without a list of issues')

        return body.issues
    }

    private async get<T>(path: string, repoName?: string): Promise<T> {

        const response = await this.http.fetch('apeTasks', path, { method: 'GET', headers: { Accept: 'application/json' } })

        if (response.status === 404 && repoName !== undefined) throw new RepoNotFoundError(repoName)
        if (!response.ok) throw new GitHubAPIError(`ape-tasks could not answer ${path} (${response.status})`)

        return await response.json() as T
    }
}

/** @returns {GitHubRepo[]} The repos, most recently pushed first. */
function mostRecentlyPushed(repos: GitHubRepo[]): GitHubRepo[] {

    return [...repos].sort((a, b) => Date.parse(b.pushedAt) - Date.parse(a.pushedAt))
}

/** @returns {GitHubIssue[]} The issues that are not pull requests, newest first. */
function newestIssues(issues: GitHubIssue[]): GitHubIssue[] {

    return issues.filter(issue => !issue.isPullRequest).sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt))
}
