# Adobe CEP Technical Reference Guide for SANTYPE

**Authority Sources:**
- Adobe CEP-Resources: https://github.com/Adobe-CEP/CEP-Resources
- Adobe CEP Samples: https://github.com/Adobe-CEP/Samples
- CSXS Specification Version 7.0–11.0 / Runtime 9.0+

---

## 1. Architecture Overview

Adobe Common Extensibility Platform (CEP) combines:
1. **Chromium Embedded Framework (CEF)**: Renders HTML/CSS/JavaScript for the extension panel.
2. **Node.js Runtime**: Embedded directly within CEF (enabled via `<Parameter>--enable-nodejs</Parameter>` in `CSXS/manifest.xml`).
3. **ExtendScript Virtual Machine**: Adobe host engine (After Effects, Premiere Pro) running legacy ECMAScript 3 (ES3).
4. **CSInterface Bridge**: The IPC mechanism connecting Chromium to ExtendScript via `evalScript()`.

```
+-------------------------------------------------------------------------+
|                              SANTYPE CEP                                |
|                                                                         |
|  +----------------------------------+  +-----------------------------+  |
|  |     Chromium (CEF) / UI Layer     |  |       Node.js Runtime       |  |
|  |   index.html, style.css, ui.js   |  |   fs, path, child_process   |  |
|  |    preview.js, hoverTextEngine   |  |   whisper-cli, wav extract  |  |
|  +-----------------+----------------+  +--------------+--------------+  |
|                    |                                  |                 |
|                    +-----------------+----------------+                 |
|                                      |                                  |
|                          CSInterface.evalScript()                       |
|                          (Wrapped by js/bridge.js)                      |
|                                      |                                  |
+--------------------------------------v----------------------------------+
|                      ADOBE EXTENDSCRIPT (HOST VM)                       |
|                        After Effects / Premiere Pro                     |
|                                                                         |
|   host/json2.js (ES3 JSON Polyfill)                                     |
|   host/animcore.js (TACore Expression & Timing Engine)                  |
|   host/host.jsx (SANT_ APIs, DOM Manipulation, Undo Groups)              |
+-------------------------------------------------------------------------+
```

---

## 2. CSXS Manifest (`CSXS/manifest.xml`) Requirements

SANTYPE uses Extension Bundle Version `1.1.2`, ExtensionBundleId `com.syan.textanimator`.

### 2.1 Host List Configuration
```xml
<HostList>
  <Host Name="AEFT" Version="[22.0,99.9]" />
  <Host Name="PPRO" Version="[14.0,99.9]" />
</HostList>
```
- `AEFT`: Adobe After Effects CC 2022 (v22.0) through After Effects 2026 (v99.9).
- `PPRO`: Adobe Premiere Pro (v14.0 through v99.9).
- `RequiredRuntime`: CSXS `9.0` minimum runtime.

### 2.2 CEF Command Line Flags
```xml
<CEFCommandLine>
  <Parameter>--enable-nodejs</Parameter>
  <Parameter>--mixed-context</Parameter>
</CEFCommandLine>
```
- `--enable-nodejs`: Grants the panel direct access to Node.js `process`, `require('fs')`, `require('child_process')`.
- `--mixed-context`: Shares context between DOM and Node.js globals.

### 2.3 Remote Debugging Port (`.debug`)
```xml
<?xml version="1.0" encoding="UTF-8"?>
<ExtensionList>
  <Extension Id="com.syan.textanimator.panel">
    <HostList>
      <Host Name="AEFT" Port="8088"/>
      <Host Name="PPRO" Port="8089"/>
    </HostList>
  </Extension>
</ExtensionList>
```
- To debug: Open any Chromium browser at `http://localhost:8088` while After Effects is running with the panel open.
- Requires `PlayerDebugMode = 1` in Windows Registry (`HKCU\Software\Adobe\CSXS.9`, `CSXS.10`, `CSXS.11`, `CSXS.12`).

---

## 3. CSInterface & IPC Communication Rules

### 3.1 Asynchronous Wrapping
`CSInterface.evalScript()` is asynchronous in nature, but ExtendScript executes on the host's main UI thread.
`js/bridge.js` wraps `evalScript` with a Promise:
```javascript
bridge.call = function (methodName, payload) {
    return new Promise(function (resolve, reject) {
        var script = "TA.api." + methodName + "(" + JSON.stringify(payload) + ")";
        cs.evalScript(script, function (result) {
            if (result === "EvalScript error." || result === "__TA_ERROR__") {
                reject(new Error("ExtendScript invocation failed"));
            } else {
                try { resolve(JSON.parse(result)); } catch (e) { resolve(result); }
            }
        });
    });
};
```

### 3.2 String Escaping & Encoding
- ExtendScript uses Latin-1 / UTF-16 internally. Passing raw multi-byte UTF-8 strings directly into `evalScript` script strings can cause character corruption.
- Always serialize payloads with `JSON.stringify()` in CEP and decode with `json2.js` inside ExtendScript.
- For high-ASCII or emoji characters, escape Unicode using `\uXXXX` sequences.

### 3.3 Host Unresponsiveness / Timeouts
- If After Effects is rendering or showing a modal dialog (e.g. font missing warning), `evalScript` will block until the modal is closed.
- `js/bridge.js` enforces timeout safeguards to prevent panel freezes.
