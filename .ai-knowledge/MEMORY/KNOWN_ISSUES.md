# SANTYPE Known & Resolved Issues Registry (`KNOWN_ISSUES.md`)

Bridged with [`.santype/BUG_TRACKER.md`](../../.santype/BUG_TRACKER.md).
> [!IMPORTANT]
> **Do NOT re-investigate resolved issues listed below.** Reuse the documented root cause and verified fix.

---

## 1. Resolved Defects (`BUG-001` – `BUG-008`)

| ID | Component | Symptom | Root Cause | Verified Solution | Status |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **BUG-001** | `host/host.jsx`, `host/animcore.js` | AE ExtendScript VM syntax error on load | Unquoted ES3 reserved words (`rule.default`, `.catch`, `.class`) | Replaced with bracket notation (`rule["default"]`); gated by `node scripts/audit_es3_reserved.js` | **Resolved** |
| **BUG-002** | `js/hoverTextEngine.js` | AE playback lag / circular dependency in Hover Text | Calling `sourceRectAtTime()` inside per-character Expression Selector | Pre-baked character center coordinates (`cx[]`, `cy[]`) in CEP and embedded as constant arrays | **Resolved** |
| **BUG-003** | `js/ui.js` | `Failed to execute appendChild on Node` | Component wrapper object `{ el }` passed directly to DOM `appendChild` | Added automatic `.el` unwrapping in `js/ui.js` `append()` | **Resolved** |
| **BUG-004** | `js/preview.js` | `ReferenceError: root is not defined` in Hover preview | Used `root.SANT_HoverTextEngine` inside function scope where `root` was undefined | Replaced with `(window.SANT_HoverTextEngine \|\| globalThis.SANT_HoverTextEngine)` | **Resolved** |
| **BUG-005** | Live CEP Folder | Remote DevTools port `8088` unreachable | `.debug` file was not copied to `%APPDATA%\Adobe\CEP\extensions\TextAnimator` | Added `.debug` to `scripts/sync_installed_extension.js` | **Resolved** |
| **BUG-006** | `js/app.js` (Hover Tool) | `"Failed to Initialize: Hover Reactive Text"` (`Cannot read properties of undefined`) | Legacy/partial `hoverTextState` in `localStorage` missing nested `props[k]` objects | Added `sanitizeHoverConfig()` deep-merge sanitizer on load and preset apply in `js/app.js` | **Resolved** |
| **BUG-007** | `js/handwritingEngine.js`, `js/app.js` | Handwriting preview canvas always empty (`"Skeleton kosong"` / `"0 Strokes"`) | 1) PostScript font names (`LucidaHandwriting-Ita`) failed in CEF `ctx.font` (`inkPixels === 0`). 2) `buildHandwritingPlanAsync` waited on `requestAnimationFrame` which throttles when AE Comp is unfocused | 1) Added CamelCase/suffix parser in `resolveFontFamily()` + multi-stage **self-healing fallback** in `rasterize()`. 2) Made `rebuildPlanAndPlay` 100% synchronous (`HWE.buildHandwritingPlan`) with dual `requestAnimationFrame` + `setInterval(33ms)` playback | **Resolved (2026-11-10)** |
| **BUG-008** | `js/handwritingEngine.js` | Handwriting strokes fragmented at letter loops/junctions (`e`, `o`, `a`, `t`, `f`) & wrong stroke order | 1) 8-connected diagonal shortcuts across orthogonal junctions created false `deg > 2` nodes. 2) `traceSkeleton` broke at every junction | 1) Filtered diagonal shortcuts across orthogonal neighbors and implemented 3-pixel lookahead **Momentum Continuity** (`dot > 0.15`) in `traceSkeleton()`. 2) Added `< 8px` aligned endpoint chaining + `t`/`f` crossbar and `i`/`j` dot deferral in `orderAndOrientStrokes()` | **Resolved (2026-11-10)** |

---

## 2. Active Open Issues
- **None** (All 42 master regression tests and 9 handwriting unit/pipeline tests are passing).
