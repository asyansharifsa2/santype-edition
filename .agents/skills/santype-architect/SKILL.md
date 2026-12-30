---
name: santype-architect
description: Guides system architecture, subsystem modularity, dual-engine mathematical parity, and host boundaries for the SANTYPE Adobe extension. Use when planning new subsystems, evaluating architectural changes, designing expression generators, or refactoring module boundaries.
---

# SANTYPE Architect Skill

This skill governs architectural decisions, subsystem boundaries, data models, and non-negotiable design principles for SANTYPE EDITION (Adobe CEP extension for After Effects & Premiere Pro).

---

## 1. Core Architectural Principles

When evaluating or designing any feature in SANTYPE, enforce these 5 architectural pillars:

1. **Dual-Engine Source of Truth (Zero Divergence)**:
   - All motion formulas, timing curves, target range parsing, and font geometry calculations MUST live in `host/animcore.js` (`TACore`).
   - The CEP frontend canvas preview (`js/preview.js`) and After Effects expression generators MUST consume the exact same functions. Never write divergent math.
   - Synchronize `host/animcore.js` and `host/host.jsx` with `node scripts/sync-core.js`.

2. **Strict Non-Destructive Operations**:
   - Never mutate user text layers without atomic undo grouping (`app.beginUndoGroup(name)` ... `app.endUndoGroup()`).
   - Text layer content, font family, tracking, and styling must be inspectable and restorable.
   - External visual aids (centerline guides, null controllers, bounding boxes) must be distinct layers that can be toggled or cleanly removed via dedicated cleanup routines.

3. **Panel Isolation & Performance Budget**:
   - The preview canvas in the panel must operate 100% in local browser memory and never trigger After Effects comp rendering or layer creation during parameter scrubbing.
   - Parameter scrubbing must maintain 60 FPS in the panel sandbox.

4. **Single-Panel Unified Shell**:
   - SANTYPE lives in a single responsive CEP panel (`index.html`).
   - Tools are dynamically registered in `TOOL_REGISTRY` in `js/app.js` with structured lifecycle hooks: `init(mount)`, `onShow()`, and `onHide()`.
   - Never spawn popup windows or secondary modal dialogs that lock host application focus.

5. **Cross-Host Adaptability (AE + Premiere Pro)**:
   - ExtendScript routines must branch cleanly based on `app.name`:
     - After Effects: native `TextLayer` Text Animators and Expression Selectors.
     - Premiere Pro: Essential Graphics Mogrt animation or native `.srt` caption track injection.

---

## 2. Subsystem Boundaries & Responsibilities

```
+-------------------------------------------------------------------------------+
|  UI Shell (js/app.js)                                                         |
|  - Tool Router & Registry (TOOL_REGISTRY)                                     |
|  - State Persistence (store -> localStorage with mem fallback)                |
+----------------------+--------------------------------+-----------------------+
                       |                                |
                       v                                v
+------------------------------------+  +---------------------------------------+
|  UI Toolkit (js/ui.js - TAKit)     |  |  Preview Engine (js/preview.js)       |
|  - Vanilla reactive controls       |  |  - Canvas animation sandbox (60fps)   |
|  - Automatic DOM .el unwrapping    |  |  - Visual trajectory & guides         |
+----------------------+-------------+  +-------------------+-------------------+
                       |                                    |
                       +-----------------+------------------+
                                         |
                                         v
+-------------------------------------------------------------------------------+
|  Isomorphic Math Core (host/animcore.js - TACore)                             |
|  - Easing mathematics (cubic, quad, expo, bounce)                             |
|  - Expression generators (Range Type2, Amount vectors)                        |
|  - Subtitle parsing, alignment & timing calculations                          |
+----------------------------------------+--------------------------------------+
                                         |
                       +-----------------+------------------+
                       |                                    |
                       v                                    v
+------------------------------------+  +---------------------------------------+
|  CEP Bridge (js/bridge.js)         |  |  Native Subprocesses (js/speechToText)|
|  - Promise evalScript wrapper      |  |  - Node.js child_process              |
|  - Unicode/ASCII safety            |  |  - Whisper.cpp & Silero VAD CLI       |
+----------------------+-------------+  +---------------------------------------+
                       |
                       v
+-------------------------------------------------------------------------------+
|  Host Engine (host/host.jsx - SANT_ APIs)                                     |
|  - Strict ES3 ECMAScript execution                                            |
|  - Atomic Undo Groups, Layer Mutations, Text Document APIs                   |
+-------------------------------------------------------------------------------+
```

---

## 3. Step-by-Step Architectural Review Procedure

When adding or refactoring a subsystem:
1. **Define the Data Contract**:
   - Document JSON payload structure exchanged between CEP and ExtendScript.
   - Ensure payload serialization passes cleanly through `JSON.stringify()` without functions or circular references.
2. **Implement Core Logic in `host/animcore.js`**:
   - Write pure, side-effect-free algorithms.
   - Support both browser execution (`module.exports` and `window.TACore`) and ExtendScript (`$.global.TACore`).
3. **Verify Host MatchNames**:
   - Never guess an Adobe property matchName. Verify against `BEE.dll` or run `SANT_dumpProps(layer)`.
4. **Register in Tool Registry (`js/app.js`)**:
   - Add entry to `TOOL_REGISTRY` with `id`, `category`, `title`, `init`, `onShow`, `onHide`.
   - Wrap `init()` in error boundary `renderToolInitError()` to prevent white-screen crashes.
5. **Run Pre-Flight Quality Gates**:
   - `node scripts/sync-core.js --check`
   - `node scripts/audit_es3_reserved.js`
   - `node tests/regression.cjs`
