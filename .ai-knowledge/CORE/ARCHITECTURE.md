# SANTYPE System Architecture (`ARCHITECTURE.md`)

- **Topic**: Dual-Engine CEP + ExtendScript Architecture & 3-Way Distribution Pipeline
- **Source / Evidence**: `index.html`, `js/bridge.js`, `host/animcore.js`, `host/host.jsx`, [`.santype/ARCHITECTURE.md`](../../.santype/ARCHITECTURE.md)
- **Date**: `2026-11-10`
- **Status**: Active / Verified
- **Confidence**: 100%

---

## 1. Architectural Layers

1. **CEP Panel Frontend (Chromium CEF + Node.js Mixed Context)**:
   - **UI Shell (`index.html`, `css/style.css`, `js/app.js`)**: Single-panel layout with lazy tool initialization (`ensureToolInitialized`), lifecycle hooks (`onShow`, `onHide`), error boundary (`renderToolInitError`), and `localStorage` state persistence (`store`).
   - **Component Kit (`js/ui.js` — `window.TAKit`)**: Reusable vanilla DOM controls (`K.el`, `K.slider`, `K.toggle`, `K.segmented`, `K.btn`, `K.field`).
   - **Local Canvas Preview (`js/preview.js` — `window.TAPreview`)**: 100% local `<canvas>` rendering (`renderHandwritingCanvas`, `renderHoverTextCanvas`, Intro/Outro/Box/Subtitle previews). Never blocks on `evalScript` or mutates AE compositions.
   - **Specialized Domain Engines**:
     - `js/handwritingEngine.js` (`window.SANT_HandwritingEngine`): Synchronous PostScript font normalization + self-healing fallback rasterizer, Zhang-Suen thinning, momentum-continuity junction tracing, RDP simplification, Catmull-Rom Bezier conversion, and `calibratePlanToAEBBox`.
     - `js/hoverTextEngine.js` & `js/hoverProps.js`: Character center coordinate baker (`cx[]`, `cy[]`), Make Room shift, and AE expression selector / split-layer generator.
     - `js/speechToText.js` (`window.TASpeech`): Node `child_process.spawn` pipeline driving `ffmpeg.exe` (16kHz mono WAV) and `whisper-cli.exe` (GGML models + Silero VAD).

2. **IPC Bridge Layer (`js/bridge.js`)**:
   - Wraps `CSInterface.evalScript` in Promises with ASCII escaping, version checks, and reload recovery for `TA.call(method, payload)`.
   - Direct `SANT_*` calls (`SANT_inspectTextForHandwriting`, `SANT_buildHandwriting`, `SANT_inspectSelectedTextForHover`, `SANT_applyHover`, `SANT_removeHover`) return JSON or `"OK"` / `"ERR:..."`.

3. **Shared Mathematical Core (`host/animcore.js` — `TACore`)**:
   - Written in strict ES3 so it runs identically in `<script src="host/animcore.js">` inside the browser AND embedded inside `host/host.jsx` via `node scripts/sync-core.js`.

4. **ExtendScript Host Engine (`host/host.jsx`)**:
   - Runs in Adobe's ES3 virtual machine across After Effects (`AEFT`) and Premiere Pro (`PPRO`).
   - Wraps all mutations in `app.beginUndoGroup()` / `app.endUndoGroup()`.

---

## 2. Visual Architecture Diagrams
- Mermaid source: [`../../diagrams/architecture/santype-architecture.mmd`](../../diagrams/architecture/santype-architecture.mmd)
- Editable Draw.io file: [`../../diagrams/architecture/santype-architecture.drawio`](../../diagrams/architecture/santype-architecture.drawio)
