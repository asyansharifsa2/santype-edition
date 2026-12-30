---
name: advanced-settings-design
description: >-
  Progressive disclosure, preset/override management, and dense parameter-inspector UX
  for creative tools like SANTYPE EDITION. Covers Simple vs Advanced mode, setting search/filter,
  field/section reset, and visual override indicators.
---

# Advanced Settings Design

Structure dense motion-graphics parameter panels so beginners can ship in 2 clicks while power users have instant, scannable access to every micro-control.

## Core Patterns

1. **Simple vs Advanced Toggle**:
   - **Simple Mode**: Shows Preset selector, primary text/content input, timing duration, and Primary Apply CTA.
   - **Advanced Mode**: Reveals geometry calibration, handle/caret styling, easing curves, stagger, and per-stage overrides.
   - Persist preference in `localStorage` without losing edited advanced values when toggling back to Simple.
2. **Override & Dirty Indicators**:
   - Mark modified sections or fields with a subtle accent dot or `Modified` pill when they differ from the active preset defaults.
3. **Section & Field Reset**:
   - Provide one-click `Reset Section` in collapsible headers and subtle reset icons on overridden parameters.
4. **Settings Search / Quick Filter**:
   - In multi-section inspectors (e.g. Text Selection & Typing Studio, Settings), provide a compact filter input that dims/hides non-matching rows and auto-expands matching sections.
5. **Control Density**:
   - Align labels left (`minmax(90px, 40%)`) and controls right (`1fr`) with `4px/8px` micro-spacing; avoid multi-line wrapping inside slider+number pairs.
