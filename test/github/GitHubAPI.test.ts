import assert from 'node:assert/strict'
import { GitHubAPI, GitHubAPIError, GitHubHttpClient, OWN_GITHUB_OWNER, RepoNotFoundError } from '../../github/GitHubAPI'
import { GitHubIssue } from '../../github/GitHubIssue'
import { GitHubRepo } from '../../github/GitHubRepo'

interface Call { api: string, path: string, method?: string }

/** A client that records the calls and answers every one with the given status and body. */
function answering(status: number, body: unknown): { http: GitHubHttpClient, calls: Call[] } {

    const calls: Call[] = []
    const http: GitHubHttpClient = {
        fetch: async (api, path, options) => { calls.push({ api, path, method: options.method }); return new Response(JSON.stringify(body), { status }) },
    }

    return { http, calls }
}

function repo(name: string, owner = OWN_GITHUB_OWNER): GitHubRepo {

    return { owner, name, cloneURL: `https://github.com/${owner}/${name}.git`, webURL: `https://github.com/${owner}/${name}`, defaultBranch: 'main', pushedAt: '2026-12-01T10:00:00Z' }
}

function issue(number: number, createdAt: string, overrides: Partial<GitHubIssue> = {}): GitHubIssue {

    return { number, title: `Issue ${number}`, webURL: `https://github.com/nicolasances/ape-ui/issues/${number}`, createdAt, author: 'nicolasances', repo: repo('ape-ui'), isPullRequest: false, ...overrides }
}

describe('GitHubAPI.getRecentRepos', () => {

    it('calls GET /github/repos?limit=6 on ape-tasks', async () => {

        const { http, calls } = answering(200, { repos: [repo('ape-ui')] })

        const repos = await new GitHubAPI(http).getRecentRepos()

        assert.deepEqual(calls, [{ api: 'apeTasks', path: '/github/repos?limit=6', method: 'GET' }])
        assert.deepEqual(repos.map(r => r.name), ['ape-ui'])
    })

    it('keeps at most 6 repos, most recently pushed first', async () => {

        const sent = Array.from({ length: 8 }, (_, i) => ({ ...repo(`r${i}`), pushedAt: `2026-12-0${i + 1}T10:00:00Z` }))

        const repos = await new GitHubAPI(answering(200, { repos: sent }).http).getRecentRepos()

        assert.deepEqual(repos.map(r => r.name), ['r7', 'r6', 'r5', 'r4', 'r3', 'r2'])
    })
})

describe('GitHubAPI.searchRepos', () => {

    it('calls GET /github/repos with the trimmed, encoded name and limit 8', async () => {

        const { http, calls } = answering(200, { repos: [] })

        await new GitHubAPI(http).searchRepos('  a b&c ')

        assert.equal(calls[0].path, '/github/repos?name=a%20b%26c&limit=8')
    })

    it('gives no repos and makes no call for an empty text', async () => {

        const { http, calls } = answering(200, { repos: [repo('x')] })

        assert.deepEqual(await new GitHubAPI(http).searchRepos('   '), [])
        assert.equal(calls.length, 0)
    })

    it('keeps at most 8 repos', async () => {

        const sent = Array.from({ length: 10 }, (_, i) => repo(`terra-${i}`))

        assert.equal((await new GitHubAPI(answering(200, { repos: sent }).http).searchRepos('terra')).length, 8)
    })
})

describe('GitHubAPI.getLatestIssues', () => {

    it('calls GET /github/issues?limit=10', async () => {

        const { http, calls } = answering(200, { issues: [] })

        await new GitHubAPI(http).getLatestIssues()

        assert.deepEqual(calls, [{ api: 'apeTasks', path: '/github/issues?limit=10', method: 'GET' }])
    })

    it('drops the issues in repos of other owners, and the pull requests', async () => {

        const sent = [
            issue(1, '2026-12-01T10:00:00Z'),
            issue(2, '2026-12-02T10:00:00Z', { repo: repo('ape-ui', 'someone-else') }),
            issue(3, '2026-12-03T10:00:00Z', { isPullRequest: true }),
        ]

        const issues = await new GitHubAPI(answering(200, { issues: sent }).http).getLatestIssues()

        assert.deepEqual(issues.map(i => i.number), [1])
    })

    it('keeps at most 10 issues, newest first', async () => {

        const sent = Array.from({ length: 12 }, (_, i) => issue(i, `2026-12-${String(i + 1).padStart(2, '0')}T10:00:00Z`))

        const issues = await new GitHubAPI(answering(200, { issues: sent }).http).getLatestIssues()

        assert.deepEqual(issues.map(i => i.number), [11, 10, 9, 8, 7, 6, 5, 4, 3, 2])
    })
})

describe('GitHubAPI.getIssuesOfRepo', () => {

    it('calls GET /github/repos/{name}/issues?limit=50 with the name encoded', async () => {

        const { http, calls } = answering(200, { issues: [] })

        await new GitHubAPI(http).getIssuesOfRepo('my repo')

        assert.deepEqual(calls, [{ api: 'apeTasks', path: '/github/repos/my%20repo/issues?limit=50', method: 'GET' }])
    })

    it('gives the issues newest first, without pull requests', async () => {

        const sent = [issue(1, '2026-12-01T10:00:00Z'), issue(2, '2026-12-02T10:00:00Z'), issue(3, '2026-12-03T10:00:00Z', { isPullRequest: true })]

        const issues = await new GitHubAPI(answering(200, { issues: sent }).http).getIssuesOfRepo('ape-ui')

        assert.deepEqual(issues.map(i => i.number), [2, 1])
    })

    it('throws RepoNotFoundError on a 404', async () => {

        await assert.rejects(new GitHubAPI(answering(404, {}).http).getIssuesOfRepo('nope'), RepoNotFoundError)
    })

    it('throws a GitHubAPIError that is not a RepoNotFoundError on other error statuses', async () => {

        for (const status of [400, 502]) {
            await assert.rejects(new GitHubAPI(answering(status, {}).http).getIssuesOfRepo('x'), (error: Error) => error instanceof GitHubAPIError && !(error instanceof RepoNotFoundError))
        }
    })
})

describe('GitHubAPI errors', () => {

    it('throws on an error status of any call', async () => {

        const api = new GitHubAPI(answering(500, {}).http)

        await assert.rejects(api.getRecentRepos(), GitHubAPIError)
        await assert.rejects(api.searchRepos('a'), GitHubAPIError)
        await assert.rejects(api.getLatestIssues(), GitHubAPIError)
    })

    it('throws on an answer without the expected list', async () => {

        const api = new GitHubAPI(answering(200, { something: 'else' }).http)

        await assert.rejects(api.getRecentRepos(), GitHubAPIError)
        await assert.rejects(api.getLatestIssues(), GitHubAPIError)
        await assert.rejects(api.getIssuesOfRepo('x'), GitHubAPIError)
    })

    it('lets a network failure through', async () => {

        const http: GitHubHttpClient = { fetch: async () => { throw new TypeError('network down') } }

        await assert.rejects(new GitHubAPI(http).getRecentRepos(), TypeError)
    })
})
