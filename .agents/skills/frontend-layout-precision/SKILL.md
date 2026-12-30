---
name: frontend-layout-precision
description: >-
  Container-aware responsive grid, Preview-Left / Tools-Right split workspace,
  resizable divider mechanics, and zero-overflow enforcement across 320px-1200px+ widths.
---

# Frontend Layout Precision

Build rock-solid, zero-overflow, container-aware layouts for dockable studio panels.

## Responsive Breakpoints (Container-Width Driven)

Measure actual available panel/workspace width (via `ResizeObserver` on `#appShell` / `#workspaceBody`, accounting for `--app-zoom`):

- **Expanded (`>= 760px`)**:
  - **2-Column Split**: Left column ~55% (`Preview + Transport + Timeline`), Right column ~45% (`Settings + Presets + Apply CTA`).
  - Optional draggable split divider (`col-resize`) with clamped range (`35%`–`68%`) persisted to `localStorage`.
  - Independent vertical scrolling on left/right columns when content exceeds viewport height.
- **Medium (`540px – 759px`)**:
  - Clean stacked vertical layout (or user-forced Split via header toggle). Preview stage capped proportionally so controls remain immediately visible.
- **Narrow (`< 540px`, e.g., `320px`, `400px`)**:
  - Single-column stacked layout, compact header/toolbar wrapping cleanly, collapsed secondary sections by default, `min-width: 0` on all flex/grid children, zero horizontal page overflow (`scrollWidth <= clientWidth`).

## Preview Stage Rules

- Preserve aspect ratio (`16:9`, `9:16`, `1:1`, `4:5`, `Comp`) without distorting canvas or clipping controls.
- Provide `Fit`, `50%`, `100%`, `200%` zoom or `Fit Width` / `Fit Height` + Checkerboard / Dark / Light stage backgrounds.
