# User Journeys

This file maps the journeys through Ape UI, the complete screen inventory and the navigation map. It is the backbone of the feature breakdown and of the coverage check. Source: [`../idea.md`](../idea.md).

## Journeys

| # | Journey | Goal | Screen sequence |
|---|---------|------|-----------------|
| J1 | Check on the agents | See how many agents are running and how today's task runs are going | Dashboard (Home) |

Future journeys, not in scope (see [idea §4](../idea.md#4-future-features)): "Start a task" (Dashboard → New task dialog) and "Follow a task" (Dashboard → Task detail).

## Screen Inventory

| Screen | Route | Owning Feature (capability) | Notes |
|--------|-------|-----------------------------|-------|
| Dashboard (Home) | `/` | [F01 Agent Dashboard](./F01-agent-dashboard.md) | Replaces the placeholder home page. Already in the side menu as "Home". |
| Settings | `/settings` | none (exists already, from the app template) | Not part of this idea. |

## Cross-cutting shared components

None. The status circle is used by the dashboard only.
