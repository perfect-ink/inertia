---
priority: p2
components: [frontend, backend]
---
# Status groups and priority icons

Part of the Plane-inspired direction, see [docs/ui-direction.md](../ui-direction.md).

## Objective

Make status and priority readable at a glance with small monochrome-shaped icons, like Plane: a status icon whose shape shows its group, and priority as signal bars.

## Requirements

- Every configurable status (`docs/features/configurable_statuses.md`) belongs to one group: Backlog, Not started, In progress, Done, Cancelled. The group sets its icon shape (dashed circle, empty circle, part-filled circle, check circle, crossed circle); the status's own colour tints it.
- Priority icons: urgent (filled square with !), high, medium, low (three bars filled 3/2/1), none (empty bars). Drawn as SVG in the shared icon set, never emoji.
- Use them in every task row, card, picker and the peek panel; the text label shows beside the icon in pickers and as a tooltip elsewhere.
- Group by status group becomes possible (see `display-options-menu.md`), and "done" logic in rollups reads the group rather than a fixed status name.

## Acceptance criteria

- Icons meet AA contrast in light and dark; tests for group mapping; feature docs updated; this file is removed.
