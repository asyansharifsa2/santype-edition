# SANTYPE EDITION — System Architecture & Design
**Document Version:** 1.0.0  
**Status:** Approved for Implementation  
**Product:** SANTYPE EDITION — Typography Workflow Toolkit for Adobe After Effects

---

## 1. Overview & Architectural Goals

SANTYPE EDITION evolves the existing text animation extension into a unified **Typography Workflow Toolkit**. The architectural principles are:
1. **Single-Panel Unified Shell**: All workflows live inside one responsive CEP panel with internal routing. No multi-window clutter.
2. **Strict Non-Destructive Operations**: Source text layers are never altered or deleted without explicit confirmation. Every host operation is atomic and wrapped in `app.beginUndoGroup()` / `app.endUndoGroup()`.
3. **Zero Divergence (Dual-Engine Source of Truth)**: Expressions generated for After Effects and preview simulations executed in the panel share identical mathematical functions in `host/animcore.js`.
4. **Idempotent Lifecycle**: Navigation between tools never duplicates DOM event listeners or leaks memory.
5. **Clear Feature Status**: Tools are explicitly classified as `"ready"`, `"experimental"`, or `"planned"`. Incomplete tools are clearly presented as "Coming soon" and disabled.

---

## 2. Application Shell Layout

The UI is divided into three coordinated areas:

```
+-----------------------------------------------------------------------------------+
|  SIDEBAR (Left)           |  MAIN CONTENT AREA                                     |
|  - Logo / Wordmark        |  +--------------------------------------------------+  |
|  - Collapsible Rail       |  | Header: Title + Description                      |  |
|  - Categories & Tools     |  +--------------------------------------------------+  |
|    * Home                 |  | Tool Canvas / Workspace                          |  |
|    * Typography           |  | - Controls & Forms                               |  |
|    * Text Tools           |  | - Live Preview Stage (when applicable)           |  |
|    * Text Design          |  | - Preset Selectors                               |  |
|    * Animation (Intro/Out)|  | - Primary Action Buttons                         |  |
|    * Subtitles            |  +--------------------------------------------------+  |
|    * Box & Shapes         |                                                        |
|    * Presets & Styles     |                                                        |
|  - Settings (Pinned Bottom|                                                        |
+---------------------------+--------------------------------------------------------+
|  CONTEXTUAL STATUS BAR (Bottom)                                                    |
|  Active Comp: [Comp 1]  |  Selected: [Layer 1]  |  Host: [Connected]  |  Status: [Idle] |
+------------------------------------------------------------------------------------+
```

### 2.1 Responsive Sidebar (Icon Rail Collapse)
- Standard width: 180px with readable text labels.
- Collapsed width: 48px compact icon rail with tooltips.
- Automatically collapses on narrow panel widths (<360px) and provides a manual toggle button with state persistence in `localStorage`.

### 2.2 Contextual Status Area
- Displays:
  - Active Composition (`comp.name` or "No Active Comp")
  - Layer Selection summary (e.g. `"Layer: Title [Text]"` or `"3 Text Layers Selected"`)
  - CEP Host connection badge (`Connected`, `Checking`, `Offline`)
  - Operation indicator (`Idle`, `Processing...`, `Success`, `Error`)

---

## 3. Tool Registry & Lifecycle Architecture

To prevent spaghetti code and memory leaks from repeated navigation, every tool is defined as a self-contained descriptor in `window.SantypeRegistry`:

```javascript
{
  id: "split-text",
  category: "text-tools",
  title: "Split Text",
  description: "Split text into words, characters, or lines with exact layout preservation.",
  icon: "<svg>...</svg>",
  requiresTextLayer: true,
  status: "ready", // "ready" | "experimental" | "planned"
  init: function(container) {
    // Called once during application boot to build DOM and bind events
  },
  onShow: function(container) {
    // Called whenever this tool becomes visible
    // Update input values, sync layer selection, refresh previews
  },
  onHide: function(container) {
    // Called before navigating away
    // Pause animations, clean up temporary watchers
  }
}
```

### Idempotency Guarantee
- Event listeners are attached **only once** during `init()`.
- Navigation simply toggles tool container visibility (`hidden = true/false`) and invokes `onShow()` / `onHide()`.
- Navigating between pages 100 times produces 0 listener duplication and 0 memory leaks.

---

## 4. Path Workflow Architectural Decision (Section 9.1)

### Evaluated Approaches:
1. **Approach A (In-Panel Canvas Path Editor)**: An interactive Bezier drawing canvas inside the HTML5 panel that converts vertices and tangents into AE shape/mask coordinates.
   - *Pros*: Interactive in-panel drawing.
   - *Cons*: High fragility in coordinate space mapping (comp resolution vs panel canvas scale, pixel aspect ratio, non-square pixels, 3D camera parallax). Prone to feeling like a toy disconnected from AE comp space.
2. **Approach B (AE Native Path Orchestration + Panel Preset Engine)**: Native After Effects Shape Layers / Mask Paths serve as the ground truth. The panel provides precision mathematical presets (Circle, Arc, Sine Wave, Spiral, Zigzag, Custom), directional control, point manipulation, and attaches text using AE's native `Text Layer > Path Options` or procedural expression distribution.

### Chosen Architecture: **Hybrid Native Orchestration (Approach B)**
- **Source of Truth**: AE native Mask Paths and Shape Layer Paths.
- **Panel Role**: Orchestrates path generation, provides precision geometric parameter calculations (radii, frequencies, amplitudes, Bezier handle math), and binds text layers to paths using AE's native `ADBE Text Path Options`.
- **Preview Parity**: The panel canvas renders an SVG/Canvas simulation of the path and the text following it, using the exact same parametric curve formulas sent to ExtendScript.

---

## 5. UI Design System Tokens (True Dark Graphite)

Hardcoded colors (including legacy cyan `#38bdf8` and violet `#8b5cf6`) are replaced by CSS Design Tokens:

```css
:root {
  /* True Dark Graphite Core */
  --bg-main: #101112;
  --bg-sidebar: #141619;
  --bg-card: #181A1D;
  --bg-elevated: #1E2125;
  --border: #2B3036;
  --text-primary: #F3F4F6;
  --text-secondary: #A1A7B0;
  --text-muted: #747C87;
  --accent: #3B82F6;
  --accent-hover: #60A5FA;

  /* Semantic Feedback Tokens */
  --success: #10B981;
  --warning: #F59E0B;
  --error: #EF4444;
  --processing: #3B82F6;

  /* Aliases for backwards compatibility with existing UI components */
  --bg: var(--bg-main);
  --panel-bg: var(--bg-card);
  --surface: var(--bg-card);
  --surface-2: var(--bg-elevated);
  --hover-surface: #25292E;
  --input: #121417;
  --text: var(--text-primary);
  --text-dim: var(--text-secondary);
  --text-mute: var(--text-muted);
}

html[data-theme="light"] {
  --bg-main: #F3F5F8;
  --bg-sidebar: #E8EDF3;
  --bg-card: #FFFFFF;
  --bg-elevated: #F8FAFC;
  --border: #CDD5E0;
  --text-primary: #202938;
  --text-secondary: #596779;
  --text-muted: #738094;
  --accent: #2563EB;
  --accent-hover: #3B82F6;
  --hover-surface: #E1EAF4;
  --input: #FFFFFF;
}
```

---

## 6. Bridge & Host Safety Guidelines

1. **Serialized Host Dispatch**: Every call goes through `bridge.call(fnName, args)`.
2. **ASCII Encoding**: Strings containing quotes, newlines, slashes, and non-ASCII Unicode characters are escaped to `\uXXXX` before evalScript execution.
3. **Atomic Undo Groups**:
   ```javascript
   TA.withUndo = function (name, fn) {
       app.beginUndoGroup(name);
       try {
           return fn();
       } finally {
           app.endUndoGroup();
       }
   };
   ```
4. **Non-Destructive Guarantee**: Original layers are never deleted unless the user explicitly checks a confirmation option.
