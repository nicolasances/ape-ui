import assert from 'node:assert/strict'
import { GitHubIssue } from '../../../github/GitHubIssue'
import { findIssue, formatIssueRef, issueRefOf, parseIssueRef } from '../../../components/newTask/issueRef'
import { newTaskPath } from '../../../components/newTask/newTaskPath'

const issue = (repo: string, number: number) => ({ number, repo: { name: repo } }) as GitHubIssue

describe('issueRef', () => {

    it('writes and reads "<repo>/<number>"', () => {

        assert.equal(formatIssueRef(issueRefOf(issue('ape-ui', 8))), 'ape-ui/8')
        assert.deepEqual(parseIssueRef('ape-ui/8'), { repoName: 'ape-ui', number: 8 })
    })

    it('reads nothing from a missing or malformed value', () => {

        for (const text of [undefined, null, '', 'ape-ui', 'ape-ui/', '/8', 'ape-ui/x', 'a/b/8']) assert.equal(parseIssueRef(text), undefined)
    })

    it('finds an issue by repo and number, and nothing when it is not there', () => {

        const issues = [issue('ape-ui', 8), issue('ape-tasks', 8), issue('ape-ui', 9)]

        assert.equal(findIssue(issues, { repoName: 'ape-tasks', number: 8 }), issues[1])
        assert.equal(findIssue(issues, { repoName: 'ape-ui', number: 10 }), undefined)
    })
})

describe('newTaskPath', () => {

    it('is the page alone, with a repo, with an issue, or with both', () => {

        assert.equal(newTaskPath(), '/tasks/new')
        assert.equal(newTaskPath('ape-tasks'), '/tasks/new?repo=ape-tasks')
        assert.equal(newTaskPath(undefined, issue('ape-ui', 8)), '/tasks/new?issue=ape-ui/8')
        assert.equal(newTaskPath('ape-ui', issue('ape-ui', 8)), '/tasks/new?repo=ape-ui&issue=ape-ui/8')
    })
})
