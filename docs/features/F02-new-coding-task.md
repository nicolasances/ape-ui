# F02 New Coding Task

> **Implementation status (v0.2.0, layout updated in v0.2.1):** the screen, the search, the issues panel and the confirmation overlay are built on the mocked GitHub client (`github/GitHubAPI.ts`, `mocks/mockGitHub.ts`). **Starting the task is not wired yet:** confirming (button or Enter) only closes the overlay, and there is no loading or error state on it. Still open: TD4, the start-task parts of §3 and §4, and SC6 and SC7. The autocomplete announces its active suggestion in a live region instead of `aria-activedescendant`, because toto-design's `ListItem` takes no `id`.

## 1. Purpose & Scope

The user starts an agent on a GitHub issue: they pick a repository, pick one of its open issues, confirm, and an agent-coder task is queued. This feature owns the **New coding task** screen (`/tasks/new`) end to end: the screen, its components, the confirmation overlay, the GitHub API client and its mock, and the call to ape-tasks `POST /tasks`. It is journey **J2 "Start a coding task"** of [00-user-journeys.md](./00-user-journeys.md). Source: [idea §6–§7](../idea.md#6-new-coding-task).

Only **coding** tasks exist for now, so the page has no task-type choice.

GitHub data (repos, issues) is **mocked** for now, behind the API client the real GitHub proxy will use (idea N1). Starting the task is **real**: it calls ape-tasks `POST /tasks`, which exists.

> **Layout:** follows the mockup [mockups/F02-new-coding-task.png](./mockups/F02-new-coding-task.png) (see OQ1, resolved).

**Out of scope**:
- Other task types, and a task-type choice.
- Repos outside the user's (`nicolasances`) repos, closed issues, pull requests.
- Creating or editing issues.
- Following the started task: the dashboard (F01) and a future task detail screen do that.
- The GitHub proxy itself (backend gaps GH1–GH4, §5.1 Missing).

## 2. Key User Stories

| # | As a User I want to .. | so that .. |
|---|------------------------|------------|
| US1 | open a "New coding task" page from the dashboard's "New task" button | I can start an agent without curl |
| US2 | see the repos I pushed to most recently | I can pick the usual repo in one click |
| US3 | find any of my repos by typing part of its name | I can reach a repo that is not in the recent list |
| US4 | see the 10 newest open issues in my repos or created by me, before picking a repo | I can start on a fresh issue right away |
| US5 | see the open issues of a repo once I select it | I can pick the issue to work on |
| US6 | confirm on an overlay, with the button or the Enter key, before the task starts | I don't start an agent by mistake |
| US7 | change the base branch before confirming | the agent works from the right branch |
| US8 | land back on the dashboard with a "Task started" message | I know the task was queued |

## 3. Interfaces

**Screen(s):** New coding task, at `/tasks/new`. Reached from the dashboard's "New task" button (F01). Not in the side menu. Layout per the mockup [mockups/F02-new-coding-task.png](./mockups/F02-new-coding-task.png). Built with toto-design (`Screen`, `Section`, `Stack`, `Row`, `Card`, `List`, `ListItem`, `TextInput`, `Button`, `Icon`, `Skeleton`, `Loader`), styled only with toto-design tokens.

**Components:**

| Screen | Component Name | Description | Expected Behavior |
|--------|----------------|-------------|-------------------|
| New coding task | Page header | A round, outlined back button on the left. The title "New coding task" and the secondary text "Pick an issue for an agent to implement" are centered. | Back returns to the dashboard and starts nothing. |
| New coding task | Recent repositories | The label "Recent repositories", then the 6 repos most recently pushed to as outlined chips with a repo icon. | Clicking one selects that repo, shown as selected (filled, `aria-pressed`). Placeholder chips while loading. If loading fails: a short message and "Retry", and the rest of the page still works. |
| New coding task | Repository search | A compact "Search" pill with a search icon and a `/` key hint, on the right of the repos row. It is the real field: no visible label, accessible name "Find a repository", and a fixed width that does not change while typing. Up to 8 suggestions (repo name, and its description in secondary text) drop down under the pill, aligned to its right edge. | Suggestions appear from 2 typed characters, about 300 ms after typing stops. Up/Down move through them, Enter or click selects, Escape closes the dropdown. Shows "No repositories match" or "Search failed" in the dropdown. Selecting a repo clears the field and selects the repo. Pressing `/` anywhere on the page focuses the pill, except while typing in a field or while the confirmation overlay is open. Usable while the repos load or fail. |
| New coding task | Issues heading | A large heading: "Latest issues" (no repo selected) or "Open issues in {repo}" (a repo selected), with the count ("10 issues", "1 issue") on the right. With a repo selected, a clear (✕) control sits next to the heading. | Clear goes back to "Latest issues". The count shows only when there are issues. There is no separate selected-repository bar: the clear control and the card's GitHub link replace it. |
| New coding task | Issues by repo | One card per repo. The card header shows the repo icon, the repo name, "· N issues" ("· 1 issue") and an open-in-GitHub link on the right. Each row shows `#number`, the issue title (2 lines at most, then "…") and the age ("3 days ago"), right-aligned. | Rows are clickable (hover and press feedback) and open the confirmation overlay. Groups are ordered by their newest issue, rows newest first inside a group. Grouping never changes which issues are shown. With a repo selected there is a single card. Loading: 2 placeholder cards of 3 placeholder rows, no count. Empty: "No open issues" or "No open issues in {repo}" under the heading, no card, no count. Error: "Couldn't load the issues." and "Retry". Selecting a repo replaces the list. Fetches made stale by a newer selection are ignored. |
| New coding task | Confirmation overlay | A dark backdrop over the whole screen (all of it, menu included) with a centered card: "Start a coding task?", the repo and "#number title" of the issue, a link to the issue on GitHub, a "Base branch" text field filled in with the repo's default branch, a "Cancel" button and a primary "Start coding task" button. | Opens on an issue click, with focus on "Start coding task". **Enter** confirms, from the button or from the base branch field. Escape, "Cancel" or a click on the backdrop closes it without starting anything. Focus stays inside the overlay while it is open and returns to the clicked issue when it closes. While starting: the button shows a loader, and both buttons and Enter are disabled. On failure: the overlay stays open with the error message and the button becomes "Try again". On success: go to the dashboard. |

**Additional Notes:**
- **The three lists load on their own:** recent repos, latest issues and repo search each have their own loading, empty and error state. One failing does not block the others.
- **Selection in the URL:** the selected repo is kept in the page URL (e.g. `/tasks/new?repo=ape-tasks`), so reload and the browser back button keep it.
- **Phones:** the header stays centered. The search pill moves to its own full-width row above the chips, and the chips wrap. Cards are full width, and each row shows `#number` and the title with the age under the title. On tablet and desktop, chips and pill share a row: if the chips do not fit they wrap, and the pill stays on the right of the first row. The overlay card fills the width, with the page margin. The phone header title shows the app name, because the page is not in the side menu (`pageTitle` falls back to it).
- **Backdrop color:** the idea asks for black at 70%. toto-design's overlay token `--tds-color-surface-overlay` is black at **60%**. The overlay uses the token (see TD5, OQ2).
- **Return to the dashboard:** after a successful start, the dashboard shows "Task started" for a few seconds (owned by F01, see F01 §3). The dashboard is still mocked, so the new task is not in its list until G1 exists.

## 4. Business Logic

- **Task type:** always `coding`.
- **Recent repos:** the 6 repos of the user most recently pushed to, most recent first (idea N2).
- **Repo search:** only the user's repos, by name, at most 8 results. A search starts from 2 characters, 300 ms after the last keystroke. Only the answer to the latest text is shown: answers to older texts are dropped.
- **Latest issues:** the open issues in the user's repos and the open issues created by the user, merged, deduplicated by issue URL, sorted by creation date (newest first), cut to 10. The merge is the proxy's job (GH3): the client receives one list.
- **Issues of a repo:** the open issues of that repo, newest first, at most 50. Pull requests are never shown.
- **Repo label:** the repo name (`ape-tasks`). The owner is always `nicolasances`, so it is not shown.
- **Start the task:** `POST /tasks` with `type: "coding"` and a payload of `repoURL` = the repo's HTTPS clone URL (`https://github.com/<owner>/<name>.git`), `issueURL` = the issue's web URL, and `baseBranch` = the base branch field, trimmed. An empty field sends no `baseBranch`.
- **Base branch default:** the repo's default branch, as given by GitHub. The field accepts any text, and the agent fails the task if the branch does not exist (not checked here).
- **One start at a time:** while `POST /tasks` is running, another confirm (click or Enter) does nothing, so a task is never queued twice.
- **Errors of `POST /tasks`:** a 400 shows the message the service returns. Any other failure shows "Couldn't start the task. Try again."

## 5. Technical Decisions & Integrations

| # | Decision | Rationale |
|---|----------|-----------|
| TD1 | GitHub data comes through **one GitHub API client** (one class on top of toto-react's `TotoAPI`, per `CLAUDE.md`), with one method per need: recent repos, search repos, latest issues, issues of a repo. It is shaped after the **target** proxy endpoints GH1–GH4, and reads a mock for now. | Same pattern as the ape-tasks client of F01 (TD1, TD2): the swap to the real proxy is a change inside the client only. |
| TD2 | The GitHub mock is a **fixed dataset in one file under `mocks/`**: about 8 repos (with descriptions, default branches including one that is not `main`), and issues spread over them (one repo with no open issues; at least one issue with a long title). Repo search filters the mock repos by name. | Covers every state, and is easy to find and delete. |
| TD3 | The mock uses **real repo URLs** of the user's repos. | `POST /tasks` is real (TD4): a fake repo URL would queue a task that fails. See OQ3 about issue URLs. |
| TD4 | Starting the task calls the **real** ape-tasks `POST /tasks`, through a new method on the existing ape-tasks API client. | The endpoint exists (idea N5). |
| TD5 | The backdrop uses toto-design's `--tds-color-surface-overlay` (black, 60%) and `--tds-z-index-overlay`, not the 70% of the idea. | No raw colors (CLAUDE.md). A 70% value needs a toto-design token (OQ2). |
| TD6 | The confirmation overlay is an **app component**: toto-design has no dialog or modal. It handles focus trapping, Escape, Enter and focus return. | toto-design candidate, like the status pill of F01. |
| TD7 | The repository search is built from toto-design's `TextInput` and a `List` of suggestions, with combobox semantics (the field announces the open list and the active suggestion). toto-design has no autocomplete. | Accessible keyboard use. toto-design candidate. |
| TD8 | The GitHub client's API name and endpoint variable depend on who hosts the proxy (OQ4). If it is ape-tasks, the client uses the existing `apeTasks` endpoint. If it is a new service, a new `ApiName` and `NEXT_PUBLIC_*` variable are added to `config/endpoints.ts` and `.env.example`. Not needed while the client reads the mock. | Per CLAUDE.md "Call a backend API". |

### 5.1. API Integrations

| Component or Screen | API Integration | Description |
|---------------------|-----------------|-------------|
| Confirmation overlay | ape-tasks `POST /apetasks/tasks` | Queues the coding task. Request `{ type: "coding", payload: { repoURL, issueURL, baseBranch? } }`. Answers 200 with `{ taskId, taskFile }`, 400 with every validation problem in one message, 500 on a storage failure. Needs the signed-in user's Toto token (added by `TotoAPI`). |
| Recent repositories | Mock, in place of GH1 (does not exist yet) | The 6 repos most recently pushed to. |
| Repository search | Mock, in place of GH2 (does not exist yet) | The user's repos whose name matches the text. |
| Issues panel (Latest issues) | Mock, in place of GH3 (does not exist yet) | The 10 newest open issues in the user's repos or created by the user. |
| Issues panel (a repo selected) | Mock, in place of GH4 (does not exist yet) | The open issues of the repo. |

**Missing**

**Critical open points** for the real integration. They do not block this feature, which runs on the mock. Also listed in [idea §7](../idea.md#7-backend-gaps-github-proxy), with the GitHub REST endpoint behind each one.

| Component or Screen | Missing API endpoint |
|---------------------|----------------------|
| Recent repositories | **GH1:** list the user's repos, most recently pushed first, with a limit. Each repo: owner, name, description, HTTPS clone URL, web URL, default branch. |
| Repository search | **GH2:** search the user's repos by name, with a limit. Same repo fields. |
| Issues panel (Latest issues) | **GH3:** the newest open issues in the user's repos or created by the user, merged and deduplicated, with a limit. Each issue: number, title, web URL, creation date, author, and its repo (same fields as above). |
| Issues panel (a repo selected) | **GH4:** the open issues of one repo, newest first, without pull requests, with a limit. Same issue fields. |

## 6. Success Criteria

| # | Criterion | Notes |
|---|-----------|-------|
| SC1 | "New task" on the dashboard opens `/tasks/new`. The back control returns to the dashboard. | |
| SC2 | With the mock, the page shows the 6 most recently pushed repos and the 10 newest open issues, with no pull requests. | |
| SC3 | Typing 2+ characters in the search shows matching repos only after typing pauses. The keyboard (Up, Down, Enter, Escape) works, and so does the mouse. Only the answer to the latest text shows. | Test with a slow mock: an older answer arriving last is ignored. |
| SC4 | Selecting a repo (recent or search) shows "Open issues in {repo}" and puts the repo in the URL. Clearing it shows "Latest issues" again. Reload keeps the selection. | |
| SC5 | Clicking an issue opens the overlay on a dark full-screen backdrop, with the repo, the issue and the base branch filled in with the repo's default branch. Escape, Cancel and a click on the backdrop close it, and nothing is sent. | |
| SC6 | Enter (from the button or the base branch field) and the "Start coding task" button both send exactly one `POST /tasks` with `type: "coding"`, the clone URL, the issue URL, and the base branch (none when the field is empty). Pressing Enter twice queues one task. | Test on the client request. |
| SC7 | On success the app goes to the dashboard, which shows "Task started". On failure the overlay stays open with the error, and "Try again" works. | |
| SC8 | Loading, empty and error states of recent repos, search and issues show as in §3, independently of each other. | Checked by making the mock empty, slow or failing. |
| SC9 | Deleting the GitHub mock and changing only the GitHub API client is enough to call the real proxy. | Review check. |
| SC10 | No raw colors, sizes or spacing: only toto-design components and tokens. Overlay and autocomplete are usable with the keyboard only, and screen readers announce them. | Per CLAUDE.md. |

## 7. Open Questions

| # | Question | Notes |
|---|----------|-------|
| OQ1 | ~~The layout was designed without a wireframe, from the description.~~ | **Resolved:** the mockup [mockups/F02-new-coding-task.png](./mockups/F02-new-coding-task.png) gives the layout, applied in §3 (issue #10). |
| OQ2 | The idea asks for a backdrop of black at 70%. toto-design's overlay token is 60%. Is 60% fine, or should toto-design get a darker overlay token? | The overlay uses the 60% token for now. |
| OQ3 | `POST /tasks` is real but the issues are mocked: confirming a mocked issue queues a real agent-coder run on that issue URL. Should the mock point to real issues of a sandbox repo, or to issue numbers that do not exist (the task then fails at the agent)? | Decide before testing against a deployed ape-tasks. |
| OQ4 | Who hosts the GitHub proxy (GH1–GH4): ape-tasks, or a new service? Which GitHub credential does it use (a fine-grained read-only token, or a GitHub App)? | Decides the API name and endpoint variable (TD8). |
| OQ5 | Is 50 enough for the open issues of a repo, or do we need paging ("Show more")? | 50 for now. |
