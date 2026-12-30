# SANTYPE Project Context

**Canonical System Metadata & Product Environment**

---

## 1. Product Overview

- **Product Name**: SANTYPE EDITION
- **Current Version**: `1.1.2`
- **Bundle ID**: `com.syan.textanimator`
- **Extension ID**: `com.syan.textanimator.panel`
- **Architecture**: Adobe Common Extensibility Platform (CEP 11/12) single-panel extension.
- **Runtime Engines**:
  - Frontend: Chromium 88 (CEPHtmlEngine 11) with Node.js mixed-context integration.
  - Backend / Host: Adobe ExtendScript ES3 Virtual Machine (`AfterFXLib` / `BEE.dll`).
  - Audio & AI Inference: Bundled native binaries (`ffmpeg.exe`, `whisper-cli.exe` with GGML models).

---

## 2. Host Application Compatibility

| Host Application | Version Range | Support Level | Primary Execution Route |
|---|---|---|---|
| **Adobe After Effects** | 2022 – 2026 (`[22.0, 99.9]`) | Primary Host | Native Text Animators, Expression Selectors, Shape Layers, Nulls |
| **Adobe Premiere Pro** | 14.0 – 2026 (`[14.0, 99.9]`) | Secondary Host | Native `.srt` Caption Track Generation, Essential Graphics MOGRTs |

---

## 3. Active Feature Subsystems

1. **Intro & Outro Animation**:
   - 26 kinetic presets (elastic, bounce, slide, overshoot, reveal, typographic blur).
   - Multi-unit animation targets: Sentence (`all`), Line-by-Line, Word, Character-per-Word.
   - Dual-engine motion compilation (`TACore.compileRule`).

2. **Text Box & Outline Studio**:
   - Dynamic auto-sizing bounding box linked to text layer sourceRect.
   - Fixed composition-width lower-third bars with padding and corner rounding.
   - Live box preview canvas with synchronized fill, stroke, and opacity.

3. **Offline AI Subtitle Studio**:
   - 100% offline, zero-cloud speech recognition via Faster-Whisper and Whisper.cpp.
   - Direct audio extraction via embedded `ffmpeg.exe` (16kHz mono WAV).
   - Multi-layer subtitle auto-drafting and real-time SRT timeline cue sync.

4. **Preset & Style Library**:
   - Unified preset manager supporting built-in and user custom presets.
   - Card density toggle (`compact`, `medium`, `large`).
   - JSON import/export for cross-machine preset sharing.

5. **Handwriting Animation (Creative Motion)**:
   - Stroke skeletonization and centerline stroke reveals using `ADBE Vector Filter - Trim`.
   - Custom handwriting font fallback calibration (Segoe Script, Lucida, etc.).

6. **Hover Reactive Text (Creative Motion)**:
   - Distance-based text animation reactive to a movable Null cursor ("SANT Hover 1").
   - 2 Execution Modes: Mode A (Text Animator with Expression Selector) and Mode B (Per-Character Split Layers).
   - Proximity effects: Scale, Stretch, Rotate (away/toward), Skew/Lean, Thickness (Stroke), Push (Radial/Lift), Make Room (macOS Dock magnify), Opacity, Blur, Jitter.

---

## 4. Multi-Agent Development Environment

SANTYPE development is jointly maintained by two collaborative AI agents:
1. **Google Antigravity**: UI/UX design, canvas sandboxes, frontend engineering, testing, documentation.
2. **OpenAI Codex**: Deep ExtendScript architecture, AE Object Model, binary math, performance optimization.

Both agents adhere strictly to [AGENTS.md](../AGENTS.md) and share skills in [.agents/skills/](../.agents/skills/).
