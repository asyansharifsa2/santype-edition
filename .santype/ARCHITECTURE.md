# SANTYPE System Architecture

**Subsystem Topology, Communication Protocols, and Dual-Engine Design**

---

## 1. System Topology Overview

```
+---------------------------------------------------------------------------------------------------+
|  ADOBE AFTER EFFECTS / PREMIERE PRO PROCESS (Host Runtime)                                       |
|                                                                                                   |
|  +---------------------------------------------------------------------------------------------+  |
|  |  ExtendScript Engine (ES3 Virtual Machine)                                                  |  |
|  |  - host/host.jsx (SANT_ API wrappers, atomic undo groups, text animators)                   |  |
|  |  - host/animcore.js (TACore math formulas - 100% synced with host.jsx embedded block)       |  |
|  |  - host/json2.js (ES3 JSON parser/serializer)                                               |  |
|  +---------------------------------------------^-----------------------------------------------+  |
|                                                | evalScript (string payload)                      |
|                                                v JSON response string                             |
|  +---------------------------------------------------------------------------------------------+  |
|  |  CEF Chromium Webview (CEPHtmlEngine 11 / Chrome 88)                                        |  |
|  |                                                                                             |  |
|  |  +-----------------------------------+   +-----------------------------------------------+  |  |
|  |  |  UI & Shell (js/app.js)           |   |  Interactive Preview (js/preview.js)          |  |  |
|  |  |  - TOOL_REGISTRY & Lifecycle      |   |  - 60 FPS Canvas Animation Sandbox            |  |  |
|  |  |  - State Persistence (store)      |   |  - Real-time Cursor Drag & Trajectory         |  |  |
|  |  +-----------------+-----------------+   +-----------------------+-----------------------+  |  |
|  |                    |                                             |                          |  |
|  |                    v                                             v                          |  |
|  |  +-----------------------------------+   +-----------------------------------------------+  |  |
|  |  |  UI Toolkit (js/ui.js - TAKit)    |   |  Domain Engines                               |  |  |
|  |  |  - Scrubbing, Sliders, Cards      |   |  - js/hoverTextEngine.js & hoverProps.js      |  |  |
|  |  +-----------------+-----------------+   |  - js/handwritingEngine.js                    |  |  |
|  |                    |                     +-----------------------+-----------------------+  |  |
|  |                    v                                             |                          |  |
|  |  +---------------------------------------------------------------+                          |  |
|  |  |  IPC Bridge (js/bridge.js)                                                               |  |
|  |  |  - Asynchronous Promise-based RPC over csInterface.evalScript                          |  |
|  |  +------------------------------------------------------------------------------------------+  |
|  +---------------------------------------------+-----------------------------------------------+  |
+------------------------------------------------|--------------------------------------------------+
                                                 | child_process.spawn()
                                                 v
                               +-----------------------------------+
                               |  Bundled Native Binaries          |
                               |  - bin/whisper/ffmpeg.exe         |
                               |  - bin/whisper/whisper-cli.exe    |
                               |  - models/ggml-base.bin           |
                               +-----------------------------------+
```

---

## 2. The Dual-Engine Source of Truth Principle

A defining architectural requirement of SANTYPE is **Zero-Divergence Math**:

1. **The Problem**: If canvas preview logic in JavaScript diverges even slightly from After Effects expressions in timing, easing, or spatial displacement, the user sees a preview that does not match their exported render.
2. **The Solution**:
   - All motion formulas live exclusively in `host/animcore.js` under the `TACore` namespace.
   - When building CEP tools, the preview engine (`js/preview.js`) consumes `TACore` functions directly.
   - When applying animations to After Effects layers, the expression generator compiles expressions using the exact same `TACore` formulas.
   - `scripts/sync-core.js` guarantees that `host/animcore.js` and the embedded `TACore` block in `host/host.jsx` remain 100% byte-for-byte identical.

---

## 3. Subsystem Breakdown

### 1. Presentation & Shell Layer (`index.html`, `css/style.css`, `js/app.js`)
- Single-page responsive layout organized into a collapsible left sidebar and main tool container.
- Tools are lazy-mounted upon navigation (`ensureToolInitialized`).
- Error boundary (`renderToolInitError`) protects the application if a single tool fails.

### 2. UI Toolkit (`js/ui.js` - `TAKit`)
- Pure vanilla DOM helper without React, Vue, or heavy dependencies.
- Handles mouse scrubbing, wheel scrolling, step modifiers (`Shift=10x`, `Alt=0.1x`), and keyboard accessibility.

### 3. Canvas Preview Layer (`js/preview.js`)
- Operates strictly in local panel memory.
- NEVER queries the After Effects comp during parameter scrubbing.
- Employs `requestAnimationFrame` loops that automatically pause on tab change.

### 4. IPC Bridge Layer (`js/bridge.js`)
- Provides clean Promise interfaces: `await bridge.call(methodName, payload)`.
- Handles JSON serialization and deserialization across the CEF/ExtendScript boundary.
- Manages traffic logging for debugging.

### 5. ExtendScript Host Layer (`host/host.jsx`)
- Executes in the Adobe ES3 virtual machine.
- Implements atomic undo groups for every user-facing command.
- Interacts directly with the After Effects and Premiere Pro Object Models.
