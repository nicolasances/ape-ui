import { GitHubAPI, GitHubHttpClient } from '../../github/GitHubAPI'
import { buildMockGitHub } from './mockGitHub'

/** An ape-tasks stand-in that answers the GitHub endpoints from the fixture dataset, as the real proxy does: filtered by name, limited, newest first. */
function fixtureHttp(): GitHubHttpClient {

    return {
        fetch: async (_api, path) => {
            const { repos, issues } = buildMockGitHub(new Date())
            const url = new URL(path, 'http://ape-tasks')
            const repoIssues = url.pathname.match(/^\/github\/repos\/([^/]+)\/issues$/)

            if (repoIssues) return json({ issues: issues.filter(issue => issue.repo.name === decodeURIComponent(repoIssues[1])) })
            if (url.pathname === '/github/issues') return json({ issues })

            const name = url.searchParams.get('name')?.toLowerCase() ?? ''
            return json({ repos: repos.filter(repo => repo.name.toLowerCase().includes(name)) })
        },
    }
}

function json(body: unknown): Response {

    return new Response(JSON.stringify(body), { status: 200 })
}

/** @returns {GitHubAPI} A client that reads the fixture dataset, with no network. */
export function fixtureGitHubAPI(): GitHubAPI {

    return new GitHubAPI(fixtureHttp())
}
