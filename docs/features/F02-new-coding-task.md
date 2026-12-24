# F02 New Coding Task

> **Implementation status (v0.2.0, layout updated in v0.2.1, start-task wired in v0.2.4, confirm step on the page in v0.2.7):** the screen, the search, the issues panel and the confirm step are built on the real GitHub client (`github/GitHubAPI.ts`), which reads repos and issues from ape-tasks `/github/...` (issue #14). **Starting the task is wired** (issue #16): confirming calls ape-tasks `POST /tasks` (`ApeTasksAPI.startCodingTask`), with a loading and a failed state on the confirm step, and the dashboard shows "Task started" (F01). Nothing is left open in TD4, §3, §4, SC6 and SC7 except the manual check with a real agent. The repository search results follow the mockup [mockups/Repo-search.png](./mockups/Repo-search.png) (issue #20): the field's `aria-activedescendant` points to the highlighted result, which screen readers announce. **Confirming is a second step on the page, not a popup** (issue #23): the picked issue is in the URL (`?issue=`), so reload and browser Back work. Change: [changes/2026-12-24-confirm-on-the-page.md](./changes/2026-12-24-confirm-on-the-page.md).

## 1. Purpose & Scope

The user starts an agent on a GitHub issue: they pick a repository, pick one of its open issues, confirm, and an agent-coder task is queued. This feature owns the **New coding task** screen (`/tasks/new`) end to end: the screen, its components, the confirm step, the GitHub API client, and the call to ape-tasks `POST /tasks`. It is journey **J2 "Start a coding task"** of [00-user-journeys.md](./00-user-journeys.md). Source: [idea §6–§7](../idea.md#6-new-coding-task).

Only **coding** tasks exist for now, so the page has no task-type choice.

GitHub data (repos, issues) is **real**: it comes from the GitHub proxy of ape-tasks (`/github/...`), through the GitHub API client (idea N1). Only **public** repos are available: the proxy never returns private ones. Starting the task is **real**: it calls ape-tasks `POST /tasks`, which exists.

> **Layout:** follows the mockup [mockups/F02-new-coding-task.png](./mockups/F02-new-coding-task.png) (see OQ1, resolved).

**Out of scope**:
- Other task types, and a task-type choice.
- Repos outside the user's (`nicolasances`) repos, closed issues, pull requests.
- Creating or editing issues.
- Following the started task: the dashboard (F01) and a future task detail screen do that.
- The GitHub proxy itself (built in ape-tasks, [PR #22](https://github.com/nicolasances/ape-tasks/pull/22)).

## 2. Key User Stories

| # | As a User I want to .. | so that .. |
|---|------------------------|------------|
| US1 | open a "New coding task" page from the dashboard's "New task" button | I can start an agent without curl |
| US2 | see the repos I pushed to most recently | I can pick the usual repo in one click |
| US3 | find any of my repos by typing part of its name | I can reach a repo that is not in the recent list |
| US4 | see the 10 newest open issues in my own repos, before picking a repo | I can start on a fresh issue right away |
| US5 | see the open issues of a repo once I select it | I can pick the issue to work on |
| US6 | confirm on the page, as a second step, with the button or the Enter key, before the task starts | I don't start an agent by mistake |
| US7 | change the base branch before confirming | the agent works from the right branch |
| US8 | land back on the dashboard with a "Task started" message | I know the task was queued |

## 3. Interfaces

**Screen(s):** New coding task, at `/tasks/new`. Reached from the dashboard's "New task" button (F01). Not in the side menu. Layout per the mockup [mockups/F02-new-coding-task.png](./mockups/F02-new-coding-task.png). Built with toto-design (`Screen`, `Section`, `Stack`, `Row`, `Card`, `List`, `ListItem`, `SearchInput`, `TextInput`, `Button`, `Icon`, `Skeleton`, `Loader`), styled only with toto-design tokens.

**Components:**

| Screen | Component Name | Description | Expected Behavior |
|--------|----------------|-------------|-------------------|
| New coding task | Page header | A round, outlined back button on the left. The title "New coding task" and the secondary text "Pick an issue for an agent to implement" are centered. | Back returns to the dashboard and starts nothing. |
| New coding task | Recent repositories | The label "Recent repositories", then the 6 repos most recently pushed to as outlined chips with a repo icon. | Clicking one selects that repo, shown as selected (filled, `aria-pressed`). Placeholder chips while loading. If loading fails: a short message and "Retry", and the rest of the page still works. |
| New coding task | Repository search | toto-design's `SearchInput`: a compact, filled field with a magnifier, on the right of the repos row, lined up with the first row of chips. The `/` hint shows only while the field is empty and not focused, and not on touch devices. It is the real field: no visible label, accessible name "Find a repository", and a fixed width that does not change while typing. Up to 8 suggestions drop down under the field, aligned to its right edge, in a raised popup with rounded corners and a shadow (per [mockups/Repo-search.png](./mockups/Repo-search.png)): wider than the field on tablet and desktop, as wide as the field on phones. Each suggestion is one line: the repo icon, the name, the description in smaller secondary text, and the age since the last push on the right ("2 days ago", "1 week ago"). In the name, the part that matches the typed text (any case, anywhere in the name) has regular weight and the rest is bold. Names and descriptions are cut with "…", never the age. On phones: icon, name and age only. The popup is a `listbox` and each suggestion an `option` with an `id` and `aria-selected`. | Suggestions appear from 2 typed characters, about 300 ms after typing stops. Up/Down move through them, Enter or click selects, Escape closes the dropdown. Keyboard and mouse share one highlight: Up, Down and hovering move it, and at most one suggestion is highlighted (dark background, light text, highlighted icon). Nothing is highlighted when the results appear, so Enter does nothing until one is. The field's `aria-activedescendant` points to the highlighted suggestion. Shows "No repositories match" or "Search failed" in the dropdown. Selecting a repo clears the field and selects the repo. Pressing `/` anywhere on the page focuses the field (the shortcut is `SearchInput`'s own), except while typing in a field or while the confirmation overlay is open. Usable while the repos load or fail. |
| New coding task | Issues heading | A large heading: "Latest issues" (no repo selected) or "Open issues in {repo}" (a repo selected), with the count ("10 issues", "1 issue") on the right. With a repo selected, a clear (✕) control sits next to the heading. If the repo does not exist (or is private), the panel shows "Repository not found" under the heading, with no count and no Retry: the clear control goes back to "Latest issues". | Clear goes back to "Latest issues". The count shows only when there are issues. There is no separate selected-repository bar: the clear control and the card's GitHub link replace it. |
| New coding task | Issues by repo | One card per repo. The card header shows the repo icon, the repo name, "· N issues" ("· 1 issue") and an open-in-GitHub link on the right. Each row shows `#number`, the issue title (2 lines at most, then "…") and the age ("3 days ago", "1 week ago" from 7 days), right-aligned. | Rows are clickable (hover and press feedback) and open the confirm step. Groups are ordered by their newest issue, rows newest first inside a group. Grouping never changes which issues are shown. With a repo selected there is a single card. Loading: 2 placeholder cards of 3 placeholder rows, no count. Empty: "No open issues" or "No open issues in {repo}" under the heading, no card, no count. Error: "Couldn't load the issues." and "Retry". Selecting a repo replaces the list. Fetches made stale by a newer selection are ignored. |
| New coding task | Confirm step | Replaces the issues (the page header, the recent repositories and the search stay). From top to bottom: the heading "Start a coding task on" (no count); one card like those of the issue list, with the repo name and its GitHub link in the header and only the picked issue as a row (`#number`, title, age; not clickable); the "Base branch" `TextInput` (`subtle`: compact, filled, no border) with a branch icon and the repo's default branch as its value, a quarter of the content width on tablet and desktop (`md:w-1/4`) and full width on phones; under it, on one line and wider than the field, the helper text "The repo's default branch. Type another one to override it.", tied to the input with `aria-describedby`; then two round buttons on the left, at every screen size, confirm first (✓, `filled`, `aria-label` "Start coding task") and cancel second (✕, `primary`, `aria-label` "Cancel"). Mockup: [mockups/new-task-step-2.png](../mockups/new-task-step-2.png). | The picked issue is in the URL, separate from the repo: `?issue=ape-ui/8` (picked from "Latest issues") or `?repo=ape-ui&issue=ape-ui/8`. After a reload the issue is looked for in the open issues of its repo (placeholder while loading, "Couldn't load the issue." and "Retry" on failure, "Issue not found" and a way back when it is not there). Cancel, Escape and browser Back return to the list the user came from and send nothing. The round back arrow of the header still goes to the dashboard. Picking a repo (chips, search) leaves the step and shows that repo's issues. Focus starts on confirm, and Enter confirms from the button or the field. On cancel, focus returns to the clicked issue if it is in the list. While starting: confirm shows its loader, and cancel, Escape, the back arrow, the chips and the search are blocked. If the user leaves anyway (browser Back), the answer does not take them to the dashboard. On failure: the error shows, announced, between the field and the buttons, and ✓ ("Try again") tries again. On success: the dashboard. |

**Additional Notes:**
- **The three lists load on their own:** recent repos, latest issues and repo search each have their own loading, empty and error state. One failing does not block the others.
- **Selection in the URL:** the selected repo is kept in the page URL (e.g. `/tasks/new?repo=ape-tasks`), so reload and the browser back button keep it.
- **Phones:** the header stays centered. The search field moves to its own full-width row above the chips, and the chips wrap. Cards are full width, and each row shows `#number` and the title with the age under the title. On tablet and desktop, chips and field share a row: if the chips do not fit they wrap, and the field stays on the right, lined up with the first row of chips (also while the repos load, are empty or fail). The confirm step fills the width. The phone header title shows the app name, because the page is not in the side menu (`pageTitle` falls back to it).
- **Return to the dashboard:** after a successful start, the dashboard shows "Task started" for a few seconds (owned by F01, see F01 §3). 

## 4. Business Logic

- **Task type:** always `coding`.
- **Recent repos:** the 6 repos of the user most recently pushed to, most recent first (idea N2).
- **Repo search:** only the user's repos, by name, at most 8 results. A search starts from 2 characters, 300 ms after the last keystroke. Only the answer to the latest text is shown: answers to older texts are dropped.
- **Latest issues:** the 10 newest open issues, only in the user's own repos (owner `nicolasances`). The proxy also returns issues the user created in other people's repos: the client drops them, so the list can show fewer than 10. Only public repos are available.
- **Issues of a repo:** the open issues of that repo, newest first, at most 50. Pull requests are never shown. An unknown or private repo is a 404: the panel shows "Repository not found" (no Retry). Any other failure shows "Couldn't load the issues." and Retry.
- **Repo label:** the repo name (`ape-tasks`). The owner is always `nicolasances` (issues of other owners are dropped), so it is not shown, and grouping by name is correct.
- **Start the task:** `POST /tasks` with `type: "coding"` and a payload of `repoURL` = the repo's HTTPS clone URL (`https://github.com/<owner>/<name>.git`), `issueURL` = the issue's web URL, and `baseBranch` = the base branch field, trimmed. An empty field sends the repo's default branch (`defaultBranch`), never no `baseBranch`: agent-coder would use `main`, which is wrong for repos with another default branch.
- **Base branch default:** the repo's default branch, as given by GitHub. The field accepts any text, and the agent fails the task if the branch does not exist (not checked here).
- **One start at a time:** while `POST /tasks` is running, another confirm (click or Enter) does nothing, so a task is never queued twice.
- **Errors of `POST /tasks`:** a 400 shows the message the service returns. Any other failure shows "Couldn't start the task. Try again."

## 5. Technical Decisions & Integrations

| # | Decision | Rationale |
|---|----------|-----------|
| TD1 | GitHub data comes through **one GitHub API client** (`github/GitHubAPI.ts`, on toto-react's `TotoAPI` with the API name `apeTasks`, per `CLAUDE.md`), one method per need: recent repos, search repos, latest issues, issues of a repo. The HTTP client is injectable, as the test seam (like `ApeTasksAPI`). An error status or an answer without the expected list throws `GitHubAPIError`, and a 404 on the issues of a repo throws `RepoNotFoundError`. | Same pattern as the ape-tasks client of F01. |
| TD4 | Starting the task calls the **real** ape-tasks `POST /tasks`, through a new method on the existing ape-tasks API client. | The endpoint exists (idea N5). |
| TD5 | The picked issue is in the URL (`?issue=<repo>/<number>`), not in memory. | Reload and browser Back work, and the page knows which list the user came from. |
| TD6 | The confirm step is built from toto-design (`Card`, `TextInput`, `Button`) and the app's issue card. The app has no dialog code any more. | A page step needs no backdrop, focus trap or portal. |
| TD7 | The repository search is built from toto-design's `SearchInput` and a list of suggestions built in the app (`RepoSuggestionRow` in `components/newTask/`, styled with tokens), with combobox semantics (the field announces the open list, and `aria-activedescendant` points to the highlighted suggestion). toto-design's `ListItem` does not fit: its title is a plain string, its icon has a round frame and it takes no `id`. toto-design has no autocomplete. `SearchInput` is only the field: its `/` shortcut ignores pressing while an `aria-modal` element is open (the page has none since the confirm step replaced the overlay). | Accessible keyboard use. toto-design candidate. |
| TD8 | The GitHub proxy is hosted by ape-tasks, so the client uses the existing `apeTasks` endpoint: no new variable. The unit tests use small fixtures under `test/fixtures/`, no network. | Per CLAUDE.md "Call a backend API". |

### 5.1. API Integrations

| Component or Screen | API Integration | Description |
|---------------------|-----------------|-------------|
| Confirm step | ape-tasks `POST /apetasks/tasks` | Queues the coding task. Request `{ type: "coding", payload: { repoURL, issueURL, baseBranch? } }`. Answers 200 with `{ taskId, taskFile }`, 400 with every validation problem in one message, 500 on a storage failure. Needs the signed-in user's Toto token (added by `TotoAPI`). |
| Recent repositories | ape-tasks `GET /github/repos?limit=6` | The 6 public repos most recently pushed to. |
| Repository search | ape-tasks `GET /github/repos?name=<text>&limit=8` | The user's repos whose name matches the text. The text is trimmed and encoded; an empty text makes no call. |
| Issues panel (Latest issues) | ape-tasks `GET /github/issues?limit=10` | The newest open issues. The client keeps those in the user's own repos. |
| Issues panel (a repo selected) | ape-tasks `GET /github/repos/{name}/issues?limit=50` | The open issues of the repo. 404 = unknown or private repo. |

**Missing:** nothing for the GitHub data. GH1–GH4 are done in ape-tasks ([contract](https://github.com/nicolasances/ape-tasks/blob/main/docs/interfaces/api-endpoints.md#github)).

## 6. Success Criteria

| # | Criterion | Notes |
|---|-----------|-------|
| SC1 | "New task" on the dashboard opens `/tasks/new`. The back control returns to the dashboard. | |
| SC2 | With ape-tasks running, the page shows the 6 public repos most recently pushed to and at most 10 of the newest open issues, all in `nicolasances` repos, with no pull requests. | |
| SC3 | Typing 2+ characters in the search shows matching repos only after typing pauses. The keyboard (Up, Down, Enter, Escape) works, and so does the mouse. Only the answer to the latest text shows. | Test with a slow fake client: an older answer arriving last is ignored. |
| SC4 | Selecting a repo (recent or search) shows "Open issues in {repo}" and puts the repo in the URL. Clearing it shows "Latest issues" again. Reload keeps the selection. | |
| SC5 | Clicking an issue shows the confirm step on the page, with the repo, the issue and the base branch filled in with the repo's default branch. No popup opens. Escape, cancel and browser Back return to the list the user came from, and nothing is sent. | |
| SC6 | Enter (from the button or the base branch field) and the "Start coding task" button both send exactly one `POST /tasks` with `type: "coding"`, the clone URL, the issue URL, and the base branch (the repo's default branch when the field is empty). Pressing Enter twice queues one task. | Tests on the client request and on the start flow. |
| SC7 | On success the app goes to the dashboard, which shows "Task started". On failure the message shows and ✓ ("Try again") tries again. | |
| SC8 | Loading, empty and error states of recent repos, search and issues show as in §3, independently of each other. `/tasks/new?repo=does-not-exist` shows "Repository not found" without Retry, and the clear control works. | Checked by making ape-tasks empty, slow or failing. |
| SC9 | `mocks/mockGitHub.ts` is gone and nothing imports it. | Review check. |
| SC10 | No raw colors, sizes or spacing: only toto-design components and tokens. The confirm step and autocomplete are usable with the keyboard only, and screen readers announce them. | Per CLAUDE.md. |

## 7. Open Questions

| # | Question | Notes |
|---|----------|-------|
| OQ1 | ~~The layout was designed without a wireframe, from the description.~~ | **Resolved:** the mockup [mockups/F02-new-coding-task.png](./mockups/F02-new-coding-task.png) gives the layout, applied in §3 (issue #10). |
| OQ2 | ~~The idea asks for a backdrop of black at 70%.~~ | **No longer relevant:** there is no backdrop (issue #23). |
| OQ3 | ~~`POST /tasks` is real but the issues are mocked.~~ | **Resolved:** the issues are real (issue #14). |
| OQ4 | ~~Who hosts the GitHub proxy?~~ | **Resolved:** ape-tasks, API name `apeTasks` (TD8). |
| OQ5 | Is 50 enough for the open issues of a repo, or do we need paging ("Show more")? | 50 for now. |
