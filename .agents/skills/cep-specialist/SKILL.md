---
name: cep-specialist
description: Deep technical expertise for Adobe Common Extensibility Platform (CEP), CEF browser engine, CSInterface bridge, Node.js mixed-context integration, and extension manifests. Use when modifying index.html, bridge.js, CSXS manifest, IPC communication, or CEF runtime flags.
---

# CEP Specialist Skill (SANTYPE EDITION)

This skill provides actionable protocols and technical reference for the Adobe Common Extensibility Platform (CEP) subsystem powering SANTYPE.

---

## 1. Extension Runtime Environment

SANTYPE runs inside **Adobe CEPHtmlEngine 11** (Chromium 88 runtime embedded in After Effects 2022–2026 and Premiere Pro 14.0+).

Key runtime characteristics:
- **Node.js Integration**: Enabled via `<Parameter>--enable-nodejs</Parameter>` and `<Parameter>--mixed-context</Parameter>` in `CSXS/manifest.xml`.
- **Global Context**: Node globals (`require`, `process`, `module`, `exports`, `Buffer`) coexist directly with browser DOM globals (`window`, `document`, `HTMLElement`).
- **Bridge Architecture**: `js/bridge.js` implements a Promise-based RPC layer over `csInterface.evalScript(script, callback)`.
- **Remote Debugging**: Port 8088 (After Effects) and 8089 (Premiere Pro) configured in `.debug`.

---

## 2. Manifest (`CSXS/manifest.xml`) Rules

1. **Extension Bundle ID**: Must remain `com.syan.textanimator`. Extension ID is `com.syan.textanimator.panel`.
2. **Version Synchronization**: Bundle version must match across `CSXS/manifest.xml`, `package.json`, and `js/edition.js`.
3. **Host Support Range**:
   - `AEFT`: `[22.0, 99.9]` (After Effects 2022 through next-gen builds).
   - `PPRO`: `[14.0, 99.9]` (Premiere Pro 14.0+).
4. **CEF Flags**:
   ```xml
   <CEFCommandLine>
     <Parameter>--enable-nodejs</Parameter>
     <Parameter>--mixed-context</Parameter>
   </CEFCommandLine>
   ```
5. **Geometry**: Panel minimum size is 320x400; default startup size is 380x720.

---

## 3. Bridge Communication Protocol (`js/bridge.js`)

ExtendScript evaluation is inherently asynchronous and string-based. Follow these rules for all host communication:

### A. Calling ExtendScript from CEP
Always use `bridge.call(methodName, payload)` instead of raw `csInterface.evalScript`:
```javascript
// Correct pattern:
const result = await bridge.call("inspectHoverTextLayer", { sampleText: state.sampleText });
if (result && result.error) {
    toast.error(result.error);
    return;
}
```

### B. ExtendScript Response Protocol
All ExtendScript host handlers must return a serialized JSON string:
```javascript
// ExtendScript host side:
function SANT_myAction(jsonPayload) {
    try {
        var data = JSON.parse(jsonPayload);
        // ... execute action ...
        return JSON.stringify({ ok: true, data: result });
    } catch (e) {
        return JSON.stringify({ ok: false, error: e.toString() });
    }
}
```

### C. Serialization & Escaping
- Never concatenate raw unescaped strings into `evalScript`.
- `bridge.call` automatically passes parameters as a JSON-encoded payload string to ExtendScript wrappers.
- For large data transfer (e.g., character center coordinate arrays or audio buffers), use direct JSON payloads rather than multi-stage calls.

---

## 4. Theme & Event Bus Integration

1. **Host Theme Synchronization**:
   - Register listener on `CSInterface.THEME_COLOR_CHANGED_EVENT`:
     ```javascript
     csInterface.addEventListener(CSInterface.THEME_COLOR_CHANGED_EVENT, function () {
         theme.init();
     });
     ```
   - Extract skin info via `csInterface.getHostEnvironment().appSkinInfo`.
   - Calculate background luminance: `lum < 0.5 ? "dark" : "light"`. Apply `data-theme` attribute to `document.documentElement`.

2. **Panel Lifecycle Hooks**:
   - Each tool registered in `TOOL_REGISTRY` must implement:
     - `init(mount)`: Runs once when tool is first navigated to. Must populate `mount` container without throwing.
     - `onShow()`: Runs every time user switches to this tool tab. Restarts paused requestAnimationFrame loops, checks comp status.
     - `onHide()`: Runs when user navigates away. Pauses animation frame loops, unbinds transient window listeners to prevent memory leaks.

---

## 5. Security & Node.js CEF Best Practices

- When spawning subprocesses (e.g., `ffmpeg.exe` or `whisper-cli.exe` in `js/speechToText.js`), use explicit absolute paths and validate arguments. Never pass un-sanitized user input to `child_process.exec`.
- Wrap Node module access in feature detection (`typeof require === "function"`) so unit test harnesses and browser sandboxes can mock or run outside CEP.
