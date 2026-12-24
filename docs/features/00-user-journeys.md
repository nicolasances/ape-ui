# User Journeys

This file maps the journeys through Ape UI, the complete screen inventory and the navigation map. It is the backbone of the feature breakdown and of the coverage check. Source: [`../idea.md`](../idea.md).

## Journeys

| # | Journey | Goal | Screen sequence |
|---|---------|------|-----------------|
| J1 | Check on the agents | See how many agents are running and how today's task runs are going | Dashboard (Home) |
| J2 | Start a coding task | Put an agent on a GitHub issue | Dashboard (Home) → New coding task (pick a repo, pick an issue, confirm on the page, as a second step) → Dashboard (Home), with "Task started" |

Future journey, not in scope (see [idea §4](../idea.md#4-future-features)): "Follow a task" (Dashboard → Task detail).

## Screen Inventory

| Screen | Route | Owning Feature (capability) | Notes |
|--------|-------|-----------------------------|-------|
| Dashboard (Home) | `/` | [F01 Agent Dashboard](./F01-agent-dashboard.md) | Replaces the placeholder home page. Already in the side menu as "Home". |
| New coding task | `/tasks/new` | [F02 New Coding Task](./F02-new-coding-task.md) | Reached from "New task" on the dashboard. Not in the side menu. The confirm step is part of this screen (`?issue=` in the URL), not a screen of its own. |
| Settings | `/settings` | none (exists already, from the app template) | Not part of this idea. |

## Cross-cutting shared components

- **User button and avatar** (`components/frame/UserButton.tsx`, `UserAvatar.tsx`): at the bottom of the side menu (sidebar on wide screens, overlay on phones), so on every screen. It shows who is signed in and opens a popover with a Log off button. Toto-design candidates: Avatar and Popover.

The status pill is used by the dashboard only. The confirm step and the repository search are used by the New coding task screen only.
