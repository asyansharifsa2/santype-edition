---
name: santype-panel-ux
description: >-
  UX and visual architecture for Adobe After Effects CEP extension panels (SANTYPE EDITION).
  Covers docking panel constraints (320px to 1200px+), native Spectrum-inspired dark/light theming,
  zero-flicker state preservation, container-width responsiveness, and English-first creative tool terminology.
---

# SANTYPE Panel UX

Design and implement Adobe After Effects CEP extension interfaces that feel native to AE while delivering modern, crisp, high-craft creative-software ergonomics.

## Core Principles

1. **Dockable Panel First**: AE panels live inside docked containers from `320px` (narrow sidebar) to `1200px+` (wide studio). Every layout decision must respond to **actual container width** (`#workspaceBody` / `#appShell` via `ResizeObserver`), never OS screen width.
2. **State Preservation Across Resizes**: Resizing, toggling split/stacked mode, or collapsing the sidebar must NEVER reset form inputs, active module selection, timeline playhead, or preview zoom.
3. **Read-Only Intro Protection**: The existing Intro animation module's algorithms, timing curves, presets, and keyframe outputs are strictly protected. Global shell styling may apply cleanly without altering Intro logic or creating reverse dependencies.
4. **English-Only Interface**: All UI labels, tooltips, section titles, buttons, modals, toasts, and error states must use clear, consistent English motion-design terminology. User-supplied text/subtitle content remains multilingual.
5. **Tabular Numerals & Precision Controls**: Frame counters, durations (`s`), percentages (`%`), pixel offsets (`px`), and scrubbers must use `font-variant-numeric: tabular-nums` and scrub-draggable numeric fields.

## Component Rules

- **Header**: Compact workspace header with module title, host connection badge (`Connected` / `Offline`), UI zoom controls, layout mode toggle (`Auto` / `Split` / `Stacked`), and theme toggle.
- **Footer / Status Bar**: Contextual comp/layer status bar (`Comp`, `Layer`, `Status`) kept single-line with ellipsis truncation at narrow widths.
- **Primary CTAs**: Sticky or clearly anchored primary action (`Apply`, `Create`, `Update Selected`) with secondary actions (`Reset`, `Remove`) visually subordinate.
