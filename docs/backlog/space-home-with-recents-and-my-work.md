---
priority: p3
components: [frontend]
---
# Space home with recents and my work

Part of the Plane-inspired direction, see [docs/ui-direction.md](../ui-direction.md).

## Objective

Plane's Home opens on what you were doing: recent items, your assigned work, and quick links. Inertia's Space home (`/space`) lists products. Make it a short personal start page above the products.

## Requirements

- A greeting line is optional; keep it minimal. Sections, each shown only when it has something: **Recent** (last 8 documents, tasks and products you opened), **Assigned to me** (the next 5 open tasks by due date, from `myWork`, with "All my work"), then **Products** as today.
- Recents are recorded on the device first (no new endpoint); a server-side list is a follow-up if needed across devices.

## Acceptance criteria

- Sections hide when empty; links open the item (tasks open in the peek panel once `task-peek-panel.md` is built); checked at desktop and 375px; feature docs (projects, my_work) updated; this file is removed.
