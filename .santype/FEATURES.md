# SANTYPE Feature Matrix & Inventory

This document tracks all features in SANTYPE EDITION (v1.1.2), classifying their development status, source ownership, UI locations, ExtendScript communication bridges, and test coverage.

---

## Status Classification Legend
- **Implemented**: Production-ready, fully functional in AE & CEP, backed by passing regression tests.
- **Partially Implemented**: Core functionality operational; advanced sub-features or secondary host hooks in active development.
- **Experimental**: Active sandbox prototype or technology preview; not locked for release.
- **Planned**: Scheduled on product roadmap; UI stubs or architectural specifications established.
- **Deprecated**: Scheduled for removal or replaced by newer subsystem.

---

## Complete Feature Matrix

| Feature Name | Category | Status | Primary Source Files | UI Mount / ID | Host IPC / Action | Regression Test Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Intro Animation** | Motion Engine | Implemented | `js/app.js`, `host/animcore.js`, `host/host.jsx` | `#page-anim-workspace` (`tab-intro`) | `applyAnimation` | 42 passing tests (`tests/regression.cjs`) |
| **Outro Animation** | Motion Engine | Implemented | `js/app.js`, `host/animcore.js`, `host/host.jsx` | `#page-anim-workspace` (`tab-outro`) | `applyAnimation` | 42 passing tests (`tests/regression.cjs`) |
| **Text Box & Outline** | Shapes & Styling | Implemented | `js/app.js`, `host/animcore.js`, `host/host.jsx` | `#page-anim-workspace` (`tab-box`) | `applyBoxOutline` | Tested in regression suite |
| **Subtitle Generator** | Subtitles | Implemented | `js/app.js`, `host/host.jsx` | `#page-anim-workspace` (`tab-subtitle`) | `applySubtitles` | Tested via subtitle parser tests |
| **Offline Speech-to-Text** | Local AI | Implemented | `js/speechToText.js`, `bin/whisper/*` | `#page-speech-to-text` | Node child_process + whisper CLI | Verified via Whisper offline runner |
| **Caption Animator** | Subtitles | Implemented | `js/app.js`, `host/host.jsx` | `#page-caption-anim` | `applyCaptionAnim` | Manual & unit verified |
| **Handwriting Animation** | Creative Motion | Implemented | `js/handwritingEngine.js`, `js/app.js`, `host/host.jsx` | `#page-handwriting-anim` | `applyHandwriting` | Tested in `test-handwriting-phase1.html` |
| **Hover Reactive Text (Mode A)** | Creative Motion | Implemented | `js/hoverProps.js`, `js/hoverTextEngine.js`, `js/app.js`, `host/host.jsx` | `#page-hover-text` | `applyHover` | Tested in `test-hover-phase1.html` |
| **Hover Reactive Text (Mode B)** | Creative Motion | Implemented | `js/hoverTextEngine.js`, `host/host.jsx` | `#page-hover-text` | `applyHoverSplit` | Mathematical expression tests passed |
| **Batch Text Replacer** | Productivity | Implemented | `js/app.js`, `host/host.jsx` | `#page-batch-replacer` | `batchReplaceText` | Verified in host bridge |
| **Sequence Builder** | Productivity | Implemented | `js/app.js`, `host/host.jsx` | `#page-seq-builder` | `buildSequence` | Verified in host bridge |
| **Word Styler** | Typography | Implemented | `js/app.js`, `host/host.jsx` | `#page-word-styler` | `styleWords` | Verified in host bridge |
| **Auto-Fit** | Layout | Implemented | `js/app.js`, `host/host.jsx` | `#page-auto-fit` | `autoFitText` | Verified in host bridge |
| **Advanced Animation Settings** | Motion Engine | Implemented | `js/app.js`, `host/animcore.js` | `#page-adv-anim` | `updateAdvSettings` | Covered in regression suite |
| **Preset Library & Styles** | Presets | Implemented | `js/app.js`, `host/animcore.js` | `#page-preset-library` | `applyPreset` | Built-in presets verified |
| **Settings & Preferences** | System | Implemented | `js/app.js`, `js/edition.js` | `#page-settings` | Local storage & theme | UI and persistence verified |

---

## Detailed Subsystem Notes

### 1. Motion Engine (Intro, Outro, Advanced)
- Uses shared math compiled from expression templates in `host/animcore.js`.
- Evaluates identical timing curves in preview canvas and After Effects composition.
- Supports Character, Word, and Line animation units with normal, reverse, random, and center-out orders.

### 2. Creative Motion Subsystems
- **Handwriting**: Generates centerline stroke write-on path skeletons with trim path timing. Matte on Text & Stroke Only modes supported.
- **Hover Reactive Text**:
  - Proximity calculations based on baked character center coordinates `cx[]` and `cy[]`.
  - Supports 7 deformation vectors: Scale/Stretch, Rotate, Skew/Lean, Extra Stroke Thickness, Push/Lift Y, Opacity, Blur, and Jitter.
  - macOS Dock-style "Make Room" cumulative neighbor shift algorithm.
  - Zero After Effects layer changes during live canvas dragging.

### 3. Local AI Subsystem
- Ships with bundled standalone binaries: `whisper.cpp` (`bin/whisper/main.exe`) and `ffmpeg.exe`.
- Works completely offline without cloud API dependencies.
- Generates precise word-level and sentence-level subtitle tracks.
