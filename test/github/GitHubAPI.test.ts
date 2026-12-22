import assert from 'node:assert/strict'
import { GitHubAPI } from '../../github/GitHubAPI'

describe('GitHubAPI with the mock dataset', () => {

    const api = new GitHubAPI()

    it('gives the 6 repos most recently pushed to, most recent first', async () => {

        const repos = await api.getRecentRepos()

        assert.equal(repos.length, 6)
        assert.equal(repos[0].name, 'ape-ui')
        assert.deepEqual(repos.map(repo => Date.parse(repo.pushedAt)), repos.map(repo => Date.parse(repo.pushedAt)).sort((a, b) => b - a))
    })

    it('gives real GitHub URLs of the user for every repo', async () => {

        const repos = await api.searchRepos('')

        for (const repo of repos) {
            assert.equal(repo.cloneURL, `https://github.com/nicolasances/${repo.name}.git`)
            assert.equal(repo.webURL, `https://github.com/nicolasances/${repo.name}`)
        }
    })

    it('has a repo whose default branch is not main', async () => {

        const repos = await api.searchRepos('')

        assert.ok(repos.some(repo => repo.defaultBranch !== 'main'))
    })

    it('gives the 10 newest open issues, without pull requests', async () => {

        const issues = await api.getLatestIssues()

        assert.equal(issues.length, 10)
        assert.ok(issues.every(issue => !issue.isPullRequest))
        assert.deepEqual(issues.map(issue => Date.parse(issue.createdAt)), issues.map(issue => Date.parse(issue.createdAt)).sort((a, b) => b - a))
    })

    it('gives the open issues of one repo only, newest first, without pull requests', async () => {

        const issues = await api.getIssuesOfRepo('ape-tasks')

        assert.deepEqual(issues.map(issue => issue.number), [12, 13])
    })

    it('gives no issues for the repo that has none', async () => {

        assert.deepEqual(await api.getIssuesOfRepo('toto-terra-gke'), [])
    })
})

describe('GitHubAPI.searchRepos', () => {

    it('matches the name anywhere, ignoring case and surrounding spaces', async () => {

        const repos = await new GitHubAPI().searchRepos('  TERRA ')

        assert.deepEqual(repos.map(repo => repo.name).sort(), ['toto-terra', 'toto-terra-gke'])
    })

    it('gives at most 8 repos', async () => {

        const source = { repos: async () => Array.from({ length: 12 }, (_, i) => ({ owner: 'o', name: `repo-${i}`, cloneURL: '', webURL: '', defaultBranch: 'main', pushedAt: new Date(2026, 0, i + 1).toISOString() })), openIssues: async () => [] }

        const repos = await new GitHubAPI(source).searchRepos('repo')

        assert.equal(repos.length, 8)
        assert.equal(repos[0].name, 'repo-11')
    })

    it('gives nothing when no repo matches', async () => {

        assert.deepEqual(await new GitHubAPI().searchRepos('zzz'), [])
    })
})

describe('GitHubAPI.getRepo', () => {

    it('finds a repo by its exact name', async () => {

        assert.equal((await new GitHubAPI().getRepo('toto-ui'))?.defaultBranch, 'develop')
    })

    it('gives undefined for an unknown name', async () => {

        assert.equal(await new GitHubAPI().getRepo('nope'), undefined)
    })
})
