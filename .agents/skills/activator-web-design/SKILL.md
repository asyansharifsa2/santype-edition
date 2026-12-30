---
name: activator-web-design
description: >-
  UX and visual polish for the SANTYPE AKTIVATOR license gateway modal and offline/web activation flow.
  Ensures clarity, trust, compact fit across 320px-1200px panels, and zero-confusion offline .lic / key activation.
---

# Activator Web & Modal Design

Design the SANTYPE AKTIVATOR modal and companion web-activator experience for maximum trust, speed, and zero friction.

## Layout & Usability Rules

1. **Fits Without Awkward Clipping**: Must render cleanly from `320px` narrow panels up to `1200px` studios with internal scroll fallback on short viewports.
2. **Clear 3-Step Flow**:
   - Step 1: Copy **Machine Request Code** (one-click Copy with instant visual confirmation).
   - Step 2: Enter **Activation Code Key** (`SAN-...` or `UNLK-...`) OR drop/select **Offline `.lic` File**.
   - Step 3: Clear status pill (`ACTIVE` / `UNLICENSED`) and registered tier/user summary when activated.
3. **Security & Licensing Integrity**:
   - Never alter or weaken license verification logic in `licenseGuard.js` or `edition.js`. Only improve visual hierarchy, spacing, focus states, drag-drop feedback, and English copy consistency.
