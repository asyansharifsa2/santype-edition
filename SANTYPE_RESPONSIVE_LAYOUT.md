# SANTYPE_RESPONSIVE_LAYOUT.md

> **SANTYPE EDITION — Container-Width Responsive & Split Workspace Architecture**

---

## 1. Container-Width Breakpoint Engine (`TAKit.UIScale`)

Instead of relying on OS viewport width, `TAKit.UIScale.updateSplit()` observes `#appShell` and `#workspaceBody` via `ResizeObserver` (accounting for `--app-zoom`) and sets two root attributes on `<html>`:

| Attribute | Condition (Effective Layout Pixels) | Behavior |
| :--- | :--- | :--- |
| `data-bp="narrow"` | `#appShell.clientWidth < 540px` (e.g. `320px`, `400px`) | Single-column stacked layout, compact header padding, wrapped action bar, hidden workspace subtitle, zero horizontal overflow. |
| `data-bp="medium"` | `540px <= #appShell.clientWidth < 760px` | Balanced stacked layout with compact padding and full-width preview stage. |
| `data-bp="expanded"` | `#appShell.clientWidth >= 760px` (e.g. `760px`, `960px`, `1200px`) | Triggers `data-split="1"` (`#workspaceBody >= 660px`) for **Preview-Left (~55%) / Tools-Right (~45%)** split grid. |

Manual overrides in the header (`Auto` / `Split` / `Stacked`) remain respected via `html[data-layout-mode]`.

---

## 2. Preview-Left / Tools-Right Split Mechanics

- **Grid Columns**: `minmax(260px, calc(var(--split-left, 55%) - 7px)) minmax(240px, 1fr)` with `14px` column gap.
- **Left Column**: Sticky preview column (`.tool-preview-column`, `.tool-preview-sticky`, `#previewCard`, `.stylize-stage-wrap`) with independent vertical scroll (`max-height: calc(var(--app-h, 100vh) - 68px)`).
- **Right Column**: Controls, presets, and studio sections (`.tool-controls-column` and sibling section cards) scrolling independently.
- **Draggable Divider**: `.split-resizer` persists `--split-left` (`35%`–`68%`) to `localStorage` (`santype_split_ratio`) without resetting active module state or inputs.
