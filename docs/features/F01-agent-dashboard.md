# F01 Agent Dashboard

## 1. Purpose & Scope

The home page shows, at a glance, how many agents are running and how today's task runs are going. This feature owns the **Dashboard (Home)** screen (`/`) end to end: the screen, its components, the polling, the ape-tasks API client and the mock data behind it. It is journey **J1 "Check on the agents"** of [00-user-journeys.md](./00-user-journeys.md).

All data is **mocked** for now: a fixed dataset in its own file, behind the same API client the real backend will use.

**Out of scope**:
- Starting a task: the "New task" button is shown but does nothing (future feature "Start a task").
- A task detail screen: rows look clickable but do nothing (future feature "Task detail").
- Tasks from other days, filters, search.
- Calling the real ape-tasks backend: the endpoints it needs do not exist yet (see §5.1 Missing).

## 2. Key User Stories

| # | As a User I want to .. | so that .. |
|---|------------------------|------------|
| US1 | see how many agents are running right now | I know at a glance how busy the agents are |
| US2 | see every task run created today, most recent first | I can follow what the agents did today |
| US3 | see from a blinking circle that a task is still running, and from a green or red circle how it ended | I can spot failures without reading anything |
| US4 | see what each task is about (repo, issue) and when it started and how long it took | I know which piece of work each run is |
| US5 | have the dashboard update on its own | I don't have to reload the page |

## 3. Interfaces

**Screen(s):** Dashboard (Home), at `/`. No wireframe: the layout comes from the description in [idea.md](../idea.md). The screen is built with toto-design (`Screen`, `Section`, `Stack`, `Row`, `Card`, `CardHeader`, `List`, `ListItem`, `Button`, `Icon`, `Skeleton`), styled only with toto-design tokens.

**Components:**

| Screen | Component Name | Description | Expected Behavior |
|--------|----------------|-------------|-------------------|
| Dashboard | Summary line | One line: the running count on the left, the "New task" button on the far right. | Stays on one line on every screen width. On narrow screens the button may shrink to icon only (with an accessible label). |
| Dashboard | Running count | A large number with its label: "1 agent running", "3 agents running", "No agents running". | Shows the number of running tasks in today's list. Shows a placeholder during the first load. |
| Dashboard | New task button | A primary button "New task" with a plus icon. | Enabled, but clicking it does nothing for now. |
| Dashboard | Today panel | A card with the header "Today" and today's date as secondary text (e.g. "Monday 21 December"), holding the task list. | Lists today's tasks, most recent first. Shows the loading, empty and error states below. |
| Dashboard | Task row | One row per task: status circle, title "repo #issue: issue title", secondary text with the agent type, start time (`HH:mm`) and duration. | Hover and press feedback like a clickable row, but no action. Duration ticks every second while running, and is fixed once stopped. |
| Dashboard | Status circle | A small circle at the start of each row. | Running: lime, slowly blinking (a calm pulse of about 2 s, not a flash). Completed: green, still. Errored: red, still. Has a text alternative ("Running", "Completed", "Errored"). With reduced motion on, the running circle does not blink. |

**Additional Notes:**
- **First load:** placeholder (skeleton) rows in the panel and a placeholder for the count. Later polls refresh quietly, without placeholders or spinners.
- **Empty:** the panel says "No tasks today", and the count says "No agents running".
- **First load fails:** the panel shows an error message and a "Retry" button. The count shows no number.
- **A later poll fails:** the last data stays on screen with a small note "Couldn't refresh, last updated HH:mm", and polling goes on. The note goes away after the next successful poll.
- **A task with no start time yet** (`REQUESTED`): the start time shows the creation time, and the duration counts from the creation time.

## 4. Business Logic

- **Status mapping:** `REQUESTED` and `STARTED` are running (blinking lime). `COMPLETED` is completed (green). `ERRORED` is errored (red). An unknown status is shown as errored, and logged.
- **Today:** a task belongs to today if its `createdAt` falls between local midnight and the next local midnight, in the browser's timezone. A task created before today is never shown, even if it is still running.
- **Order:** by `createdAt`, most recent first.
- **Running count:** the number of running tasks in today's list. The count always equals the number of blinking circles.
- **Start time:** `startedAt`, or `createdAt` if the task has not started yet. Shown as `HH:mm` in local time.
- **Duration:** from the start time to `endedAt` for a stopped task, or to now for a running task. Formatted as `45s`, `12m`, `1h 05m`.
- **Row title:** the repository name (the last part of the repository URL, without `.git`), `#` and the issue number, then `:` and the issue title. Without a title: just "repo #issue".
- **Polling:** fetch today's tasks every 10 s while the page is visible. Stop when the tab is hidden. Fetch right away when it becomes visible again. Only one request at a time: skip a poll if the last one has not answered yet.
- **Day change:** the day boundaries are computed again at every poll, so after midnight the list starts over empty without a reload.

## 5. Technical Decisions & Integrations

| # | Decision | Rationale |
|---|----------|-----------|
| TD1 | The screen gets its data only through an **ape-tasks API client** (one class, on top of toto-react's `TotoAPI`, per `CLAUDE.md`), with a method that reads today's tasks. | One place to swap the mock for the real backend. |
| TD2 | The client's request and response follow the **target** endpoint (G1–G3 in §5.1), not today's backend. | The frontend drives the backend. The swap is then a change inside the client only. |
| TD3 | The mock data lives in **one file under a `mocks/` folder**, read by the client. It is a **fixed** dataset: no timers, no simulated status changes. | Easy to find, swap and delete. |
| TD4 | The mock dataset covers every state: about 6 tasks created today (2 running, of which 1 `REQUESTED` and 1 `STARTED`; 2 completed; 1 errored; 1 without an issue title), plus 1 task created yesterday that the day filter must drop. The dates are computed from the current day so the mock always has "today" tasks. | Exercises every row variant and the day filter. |
| TD5 | The day filter and the sort are applied by the client to whatever it receives (mock or backend). | The mock stays a plain list. The rules hold even if the backend sends more. |
| TD6 | Add `apeTasks` to the endpoint config, with the variable `NEXT_PUBLIC_APE_TASKS_API_ENDPOINT`, and add it to `.env.example` (create the file if missing). | Ready for the real client. |
| TD7 | The status circle is an app component, styled with toto-design tokens (success and danger feedback colors, and the lime accent). toto-design has no status indicator. | No raw colors (CLAUDE.md). |

### 5.1. API Integrations

| Component or Screen | API Integration | Description |
|---------------------|-----------------|-------------|
| Dashboard (count, Today panel) | Mock, in place of `GET /apetasks/tasks?from=…&to=…` (does not exist yet) | Reads today's tasks with status, what they are about, and their times. |

**Missing**

These are **critical open points** for the real integration. They do not block this feature, which runs on the mock. Also listed in [idea §5](../idea.md#5-backend-gaps-ape-tasks).

| Component or Screen | Missing API endpoint |
|---------------------|----------------------|
| Dashboard (count, Today panel) | **G1:** `GET /tasks?from=<ISO instant>&to=<ISO instant>`, returning the tasks created in that range, sorted by `createdAt` descending. ape-tasks has no endpoint that reads tasks today. |
| Task row (title) | **G2:** `repoURL`, `issueURL` and the issue title on the task record and in the list response. Today the repo and issue are only in the GCS Task File, and the title nowhere. |
| Task row (start time, duration) | **G3:** `startedAt` and `endedAt` as top-level task fields, set by the service from the status updates. |
| Status circle | **G4:** a final failure, separate from a retryable `ERRORED`, which can go back to `STARTED` today. |

## 6. Success Criteria

| # | Criterion | Notes |
|---|-----------|-------|
| SC1 | The home page shows the running count and the "New task" button on one line, the button on the far right, on phone and desktop widths. | |
| SC2 | With the mock, the panel lists the 6 tasks of today, most recent first, and not the one from yesterday. | |
| SC3 | The count shows "2 agents running", and equals the number of blinking circles. | With the mock of TD4. |
| SC4 | Running rows have a slowly blinking lime circle, completed rows a still green one, errored rows a still red one. With reduced motion, nothing blinks. | |
| SC5 | Durations of running rows tick every second. Those of stopped rows don't. | |
| SC6 | "New task" and the rows react to hover and press, and clicking them does nothing and shows no error. | |
| SC7 | The empty, first-load error (with Retry) and failed-poll states show as described in §3. | Checked with tests on the client or the screen, by making the mock empty or failing. |
| SC8 | The list is fetched every 10 s while the tab is visible, not while it is hidden, and right away when it becomes visible again. | |
| SC9 | Deleting the `mocks/` folder and changing only the API client is enough to call a real backend. | Review check. |
| SC10 | No raw colors, sizes or spacing: only toto-design components and tokens. | Per CLAUDE.md. |

## 7. Open Questions

> Note: the mock (TD4) has 3 completed tasks (one of them without issue title), not 2, so that it has 6 tasks today with 2 running.

| # | Question | Notes |
|---|----------|-------|
| OQ1 | ~~Which toto-design token gives the "lime" of the running circle, and is there a motion token for the slow blink?~~ **Resolved:** lime is `--tds-color-surface-highlight`; the blink runs for `--tds-motion-pulse` × 2.5 (2 s), in `app/globals.css`. toto-design has no status indicator, so `StatusCircle` is an app component and a toto-design candidate. | Resolved. |
| OQ2 | The layout was designed without a wireframe, from the description. Validate it on screen once built. | |
| OQ3 | Backend gaps G1–G4 to be planned in ape-tasks. The response shape of G1 is set by this feature's client. | |
