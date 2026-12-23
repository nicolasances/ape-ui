# Change: The New coding task page starts the task through ape-tasks POST /tasks   (2026-12-23)

## What changed
- **F02 New Coding Task**: confirming the overlay calls ape-tasks `POST /tasks` (issue #16) instead of only closing the overlay.
- **F02** status, §3, §4, §5.1 and SC6 updated.
- **F01 Agent Dashboard**: the "Task started" notice (§3, US6, SC11) is built.

## Why
The page looked like it started an agent but did not, so journey J2 "Start a coding task" did not work.

## Impact (add / modify / remove)
- **Base branch (changed rule):** an empty base branch now sends the repo's default branch, not no `baseBranch`. agent-coder would otherwise use `main`, which is wrong for repos with another default branch.
- **Closing while starting (new rule):** Escape, Cancel and a click on the backdrop do nothing until ape-tasks answers, because the request cannot be undone.
- **Client:** modify. `ApeTasksAPI.startCodingTask(issue, baseBranch)` sends `{ type: "coding", payload: { repoURL, issueURL, baseBranch } }` with `Content-Type: application/json`. New `StartTaskRejectedError` (400, with the service's message).
- **Overlay:** modify. Loader while starting, one request on a double confirm, "Try again" and the error on failure, the dashboard on success.
- **Dashboard:** add. "Task started" for 5 seconds, announced to screen readers, once (a flag in `sessionStorage`, cleared when read).
- **Unchanged:** ape-tasks and agent-coder, the check that the base branch exists, a second task on the same issue, other task types.

## Behavior to verify
- With ape-tasks running: start a task on a test issue (this starts a real agent). The dashboard shows "Task started" and the new tile. A reload does not show the notice again.
- An empty base branch starts the task from the repo's default branch.
- While starting, the button shows a loader, and Escape, Cancel, the backdrop and Enter do nothing.
- With ape-tasks down: the overlay stays open with "Couldn't start the task. Try again." and the button reads "Try again".

## Affected feature files
- [F02-new-coding-task.md](../F02-new-coding-task.md)
- [F01-agent-dashboard.md](../F01-agent-dashboard.md)
