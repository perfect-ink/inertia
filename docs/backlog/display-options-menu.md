---
priority: p1
depends_on: [one-tasks-page-with-layout-switcher]
components: [frontend, backend]
---
# Display options menu

Part of the Plane-inspired direction, see [docs/ui-direction.md](../ui-direction.md).

## Objective

One **Display** menu in the Tasks header holds every "how it looks" choice, instead of checkboxes and selects scattered over each page (Task table's Columns and Group by, the Workboard's "Organize by epic").

## Requirements

- **Properties**: toggle chips for what each row or card shows (ID, status, priority, assignees, start, due, epic, sprint, milestone, estimate, tags, subtask count, attachment count). Per layout where it makes sense (Table uses them as columns).
- **Group by** and, on Board, **Sub-group by**: none, status, status group, priority, assignee, epic, sprint, milestone, type, tag. This absorbs `kanban-group-by-field-and-wip-limits.md`'s Group by.
- **Order by**: manual, last created, last updated, start date, due date, priority.
- **Show subtasks** (nest under their parent) and **Show empty groups** toggles.
- Choices are kept per product per layout (on the device), and saved views store them.
- The menu is a Volta popover, keyboard reachable, fits 375px.

## Acceptance criteria

- Every layout honours the menu; the old per-page controls it replaces are gone.
- Unit tests for the grouping and ordering functions in `src/data/`; the feature docs are updated; this file is removed.
