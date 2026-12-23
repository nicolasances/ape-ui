# Change: The New coding task page reads repos and issues from ape-tasks   (2026-12-23)

## What changed
- **F02 New Coding Task**: repos and issues come from ape-tasks `/github/...` (issue #14), not from `mocks/mockGitHub.ts`.
- **F02** status, §1, §3, §4, §5, §6 and §7 updated: TD2/TD3 removed, TD1/TD8 describe the real client, GH1–GH4 done, SC2, SC3, SC8, SC9 reworded, OQ3 and OQ4 resolved, only public repos, "Repository not found" state, US4 and "Latest issues" limited to the user's own repos.
- **idea.md**: D9 and N1 replaced, §7 marks GH1–GH4 done.

## Why
ape-tasks now has the GitHub proxy (ape-tasks #21, PR #22). The page showed made-up issues, so it could not be used to pick real work.

## Impact (add / modify / remove)
- **Client:** modify. `GitHubAPI` calls the four endpoints through `TotoAPI` (`apeTasks`), with an injectable HTTP client. `getRepo` removed. New `GitHubAPIError` and `RepoNotFoundError`.
- **Latest issues:** modify. Issues in repos whose owner is not `nicolasances` are dropped, so fewer than 10 may show.
- **Issues panel:** modify. New "not-found" state: "Repository not found", no count, no Retry, the clear control stays.
- **Remove:** `mocks/mockGitHub.ts`. The tests use `test/fixtures/`.
- **Unchanged:** starting the task (`POST /tasks`) stays out of scope: confirming only closes the overlay.

## Behavior to verify
- With ape-tasks running: 6 public repos most recently pushed to, at most 10 newest open issues, all in `nicolasances` repos.
- Searching `erra` suggests `toto-terra`.
- Selecting a repo shows its real open issues, and a reload keeps it.
- `/tasks/new?repo=does-not-exist` shows "Repository not found" without Retry, and the clear control goes back to "Latest issues".
- A failing ape-tasks gives separate error states for repos, search and issues.

## Affected feature files
- [F02-new-coding-task.md](../F02-new-coding-task.md)
- [idea.md](../../idea.md)
