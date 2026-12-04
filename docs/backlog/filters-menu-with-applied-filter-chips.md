---
priority: p2
depends_on: [one-tasks-page-with-layout-switcher]
components: [frontend]
---
# Filters menu with applied filter chips

Part of the Plane-inspired direction, see [docs/ui-direction.md](../ui-direction.md).

## Objective

Filter tasks by any property from one **Filters** menu, and show what is applied as removable chips under the header, like Plane. Today the Task table filters by title only and the Workboard has its own filters.

## Requirements

- Filters menu with a search box and sections: status, priority, assignee, created by, tags, epic, sprint, milestone, type, start date, due date (presets: overdue, this week, next week, custom range). Multi-select within a section.
- Applied filters show as one compact chip per property ("Assignee: Ada, Bo ×"), plus "Clear all". The chip row shows only when something is applied.
- Filters apply to every layout and are saved in saved views; the URL holds them so a filtered page can be shared.

## Acceptance criteria

- Each property filters correctly in each layout; clearing a chip restores the list.
- Unit tests for the filter function in `src/data/task.ts`; feature docs updated; this file is removed.
