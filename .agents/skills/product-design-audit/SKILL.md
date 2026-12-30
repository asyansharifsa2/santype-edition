---
name: product-design-audit
description: Audits UI aesthetics, typography UX, visual balance, layout hierarchy, and micro-interactions for SANTYPE. Use when reviewing panel design against professional studio standards, evaluating feedback clarity, or auditing ergonomic interaction polish.
---

# Product Design Audit Skill (SANTYPE EDITION)

This skill provides a rigorous design audit rubric for evaluating the aesthetic quality, layout hierarchy, visual feedback, and tactile ergonomics of SANTYPE panel features.

---

## 1. Studio Quality Design Rubric

When auditing any tool or view in SANTYPE, evaluate against these 5 design pillars:

### Pillar 1: Visual Hierarchy & Density
- **Clear Information Architecture**: Each view must lead with an obvious Header Card containing title, 1-sentence descriptor, and category pill.
- **Section Grouping**: Group related parameters into distinct, bordered cards (`.tool-section-card`). Avoid overwhelming the user with flat, endless lists of 20 un-grouped sliders.
- **Card Spacing & Rhythm**: Standard 10px–12px padding, 8px–10px gaps between stacked control rows.

### Pillar 2: Interactive Ergonomics (Scrubbing & Sliders)
- **Clear Value Readout**: Every slider must display its current numeric value and appropriate unit suffix (`px`, `%`, `s`, `°`, `Hz`, `x`).
- **Scrubbable Labels**: Labels must trigger cursor scrub indicators and support `Shift` (10x) and `Alt` (0.1x) multipliers.
- **Linked Controls**: Where coupled parameters exist (e.g., Scale X & Y), provide a clear "Link X/Y" switch that keeps values proportional.

### Pillar 3: Real-Time Preview Fidelity
- **Zero Latency Feedback**: The panel preview canvas must react immediately to slider movement without stutter or frame skips.
- **Visual Trajectory Guides**: Motion tools must provide optional visual guides (e.g., cursor null indicator, center point dots, bounding boxes) so users understand what the parameters control.
- **Play/Pause Sandbox Controls**: Allow user to pause simulation, reset cursor position, or toggle guides directly above the preview canvas.

### Pillar 4: Status & Progress Communication
- **Persistent Context Bar**: The bottom status bar must always communicate host connection state, active composition, resolution, and current operation.
- **Non-Blocking Feedback**: Progress states (e.g., audio extraction, AI model loading, bake calculation) must show inline spinners or progress bars rather than freezing the UI.
- **Graceful Error States**: If an operation fails, display human-readable guidance, a direct retry action, and expandable technical details.

### Pillar 5: Host Integration & Theming
- **Adaptive Theme**: The panel must look native in both After Effects Dark Mode (`#101112`) and Light Mode (`#f8fafc`).
- **Iconography**: Use consistent, lightweight SVG icons (14–16px, 2px stroke, clean geometric paths). Avoid mismatched third-party icon packs.
