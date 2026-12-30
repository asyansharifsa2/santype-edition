---
name: animation-timeline-ux
description: >-
  Interactive animation timeline, playback scrubber, frame stepper, and multi-stage track UX
  for SANTYPE EDITION studios (Chat Bubble Animator, Text Selection & Typing Studio, Extrusion FX).
---

# Animation Timeline UX

Design and refine timeline, scrubber, and playback controls for real-time 60fps canvas previews in SANTYPE EDITION.

## Required Controls

1. **Transport Bar**:
   - Play / Pause toggle with clear icon + accessible label
   - Frame Stepper (`-1f` / `+1f`) and Jump to Start (`|<`)
   - Loop toggle (`aria-pressed`)
   - Timecode readout (`0.00s / 3.00s` or `f12 / 90f`) in `tabular-nums` monospace
2. **Scrubber Precision**:
   - Smooth range slider with hover/active thumb feedback, clickable track, and zero layout shift during playback.
3. **Stage / Track Visualization**:
   - Color-coded stage pills/bars (e.g. `Typing`, `Select`, `Menu`, `Hold`, `Outro`) that stay readable at `320px`–`1200px` and never clip labels.
4. **Intro Reference Rule**:
   - Never alter or break the existing Read-Only Intro timeline (`renderWordBoxTimeline` / `wtl-*`). New studio timelines reuse shared patterns from `timelineCore.js` without creating reverse dependencies.
