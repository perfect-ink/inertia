# UI direction: work like Plane, keep documents and dark mode

Alex (2026-12-04): "See plane.so. This is very nice UI. Inertia should be like that, but allow docs and darkmode."

[Plane](https://plane.so) is an open-source project tool (repo `makeplane/plane`). This page records which of its UI patterns Inertia adopts, as a direction for the whole app. It borrows patterns, not Plane's name, logo, colours or illustrations. Each change is its own task in `docs/backlog/` (listed below), and the shared rules still win: [design-principles.md](rules/design-principles.md) (minimal UI, 150ms motion, hover rules, no emoji icons in the UI chrome), Products and Spaces naming ([product.md](project/product.md)), and the two-sidebar navigation ([two_sidebar_navigation.md](features/two_sidebar_navigation.md)).

## What Inertia keeps that Plane doesn't lead with

- **Documents first.** Documents, Sheets and Collections stay first-class in the product sidebar, and checklist lines in documents stay tasks. The Plane patterns below apply to the task side; the document editor keeps its own toolbar and styles.
- **Dark mode and themes** (see [appearance.md](features/appearance.md)). Every new pattern is checked in light and dark.

## The patterns, in one picture

A product's **Tasks** page is one page with a thin header: breadcrumb (Product > Tasks), a layout switcher (List, Board, Calendar, Table, Timeline), then **Filters** and **Display** on the right. Rows are dense (one line, ~36px) with small property chips (status icon, priority icon, assignee avatar, due date, epic) that edit in place. Each group ends with "+ New task" for inline quick add. Clicking a task opens a **peek** panel on the right with the title, a property column and activity; it can expand to a modal or a full page. Tasks have short ids per product (`MSG-12`). `⌘K` opens one command palette for search, navigation and creating things. Right-click on any row gives the same actions as its ••• menu, and rows can be multi-selected for bulk edits. Empty states say one sentence and offer the one action that fills them.

## Tasks

| Task | Priority |
| --- | --- |
| [one-tasks-page-with-layout-switcher](backlog/one-tasks-page-with-layout-switcher.md) | p1 |
| [task-peek-panel](backlog/task-peek-panel.md) | p1 |
| [display-options-menu](backlog/display-options-menu.md) | p1 |
| [filters-menu-with-applied-filter-chips](backlog/filters-menu-with-applied-filter-chips.md) | p2 |
| [inline-quick-add-in-every-group](backlog/inline-quick-add-in-every-group.md) | p2 |
| [command-palette](backlog/command-palette.md) | p1 |
| [task-ids-per-product](backlog/task-ids-per-product.md) | p2 |
| [status-groups-and-priority-icons](backlog/status-groups-and-priority-icons.md) | p2 |
| [compact-density-and-type-scale](backlog/compact-density-and-type-scale.md) | p2 |
| [right-click-menus-and-bulk-edit](backlog/right-click-menus-and-bulk-edit.md) | p3 |
| [space-home-with-recents-and-my-work](backlog/space-home-with-recents-and-my-work.md) | p3 |
| [empty-states-with-one-action](backlog/empty-states-with-one-action.md) | p3 |
