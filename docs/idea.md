# Ape UI: Agent Dashboard and New Coding Task (idea)

> Status: refined idea, input for the feature breakdown in [`features/`](./features/).
> Written 2026-12-21, after a grilling session. §6–§7 (New coding task) added 2026-12-22, after a feasibility check against the GitHub REST API docs. The frontend drives the backend: where `ape-tasks` does not provide what the UI needs, the gap is listed in [§5](#5-backend-gaps-ape-tasks) and will be fixed in the backend later.

## 1. What

The home page of Ape is a dashboard of the agents' work for the day:

- **Top line:** the number of agents running, and, on the far right, a "New task" button.
- **Panel "Today":** the task runs created today, most recent first. Each row has a status circle: blinking lime while the agent is running, green when it completed, red when it errored.

For now, **all data is mocked**. The mock is a fixed dataset, in its own file, easy to swap for the real API and to delete.

## 2. Decisions

| # | Decision |
|---|---|
| D1 | Status mapping: `REQUESTED` and `STARTED` → running (slowly blinking lime circle). `COMPLETED` → green. `ERRORED` → red. |
| D2 | Row content: status circle; what the agent works on (repo name, issue number, issue title); agent type (secondary text); start time (`HH:mm`); duration (ticking every second while running, fixed once stopped). |
| D3 | "Today" is strict: tasks whose `createdAt` falls in the current calendar day, in the browser's timezone. Sorted by `createdAt` descending. A task created yesterday and still running is not shown (accepted). |
| D4 | The running count counts the running tasks **in today's list**, so the count always matches the blinking circles. |
| D5 | Refresh: poll the list every 10 s while the page is visible, pause when the tab is hidden, refresh right away when it becomes visible again. Durations tick in the browser without fetching. |
| D6 | ~~The "New task" button is shown but does nothing for now.~~ Superseded by §6: "New task" opens the New coding task page. |
| D7 | Rows look clickable (hover and press feedback) but do nothing for now. |
| D8 | Data comes through one `ape-tasks` API client, shaped after the backend **we want** (§5), not the one we have. The client reads a mock for now. |
| D9 | The mock is a fixed dataset (no timers, no simulated changes) in one file under a `mocks/` folder. Swapping it means changing the client and deleting the folder. |
| D10 | The ape-tasks endpoint variable (`NEXT_PUBLIC_APE_TASKS_API_ENDPOINT`) is added now to the endpoint config and to `.env.example`. |
| D11 | Count wording: "1 agent running", "3 agents running", "No agents running". Panel title "Today" with the date as secondary text. |
| D12 | States: placeholders on the first load only; "No tasks today" when empty; an error with "Retry" if the first load fails; if a later poll fails, the last data stays with a "Couldn't refresh, last updated HH:mm" note, and polling goes on. |

## 3. Not doing now

- A task detail screen (following an agent's reasoning live through `GET /tasks/{taskId}/stream`).
- Showing tasks from other days, filters, search.
- A "queued" state separate from "running".

## 4. Future features

- **Task detail:** opened by clicking a row, showing the task and its live reasoning stream.

## 5. Backend gaps (ape-tasks)

What `ape-tasks` provides today: a task record (`taskId`, `taskType`, `agentType`, `taskFile`, `status`, `createdAt`, `updates[]`), `POST /tasks`, and per-task events (`GET /tasks/{taskId}/events`, `GET /tasks/{taskId}/stream`). There is **no endpoint that reads tasks**.

| # | Gap | Why the UI needs it |
|---|---|---|
| G1 | **List tasks:** `GET /tasks?from=<ISO instant>&to=<ISO instant>`, sorted by `createdAt` descending. The client computes the day boundaries in its own timezone. | The dashboard list and the running count. |
| G2 | **What the task is about, on the record and in the list:** `repoURL`, `issueURL` (today only in the GCS Task File), and the issue **title** (a GitHub lookup when the task is created, or a `title` on `POST /tasks`). | The row label "repo #issue: title". |
| G3 | **`startedAt` and `endedAt` as top-level fields** of the task, set by the service from the status updates. Today they can only be guessed from `updates[]`, which also holds retries. | Start time and duration of each row. |
| G4 | **A final failure, separate from a retryable error.** `ERRORED` can go back to `STARTED` (Pub/Sub redelivery), so a red circle can turn lime again. | Red should mean "stopped for good". |

Possible later improvements (not gaps): a stream of list changes (SSE) instead of polling; a separate "queued" state for `REQUESTED`.

## 6. New coding task

"New task" on the dashboard opens a **New coding task** page, where the user picks a GitHub issue for an agent to implement. Only **coding** tasks exist for now, so there is no task-type choice.

The page shows:

- **Recent repositories:** the user's repos (under `nicolasances`) most recently pushed to.
- **Find a repository:** a search field with autocomplete over the user's repos.
- **Latest issues:** while no repo is selected, the 10 newest open issues in the user's repos or created by the user.
- **Issues of a repo:** once a repo is selected (from the recent list or the search), the open issues of that repo replace the latest issues.

Clicking an issue opens a **confirmation overlay** on a dark backdrop over the whole screen: it names the repo and the issue, has an optional base branch, and a "Start coding task" button. Enter confirms. Confirming calls `POST /tasks` and returns to the dashboard.

| # | Decision |
|---|---|
| N1 | GitHub data comes from a **backend proxy** that holds the GitHub token, never from the browser with a token: a token in a `NEXT_PUBLIC_*` variable ends up in the JS bundle. The proxy endpoints do not exist yet (§7): the UI codes against the target endpoints through an API client that reads a **mock** for now, like the dashboard (D8, D9). |
| N2 | "Most used repos" means **most recently pushed**: GitHub has no "most used" sort. 6 repos. |
| N3 | Repo search covers **only the user's repos** (`nicolasances`), by name. |
| N4 | Issue lists show **open issues only**, newest first, never pull requests. "Latest issues" merges the issues in the user's repos and those created by the user, without duplicates, and keeps the 10 newest. |
| N5 | Starting the task calls the **real** `POST /tasks` of ape-tasks (`type: "coding"`, `repoURL`, `issueURL`, `baseBranch`). It exists today. |
| N6 | The overlay has an **optional base branch** field, filled in with the repo's default branch. Empty means no `baseBranch` is sent (agent-coder then uses `main`). |
| N7 | After the task starts, the app **returns to the dashboard** with a short "Task started" message. The dashboard is still mocked, so the new task does not show in its list until G1 exists. |
| N8 | The page is designed from this description, without a wireframe. Its layout is to be checked on screen once built. |

## 7. Backend gaps (GitHub proxy)

Feasibility: the GitHub REST API (version `2026-03-10`) covers every need below. It is the token, not the API, that requires a backend. The proxy's owner (ape-tasks or a new service) is still open.

| # | Gap | GitHub REST behind it | Why the UI needs it |
|---|---|---|---|
| GH1 | **Recent repos:** the user's repos, most recently pushed first, with a limit. | `GET /user/repos?sort=pushed&direction=desc` | Recent repositories. |
| GH2 | **Search repos:** the user's repos whose name matches a text, with a limit. | `GET /search/repositories?q=<text> in:name user:nicolasances` (search: 30 requests/min with a token) | Find a repository. |
| GH3 | **Latest issues:** the newest open issues in the user's repos or created by the user, with a limit. | `GET /search/issues?q=is:issue is:open user:nicolasances&sort=created&order=desc`, and the same with `author:` in place of `user:`, merged (OR'ing both in one query is not documented). | Latest issues. |
| GH4 | **Issues of a repo:** its open issues, newest first, without pull requests. | `GET /repos/{owner}/{repo}/issues?state=open` (also returns PRs: drop items with a `pull_request` key) | Issues of a repo. |

Every repo returned carries its owner, name, HTTPS clone URL, web URL and default branch. Every issue carries its number, title, web URL, creation date, author, and its repo (owner, name, clone URL, default branch), so the overlay and `POST /tasks` need nothing more.
