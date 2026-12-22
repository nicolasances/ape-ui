# Change: New coding task page   (2026-12-22)

## What changed
- **F02 New Coding Task** (new): a page, opened by "New task", to pick a repo and one of its open issues and start a coding task on it, after a confirmation overlay. GitHub data is mocked (backend gaps GH1–GH4); `POST /tasks` is real.
- **F01 Agent Dashboard**: "New task" now opens the New coding task page instead of doing nothing. A "Task started" notice shows on the dashboard right after a task is started.
- **User journeys**: new journey J2 "Start a coding task", and the New coding task screen in the inventory. The old future journey "Start a task" (a dialog with URL fields) is gone.
- **Idea**: §6 (New coding task, decisions N1–N8) and §7 (GitHub proxy gaps GH1–GH4) added. D6 superseded. The "Start a task" dialog removed from §3 and §4.

## Why
The user asked to start coding tasks from the UI by picking a repo and an issue, instead of typing URLs. A check against the GitHub REST docs showed GitHub covers every need, but that a GitHub token cannot live in the browser: the data has to come through a backend proxy, mocked until it exists.

## Impact (add / modify / remove)
- **F02:** add the New coding task screen (`/tasks/new`) with its page header, recent repositories, repository search (autocomplete), selected repository bar, issues panel and confirmation overlay; add a GitHub API client with a mock under `mocks/`; add a "start a coding task" method to the existing ape-tasks API client.
- **F01:** modify the New task button (navigates to `/tasks/new`); add the Task started notice.
- **Remove:** nothing in the code. In the docs, the future "New task dialog" with URL fields is dropped in favor of the page.

## Behavior to verify
- "New task" on the dashboard opens `/tasks/new`.
- The page shows the 6 most recently pushed repos and the 10 newest open issues (no pull requests) from the mock.
- The repository search suggests matching repos from 2 characters, after a pause in typing. It works with the keyboard, and older answers never replace newer ones.
- Selecting a repo shows its open issues and puts it in the URL. Clearing it shows the latest issues again.
- Clicking an issue opens a full-screen dark overlay with the repo, the issue, and a base branch filled in with the repo's default branch. Escape, Cancel and a click on the backdrop close it without sending anything.
- Enter or "Start coding task" sends exactly one `POST /tasks` with `type: "coding"`, the clone URL, the issue URL, and the base branch (omitted when empty).
- On success, the app is back on the dashboard with "Task started". On failure, the overlay stays open with the error and a retry.
- The loading, empty and error states of each list are independent.

## Affected feature files
- [F02-new-coding-task.md](../F02-new-coding-task.md) (new)
- [F01-agent-dashboard.md](../F01-agent-dashboard.md)
- [00-user-journeys.md](../00-user-journeys.md)
- [../../idea.md](../../idea.md)
