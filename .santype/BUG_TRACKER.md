# SANTYPE Bug Tracker & Defect Log

**Issue Triage, Reproduction Protocols, and Resolution History**

---

## 🐞 Defect Status Matrix

| ID | Component | Severity | Description | Status | Resolution |
|---|---|---|---|---|---|
| **BUG-001** | ExtendScript Host | Critical | ES3 reserved keywords used as dot identifiers (`rule.default`) crashed AE ExtendScript VM | Resolved | Audited and replaced with bracket notation (`rule["default"]`); automated via `audit_es3_reserved.js` |
| **BUG-002** | Text Animator | High | `sourceRectAtTime()` evaluated inside animator expressions caused circular dependency and lag | Resolved | Replaced with pre-baked coordinate arrays (`cx[]`, `cy[]`) generated in CEP |
| **BUG-003** | UI Shell | Medium | `K.el` passed raw object wrappers to `appendChild`, throwing `Failed to execute appendChild on Node` | Resolved | Added automatic `.el` property unwrapping in `js/ui.js` `append()` |
| **BUG-004** | Preview Engine | High | `ReferenceError: root is not defined` in `js/preview.js` line 3745 during Hover Reactive Text canvas render | Resolved | Replaced `root.` with `(global.SANT_HoverTextEngine \|\| window.SANT_HoverTextEngine)` |
| **BUG-005** | CEP Runtime | Medium | Remote DevTools port 8088 inaccessible because `.debug` was missing in installed folder | Resolved | Copied `.debug` to `%APPDATA%\Adobe\CEP\extensions\TextAnimator\.debug` |
| **BUG-006** | UI Shell / State | High | Malformed or legacy `hoverTextState` in `localStorage` caused `buildHoverTextTool` crash | Resolved | Implemented `sanitizeHoverConfig()` deep merge default fallback and added `<details open>` error boundary |
| **BUG-007** | Handwriting Preview | Critical | Preview canvas showed `"Skeleton kosong"` / `"0 Strokes"` when PostScript font names (`LucidaHandwriting-Ita`) were used or when AE Comp was unfocused | Resolved | Added CamelCase/suffix normalization in `resolveFontFamily()`, mandatory self-healing fallback (`alpha > 64`) in `rasterize()`, synchronous `rebuildPlanAndPlay`, and dual `requestAnimationFrame` + `setInterval(33ms)` loop |
| **BUG-008** | Handwriting Engine | High | Loops and stems fragmented at junctions (`e`, `o`, `a`, `t`, `f`) and crossbars/dots animated out of order | Resolved | Filtered diagonal shortcut edges across orthogonal junctions, added 3-pixel lookahead Momentum Continuity (`dot > 0.15`) in `traceSkeleton()`, `< 8px` endpoint merging, and `t`/`f` crossbar + `i`/`j` dot deferral |

---

## 🔍 Bug Triage & Reporting Standard

When logging a new defect in this file:
1. **ID**: Sequential format `BUG-XXX`.
2. **Component**: `UI Shell`, `Preview Engine`, `ExtendScript Host`, `Bridge IPC`, `Whisper AI`, or `Build System`.
3. **Severity**: `Critical` (Application crash/data loss), `High` (Feature unusable), `Medium` (Non-critical defect), `Low` (Cosmetic).
4. **Reproduction Steps**: Step-by-step procedure starting from an empty comp.
5. **Expected vs Actual Result**: Concrete description of the divergence.
6. **Stack Trace / Error Log**: Capture from `renderToolInitError` or DevTools port 8088.
