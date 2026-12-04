---
priority: p2
components: [backend, frontend]
---
# Task ids per product

Part of the Plane-inspired direction, see [docs/ui-direction.md](../ui-direction.md).

## Objective

Give each task a short, readable id made of its product's key and a number (`MSG-12`), like Plane's work item ids. Today the item id is the database id shown as `#12` in the detail dialog only (`docs/features/task_auto_fields.md`).

## Requirements

- Each product gets a key (letters and digits, up to 6, made from its name, unique in the Space, editable by writers). Each task gets the next number in its product at creation. Existing tasks are numbered by creation order in a migration that is safe to roll back.
- The id shows as a muted Display property in lists and in the peek panel header; copy on click; searchable in the command palette; `/tasks/MSG-12` opens the task.
- A task moved to another product keeps its old id as an alias that still resolves.

## Open question

Alex decided on 2026-11-09 that auto fields stay out of the task table. Ask whether this id is an exception (Plane shows it on every row, toggleable in Display).

## Acceptance criteria

- Ids are unique per product and stable; request and model tests cover numbering and the alias; feature doc updated; this file is removed.
