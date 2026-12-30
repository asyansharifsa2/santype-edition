# SANTYPE Codebase Intelligence Map (`CODEBASE_MAP.md`)

- **Last Verified Timestamp**: `2026-11-09T23:15:50.050Z`
- **Generator**: `node scripts/generate-repomap.js`
- **Retrieval Rule**: Check file SHA-256 prefix below before re-reading large files (`js/app.js`, `host/host.jsx`). If unchanged, use the indexed line numbers directly.

---

## 1. Canonical File Inventory & Integrity Digests

| File Path | Architectural Layer | Primary Owner | Lines | Size (Bytes) | SHA-256 (16-char) | Purpose |
| :--- | :--- | :--- | ---: | ---: | :--- | :--- |
| `CSXS/manifest.xml` | CEP Manifest | Antigravity | 57 | 1672 | `6161F52AB1E0D554` | Registers AEFT 22.0–99.9 & PPRO 14.0–99.9 with CSXS 9.0+ and mixed-context Node.js. |
| `index.html` | UI Shell | Shared | 301 | 18680 | `202A30C0A3086BEC` | Single-panel DOM layout, sidebar navigation, tool containers, and script loading order. |
| `css/style.css` | Theme & Styling | Antigravity | 3172 | 76370 | `1A3C9CEE0B5E7BD3` | Adaptive dark graphite/light theme variables (`appSkinInfo`), responsive grid cards, TAKit styles. |
| `js/edition.js` | Edition Config | Shared | 17 | 503 | `E1FE67EA2F5D4ADC` | Build-time feature flags (`STANDARD` vs `OFFLINE_AI`, `AEFT` vs `PPRO`). |
| `js/bridge.js` | IPC Bridge | Shared | 220 | 10052 | `DCEFE78F1B7ED7B1` | Promise-based `CSInterface.evalScript` RPC wrapper with ASCII escaping, timeout, and reload recovery. |
| `js/ui.js` | UI Component Kit | Antigravity | 550 | 24753 | `44C5F6F24BBE7A5E` | `window.TAKit` (`K`) component factory: sliders, scrubbers, toggles, segmented controls, cards. |
| `js/preview.js` | Canvas Sandbox | Antigravity | 4022 | 181013 | `F3C9B980540D250F` | `window.TAPreview` (`P`): 60 FPS local canvas previews (Intro/Outro, Box, Subtitle, Handwriting, Hover). |
| `js/handwritingEngine.js` | Creative Motion | Shared | 1779 | 66785 | `114D3DA393A5AC5B` | `window.SANT_HandwritingEngine`: PostScript font self-healing rasterizer, Zhang-Suen thinning, momentum junction tracing, RDP + Catmull-Rom Bezier, AE contour calibration. |
| `js/hoverProps.js` | Creative Motion | Shared | 371 | 15598 | `C3C8E6859DF5E220` | `window.SANT_HoverProps`: Hover property registry, falloff curves, and 5 default presets. |
| `js/hoverTextEngine.js` | Creative Motion | Shared | 997 | 44179 | `C90BC8F2EB6DF88F` | `window.SANT_HoverTextEngine`: Character center coordinate baker (`cx[]`, `cy[]`), Make Room shift, AE expression generator. |
| `js/speechToText.js` | Local AI Studio | Codex | 2670 | 124562 | `72F32AF59D24184B` | `window.TASpeech`: Offline Whisper.cpp + FFmpeg 16kHz WAV extractor, Silero VAD, SHA-256 model verifier, LRU audio cache. |
| `js/app.js` | Application Controller | Antigravity | 16556 | 895807 | `4A5D67F929C5EFA1` | Main controller: `TOOL_REGISTRY`, lazy tool mounting, state persistence (`store`), preset library, and host Apply orchestration. |
| `host/json2.js` | ExtendScript Polyfill | Read-Only | 531 | 18876 | `86DF14B56572E68A` | Strict ES3 JSON parser and serializer for Adobe ExtendScript VM. |
| `host/animcore.js` | Dual-Engine Math Core | Shared (50/50) | 5003 | 236923 | `B5398866DB0AA03D` | `TACore`: Canonical motion math, easing curves, rule compiler, and SRT/color utilities shared between browser and host. |
| `host/host.jsx` | ExtendScript Host | Codex | 17195 | 761715 | `730FC9ECF388ECB1` | Strict ES3 host engine (`TA.api.*` + `SANT_*`) for After Effects & Premiere Pro with atomic undo groups. |
| `scripts/sync-core.js` | Build & Sync | Codex | 48 | 1844 | `0BEAB5835E81DF0F` | Synchronizes `host/animcore.js` into embedded `TACore` block in `host/host.jsx` (0% drift gate). |
| `scripts/audit_es3_reserved.js` | Quality Gate | Codex | 142 | 5672 | `58794C8ADE5A34AB` | Audits `host/animcore.js`, `host/host.jsx`, and `host/json2.js` for ES3 syntax and unquoted reserved words. |
| `scripts/sync_installed_extension.js` | Build & Sync | Shared | 69 | 2176 | `BAE2DBD45886B6ED` | Syncs Workspace (`SANTYPE-RC2`) -> Live CEP (`%APPDATA%\Adobe\CEP\extensions\TextAnimator`) and extracted distro folder. |
| `scripts/build-editions.js` | Release Packaging | Shared | 433 | 20185 | `DF02894DD206F8ED` | Stages, builds, extracts, and verifies all 4 official distribution ZIPs in `C:\Users\ADMIN\Documents\Asyan\Text Animator`. |
| `scripts/sync-all-3-locations.js` | Build & Sync | Shared | 142 | 6011 | `1C5BB32127E728C1` | Single-command orchestrator enforcing the Mandatory 3-Location Auto-Sync Rule + SHA-256 verification. |
| `tests/regression.cjs` | Automated QA | Shared | 1754 | 88532 | `C2431AEE6FA9948A` | 42-case master regression suite covering TACore, Subtitle/SRT, Whisper STT, Premiere VM, Handwriting, and Hover Text. |
| `tests/test_handwriting_phase1.js` | Automated QA | Shared | 230 | 10646 | `434A52B3AA904BA7` | 9-case unit & pipeline test suite for `js/handwritingEngine.js` (PostScript fallback, thinning, momentum tracing, crossbar/dot deferral). |

---

## 2. UI Tool Builders in `js/app.js`

| Builder Function | Line in `js/app.js` |
| :--- | ---: |
| `initMainPreview()` | `L5850` |
| `initTemplateDrawer()` | `L5965` |
| `initIoModal()` | `L6091` |
| `initTabs()` | `L6726` |
| `buildCreateTextTool()` | `L8167` |
| `buildSplitTextTool()` | `L8228` |
| `buildTextToShapesTool()` | `L8354` |
| `buildTextOnPathTool()` | `L8422` |
| `buildCleanerTool()` | `L8591` |
| `buildTextEditorTool()` | `L8634` |
| `buildStyleTransferTool()` | `L8674` |
| `buildBatchReplacerTool()` | `L9550` |
| `buildSequenceBuilderTool()` | `L9764` |
| `buildWordStylerTool()` | `L10120` |
| `buildAutoFitTool()` | `L10404` |
| `buildAdvancedAnimationTool()` | `L10643` |
| `buildCaptionAnimatorTool()` | `L10783` |
| `buildSpeechToTextTool()` | `L11005` |
| `buildHandwritingAnimTool()` | `L13923` |
| `buildHoverTextTool()` | `L14819` |

---

## 3. Handwriting Engine Functions (`js/handwritingEngine.js`)

| Function | Line in `js/handwritingEngine.js` |
| :--- | ---: |
| `resolveFontFamily()` | `L84` |
| `checkFontAvailable()` | `L147` |
| `computeBinaryBBox()` | `L187` |
| `synthesizeFallbackRaster()` | `L221` |
| `stampLine()` | `L234` |
| `rasterize()` | `L315` |
| `extractBinFromCanvas()` | `L380` |
| `thin()` | `L439` |
| `cleanupCorners()` | `L498` |
| `traceSkeleton()` | `L537` |
| `peekBranchDirection()` | `L566` |
| `walk()` | `L587` |
| `polylineLength()` | `L684` |
| `pruneSpurs()` | `L696` |
| `perpDist()` | `L831` |
| `rdp()` | `L837` |
| `toBezier()` | `L852` |
| `computeStrokeStats()` | `L881` |
| `orientStrokeNatural()` | `L925` |
| `orderAndOrientStrokes()` | `L961` |
| `chainHandwritingStrokes()` | `L1095` |
| `assignTiming()` | `L1185` |
| `connectWordStrokes()` | `L1210` |
| `computeAutoStrokeWidth()` | `L1240` |
| `rasterizeContours()` | `L1301` |
| `calibratePlanToAEBBox()` | `L1373` |
| `extractSegmentStrokes()` | `L1409` |
| `buildHandwritingPlan()` | `L1442` |
| `buildHandwritingPlanAsync()` | `L1729` |

---

## 4. Hover Reactive Text Engine Functions (`js/hoverTextEngine.js`)

| Function | Line in `js/hoverTextEngine.js` |
| :--- | ---: |
| `resolveFontFamily()` | `L77` |
| `checkFontAvailable()` | `L103` |
| `normalizeTextBreaks()` | `L136` |
| `isWhitespaceChar()` | `L143` |
| `verifyTextIndexMapping()` | `L147` |
| `createTextMeasurer()` | `L199` |
| `measureCharacterPositionsPx()` | `L245` |
| `normalizeJustification()` | `L326` |
| `bakeCharacterCenters()` | `L333` |
| `buildHoverBakePlan()` | `L433` |
| `sampleCount()` | `L486` |
| `computeCurve()` | `L490` |
| `pop()` | `L498` |
| `computeZoneDist()` | `L506` |
| `influence()` | `L520` |
| `evaluateCharacterInfluence()` | `L532` |
| `computeMakeRoomShift()` | `L555` |
| `buildPreamble()` | `L578` |
| `cur()` | `L595` |
| `dist()` | `L596` |
| `curve()` | `L599` |
| `infl()` | `L600` |
| `hov()` | `L602` |
| `buildSelectors()` | `L611` |
| `buildAnimators()` | `L706` |
| `buildModeBExpressions()` | `L887` |
| `simulateAutoMotion()` | `L944` |

---

## 5. Dual-Engine Mathematical Core (`host/animcore.js` — `TACore.*`)

| Method | Line in `host/animcore.js` |
| :--- | ---: |

---

## 6. ExtendScript Host RPC Endpoints (`host/host.jsx`)

### A. `TA.api.*` RPC Methods (Called via `bridge.call(method, payload)`)

| Endpoint | Line in `host/host.jsx` |
| :--- | ---: |
| `TA.api.migrateLegacyBoxes` | `L7657` |
| `TA.api.ping` | `L7696` |
| `TA.api.echo` | `L7726` |
| `TA.api.getActiveCompInfo` | `L7731` |
| `TA.api.getPlayhead` | `L7736` |
| `TA.api.setPlayhead` | `L7763` |
| `TA.api.getSelectedTextLayers` | `L7806` |
| `TA.api.applyToLayers` | `L7906` |
| `TA.api.applyColorScheme` | `L7939` |
| `TA.api.applyStyleStack` | `L7970` |
| `TA.api.applyAnimation` | `L8093` |
| `TA.api.removeAnimation` | `L8110` |
| `TA.api.applyOutline` | `L8148` |
| `TA.api.removeOutline` | `L8169` |
| `TA.api.makeBox` | `L8190` |
| `TA.api.removeBox` | `L8237` |
| `TA.api.previewInComp` | `L8285` |
| `TA.api.restoreWorkArea` | `L8339` |
| `TA.api.resolveSubtitleLayoutPlan` | `L8507` |
| `TA.api.importSubtitles` | `L8533` |
| `TA.api.createText` | `L8779` |
| `TA.api.splitText` | `L8841` |
| `TA.api.textToShapes` | `L9112` |
| `TA.api.applyTextOnPath` | `L9258` |
| `TA.api.cleanText` | `L9494` |
| `TA.api.updateText` | `L9555` |
| `TA.api.transferStyle` | `L9615` |
| `TA.api.scanBatchText` | `L9776` |
| `TA.api.batchReplaceText` | `L9826` |
| `TA.api.buildTextSequence` | `L9880` |
| `TA.api.applyWordStyler` | `L9975` |
| `TA.api.removeWordStyler` | `L10101` |
| `TA.api.applyAutoFitTypography` | `L10124` |
| `TA.api.applyAdvancedAnimation` | `L10281` |
| `TA.api.removeAdvancedAnimation` | `L10411` |
| `TA.api.applyCaptionKaraoke` | `L10545` |
| `TA.api.removeCaptionKaraoke` | `L10624` |
| `TA.api.getBridgeStatus` | `L10647` |
| `TA.api.getSelectedLayers` | `L10665` |
| `TA.api.setAudioProcessingPolicy` | `L10751` |
| `TA.api.inspectSelectedAudioLayers` | `L10776` |
| `TA.api.getSelectedFootageAudioInfo` | `L10980` |
| `TA.api.renderLayerAudioOnlyFallback` | `L11244` |
| `TA.api.extractCompAudioToWav` | `L11306` |
| `TA.api.applyGlowStudio` | `L11496` |
| `TA.api.removeGlowStudio` | `L11574` |
| `TA.api.applyTextGeometry` | `L11597` |
| `TA.api.applyHandwritingFX` | `L11671` |
| `TA.api.acquireSelectedVectorPath` | `L12432` |
| `TA.api.applyTextMorph` | `L12501` |
| `TA.api.applyProgressiveBlur` | `L12587` |
| `TA.api.removeProgressiveBlur` | `L12739` |
| `TA.api.scanInstalledEffects` | `L12778` |
| `TA.api.captureLayerEffectStack` | `L12835` |
| `TA.api.applyCustomPreset` | `L12916` |
| `TA.api.renderNativePresetPreview` | `L13019` |
| `TA.api.applyCreativeFX` | `L13103` |
| `TA.api.removeCreativeFX` | `L13108` |
| `TA.api.getCreativePresetCatalog` | `L13118` |
| `TA.api.resetSelected` | `L15342` |

### B. `SANT_*` Direct ExtendScript Entrypoints (Handwriting & Hover Reactive Text)

| Function | Line in `host/host.jsx` |
| :--- | ---: |
| `SANT_collectVectorShapes()` | `L15396` |
| `SANT_getTightInkBounds()` | `L15444` |
| `SANT_inspectTextForHandwriting()` | `L15534` |
| `SANT_buildHandwriting()` | `L15584` |
| `SANT_dumpProps()` | `L15764` |
| `SANT_addExpressionSelectorSafe()` | `L15777` |
| `SANT_dumpHoverMatchNames()` | `L15794` |
| `SANT_probeTextIndex()` | `L15887` |
| `SANT_getCleanTextSourceRect()` | `L15979` |
| `SANT_justificationToString()` | `L16010` |
| `SANT_inspectSingleTextLayerForHover()` | `L16029` |
| `SANT_inspectTextForHover()` | `L16100` |
| `SANT_showCharacterCenters()` | `L16134` |
| `SANT_clearCharacterCenters()` | `L16250` |
| `SANT_getGroupingAlignmentProp()` | `L16337` |
| `SANT_setBasedOnSafe()` | `L16356` |
| `SANT_removeDefaultRangeSelectors()` | `L16380` |
| `SANT_prepareStroke()` | `L16394` |
| `SANT_setGroupingAlignment()` | `L16438` |
| `SANT_calibrateGroupingAlignment()` | `L16453` |
| `SANT_verifyPhase2a()` | `L16529` |
| `SANT_addSlider()` | `L16696` |
| `SANT_addCheckbox()` | `L16703` |
| `SANT_autoSweep()` | `L16710` |
| `SANT_createHoverNull()` | `L16729` |
| `SANT_setAnchorKeepPos()` | `L16836` |
| `SANT_removeHover()` | `L16852` |
| `SANT_applyHover()` | `L16967` |
