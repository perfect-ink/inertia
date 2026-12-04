---
priority: p3
depends_on: [one-tasks-page-with-layout-switcher]
components: [frontend, backend]
---
# Right-click menus and bulk edit

Part of the Plane-inspired direction, see [docs/ui-direction.md](../ui-direction.md).

## Objective

Like Plane: right-click any task row or card for the same actions as its ••• menu, and select several tasks to change them together.

## Requirements

- Context menu on tasks (open, open in new tab, copy link, copy id, set status/priority/assignee, archive, delete) and on sidebar items (documents, folders, products). On touch, a long press opens it; the ••• button stays so nothing depends on right-click.
- Bulk: a checkbox appears on row hover (always visible once one is checked); Shift-click selects a range. A bar at the bottom shows the count and pickers for status, priority, assignee, epic, sprint, due date, plus archive and delete (delete asks in a Volta dialog).
- One bulk update endpoint (or batched calls) that checks write access per task and reports failures.

## Acceptance criteria

- Request tests for the bulk endpoint; component tests for selection; checked at desktop and 375px; feature docs updated; this file is removed.
