---
priority: p2
depends_on: [one-tasks-page-with-layout-switcher]
components: [frontend]
---
# Inline quick add in every group

Part of the Plane-inspired direction, see [docs/ui-direction.md](../ui-direction.md).

## Objective

Add a task where you are looking: a muted "+ New task" row at the bottom of every List group and Board column (and on hover over a Calendar day), like Plane.

## Requirements

- Clicking it turns the row into a title field; Enter saves and leaves a fresh field for the next one; Escape cancels.
- The new task takes the group's value (its status, assignee, epic, sprint, due date and so on) and belongs to the open product.
- A failed save shows the error and keeps the typed title.

## Acceptance criteria

- Works in List, Board and Calendar, for each Group by value; tests cover the inherited values; feature docs updated; this file is removed.
