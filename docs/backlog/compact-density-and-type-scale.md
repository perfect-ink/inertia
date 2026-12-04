---
priority: p2
components: [frontend]
---
# Compact density and type scale

Part of the Plane-inspired direction, see [docs/ui-direction.md](../ui-direction.md).

## Objective

Plane fits much more on screen with a calm look: a 13–14px base size in the app chrome, ~32–36px rows, small property chips, thin dividers, muted secondary text. Inertia's chrome is larger and looser (see `/mnt/project-files/navigation/two-sidebars.png`: big sidebar items, large headers, roomy buttons). Tighten it app-wide through the theme, not per view.

## Requirements

- Chrome (sidebars, headers, lists, tables, menus) uses a smaller step of the type scale and a tighter spacing step, set once in `_typography.scss`, `_spacing.scss` and the Volta tokens. Documents keep their reading size.
- Sidebar rows ~30px, list rows ~36px, page header one row ~48px.
- Touch targets stay at least 40px tall on touch devices (`pointer: coarse`), so phones are not affected (design principle 1).
- No change to colours; dark mode checked.

## Acceptance criteria

- Before and after screenshots of the Space home, a product, Tasks (each layout) and a document at desktop and 375px, light and dark, attached to the commit's feature doc update.
- Text fields keep the 40px minimum from `docs/project/ui-organization.md`; this file is removed.
