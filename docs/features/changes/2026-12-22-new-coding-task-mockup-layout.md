# Change: New coding task layout follows the mockup   (2026-12-22)

## What changed
- **F02 New Coding Task**: the layout of the screen now follows the mockup `mockups/F02-new-coding-task.png` (issue #10). Header, repositories row, search, issues heading and issues are laid out differently. No business logic changed.
- **F02 §3** rewritten to this layout and pointed at the mockup. **OQ1** is resolved.

## Why
F02 was first built without a wireframe (OQ1), and the result was not the layout wanted. The issue list was also hard to scan as one flat list.

## Impact (add / modify / remove)
- **Header:** modify. A round, outlined back button on the left, title and subtitle centered.
- **Repositories row:** modify. Outlined chips with a repo icon, the selected one filled with `aria-pressed`. New icon `public/icons/repo.svg`.
- **Search:** modify. A compact "Search" pill with a `/` key hint on the right of the chips row (own full-width row on phones), accessible name still "Find a repository", suggestions dropping down under its right edge. Add: `/` anywhere on the page focuses it, except while typing in a field or while the confirmation overlay is open.
- **Issues:** modify. A large heading with the count ("N issues") on the right, and a clear control next to it when a repo is selected. Issues grouped by repo in cards (repo icon, name, count, GitHub link), rows with `#number`, title and age.
- **Remove:** the selected-repository bar (the clear control and the card's GitHub link replace it).
- **Unchanged:** which repos and issues are loaded, the GitHub client and mock, the autocomplete rules, the repo in the URL, the confirmation overlay, the dashboard.

## Behavior to verify
- Header: back button round and outlined, title and subtitle centered, also on a phone.
- Chips and pill share a row on tablet and desktop, the pill on the right. On a phone the pill is full width above the chips, and the chips wrap.
- Typing keeps the pill's width. Suggestions appear from 2 characters after a pause, with Up/Down/Enter/Escape working, under the pill's right edge.
- `/` focuses the pill from anywhere on the page, but not while typing in a field, and not while the overlay is open.
- "Latest issues" shows "10 issues" and one card per repo, groups ordered by their newest issue, rows newest first. "1 issue" in the singular.
- Selecting a repo shows "Open issues in {repo}", its count, one card, and a ✕ that goes back to "Latest issues". No selected-repository bar.
- Clicking a row opens the confirmation overlay.
- Loading shows 2 placeholder cards of 3 rows and no count. Empty shows "No open issues" with no card and no count. Error shows "Couldn't load the issues." and "Retry". The chips and the pill fail and load on their own.

## Affected feature files
- [F02-new-coding-task.md](../F02-new-coding-task.md)
- [mockups/F02-new-coding-task.png](../mockups/F02-new-coding-task.png)
