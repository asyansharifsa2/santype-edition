# SANTYPE Master Test Matrix

**Comprehensive Quality Assurance Catalog & Regression Verification**

---

## 1. Automated Regression Test Suite (`tests/regression.cjs`)

The master regression suite executes **42 automated test cases** verifying all product features and safety boundaries:

| ID | Test Category | Description | Verification Target |
|---|---|---|---|
| **R01** | Subtitle Import | Parse standard SRT subtitle format with millisecond timestamps | `TACore.parseSRT` |
| **R02** | Subtitle Layout | Calculate accurate bounding box and line wraps for multi-line cues | `TACore.calculateSubtitleLayout` |
| **R03** | Subtitle Export | Export cue list back to standardized `.srt` format | `TACore.exportSRT` |
| **R04** | Style Persistence | Persist font family, size, tracking, and leading across reloads | `store` schema |
| **R05** | Custom Presets | Save, retrieve, and delete user-created styling presets | `store.get("customFxPresets")` |
| **R06** | Subtitle Persistence| All 9 subtitle styling fields persist in state and auto-draft restores | `store` draft restoration |
| **R07** | Storage Safety | studioSaveFile verifies CEP file write return status | File system I/O |
| **R08** | Bridge Robustness | Bridge exact matches `__TA_UNLOADED__` without false rejections | `js/bridge.js` RPC |
| **R09** | Concurrency Safety | Concurrent audio extractions for identical source share one in-flight Promise | Subprocess deduplication |
| **R10** | Timestamp Toggle | `wordTimestamps: false` cleanly omits word-level timestamps in cues | Whisper cue structure |
| **CM01** | Creative Motion | `CREATIVE_FX_PRESETS` is completely empty (legacy bloat eliminated) | Dead code audit |
| **CM02** | Creative Motion | `getCreativePreset` returns null safely | Clean elimination |
| **CM03** | Creative Motion | `getCreativePresetsForTool` returns empty array | Clean elimination |
| **CM04** | Creative Motion | `validateAllCreativePresets` reports clean 0 count | Clean elimination |
| **CM05** | Panel DOM | `index.html` has `page-handwriting-anim` and 0 removed legacy elements | DOM structure audit |
| **CM06** | Shell Registry | `app.js` registers Handwriting Animation under `CREATIVE MOTION` | `TOOL_REGISTRY` |
| **CM07** | Preview Engine | `preview.js` exposes `renderHandwritingCanvas` and 0 legacy renderers | Canvas engine export |
| **RULE01** | Motion Rules | All Sentence mode normalizes, resolves, and generates simultaneous expressions | `TACore.compileRule` |
| **RULE02** | Motion Rules | Line-by-line mode normalizes target lines and generates `basedOn: 4` expressions | `ADBE Text Range Type2` = 4 |
| **RULE03** | Target Formatter | Target labels format properly for both ID and EN across all modes | `formatTargetLabel` |
| **RULE04** | UI Segmented | `js/app.js` UI `animUnitSeg` properly defines 4 options (all, line, word, charPerWord) | TAKit component options |
| **PPRO01** | Premiere Pro | `CSXS/manifest.xml` registers both `AEFT` and `PPRO` host environments with CSXS 9.0+ | Host dispatch info |
| **PPRO02** | Premiere Pro | `host.jsx` contains safe constructor fallbacks for AE globals (`CompItem`, `TextLayer`) | ExtendScript VM safety |
| **PPRO03** | Premiere Pro | `host.jsx` `TA.api.ping` and `compInfo` handle Premiere Pro Sequences gracefully | Sequence detection |
| **PPRO04** | Premiere Pro | `host.jsx` `importSubtitles` includes native Premiere Pro SRT generator | Native `.srt` track import |
| **PPRO05** | Premiere Pro | `host.jsx` loads cleanly as top-level program in Premiere Pro VM | ExtendScript compatibility |
| **PPRO06** | Premiere Pro | Graphic Clip Intro & Outro engine animates Vector Motion, Opacity, Scale | Sequence clip animation |
| **LIC-00** | Architecture | Licensing system is completely removed (manifest opens index.html directly) | License guard removal |
| **HW-FULL**| Handwriting | Handwriting Engine (Phases 1-4) + `SANT_inspectTextForHandwriting` execute end-to-end | Skeletonization pipeline |
| **HOVER-FULL**| Hover Reactive | Hover Reactive Text engine, property registry, expression generator & host functions | Proximity expressions |

---

## 2. Specialized Unit Test Suites

1. **`tests/test_hover_phase1.js`**:
   - `verifyTextIndexMapping("ab cd\refg")`: maps spaces and skips `\r` line breaks.
   - `measureCharacterPositionsPx`: prefix kerning and tracking measurement.
   - `bakeCharacterCenters`: left, center, right coordinate alignment against `sourceRectAtTime`.
   - `influence(d, R, softness)`: smoothstep formula parity.
   - ES3 compliance of Phase 1 host functions.

2. **`tests/test_hover_expr.js`**:
   - Evaluates generated After Effects expressions in a sandboxed VM.
   - Verifies 0 ES6 syntax in expression strings.
   - Validates all 5 built-in presets (Dock Magnify, Fat Lean, Repel, Spotlight, Stretch Wave).

3. **`tests/test_hover_phase2a.js`**:
   - Audits all `HOVER_PROPS` and `HOVER_EXTENDED_MATCH_NAMES` against `BEE.dll`.
   - Verifies critical BEE matchName traps (`ADBE Text Anchor Point Align`, `ADBE Text Range Type2`).
   - Verifies anchor presets (`center`, `baseline`, `top`, `bottom`, `left`, `right`).

---

## 3. Automated Quality Gate Commands

Run this sequence to achieve 100% QA certification:

```bash
# 1. Audit ExtendScript ES3 syntax & reserved words
node scripts/audit_es3_reserved.js

# 2. Check dual-engine mathematical parity
node scripts/sync-core.js --check

# 3. Run feature unit tests
node tests/test_hover_phase1.js
node tests/test_hover_expr.js
node tests/test_hover_phase2a.js
node tests/test_handwriting_phase1.js

# 4. Run master 42-case regression suite
node tests/regression.cjs
```
