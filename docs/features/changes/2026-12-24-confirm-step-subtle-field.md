# Change: The confirm step matches its mockup   (2026-12-24)

## What changed
- **F02 New Coding Task**: §3 "Confirm step" row updated, and the "Field look" note removed (issue #25).

## Why
toto-design 0.11.2 adds `TextInput variant="subtle"`, a compact filled field for a value that is usually right. The bordered field, full-width and right-aligned buttons were a workaround for its absence.

## Impact (add / modify / remove)
- **toto-design:** modify. Upgraded to 0.11.2.
- **Base branch field:** modify. `subtle` variant, `md:w-1/4` on tablet and desktop, full width on phones. The helper text is rendered under the field, on one line, and tied to the input with `aria-describedby`.
- **Buttons:** modify. On the left at every size, confirm (✓) first, cancel (✕) second. Focus still starts on confirm (now the first button).
- **Unchanged:** `StartTaskFlow`, `POST /tasks`, Enter and Escape, the loader, the error and "Try again".

## Behavior to verify
- Desktop: field and buttons match the mockup; the helper text is on one line. Phone: the field is full width.
- Focus starts on confirm; Tab goes to cancel. Enter confirms from the field and the button, Escape cancels.
- While starting and after a failure, as before.

## Affected feature files
- [F02-new-coding-task.md](../F02-new-coding-task.md)
