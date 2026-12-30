# SANTYPE Module & IPC Dependency Map (`DEPENDENCY_MAP.md`)

- **Last Verified Timestamp**: `2026-11-10T06:12:00+07:00`
- **Generator**: `scripts/generate-repomap.js` + Architecture Registry

---

## 1. Script Load Order in `index.html` (Frontend Global Namespace Chain)

```mermaid
flowchart LR
    CS["js/CSInterface.js\n(window.CSInterface)"] --> ED["js/edition.js\n(window.SANTYPE_EDITION)"]
    ED --> AC["host/animcore.js\n(window.TACore)"]
    AC --> BR["js/bridge.js\n(window.bridge)"]
    BR --> UI["js/ui.js\n(window.TAKit)"]
    UI --> PV["js/preview.js\n(window.TAPreview)"]
    PV --> STT["js/speechToText.js\n(window.TASpeech — Offline AI Only)"]
    STT --> HWE["js/handwritingEngine.js\n(window.SANT_HandwritingEngine)"]
    HWE --> HP["js/hoverProps.js\n(window.SANT_HoverProps)"]
    HP --> HTE["js/hoverTextEngine.js\n(window.SANT_HoverTextEngine)"]
    HTE --> APP["js/app.js\n(Main Controller & TOOL_REGISTRY)"]
```

---

## 2. Cross-Boundary IPC Dependency Matrix (`CEF Panel` ↔ `ExtendScript Host`)

| Frontend Caller (`js/app.js`) | Engine / Helper Module | IPC Mechanism | ExtendScript Host Function (`host/host.jsx`) |
| :--- | :--- | :--- | :--- |
| Intro / Outro Workspace | `host/animcore.js` (`TACore.compileRule`) | `bridge.call("applyToLayers", payload)` | `TA.api.applyToLayers` / `TA.api.resetLayers` |
| Text Box & Outline | `host/animcore.js` | `bridge.call("makeBox" \| "applyOutline" \| "applyStyleStack")` | `TA.api.makeBox` / `TA.api.applyOutline` / `TA.api.applyStyleStack` |
| Subtitle Generator | `host/animcore.js` (`TACore.parseSRT`) | `bridge.call("resolveSubtitleLayoutPlan" \| "importSubtitles")` | `TA.api.resolveSubtitleLayoutPlan` / `TA.api.importSubtitles` |
| Caption Animator (Karaoke) | `js/preview.js` | `bridge.call("applyCaptionKaraoke")` | `TA.api.applyCaptionKaraoke` / `TA.api.removeCaptionKaraoke` |
| Offline Speech-to-Text | `js/speechToText.js` + `bin/whisper/*` | `bridge.call("inspectSpeechAudioSource" \| "extractCompAudioForSpeech")` + `child_process.spawn` | `TA.api.inspectSpeechAudioSource` / `TA.api.extractCompAudioForSpeech` |
| **Handwriting Animation** | `js/handwritingEngine.js` + `js/preview.js` | `cs.evalScript("SANT_inspectTextForHandwriting()")` / `"SANT_buildHandwriting('...')"` | `SANT_inspectTextForHandwriting` / `SANT_buildHandwriting` |
| **Hover Reactive Text** | `js/hoverProps.js` + `js/hoverTextEngine.js` | `cs.evalScript("SANT_inspectSelectedTextForHover()")` / `"SANT_applyHover('...')"` | `SANT_inspectSelectedTextForHover` / `SANT_applyHover` / `SANT_removeHover` |
| Preset Library | `js/preview.js` | `bridge.call("captureLayerEffectStack" \| "applyCustomPreset")` | `TA.api.captureLayerEffectStack` / `TA.api.applyCustomPreset` |

---

## 3. Change Impact & Blast Radius Guide

| If You Modify... | Direct Dependents Affected | Required Verification & Sync Steps |
| :--- | :--- | :--- |
| `host/animcore.js` | `js/preview.js`, `js/app.js`, `host/host.jsx` (embedded `TACore`) | `node scripts/sync-core.js`, `node scripts/audit_es3_reserved.js`, `node tests/regression.cjs`, `node scripts/sync-all-3-locations.js` |
| `host/host.jsx` | All Host Apply actions in AE & Premiere Pro | `node scripts/audit_es3_reserved.js`, `node tests/regression.cjs`, `node scripts/sync-all-3-locations.js` |
| `js/handwritingEngine.js` | `js/preview.js` (`renderHandwritingCanvas`), `js/app.js` (`buildHandwritingAnimTool`), `host/host.jsx` (`SANT_buildHandwriting`) | `node tests/test_handwriting_phase1.js`, `node tests/regression.cjs`, `node scripts/sync-all-3-locations.js` |
| `js/hoverTextEngine.js` / `js/hoverProps.js` | `js/preview.js` (`renderHoverTextCanvas`), `js/app.js` (`buildHoverTextTool`), `host/host.jsx` (`SANT_applyHover`) | `node tests/regression.cjs`, `node scripts/sync-all-3-locations.js` |
| `js/app.js` / `js/preview.js` / `js/ui.js` / `css/style.css` | Panel UI & Canvas Sandboxes | `node tests/regression.cjs`, `node scripts/sync-all-3-locations.js` |
