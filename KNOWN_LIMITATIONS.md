# SANTYPE EDITION v1.1.0-RC2 — KNOWN LIMITATIONS & PLATFORM CONSTRAINTS

In accordance with the engineering integrity requirements, this document separates what has been verified via automated Node/ExtendScript VM regression tests from what requires interactive native Adobe After Effects GUI verification, and details inherent Adobe After Effects / CEP platform constraints.

---

## 1. Automated Verification vs. Interactive Native After Effects GUI Testing

### Verified Automated Suites (`19/19 Passed`)
- **`tests/logic-tests.js`** (executed via Adobe Creative Cloud Node.js v18.20.2):
  - Verifies `host/animcore.js` and `host/host.jsx` in an instrumented ExtendScript/AE DOM mock environment, including:
    - Fresh `PropertyGroup` re-acquisition on every `addProperty()` call (`B01`).
    - Strict Box ownership verification via `TextAnimatorBox:<id>` and `SANTYPE Owner` Layer Control (`B02`).
    - Canonical `SubtitleLayoutPlan` schema (`schemaVersion: 1`), revision validation, and multi-cue preview DOM stacking (`B03`).
    - `applyPreset` style stack parity (`B04`), `applyBox` style stack preservation (`B05`), `getSelectedLayers` mixed-selection filtering (`B06`), `removePreset` selective cleanup (`B07`), shape conversion validation (`B08`), safe SRT reading (`B09`), dynamic `getFonts` enumeration (`B10`), intro/outro non-overlapping time windows (`B11`), single-animator per-axis bounce/elastic expressions (`B12`), true `anchorPoint` adjustment (`B13`), full 19-preset preview switch coverage (`B14`), non-destructive `SANTYPE_STATE:` layer comment preservation (`B15`), preset import/export roundtrip (`B16`), XSS sanitization (`B17`), byte-identical `host/animcore.js` and `host/host.jsx` sync (`B18`), safe installer staging (`B19`), license gate enforcement (`B20`), manifest version `1.1.0` (`B21`), active comp fallback (`B22`), SRT double-escape prevention (`B23`), and `normHex` export (`B24`).

### Native After Effects Interactive Verification (`IMPLEMENTED + AE TEST PENDING`)
- Adobe After Effects 2024 (`C:\Program Files\Adobe\Adobe After Effects 2024\Support Files\AfterFX.exe`) is installed on this machine, but was not running an active interactive GUI session during automated CLI test execution.
- Because `sourceRectAtTime()`, native expression evaluation (`expressionError`), PostScript font rendering metrics, and `app.executeCommand(3781)` ("Create Shapes from Text") depend on the native After Effects C++ composition renderer and active Composition Viewer window, items **B01–B13** and **B22** are recorded as **`IMPLEMENTED + AE TEST PENDING`** in `BUG_STATUS_MATRIX.md`.
- **How to Complete Native AE Verification**:
  1. Launch Adobe After Effects 2024.
  2. Run `File > Scripts > Run Script File...` and select:
     `C:\Users\ADMIN\.gemini\antigravity\scratch\SANTYPE-RC2\tests\ae_native_integration.jsx`
  3. The script automatically creates temporary 1920x1080 and 1080x1920 compositions, executes native Box, Preset, SRT `SubtitleLayoutPlan`, Multi-layer selection, Selective remove, and State comment tests, cleans up its compositions, and writes a full JSON report to `tests/ae_native_results.json`.

---

## 2. Inherent Adobe After Effects & CEP Platform Constraints

1. **`Create Shapes from Text` (`app.executeCommand(3781)`) Requires Active Comp Viewer Focus (B08)**:
   - After Effects' native menu command `3781` ("Create Shapes from Text") is a UI-dispatched command. If the Timeline or Composition viewer is not focused when triggered, After Effects may silently ignore `executeCommand(3781)`.
   - **Mitigation in RC2**: `TA.api.convertToShapes` calls `comp.openInViewer()`, snapshots layer count before execution, verifies that the newly created layer is a `ShapeLayer`, restores selection on failure, and returns an explicit `SHAPE_CONVERT_NO_OP` error rather than falsely reporting success.

2. **Native AE Typography Measurement Latency on Large SRT Files (B03)**:
   - Measuring exact `sourceRectAtTime()` metrics in After Effects via `TA.api.resolveSubtitleLayoutPlan` requires creating a temporary guide text layer inside the active composition, setting `TextDocument` properties for each cue, reading `sourceRectAtTime()`, and removing the temporary layer in a `finally` block.
   - For very large SRT files (e.g., >300 cues), measuring every cue synchronously in ExtendScript can take several seconds because ExtendScript is single-threaded.
   - **Mitigation in RC2**: `resolveSubtitleLayoutPlan` reuses a single temporary guide layer across all cues in the batch and guarantees removal in `try / finally`. If no active composition is open during initial file import, the panel falls back to deterministic client metrics and upgrades to native AE metrics when a composition is active.

3. **ExtendScript Font Enumeration API Differences Across AE Versions (B10)**:
   - `app.fonts.allFonts` was introduced in newer After Effects releases (AE 24.x+). Older versions of After Effects do not expose `app.fonts.allFonts`.
   - **Mitigation in RC2**: `TA.api.getFonts()` attempts `app.fonts.allFonts` first, then inspects existing text layers in the active composition, and always merges with a curated fallback list of standard PostScript fonts so the font picker never fails or renders empty.

4. **Unsigned CEP Extension Loading (`PlayerDebugMode`)**:
   - Until packaged and signed into a `.zxp` archive with a commercial code-signing certificate via `ZXPSignCmd`, Adobe CEP requires `PlayerDebugMode=1` in the user's `HKCU\Software\Adobe\CSXS.*` registry keys to load unpacked extensions from `%APPDATA%\Adobe\CEP\extensions\TextAnimator`. Users or developers can enable this via `Enable-Debug-Mode.bat` or `Install-Windows.bat --enable-debug`.
