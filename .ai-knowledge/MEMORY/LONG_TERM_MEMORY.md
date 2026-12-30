# SANTYPE Long-Term Domain Memory (`LONG_TERM_MEMORY.md`)

**Permanent Validated Facts — Do Not Re-Discover or Re-Research**

---

## Entry LTM-001: Adobe After Effects Text Animator MatchNames (`BEE.dll` Verified)
- **Topic**: Verified internal Adobe C++ matchNames for Text Animators and Shape Layers
- **Description**:
  - Text Animator Group: `ADBE Text Animators` -> `ADBE Text Animator`
  - Expressible Selector: `ADBE Text Selectors` -> `ADBE Text Expressible Selector` -> `ADBE Text Expressible Amount`
  - Range Selector Units: `ADBE Text Range Units` -> `ADBE Text Range Type2` (`1=Chars`, `2=Chars Excl Spaces`, `3=Words`, `4=Lines`)
  - Anchor Point Grouping: `ADBE Text More Options` -> `ADBE Text Anchor Point Option` (`1=Character`, `2=Word`, `3=Line`, `4=All`)
  - Shape Vector Group: `ADBE Root Vectors Group` -> `ADBE Vector Group` -> `ADBE Vectors Group`
  - Shape Path: `ADBE Vector Shape - Group` -> `ADBE Vector Shape`
  - Shape Stroke: `ADBE Vector Graphic - Stroke` (`ADBE Vector Stroke Color`, `ADBE Vector Stroke Width`, `ADBE Vector Stroke Line Cap` = `2` Round, `ADBE Vector Stroke Line Join` = `2` Round)
  - Trim Paths: `ADBE Vector Filter - Trim` (`ADBE Vector Trim Start`, `ADBE Vector Trim End`)
- **Source / Evidence**: `host/host.jsx`, `js/hoverProps.js`, `.santype/references/extendscript-ae-reference.md`
- **Date**: `2026-11-06`
- **Status**: Verified Permanent Fact
- **Relevant Files**: `host/host.jsx`, `js/hoverProps.js`, `js/hoverTextEngine.js`
- **Confidence**: 100%

---

## Entry LTM-002: Handwriting Centerline & Self-Healing Font Architecture
- **Topic**: Why PostScript fonts failed in `<canvas>` and how Momentum Continuity solves loop fragmentation
- **Description**:
  1. Adobe After Effects returns PostScript font names (`LucidaHandwriting-Ita`, `TimesNewRomanPS-BoldMT`). Passing raw PostScript names to Chromium CEF `ctx.font` fails silently (`inkPixels === 0`). `resolveFontFamily()` splits CamelCase and strips suffixes, while `rasterize()` uses a self-healing fallback check (`alpha > 64`) that immediately redraws with `"Segoe Script", "Lucida Handwriting", "Comic Sans MS", cursive, sans-serif` if `inkPixels === 0`.
  2. In `traceSkeleton()`, 8-connected diagonal neighbors across orthogonal T/X junctions cause false `deg > 2` nodes and 1px diagonal shortcut fragments. Filtering diagonal edges when an orthogonal neighbor is `on` and using 3-pixel lookahead cosine similarity (`dot > 0.15`) keeps stems and loops (`e`, `o`, `a`, `g`, `y`, `t`, `f`) continuous.
  3. In `js/app.js`, `rebuildPlanAndPlay()` must be **100% synchronous** (`HWE.buildHandwritingPlan`) and playback must use a dual `requestAnimationFrame` + `setInterval(33ms)` loop because CEF throttles `requestAnimationFrame` when the AE Comp viewer is unfocused.
- **Source / Evidence**: `js/handwritingEngine.js`, `js/preview.js`, `js/app.js`, `tests/test_handwriting_phase1.js`
- **Date**: `2026-11-10`
- **Status**: Verified Permanent Fact
- **Relevant Files**: `js/handwritingEngine.js`, `js/preview.js`, `js/app.js`, `host/host.jsx`
- **Confidence**: 100%

---

## Entry LTM-003: Hover Reactive Text Coordinate Pre-Baking (`cx[]`, `cy[]`)
- **Topic**: Avoiding `sourceRectAtTime()` inside per-character Expression Selectors
- **Description**:
  - Calling `sourceRectAtTime()` inside an AE Expression Selector creates circular evaluation dependencies and severe playback lag.
  - SANTYPE measures character centers in CEP (`js/hoverTextEngine.js`) and embeds `var cx = [...]; var cy = [...];` directly as constant arrays in the generated AE expression string for $O(1)$ per-character lookup.
- **Source / Evidence**: `js/hoverTextEngine.js`, `.santype/DECISIONS.md` (`ADR-003`)
- **Date**: `2026-11-06`
- **Status**: Verified Permanent Fact
- **Relevant Files**: `js/hoverTextEngine.js`, `js/hoverProps.js`, `host/host.jsx`
- **Confidence**: 100%

---

## Entry LTM-004: Offline Whisper.cpp & FFmpeg Audio Pipeline
- **Topic**: Local speech-to-text execution & caching invariants
- **Description**:
  - `js/speechToText.js` extracts 16kHz mono PCM WAV via `bin/whisper/ffmpeg.exe` and runs `bin/whisper/whisper-cli.exe` with `models/ggml-base-q5_1.bin` (or `ggml-small-q5_1.bin`) and `models/ggml-silero-vad.bin`.
  - Concurrent audio extractions for the same source share a single in-flight Promise (`R09`), transcript caches store unshifted raw coordinates to avoid double timeline offset (`R02`), and audio cache is bounded at `<= 500 MB` / `7 days` via LRU (`TASK-03`).
- **Source / Evidence**: `js/speechToText.js`, `tests/regression.cjs`
- **Date**: `2026-10-26`
- **Status**: Verified Permanent Fact
- **Relevant Files**: `js/speechToText.js`, `host/host.jsx`, `tests/regression.cjs`
- **Confidence**: 100%
