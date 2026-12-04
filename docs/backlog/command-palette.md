---
priority: p1
components: [frontend]
---
# Command palette (⌘K)

Part of the Plane-inspired direction, see [docs/ui-direction.md](../ui-direction.md).

## Objective

One keyboard-first box to jump anywhere and do anything: `⌘K` (Ctrl+K) opens a palette that searches products, documents, sheets, Collections, folders and tasks, and lists actions.

## Requirements

- Results grouped (Products, Documents, Tasks, Actions), arrow keys to move, Enter to open, recent items when the box is empty.
- Actions: New task, New document, New sheet, New Collection, New product, Switch Space, Go to (each view), Toggle dark mode, Keyboard shortcuts. Typing filters them too.
- `⌘K` is today's global quick-add (`docs/keyboard-shortcuts.md`); New task becomes the palette's first action, and `C` creates a task directly. Inside the editor `⌘K` stays Insert link.
- Search uses an existing endpoint where one exists; a new search endpoint, if needed, is scoped to the Space the user can read.
- Volta modal styling; full width on phones; also reachable from the sidebar's search icon so it doesn't depend on a keyboard.

## Acceptance criteria

- Opens from anywhere outside the editor, finds items by title, runs each action.
- Keyboard shortcuts doc updated; tests for the ranking function and the component; checked at desktop and 375px; this file is removed.
