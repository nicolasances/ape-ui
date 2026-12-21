# Ape UI: Agent Dashboard (idea)

> Status: refined idea, input for the feature breakdown in [`features/`](./features/).
> Written 2026-12-21, after a grilling session. The frontend drives the backend: where `ape-tasks` does not provide what the UI needs, the gap is listed in [§5](#5-backend-gaps-ape-tasks) and will be fixed in the backend later.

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
| D6 | The "New task" button is shown but does nothing for now. |
| D7 | Rows look clickable (hover and press feedback) but do nothing for now. |
| D8 | Data comes through one `ape-tasks` API client, shaped after the backend **we want** (§5), not the one we have. The client reads a mock for now. |
| D9 | The mock is a fixed dataset (no timers, no simulated changes) in one file under a `mocks/` folder. Swapping it means changing the client and deleting the folder. |
| D10 | The ape-tasks endpoint variable (`NEXT_PUBLIC_APE_TASKS_API_ENDPOINT`) is added now to the endpoint config and to `.env.example`. |
| D11 | Count wording: "1 agent running", "3 agents running", "No agents running". Panel title "Today" with the date as secondary text. |
| D12 | States: placeholders on the first load only; "No tasks today" when empty; an error with "Retry" if the first load fails; if a later poll fails, the last data stays with a "Couldn't refresh, last updated HH:mm" note, and polling goes on. |

## 3. Not doing now

- Starting a task from the UI (the "New task" form, `POST /tasks`).
- A task detail screen (following an agent's reasoning live through `GET /tasks/{taskId}/stream`).
- Showing tasks from other days, filters, search.
- A "queued" state separate from "running".

## 4. Future features

- **Start a task:** a dialog opened by "New task", with the repository URL, the issue URL and an optional base branch, calling `POST /tasks`.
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
