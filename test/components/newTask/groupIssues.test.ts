import assert from 'node:assert/strict'
import { groupIssuesByRepo, issueCount } from '../../../components/newTask/groupIssues'
import { fixtureGitHubAPI } from '../../fixtures/fakeGitHub'
import { GitHubIssue } from '../../../github/GitHubIssue'

describe('groupIssuesByRepo', () => {

    it('makes one group per repo, newest issue first inside it', async () => {

        const issues = await fixtureGitHubAPI().getLatestIssues()

        const groups = groupIssuesByRepo(issues)

        assert.equal(new Set(issues.map(issue => issue.repo.name)).size, groups.length)

        for (const group of groups) {
            const dates = group.issues.map(issue => Date.parse(issue.createdAt))
            assert.deepEqual(dates, [...dates].sort((a, b) => b - a))
            assert.ok(group.issues.every(issue => issue.repo.name === group.repo.name))
        }
    })

    it('orders the groups by their newest issue', async () => {

        const groups = groupIssuesByRepo(await fixtureGitHubAPI().getLatestIssues())

        const newestDates = groups.map(group => Date.parse(group.issues[0].createdAt))

        assert.deepEqual(newestDates, [...newestDates].sort((a, b) => b - a))
    })

    it('never adds or drops an issue, and does not change the list it receives', async () => {

        const issues = await fixtureGitHubAPI().getLatestIssues()
        const before = issues.map(issue => issue.webURL)

        const grouped = groupIssuesByRepo(issues).flatMap(group => group.issues.map(issue => issue.webURL))

        assert.deepEqual(issues.map(issue => issue.webURL), before)
        assert.deepEqual([...grouped].sort(), [...before].sort())
    })

    it('makes a single group for the issues of one repo', async () => {

        const issues = await fixtureGitHubAPI().getIssuesOfRepo('ape-ui')

        assert.equal(groupIssuesByRepo(issues).length, 1)
    })

    it('makes no group without issues', () => {

        assert.deepEqual(groupIssuesByRepo([] as GitHubIssue[]), [])
    })
})

describe('issueCount', () => {

    it('says "1 issue" for one and "N issues" otherwise', () => {

        assert.equal(issueCount(1), '1 issue')
        assert.equal(issueCount(3), '3 issues')
        assert.equal(issueCount(10), '10 issues')
    })
})
