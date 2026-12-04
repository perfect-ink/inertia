---
priority: p1
components: [frontend]
---
# One Tasks page with a layout switcher

Part of the Plane-inspired direction, see [docs/ui-direction.md](../ui-direction.md).

## Objective

Today a product's tasks are spread over separate pages and tabs: the Tasks board/list, Task table, Calendar, Timeline, the folder's Cards and Gantt tabs (see `frontend/src/components/file-manager/projectSections.ts`). Make the product's **Tasks** page one page that shows the same tasks in the layout you pick, the way Plane's work items page does.

## Requirements

- Header on one row: breadcrumb (Product > Tasks) on the left; a layout switcher with icon buttons for **List, Board, Calendar, Table, Timeline** (tooltips name them); **Filters** and **Display** menus and a **New task** button on the right.
- The chosen layout is kept in the URL (`/tasks?layout=board`) and remembered per product on the device.
- Each layout reuses the existing screen logic (Workboard, Task table, Calendar, Timeline/Gantt) rather than rewriting it; they read the same filtered task set, so a filter stays applied when you switch layouts.
- Task table, Calendar and Timeline leave the project sidebar's Views list once they live here (old paths redirect to the right layout). Pivot, Roadmap, Sprints and the rest stay as views.
- Saved views (`docs/features/saved_views.md`) save the layout too.
- Phone: the switcher folds into a select; Board scrolls horizontally inside its own area, never the page.

## Acceptance criteria

- One Tasks page switches between the five layouts without reloading, keeping filters.
- Old `/task-table`, `/calendar` and `/timeline` links land on the matching layout.
- Checked in a browser at desktop and 375px, light and dark. Tests, the feature docs (task_table, task_calendar, task_timeline, two_sidebar_navigation) are updated; this file is removed.
