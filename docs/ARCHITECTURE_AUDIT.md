# SANTYPE EDITION — Architecture Audit
**Document Version:** 1.0.0  
**Audit Date:** 2026-10-18  
**Scope:** Adobe After Effects CEP Extension ("Text Animator — SANTYPE EDITION")

---

## 1. Complete File Tree & Purpose of Each File

```
TextAnimator/
├── .debug                               # Chromium DevTools remote debugging port (8088) for AEFT
├── CSXS/
│   └── manifest.xml                     # CEP extension manifest (BundleId: com.syan.textanimator, Host: AEFT [23.0, 99.9], CSXS 11.0, 380x720 panel)
├── index.html                           # Primary panel entrypoint and layout structure
├── css/
│   └── style.css                        # UI styling, theme definitions, component rules, layouts
├── js/
│   ├── CSInterface.js                   # Official Adobe CEP 11/12 client library
│   ├── bridge.js                        # Promise wrapper for cs.evalScript, ASCII escaping, host loader, error handling
│   ├── ui.js                            # Reusable UI primitives: numberField, slider, segmented, dirPad, chip, colorField, select
│   ├── preview.js                       # HTML5 canvas & DOM preview engine, easing curves, timing graphs, box simulation
│   └── app.js                           # Application state, rule builders, preset catalogs, I18N, host dispatchers
├── host/
│   ├── json2.js                         # JSON.stringify / JSON.parse polyfill for ExtendScript ES3
│   ├── animcore.js                      # Pure math engine: expression generator, target numbers, easing, SRT parser
│   └── host.jsx                         # ExtendScript host operations: layer management, text documents, animators, shape boxes, undo groups
├── tests/
│   ├── animcore_cases.js                # Test suite of 48 unit tests for animcore.js
│   ├── test_animcore.jsx                # ExtendScript runner for animcore unit tests inside AE
│   ├── test_stage1_host.jsx             # ExtendScript host bridge communication & ASCII escape verification
│   └── test_bandung_bogor.jsx           # Integration test creating text layers, multi-rules, box, and expressions in AE
└── README.md                            # General documentation, installation guides, debug steps
```

---

## 2. Module & Dependency Graph

```mermaid
graph TD
    index[index.html] --> css[css/style.css]
    index --> cs[js/CSInterface.js]
    index --> core[host/animcore.js]
    index --> bridge[js/bridge.js]
    index --> ui[js/ui.js]
    index --> pv[js/preview.js]
    index --> app[js/app.js]

    bridge -.->|evalScript JSON| host[host/host.jsx]
    host -->|#include| json2[host/json2.js]
    host -->|#include| coreHost[host/animcore.js]

    app --> bridge
    app --> ui
    app --> pv
    app --> core
    pv --> core
```

- **Shared Core (`host/animcore.js`)**: Evaluated both in CEP browser context (`index.html`) and in ExtendScript context (`host.jsx`). This guarantees zero divergence between the panel's Live Preview and After Effects' actual Expression Selector execution.
- **UI Toolkit (`js/ui.js`)**: Exposes `window.TAKit` containing vanilla DOM constructors (`numberField`, `dirPad`, `segmented`, `chip`, `colorField`, `card`, `check`).
- **Preview Engine (`js/preview.js`)**: Exposes `window.TAPreview` with `Stage`, `CurveCanvas`, and `TimelineCanvas` classes.
- **State & Logic (`js/app.js`)**: Central controller holding `state`, syncing inputs, orchestrating tab panels, and invoking `bridge.call(...)`.

---

## 3. Panel-to-Host Communication (Bridge Architecture)

- **Library**: `js/CSInterface.js` (CEP 11/12).
- **Communication Flow**:
  1. `app.js` calls `bridge.call(fnName, argsObject, { timeout })`.
  2. `argsObject` is serialized via `JSON.stringify` and escaped as a pure-ASCII JS string literal via `bridge.literal(str)`. Non-ASCII characters are encoded as `\uXXXX` to prevent CEP encoding corruption across operating systems and locales.
  3. `cs.evalScript` invokes `TA.call("fnName", "{escaped_json}")`.
  4. In `host.jsx`, `TA.call` deserializes `argsJson`, routes to `TA.api[fnName]`, and wraps operations in `try/catch`.
  5. The host response is serialized to pure-ASCII JSON: `{ ok: true, data: ... }` or `{ ok: false, error: "...", code: "..." }`.
  6. `bridge.js` parses the return string, resolves the Promise with `data`, or rejects with a structured `BridgeError`.
- **Auto-Reload Guard**: If `host.jsx` is not yet loaded in AE (returning `"EvalScript error."` or `__TA_UNLOADED__`), `bridge.js` automatically executes `$.evalFile` on `host/host.jsx` and retries once before failing.
- **Timeout & Race Protection**: Default timeout is 30 seconds. Calls are asynchronous, but host operations are atomic.

---

## 4. Current UI Structure & State Management

- **DOM Structure**: Single top bar with branding, language/theme toggles, and tabs (`INTRO`, `OUTRO`, `BOX`, `SUBTITLE`), an inline text utility bar (`#layerBarCard`), a sticky Live Preview card (`#previewCard`), 4 tab panels (`#panel-intro`, `#panel-outro`, `#panel-box`, `#panel-subtitle`), and a sticky action footer (`#actionBar`).
- **Navigation**: Primitive tab switcher (`selectTab(id)`) that toggles `hidden` attributes on panels and updates button labels.
- **State Storage**: Single global `state` object in `js/app.js`.
  - Persisted to `localStorage` under `com.syan.textanimator.v1.*` keys with safe `try/catch` memory fallbacks.
  - Keys: `activeTab`, `sampleText`, `introRules`, `outroRules`, `outline`, `box`, `subSettings`, `presets`, `templates`, `lang`.

---

## 5. Animation Engine & Preview Parity

- **After Effects Implementation**:
  - Adds `ADBE Text Animator` named `"Intro Animation N [target]"` or `"Outro Animation N [target]"`.
  - Appends `ADBE Text Expressible Selector` (`Expression Selector`).
  - Sets `Based On` (1 = Characters, 3 = Words, 4 = Lines) and `Anchor Point Grouping`.
  - Generates mathematical expressions in `animcore.js` based on layer time:
    $$t = \text{time} - \text{delay} - \text{stagger} \times \text{groupIndex}$$
  - Evaluates easing curves (`cubic`, `quad`, `expo`, `linear`) and physical bounce harmonics procedurally without setting keyframes.
- **Live Preview Parity**:
  - `js/preview.js` compiles the identical expression code via `TACore.compileRule(rule, kind, pulse)`.
  - Evaluates the function at scrubbed time `t` and applies CSS transforms (`translate3d`, `scale`, `rotate`, `opacity`, `filter: blur()`).
  - Result: 100% mathematical parity with After Effects output.

---

## 6. Preset Engine & Data Schema

- **Schema**:
  - **Rule Preset**: An object containing `target: { mode, order }`, `dirs`, `dist`, `blur`, `opacity`, `scale`, `rotation`, `tracking`, `colorAnim`, `group`, `simultaneous`, `stag`, `delay`, `bounce`, `dur`, `ease`.
  - **Style Template**: A compound package `{ intro: [rules], outro: [rules], outlineOn, outline, boxOn, box }`.
  - **Subtitle Preset**: `{ fontSize, color, font, align, marginBottom, marginSide, posXPercent, useIntro, useOutro, useOutline, outline, useBox, box }`.
- **Storage**: Stored in `localStorage` merged with hardcoded defaults.
- **Preview Behavior**:
  - Currently, presets in the browser grid have miniature preview cards.
  - Crucial requirement: Browsing or previewing cards must *never* modify AE layers; applying must always remain an explicit separate action.

---

## 7. Subtitle / SRT Import Mechanism

- **Parsing**: `TACore.parseSRT` handles standard SRT formats, timecode parsing (`00:00:01,500` or `.500`), tag stripping (`<i>`, `<b>`, `<font>`), and BOM/newline normalization (`CRLF`, `CR`, `LF`).
- **Analysis**: `TACore.analyzeSubtitles` verifies overlaps and comp boundaries before layer creation.
- **Layer Generation**: `TA.api.importSubtitles` in `host.jsx` creates text layers within a single `app.beginUndoGroup("Impor Subtitle")`, applies font/size/colors/stroke, adjusts vertical anchor to bottom margin, handles auto-wrapping for wide sentences, and sets `inPoint` and `outPoint`.

---

## 8. Theming Architecture

- Currently implemented with CSS custom properties in `css/style.css` (`:root` and `html[data-theme="light"]`).
- Injected AE theme listener (`cs.addEventListener(CSInterface.THEME_COLOR_CHANGED_EVENT, ...)`).
- Manual override toggle via `#btnThemeToggle`.
- Token coverage requires migration to the strict **True Dark Graphite** system specified in Section 7 of the Master Prompt.

---

## 9. Existing Bugs, Fragile Areas & Dead Code

1. **Monolithic UI Architecture**: `index.html` and `app.js` mix layout, business logic, host calls, and styling. Expanding the plugin to cover all Typography Toolkit tools requires a modular Application Shell with a dynamic Tool Registry.
2. **Hard-coded Legacy Colors**: Cyan `#38bdf8` and violet `#8b5cf6` remain in several CSS definitions and preset catalogs; must be migrated to the unified blue accent token `#3B82F6` / `--accent`.
3. **Idempotency of Event Registration**: Tab switches currently re-render several elements without tearing down old listeners. Transitioning to a Tool Registry requires strict `init()`, `onShow()`, and `onHide()` lifecycles to prevent memory leaks.
4. **Preset Browser Layout**: While 2-column cards exist, the card layout needs the refined TitleKit-inspired features (S/M/L density toggles, search filter, style categories, favorites/recent filter).

---

## 10. Regression Checklist (Must Never Break)

- [ ] **Intro Multi-Rule Animation**: Creating, editing, reordering, deleting rules, directional pads, bounce, blur, scale, rotation, tracking.
- [ ] **Outro Animation**: Timed strictly from layer outPoint backwards, right-aligned timeline display.
- [ ] **Box & Outline Generation**: Shape layer creation below text layer (`thisComp.layer(thisLayer.index - 1)`), follow text vs full comp width, no expression errors on frame 0.
- [ ] **SRT & Plain Text Subtitle Import**: Proper timecode placement, layer timing, bottom margin alignment, style batch application.
- [ ] **Preset Library**: Default presets, custom saving/renaming/deleting, JSON import/export, and previewing without applying.
- [ ] **Preview Parity**: Canvas scrubber, play/pause, loop, easing curve graph, and timeline group canvas.
- [ ] **Atomic Undo**: Single undo step for any AE operation.
- [ ] **After Effects ES3 Host Compatibility**: No ES6 syntax in `.jsx` or `animcore.js`.
