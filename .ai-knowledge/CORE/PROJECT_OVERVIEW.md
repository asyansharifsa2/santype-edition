# SANTYPE Project Overview & Feature Matrix (`PROJECT_OVERVIEW.md`)

- **Topic**: Complete Feature Inventory, UI Mounts, and Host RPC Routes
- **Source / Evidence**: `index.html`, `js/app.js`, `host/host.jsx`, [`.santype/FEATURES.md`](../../.santype/FEATURES.md)
- **Date**: `2026-11-10`
- **Status**: Active / Verified
- **Confidence**: 100%

---

## 1. Core Feature Matrix

| Tool / Subsystem | UI Container / Tab | Frontend Modules | Host RPC / ExtendScript Entrypoint | Status |
| :--- | :--- | :--- | :--- | :--- |
| **Intro & Outro Animation** | `#page-anim-workspace` (`tab-intro`, `tab-outro`) | `js/app.js`, `js/preview.js`, `host/animcore.js` | `TA.api.applyToLayers`, `TA.api.resetLayers` | Production |
| **Advanced Animation** | `#page-adv-anim` | `js/app.js`, `js/preview.js`, `host/animcore.js` | `TA.api.applyAdvancedAnimation`, `TA.api.removeAdvancedAnimation` | Production |
| **Handwriting Animation** | `#page-handwriting-anim` | `js/handwritingEngine.js`, `js/preview.js`, `js/app.js` | `SANT_inspectTextForHandwriting()`, `SANT_buildHandwriting(json)` | Production (Upgraded 2026-11-10) |
| **Hover Reactive Text** | `#page-hover-text` | `js/hoverProps.js`, `js/hoverTextEngine.js`, `js/preview.js`, `js/app.js` | `SANT_inspectSelectedTextForHover()`, `SANT_applyHover(json)`, `SANT_removeHover()` | Production |
| **Offline Speech-to-Text** | `#page-speech-to-text` | `js/speechToText.js`, `js/app.js` | `TA.api.inspectSpeechAudioSource`, `TA.api.extractCompAudioForSpeech` + Node `whisper-cli.exe` | Production (Offline AI Edition) |
| **Subtitle Generator** | `#page-anim-workspace` (`tab-subtitle`) | `js/app.js`, `js/preview.js`, `host/animcore.js` | `TA.api.resolveSubtitleLayoutPlan`, `TA.api.importSubtitles` | Production (AE & PPRO) |
| **Caption Animator (Karaoke)** | `#page-caption-animator` | `js/app.js`, `js/preview.js` | `TA.api.applyCaptionKaraoke`, `TA.api.removeCaptionKaraoke` | Production |
| **Text Box & Outline / Stylize** | `#page-anim-workspace` (`tab-box`) | `js/app.js`, `js/preview.js`, `host/animcore.js` | `TA.api.makeBox`, `TA.api.applyOutline`, `TA.api.applyStyleStack` | Production |
| **Preset Library** | `#page-preset-library` | `js/app.js`, `js/preview.js` | `TA.api.captureLayerEffectStack`, `TA.api.applyCustomPreset` | Production |
| **Productivity Tools** | Split, Sequence, Word Styler, Auto-Fit, Batch Replacer | `js/app.js` | `TA.api.splitText`, `TA.api.buildTextSequence`, `TA.api.applyWordStyler`, `TA.api.applyAutoFitTypography`, `TA.api.batchReplaceText` | Production |

*(See [`.santype/FEATURES.md`](../../.santype/FEATURES.md) and [`../MAPS/CODEBASE_MAP.md`](../MAPS/CODEBASE_MAP.md) for line-level function mappings.)*
