# Change: The dashboard reads the tasks from ape-tasks   (2026-12-22)

## What changed
- **F01 Agent Dashboard**: the tasks come from ape-tasks `GET /tasks?from&to` (issue #11), not from `mocks/mockTasks.ts`.
- **F01** §1, §4, §5 and §6 updated: TD3/TD4 removed, TD8/TD9 added, G1–G3 done (only G4 missing), SC2, SC3, SC7 and SC9 reworded.
- **idea.md** §5: G1–G3 done. D8/D9 replaced.

## Why
ape-tasks 1.7.0 (ape-tasks #19, PR #20) lists tasks. The dashboard showed fake tasks.

## Impact (add / modify / remove)
- **Client:** modify. `ApeTasksAPI` calls `GET /tasks?from&to` through toto-react's `TotoAPI`, reads `tasks`, ignores unknown fields. The injectable source stays as a test seam.
- **Type:** modify. `id` is now `taskId`. `repoURL`, `issueURL`, `issueNumber` are optional.
- **Tile:** modify. Label fallbacks "repo", "Unknown issue" (muted).
- **Remove:** `mocks/mockTasks.ts` and its test.
- **Build:** add. `APE_TASKS_API_ENDPOINT` build argument in the `Dockerfile` and `deploy.yml`, documented in `DEPLOY.md`.
- **Unchanged:** polling, error states, F02 and its GitHub mock.

## Behavior to verify
- With ape-tasks running, the dashboard shows today's real tasks, most recent first, and the count equals the Running pills.
- A task without repo, issue or title shows "Unknown issue" and "No issue title".
- A failing ape-tasks shows the error with Retry on the first load, "Couldn't refresh" on later polls.
- A Docker build with `--build-arg APE_TASKS_API_ENDPOINT=...` calls that URL.
- Before deploying: set the GitHub variable `APE_TASKS_API_ENDPOINT` in dev and prod.

## Affected feature files
- [F01-agent-dashboard.md](../F01-agent-dashboard.md)
- [idea.md](../../idea.md)
