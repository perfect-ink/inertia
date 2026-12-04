---
priority: p1
components: [frontend]
---
# Task peek panel

Part of the Plane-inspired direction, see [docs/ui-direction.md](../ui-direction.md).

## Objective

Clicking a task anywhere (any Tasks layout, My work, Inbox, search) opens it in a **peek** panel on the right without leaving the page, like Plane's side peek. Today the task detail dialog opens only from the Workboard's pencil, and a task notification opens the Workboard, not the task (`docs/features/notifications_inbox.md`).

## Requirements

- Side panel (about 480–560px) over the right of the content; the list stays visible and scrollable. Escape or the × closes it; ↑/↓ move to the previous or next task in the list.
- Header: product, task id (copy on click), copy link, ••• menu (copy, archive, delete), and a switch between **Side**, **Modal** and **Full page**. Side is the default each time.
- Body: editable title, description (the same editor as documents, minus page styles), a property column (status, priority, assignees, dates, epic, sprint, milestone, estimate, tags, custom fields), subtasks, links to the document the task came from, files, then activity and comments (filled in by `activity-log-per-item.md` and `comments-on-items.md` when built).
- Each task has a URL (`/tasks/:id` or the product path) that opens the full page, so links and notifications open the task.
- Phone: the panel is full screen.
- Replaces `components/tasks/TaskDetail.tsx`'s dialog; reuse its form logic.

## Acceptance criteria

- Opens from every list that shows tasks; edits save as you go and show in the list behind it.
- Notifications open the task. Tests cover open, switch mode and keyboard; checked at desktop and 375px, light and dark; feature docs (task_detail, notifications_inbox) updated; this file is removed.
