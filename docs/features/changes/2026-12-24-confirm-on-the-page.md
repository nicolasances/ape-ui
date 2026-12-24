# Change: The New coding task page confirms on the page, not in a popup   (2026-12-24)

## What changed
- **F02 New Coding Task**: clicking an issue shows a second step on the page instead of an overlay (issue #23).
- **F02** status note, §1, US6, §3, §4, TD5, TD6, TD7, §5.1, SC5, SC6, SC7, SC10 and OQ2 updated.
- **User journeys**: J2 and the notes that mention the overlay.

## Why
The popup broke the flow of the page and did not look like the rest of it. The picked issue lived in memory only, so a reload lost it and browser Back left the page. The app kept its own dialog code (backdrop, focus trap, portal) for this one use.

## Impact (add / modify / remove)
- **Confirm step:** add. Heading, a card with the picked issue, the "Base branch" `TextInput`, and round confirm (✓) and cancel (✕) buttons. New icon `public/icons/branch.svg`.
- **URL:** modify. `?issue=<repo>/<number>`, next to `?repo=`. After a reload the issue is found with `GitHubAPI.getIssuesOfRepo` ("Issue not found" when it is not among the 50 newest open issues of the repo).
- **Navigation:** cancel, Escape and browser Back return to the list the user came from. Picking a repo leaves the step.
- **While starting:** cancel, Escape, the back arrow, the chips and the search are blocked (the page header, chips and search are `inert`). If the user leaves anyway, the answer no longer sends them to the dashboard.
- **Remove:** `ConfirmTaskOverlay`, `ConfirmTaskDialog`, `focusTrap.ts` and their tests.
- **Unchanged:** `StartTaskFlow`, `POST /tasks`, the dashboard's "Task started", ape-tasks.

## Behavior to verify
- Click an issue: the step shows, no popup. Reload: the same issue. A made-up `?issue=ape-ui/99999` shows "Issue not found".
- Cancel, Escape and browser Back return to the list, send nothing, and (cancel) focus goes back to the clicked issue.
- Confirm twice quickly: one `POST /tasks`. While starting, nothing on the page leaves the step.
- With ape-tasks down: the error shows between the field and the buttons, and ✓ reads "Try again".
- On a phone and with the keyboard only.

## Affected feature files
- [F02-new-coding-task.md](../F02-new-coding-task.md)
- [00-user-journeys.md](../00-user-journeys.md)
