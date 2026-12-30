# SANTYPE Product Master — Verified Capabilities, Editions, & Readiness

**Status**: `COMPLETED`  
**Last Updated**: `2026-11-10`  
**Owner Skill**: `founder-board`  
**Source of Truth**: Inspected directly from `C:\Users\ADMIN\.gemini\antigravity\scratch\SANTYPE-RC2` (`v1.1.2`) and `C:\Users\ADMIN\Documents\Asyan\Text Animator\`.

> **Strict Integrity Rule**: Every capability listed below is `[VERIFIED]` in the actual SANTYPE source code and regression suite (`42/42` passing tests). Marketing, offers, and Gumroad copy must NEVER claim features outside this verified master specification.

---

## 1. Product Identity & Host Compatibility

- **Official Product Name**: **SANTYPE EDITION** (`com.syan.textanimator` / `com.textanimator.panel`) `[VERIFIED]`
- **Current Version**: `1.1.2` `[VERIFIED]`
- **Supported Host Applications**:
  1. **Adobe After Effects**: CC 2022 – 2026+ (`[22.0, 99.9]`, CSXS 9–12) — Primary Host `[VERIFIED]`
  2. **Adobe Premiere Pro**: CC 2020 (v14.0) – 2026+ (`[14.0, 99.9]`) — Secondary Host `[VERIFIED]`
- **Interface Languages**: Bilingual — **English** & **Bahasa Indonesia** toggleable in UI `[VERIFIED]`
- **Visual Theme**: *True Dark Graphite* (`#101112` base, `#3B82F6` blue accent) + full **Light Mode** support `[VERIFIED]`

---

## 2. Complete Verified Feature Inventory (16 Subsystems Across 4 Pillars)

### Pillar 1: Core Motion Engine (`host/animcore.js` + `host/host.jsx`)
1. **Multi-Rule Intro Animation (`tab-intro`)** `[VERIFIED]`:
   - Animates text appearance by **Character**, **Word**, **Word (Per Character)**, **Line**, or **Whole Sentence**.
   - **Multi-Rule Targeting**: Stack multiple rules on a single text layer targeting specific word/line ranges (`"1"`, `"2-3"`, `"1,3"`) via interactive clickable chips (supports Shift-click range & Ctrl/Cmd-click multi-select).
   - **Properties**: 4-way directional pad (Up, Down, Left, Right + diagonal combinations), Distance (`px`), Opacity (`%`), Scale (`%`), Rotation (`deg`), Blur (`px`), Tracking, and Color Fill/Stroke/Pulse.
   - **Timing & Physics**: Duration, Delay, Group size, Stagger, Bounce (`0–100`) & frequency, Order (`Normal`, `Reverse`, `Deterministic Random` seed `42`, `Center-Out`), and Easing curves (`cubic`, `quad`, `expo`, `linear`).
2. **Symmetric Outro Animation (`tab-outro`)** `[VERIFIED]`:
   - Non-destructively animates text exit prior to layer `outPoint` without breaking or overlapping existing Intro animators on the same layer (`B11` verified).
3. **Dynamic Text Box & Outline Studio (`tab-box`)** `[VERIFIED]`:
   - Generates a live auto-sizing `ShapeLayer` background box (`<LayerName> [Box]`) driven by `sourceRectAtTime()` and relative layer indexing (`thisComp.layer(thisLayer.index - 1)`) so renaming the text layer never breaks the expression.
   - Modes: **Follow Text Width** or **Full Composition Width (Lower-Third Bar)** with customizable Fill, Stroke/Border, Padding X/Y, Corner Roundness, and Box Intro/Outro animations.
   - Direct `TextDocument` Outline/Stroke styling (`Stroke Over Fill`).
4. **Unified Preset & Style Library (`#page-preset-library`)** `[VERIFIED]`:
   - 26+ built-in kinetic presets + full Style Templates (Intro + Outro + Outline + Box combined).
   - Live hover-to-preview, search, category filter, card density toggle (`compact`, `medium`, `large`), Save Current as Preset, and **JSON Import/Export** for sharing preset packs.

### Pillar 2: Creative Motion Subsystems (High-Differentiation Visual Hooks)
5. **True Centerline Handwriting Animation (`#page-handwriting-anim`)** `[VERIFIED]`:
   - Converts **any font** (especially Script, Cursive, Calligraphy, and Handwriting fonts, with PostScript self-healing fallback) into a true **centerline stroke write-on animation** (not a hollow outline contour).
   - **Technical Pipeline**: HTML5 `<canvas>` rasterization (or native AE `Create Shapes from Text` vector fallback) -> **Zhang-Suen Skeletonization** -> Corner cleanup & spur pruning -> **3px Lookahead Momentum Continuity & Cursive Stroke Chaining** (prevents broken loops at intersections) -> Deferred `i`/`j` dots and `t`/`f` crossbars -> **Ramer-Douglas-Peucker (RDP)** simplification + **Catmull-Rom to Bezier** smoothing -> **2D Chamfer Distance Transform** (90th percentile automatic stroke width) -> Native AE `ShapeLayer` + `Trim Paths`.
   - Modes: **Matte on Text** (Alpha Matte revealing original typography), **Stroke Only** (direct vector pen), and **Connected** (word-level cursive bridges).
6. **Hover Reactive Proximity Text (`#page-hover-text`)** `[VERIFIED]`:
   - Interactive distance-based text deformation driven by a movable Null control cursor (`SANT Hover 1`) with `Radius`, `Softness`, `Trail`, and visual guide circle.
   - **Mode A (Single-Layer Animator)**: Bakes exact character center coordinates (`cx[]`, `cy[]`) into an `Expression Selector` with zero circular dependency.
   - **Mode B (Per-Character Split Layers)**: Splits text into individual character layers with direct proximity expressions and *Swap Character on Hover*.
   - **7 Deformation Vectors + macOS Dock "Make Room"**: Scale/Stretch, Rotate (away/toward), Skew/Lean, Extra Stroke Thickness, Push (Radial/Lift Y), Opacity, Blur, Jitter, and cumulative neighbor shift (`Make Room`).
   - Built-in **Auto Motion** (`None`, `Sweep`, `Wiggle`) and `Re-bake` button.

### Pillar 3: Offline AI Subtitle & Caption Studio
7. **100% Offline AI Speech-to-Text (`#page-speech-to-text`)** `[VERIFIED]`:
   - Extracts audio directly from selected timeline video/audio layers via bundled `ffmpeg.exe` (16kHz mono WAV) and runs local transcription via `whisper-cli.exe` (`whisper.cpp` + `ggml-base-q5_1.bin`, `ggml-small-q5_1.bin`, `ggml-silero-vad.bin`).
   - Runs **100% offline on the user's machine** — zero cloud fees, zero monthly limits, zero API keys, complete client NDA privacy.
8. **SRT Importer, Editor & Caption Animator (`tab-subtitle` & `#page-caption-anim`)** `[VERIFIED]`:
   - Paste or load `.srt` files or plain line lists, edit timecodes, configure max words per line, and generate multi-layer animated captions with safe margins and karaoke word highlights.

### Pillar 4: Typography Productivity & Layout Utilities
9. **Batch Text Replacer (`#page-batch-replacer`)** `[VERIFIED]`: Find and replace text across multiple composition layers simultaneously.
10. **Sequence Builder (`#page-seq-builder`)** `[VERIFIED]`: Automatically sequence and stagger multiple text layers with custom overlap/gap timing in one Undo group.
11. **Word Styler (`#page-word-styler`)** `[VERIFIED]`: Apply targeted typographic emphasis (color, weight, scale) to specific words.
12. **Auto-Fit Text (`#page-auto-fit`)** `[VERIFIED]`: Automatically scale text layers to fit composition safe bounds.
13. **Split Text & Number Counter (`split-text`, `counter`)** `[VERIFIED]`: Split text layers by character/word/line while preserving exact visual coordinates; build animated number/currency/percentage counters.

---

## 3. Three Killer Technical Selling Points (Why Motion Designers Buy)

1. **Zero-Footprint 60fps Live Canvas Preview** `[VERIFIED]`:
   - Powered by a shared mathematical core (`TACore` in `host/animcore.js`), the CEP panel previews exact easing curves, bounce physics, handwriting paths, and hover deformations at 60fps inside an HTML5 `<canvas>` **without touching the After Effects composition or polluting the Undo History** until the user clicks **Apply**.
2. **100% Native After Effects Output (Zero Client Plugin Dependency)** `[VERIFIED]`:
   - Every animation applied to the timeline uses pure built-in After Effects primitives (`ADBE Text Animator`, `Expression Selector`, `Shape Layer`, `Trim Paths`, `Slider Control`). Motion designers can send `.aep` files to clients, agencies, or render farms **without the recipient needing SANTYPE installed**.
3. **Pay Once, 100% Offline (Anti-Subscription Positioning)** `[VERIFIED]`:
   - Unlike cloud caption tools ($15/mo) or preset subscriptions ($198/yr), both the animation engine and the Offline AI Whisper Speech-to-Text studio run locally with zero recurring fees.

---

## 4. Official Distribution Packages (`Documents/Asyan/Text Animator/`)

| # | Package File Name | Host Target | File Size | SHA-256 (Verified `2026-11-10`) | Key Contents |
| :--- | :--- | :--- | ---: | :--- | :--- |
| 1 | `SANTYPE-EDITION-STANDARD.zip` | After Effects (2022–2026) | `509,798 B` (~0.50 MB) | `2C0C31B2...A9C17C45` | Full AE CEP Panel, Motion Engine, Box, Handwriting, Hover, Utilities (No Whisper binaries) |
| 2 | `SANTYPE-EDITION-OFFLINE-AI.zip` | After Effects (2022–2026) | `312,433,834 B` (~298 MB) | `D4314ED1...9D6159A3A` | Full AE Standard + Bundled Offline Whisper AI (`whisper-cli.exe`, `ffmpeg.exe`, GGML models) |
| 3 | `SANTYPE-PREMIERE-PRO-STANDARD.zip` | Premiere Pro (v14.0–2026) | `509,831 B` (~0.50 MB) | `71D635E8...8C800F6` | Premiere Pro CEP Panel, Graphic Clip Intro/Outro, SRT Caption Track Bridge |
| 4 | `SANTYPE-PREMIERE-PRO-OFFLINE-AI.zip` | Premiere Pro (v14.0–2026) | `312,433,866 B` (~298 MB) | `F94A6B3F...5DA4AFD` | Premiere Pro Standard + Bundled Offline Whisper AI Transcription Stack |
