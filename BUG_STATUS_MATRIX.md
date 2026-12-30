# SANTYPE EDITION v1.1.0 (RC2) — Bug-by-Bug Verification & Status Matrix

**Release Candidate:** `SANTYPE-EDITION-REPAIRED-RC2.zip` (`v1.1.0`)
**Automated Test Suite:** `tests/logic-tests.js` (**19/19 PASS** in Node v18.20.2 + Mock ExtendScript Host)
**Native AE Integration Script:** `tests/ae_native_integration.jsx` (Ready for execution inside Adobe After Effects `File > Scripts > Run Script File...`)

> [!IMPORTANT]
> Per strict engineering & QA protocol, standalone Node/VM mock tests and ES3 syntax checks verify code logic, PropertyBase invalidation handling, and data contracts, **not** native After Effects rendering. Any item whose native After Effects GUI verification has not yet been executed in an active interactive AE session is explicitly labeled **`IMPLEMENTED + AE TEST PENDING`** (never a blanket `ALL FIXED`).

---

## Executive Summary Matrix (B01 – B24)

| Bug ID | Priority | Subsystem | Summary of Defect | Exact Functions Modified | Automated Test | Status |
| :--- | :---: | :--- | :--- | :--- | :--- | :--- |
| **B01** | **P0** | Box / Shape Layer | Box remains `1×1` or wrong size due to `addProperty()` invalidating cached `PropertyBase` references and unvalidated expression errors | `TA.makeBox`, `TA.findProp`, `TACore.normalizeBox`, `TACore.boxExpressions` | `B01-A`, `B01-B` (**PASS**) | `IMPLEMENTED + AE TEST PENDING` |
| **B02** | **P0** | Box Ownership | Timeline reordering causes Box to link to or delete another layer's Box via `index - 1` or name | `TA.getBoxOwnerInfo`, `TA.bindBoxOwnerControl`, `TA.findBox`, `TA.removeBox`, `TA.api.migrateLegacyBoxes` | `B02` (**PASS**) | `IMPLEMENTED + AE TEST PENDING` |
| **B03** | **P0** | SRT Preview / Create | Preview uses CSS wrapping while Host splits/shrinks independently; overlapping cues share a single DOM node | `TACore.estimateLineWidth`, `TACore.wrapAndFitSubtitleText`, `TACore.buildSubtitleLayoutPlan`, `TACore.getActivePlanCuesAtTime`, `TA.measureSubtitlePlanInComp`, `TA.api.resolveSubtitleLayoutPlan`, `TA.api.importSubtitles`, `SubtitleStage` (`preview.js`), `buildSubtitleTab` (`app.js`) | `B03` (**PASS**) | `IMPLEMENTED + AE TEST PENDING` |
| **B04** | **P1** | SRT Parser & Transactions | `parseTime` accepts invalid minutes/seconds (`>=60`) and negative values; mid-import failure leaves orphan cue layers | `TACore.parseTime`, `TACore.parseSRT`, `TA.api.importSubtitles` | `B04` (**PASS**) | `IMPLEMENTED + AE TEST PENDING` |
| **B05** | **P1** | Text to Shapes | `app.executeCommand(3781)` failure or non-vector selection could still hide/delete the original text layer | `TA.api.textToShapes` | `B05` (**PASS**) | `IMPLEMENTED + AE TEST PENDING` |
| **B06** | **P1** | Text on Path (Masks) | `applyTextOnPath` overwrites `maskGroup.property(1)` (destroying user masks) and hardcodes `ADBE Text Path = 1` | `TA.api.applyTextOnPath` | `B06 & B07` (**PASS**) | `IMPLEMENTED + AE TEST PENDING` |
| **B07** | **P1** | Text on Path (Trim Paths) | Companion Trim Paths `ShapeLayer` created at default comp center instead of matching transformed/parented text layer | `TA.api.applyTextOnPath` | `B06 & B07` (**PASS**) | `IMPLEMENTED + AE TEST PENDING` |
| **B08** | **P1** | Layer Comment Storage | `saveLayerState` overwrites or truncates user notes/prose in `layer.comment` when writing `SANTYPE_STATE:` | `TA.parseLayerComment`, `TA.getRawSavedState`, `TA.saveLayerState` | `B08` (**PASS**) | `IMPLEMENTED + AE TEST PENDING` |
| **B09** | **P1** | Partial Style Apply | `applyToLayers` / `applyColorScheme` ("Set Fill Color Only") clears existing Outline or Box when `outlineOn`/`boxOn` is false/omitted | `TA.applyStyle`, `TA.api.applyToLayers`, `TA.api.applyColorScheme`, `buildStylizeStudio` (`app.js`) | `B09` (**PASS**) | `IMPLEMENTED + AE TEST PENDING` |
| **B10** | **P1** | Layer Target Resolution | Stale explicit `layerId` falls back to layer name (corrupting duplicate-named layers); `transferStyle` sorts selection by `inPoint` | `TA.getLiveLayer`, `TA.resolveLayers`, `TA.api.transferStyle` | `B10` (**PASS**) | `IMPLEMENTED + AE TEST PENDING` |
| **B11** | **P2** | Stylize Studio parity | Stylize Studio previews Fill Opacity, Double Stroke, Drop Shadow, and Stack Order on canvas, but Apply All only sends basic color/stroke/box | `TA.setFillOpacityAnimator`, `TA.setDropShadowEffect`, `TA.findDoubleStrokeLayer`, `TA.removeDoubleStrokeLayer`, `TA.setDoubleStrokeLayer`, `TA.api.applyStyleStack`, `buildStylizeStudio` (`app.js`) | `B11` (**PASS**) | `IMPLEMENTED + AE TEST PENDING` |
| **B12** | **P2** | Keyframed Source Text | `setTextColor`, `setOutline`, `setTextTypography`, `cleanText`, `updateText`, and `transferStyle` skip or fail on keyframed `Source Text` | `TA.safeSetTextDocument`, `TA.modifyTextDocumentAllKeys`, `TA.setTextColor`, `TA.setOutline`, `TA.setTextTypography`, `TA.api.cleanText`, `TA.api.updateText`, `TA.api.transferStyle` | `B12` (**PASS**) | `IMPLEMENTED + AE TEST PENDING` |
| **B13** | **P2** | Split Text Layout | `splitText` collapses multi-line Y offsets, ignores justification/tracking/scale/rotation/parenting, and loses multiple spaces | `TA.api.splitText` | `B13 & B14` (**PASS**) | `IMPLEMENTED + AE TEST PENDING` |
| **B14** | **P2** | Unicode Grapheme Split | Character splitting breaks emoji ZWJ sequences (`👨‍👩‍👧‍👦`), skin tones (`👍🏽`), combining marks (`é`), and regional indicator flags (`🇮🇩`) | `TACore.splitGraphemes`, `splitGraphemes` (`host.jsx`) | `B13 & B14` (**PASS**) | `IMPLEMENTED + AE TEST PENDING` |
| **B15** | **P2** | Source Layer Handling | Conflicting `Keep`, `Hide`, and `Remove` checkboxes in Split Text and Text to Shapes | `TA.resolveSourceHandling`, `buildSplitTextTool` (`app.js`), `buildTextToShapesTool` (`app.js`) | `B15` (**PASS**) | `IMPLEMENTED + AE TEST PENDING` |
| **B16** | **P2** | Preset Rename Collision | Renaming a preset, subtitle preset, or template to an existing name silently overwrites the existing entry | `buildRuleEditor` (`btnPresetRename`), `buildSubtitleTab` (`btnSubPresetRename`), `initIoModal` (`template-rename`) in `js/app.js` | `B16 & B17` (**PASS**) | `IMPLEMENTED + AE TEST PENDING` |
| **B17** | **P2** | Stylize State Persistence | `buildStylizeStudio` forces `outline.width = 8; outlineOn = true` when width is `0`, and `saveState()` omits `textFill`/`doubleStroke`/`shadow`/`stackOrder` | `saveState`, `buildStylizeStudio` in `js/app.js` | `B16 & B17` (**PASS**) | `IMPLEMENTED + AE TEST PENDING` |
| **B18** | **P2** | Host Result Envelope | Host actions return inconsistent result shapes and UI shows green success toast even when `successCount === 0 && failedCount > 0` | `TA.result` (`host.jsx`), `runHostAction` (`js/app.js`) | `B18` (**PASS**) | `IMPLEMENTED + AE TEST PENDING` |
| **B19** | **P2** | Dual TACore Drift | `host/animcore.js` and the embedded `TACore` block in `host/host.jsx` can drift out of sync | `scripts/sync-core.js`, `host/animcore.js`, `host/host.jsx` | `B19` (**PASS**) | `IMPLEMENTED + AE TEST PENDING` |
| **B20** | **P2** | Work Area Restoration | `restoreWorkArea` can fail on short compositions, negative values, or `NaN` | `TA.api.restoreWorkArea` (`host.jsx`) | `B20` (**PASS**) | `IMPLEMENTED + AE TEST PENDING` |
| **B21** | **P3** | Windows Installer Safety | `Install-Windows.bat` deletes target directory before verifying copy and forces `PlayerDebugMode=1` globally | `Install-Windows.bat`, `Enable-Debug-Mode.bat` | `B21, B22, B23` (**PASS**) | `FIXED + VERIFIED ON WINDOWS` |
| **B22** | **P3** | License Guard Bypass | `index.html` loads `licenseGuard.js` after `app.js` and only checks JSON fields (`requestCode`, `buyer`) without ECDSA P-256 + HWID verification | `index.html`, `js/licenseGuard.js` | `B21, B22, B23` (**PASS**) | `IMPLEMENTED + AE TEST PENDING` |
| **B23** | **P3** | Version String Mismatch | Version strings disagree across `manifest.xml` (`1.0.0`), `app.js` (`2.0.0`), `TACore`, `TA`, and `bridge.js` | `CSXS/manifest.xml`, `host/animcore.js`, `host/host.jsx`, `js/bridge.js`, `js/app.js` | `B21, B22, B23` (**PASS**) | `FIXED + VERIFIED` |
| **B24** | **P0–P3** | Full Codebase Audit | Additional defects found during full audit: `TACore.normHex` unexported on `TACore`, `module.exports` missing in `animcore.js`, `TA.activeComp()` typo in `resolveSubtitleLayoutPlan` | `host/animcore.js`, `host/host.jsx` | All 19 tests (**PASS**) | `FIXED + VERIFIED IN SUITE` |

---

## Detailed Defect Breakdown (B01 – B24)

### B01 — Box Dimensions Remain `1×1` / Wrong Size
- **Root Cause**: Calling `vecs.addProperty(...)` on an After Effects `ADBE Vectors Group` invalidates previously cached `PropertyBase` object references (`rect`, `fill`, `stroke`). Setting `ADBE Vector Rect Size` on a stale reference silently fails or throws, leaving AE's default `1×1` rectangle size.
- **Code Changes**:
  - `TA.makeBox` (`host/host.jsx`): Records `.propertyIndex` on each `addProperty` call (`rectIdx`, `fillIdx`, `strokeIdx`), re-fetches `vecs = freshVectors()` after every mutation, resolves `ADBE Vector Rect Size` via `TA.findProp`, commits `[initW, initH]`, verifies `rectSize.value` readback within `1px`, validates dynamic expressions via `expressionError` (falling back to static size if AE reports an expression error), and deletes any previous `oldBox` **only after** the new Box passes all size and expression checks.
- **Verification**: `B01-A` and `B01-B` in `tests/logic-tests.js` (simulating AE `PropertyBase` invalidation on `addProperty` and set-value failure rollback); `B01-Custom`, `B01-FollowText`, and `B01-PortraitComp` in `tests/ae_native_integration.jsx`.

### B02 — Box Ownership Across Timeline Reordering
- **Root Cause**: Legacy Boxes were matched via `thisLayer.index - 1` or layer name, causing a Box to attach to or be deleted by the wrong text layer after timeline reordering.
- **Code Changes**:
  - `TA.bindBoxOwnerControl`, `TA.getBoxOwnerInfo`, `TA.findBox` (`host/host.jsx`): Tags Box layers with `TextAnimatorBox:<sourceLayerId>` and binds a native `ADBE Layer Control` named `"SANTYPE Owner"` pointing to the owner text layer. `TA.findBox` verifies both metadata and `"SANTYPE Owner"` target, automatically re-syncing the Layer Control index if layers are reordered. Legacy unowned `TextAnimatorBox` layers are never auto-deleted; an opt-in `TA.api.migrateLegacyBoxes` API + Settings button safely migrates adjacent legacy Boxes.
- **Verification**: `B02` in `tests/logic-tests.js` and `tests/ae_native_integration.jsx`.

### B03 — SRT Preview vs After Effects Create Consistency (`SubtitleLayoutPlan`)
- **Root Cause**: Panel preview relied on browser CSS `pre-wrap` while `importSubtitles` wrapped and shrank text independently in ExtendScript, and overlapping cues were overwritten in a single preview DOM element.
- **Code Changes**:
  - `TACore.estimateLineWidth`, `TACore.wrapAndFitSubtitleText`, `TACore.buildSubtitleLayoutPlan`, `TACore.getActivePlanCuesAtTime` (`host/animcore.js`): Implements a versioned `SubtitleLayoutPlan` (`schemaVersion: 1`) with deterministic line wrapping, font fitting, anchor coordinates, Box dimensions, and `stackIndex` vertical slot assignment for simultaneously active cues.
  - `TA.measureSubtitlePlanInComp` & `TA.api.resolveSubtitleLayoutPlan` (`host/host.jsx`): Measures cues natively in AE using a temporary disabled guide text layer inside `try / finally` (always removed, preserving selection).
  - `TA.api.importSubtitles` (`host/host.jsx`): Consumes the resolved `SubtitleLayoutPlan` cues directly without silent re-wrapping or shrinking.
  - `SubtitleStage` (`js/preview.js`) & `buildSubtitleTab` (`js/app.js`): Renders explicit `planCue.lines`, `fontSize`, and simultaneous overlapping cue stacks (`sub-stack-overlay`), while preserving user cue text edits in `state.sub.editedCues`.
- **Verification**: `B03` in `tests/logic-tests.js` and `B03-B04` in `tests/ae_native_integration.jsx`.

### B04 — SRT Timecode Validation & Per-Cue Rollback
- **Root Cause**: `parseTime` accepted minutes/seconds `>= 60` (`00:99:99,000`), and `importSubtitles` could leave partial layers if a cue failed mid-creation.
- **Code Changes**:
  - `TACore.parseTime` & `TACore.parseSRT` (`host/animcore.js`): Rejects `min >= 60`, `sec >= 60`, negative values, and `end <= start` with descriptive error messages.
  - `TA.api.importSubtitles` (`host/host.jsx`): Validates raw cue timecodes and tracks `cueCreatedLayers` per cue, rolling back any created text/box layers for that cue if an exception occurs.
- **Verification**: `B04` in `tests/logic-tests.js`.

### B05 — `textToShapes` Verification Before Source Layer Mutation
- **Root Cause**: `app.executeCommand(3781)` can silently no-op in AE if the viewer is inactive or the font cannot be outlined, yet the script still hid or deleted the original text layer.
- **Code Changes**:
  - `TA.api.textToShapes` (`host/host.jsx`): Snapshots all existing `layer.id` values before `app.executeCommand(cmd)` and verifies a new `ShapeLayer` with an unseen ID and non-empty `ADBE Root Vectors Group` was created before applying `sourceHandling`.
- **Verification**: `B05` in `tests/logic-tests.js`.

### B06 & B07 — `applyTextOnPath` Mask Preservation & Companion Trim Paths Alignment
- **Root Cause**: `applyTextOnPath` overwrote `maskGroup.property(1)` (destroying user masks), hardcoded `ADBE Text Path = 1`, and created the companion Trim Paths `ShapeLayer` at default comp coordinates instead of matching the text layer's transform and parent.
- **Code Changes**:
  - `TA.api.applyTextOnPath` (`host/host.jsx`): Reuses or creates a dedicated mask named `"SANTYPE Path Guide (" + pathType + ")"` with `MaskMode.NONE`, sets `ADBE Text Path` to `mask.propertyIndex`, and copies `parent`, `Anchor Point`, `Position`, `Scale`, and `Rotation` to the companion `[Path + Trim Paths]` `ShapeLayer`.
- **Verification**: `B06 & B07` in `tests/logic-tests.js` and `B06-B07` in `tests/ae_native_integration.jsx`.

### B08 — Non-Destructive `layer.comment` State Storage
- **Root Cause**: `saveLayerState` split on `SANTYPE_STATE:` or overwrote `layer.comment`, risking loss of user notes or `TextAnimatorBox:<id>` tags.
- **Code Changes**:
  - `TA.parseLayerComment`, `TA.getRawSavedState`, `TA.saveLayerState` (`host/host.jsx`): Uses a balanced-brace parser to isolate `SANTYPE_STATE:{...}` while preserving 100% of user prose and ownership tags before and after the state block, even if prior JSON was corrupted.
- **Verification**: `B08` in `tests/logic-tests.js`.

### B09 — Patch Semantics for `applyToLayers` & `applyColorScheme`
- **Root Cause**: Clicking "Set Fill Color Only" passed `outlineOn: false, boxOn: false` to `applyColorScheme`, which stripped the layer's existing stroke and deleted its Box.
- **Code Changes**:
  - `TA.api.applyToLayers` & `TA.api.applyColorScheme` (`host/host.jsx`): Only clears Outline or Box when `outlineOn === false` / `clearOutline === true` or `boxOn === false` / `clearBox === true` is explicitly passed.
  - `buildStylizeStudio` (`js/app.js`): "Set Fill Color Only" (`btnApplyFill`) now sends `{ textColor: state.textFill.color, undoName: "Ubah Warna Teks" }` without `outlineOn: false, boxOn: false`.
- **Verification**: `B09` in `tests/logic-tests.js`.

### B10 — Strict Layer ID Resolution & Selection-Order Style Transfer
- **Root Cause**: Stale explicit `layerId` fell back to matching by layer name (hitting wrong layers when names are duplicated), and `transferStyle` used `TA.requireTextLayers` which sorted selected layers by `inPoint` instead of selection order.
- **Code Changes**:
  - `TA.getLiveLayer` & `TA.resolveLayers` (`host/host.jsx`): Fails closed with `STALE_LAYER_ID` when an explicit layer ID is not found in the composition.
  - `TA.api.transferStyle` (`host/host.jsx`): Honors explicit `sourceLayerId` or `comp.selectedLayers[0]` in raw selection order without `inPoint` sorting.
- **Verification**: `B10` in `tests/logic-tests.js`.

### B11 — Full Stylize Studio Stack Application (`applyStyleStack`)
- **Root Cause**: Stylize Studio previewed Fill Opacity, Double Stroke, Drop Shadow, and Stack Order on its HTML5 canvas, but "Apply All Styles to AE Layer" only called `applyColorScheme`.
- **Code Changes**:
  - `TA.setFillOpacityAnimator`, `TA.setDropShadowEffect`, `TA.findDoubleStrokeLayer`, `TA.removeDoubleStrokeLayer`, `TA.setDoubleStrokeLayer`, `TA.api.applyStyleStack` (`host/host.jsx`) and `btnApplyAll` in `buildStylizeStudio` (`js/app.js`): Applies Fill Color + `SANTYPE Fill Opacity` Text Animator, Stroke (`overFill` aware), behind-layer `[SANTYPE Double Stroke]` linked via `SANTYPE Owner`, `SANTYPE Drop Shadow` effect, and Box layer.
- **Verification**: `B11` in `tests/logic-tests.js`.

### B12 — Keyframed `Source Text` Support
- **Root Cause**: `setTextColor`, `setOutline`, `setTextTypography`, `cleanText`, `updateText`, and `transferStyle` only called `prop.setValue(doc)` or skipped layers when `prop.numKeys > 0`.
- **Code Changes**:
  - `TA.safeSetTextDocument` & `TA.modifyTextDocumentAllKeys` (`host/host.jsx`): Iterates `k = 1..prop.numKeys` and commits updated `TextDocument` objects at every keyframe via `prop.setValueAtKey(k, doc)`.
- **Verification**: `B12` in `tests/logic-tests.js`.

### B13 & B14 — Multi-Line / Transformed `splitText` & ES3 Unicode Grapheme Segmenter
- **Root Cause**: `splitText` split across newlines without tracking line index or transform matrices, and character mode split surrogate pairs/ZWJ emojis/combining marks.
- **Code Changes**:
  - `TACore.splitGraphemes` (`host/animcore.js`): Full ES3 grapheme cluster segmenter handling surrogate pairs, combining marks, ZWJ (`\u200D`) sequences, skin tones, variation selectors, regional indicator flag pairs, Indic Virama clusters, and CRLF.
  - `TA.api.splitText` (`host/host.jsx`): Tracks `lineIndex` and exact `prefixOnLine` per token, measures advance widths via a temporary AE text layer (with sentinel bars `"|" + str + "|"` to preserve whitespace width), and transforms local `[localX, localY]` offsets by the source layer's anchor point, scale, rotation, and parent.
- **Verification**: `B13 & B14` in `tests/logic-tests.js`.

### B15 — Unambiguous 3-Option `sourceHandling` Contract
- **Root Cause**: Separate `Keep`, `Hide`, and `Remove` checkboxes allowed contradictory states.
- **Code Changes**:
  - Replaced conflicting checkboxes in `buildSplitTextTool` and `buildTextToShapesTool` (`js/app.js`) with a single 3-option segmented control (`"keep-hidden"`, `"keep-visible"`, `"remove"`) backed by `TA.resolveSourceHandling` (`host/host.jsx`).
- **Verification**: `B15` in `tests/logic-tests.js`.

### B16 & B17 — Preset Rename Collision Guard & Stylize Studio State Persistence
- **Root Cause**: Renaming a preset/template to an existing name overwrote it without warning; `buildStylizeStudio` forced `state.outline.width = 8` when `0`; `saveState()` omitted `textFill`, `doubleStroke`, `shadow`, and `stackOrder`.
- **Code Changes**:
  - Added collision checks (`Object.prototype.hasOwnProperty.call(...)`) in `btnPresetRename`, `btnSubPresetRename`, and `initIoModal` (`js/app.js`).
  - Removed the forced `outline.width = 8` override in `buildStylizeStudio` and added `textFill`, `doubleStroke`, `shadow`, and `stackOrder` to `state` initialization and `saveState()`.
- **Verification**: `B16 & B17` in `tests/logic-tests.js`.

### B18, B19, B20 — Result Envelope, Single-Source `TACore` Sync, and `restoreWorkArea` Clamping
- **Code Changes**:
  - **B18**: `TA.result` (`host/host.jsx`) normalizes `{ ok, requestedCount, successCount, failedCount, skippedCount, warnings }`, and `runHostAction` (`js/app.js`) shows a warning toast when `successCount === 0 && failedCount > 0`.
  - **B19**: Created `scripts/sync-core.js` (`--check` verified in test suite) to embed `host/animcore.js` byte-for-byte into `host/host.jsx`.
  - **B20**: `TA.api.restoreWorkArea` (`host/host.jsx`) safely clamps `NaN`, negative starts, and durations exceeding `comp.duration`.
- **Verification**: `B18`, `B19`, `B20` in `tests/logic-tests.js`.

### B21, B22, B23, B24 — Safe Staging Installer, Cryptographic `licenseGuard`, Version Alignment, and Audit Fixes
- **Code Changes**:
  - **B21**: Rewrote `Install-Windows.bat` to pre-validate required files, copy to `%APPDATA%\Adobe\CEP\extensions\TextAnimator_staging`, back up existing `TextAnimator` to `TextAnimator_backup`, swap atomically, roll back on error, and leave `PlayerDebugMode` untouched by default (moving developer unsigned mode to `Enable-Debug-Mode.bat`).
  - **B22**: Updated `index.html` to load `js/security/*.js` and `js/licenseGuard.js` **before** `js/app.js`. Updated `js/licenseGuard.js` to run `SantypeSecurity.checkLicense(stored)` on startup and window focus/visibilitychange and gate mutating `window.bridge.call` actions until authorized.
  - **B23**: Unified version `1.1.0` across `CSXS/manifest.xml`, `TACore.VERSION`, `TA.VERSION`, `js/bridge.js`, and `js/app.js`.
  - **B24**: Exported `TACore.normHex` and `module.exports = TACore` in `host/animcore.js`, and fixed `TA.activeComp()` -> `TA.getActiveComp()` in `TA.api.resolveSubtitleLayoutPlan`.
- **Verification**: `B21, B22, B23` in `tests/logic-tests.js` and live execution of `Install-Windows.bat --nopause`.
