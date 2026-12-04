---
priority: p3
components: [frontend]
---
# Empty states with one action

Part of the Plane-inspired direction, see [docs/ui-direction.md](../ui-direction.md).

## Objective

Plane's empty pages explain in one line what goes there and offer the one button that fills them. Inertia's empties vary ("Nothing open.", "No epics yet.", or nothing). Make them one shared component.

## Requirements

- `ui/EmptyState` (Volta styles): an optional monochrome icon from the shared set (no illustrations, no emoji), one short sentence, and at most one primary action (New task, New document, ...). Read-only users see the sentence without the action.
- Use it on every list, board, calendar, timeline and view page that can be empty, and on filtered lists ("No tasks match these filters" with Clear filters).

## Acceptance criteria

- Every page that can be empty uses the component; a test covers it with and without the action; checked in light and dark; this file is removed.
