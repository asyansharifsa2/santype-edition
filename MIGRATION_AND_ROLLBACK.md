# SANTYPE EDITION v1.1.0-RC2 — MIGRATION AND ROLLBACK GUIDE

This guide covers:
1. **Legacy Box Layer Migration** (`TextAnimatorBox` without `<sourceLayerId>` -> `TextAnimatorBox:<sourceLayerId>` + `SANTYPE Owner` Layer Control).
2. **Layer State & Preset Schema Compatibility** (`SANTYPE_STATE:` comment blocks and custom presets).
3. **Full Rollback Procedure** to restore `SANTYPE-BASELINE` (v1.0.0) or the automatic installer backup.

---

## 1. Legacy Box Layer Migration (B02 & B18)

### Background
In v1.0.0, Box layers created by SANTYPE were tagged with a generic marker or comment `TextAnimatorBox` without an explicit owner layer ID, and their expressions referenced `thisComp.layer(index - 1)`. Reordering layers in the timeline could cause a Box layer to track the wrong layer or be deleted when another text layer's Box was updated.

### Non-Destructive Behavior in v1.1.0-RC2
- **Automatic Protection (`TA.findBox`)**: `TA.findBox(comp, textLayer)` strictly checks for:
  1. Explicit owner tag `TextAnimatorBox:<textLayer.id>` in the Box layer's `comment` or first marker (`MarkerValue(1).comment`), **AND**
  2. If the `SANTYPE Owner` (`ADBE Layer Control`) effect is present on the Box layer, its selected layer index must match `textLayer.index`.
- **Fail-Closed Rule**: Legacy Box layers with only `TextAnimatorBox` (no `:<id>`) are **never** automatically overwritten or deleted during normal `Apply` or `Remove` operations.

### Opt-In Migration Routine (`TA.api.migrateLegacyBoxes`)
For existing projects created in v1.0.0 that contain unowned `TextAnimatorBox` layers positioned immediately below their parent text layer (`boxLayer.index === textLayer.index + 1`), users can run the opt-in migration:
1. Open the project and active composition in After Effects.
2. In the SANTYPE panel, open **Settings** and trigger **Migrate Legacy Boxes** (or call `bridge.call("migrateLegacyBoxes", {})`).
3. Inside a single undo group (`SANTYPE Migrate Legacy Boxes`), `TA.api.migrateLegacyBoxes()`:
   - Scans the active composition for shape layers containing `TextAnimatorBox` without an `:<id>` suffix.
   - Verifies whether the immediately preceding layer (`index - 1`) is an unambiguous `TextLayer`.
   - Adds or updates the `SANTYPE Owner` (`ADBE Layer Control`) effect on the Box layer to point to `textLayer.index`.
   - Updates both the Box layer's `comment` and marker to `TextAnimatorBox:<textLayer.id>`.
   - Returns `{ ok: true, migratedCount: N, skippedCount: M }` so any ambiguous legacy Box layers remain untouched.

---

## 2. Layer State & Preset Schema Compatibility (B15 & B18)

### Preserving Existing User Comments (`TA.saveState` / `TA.api.getLayerState`)
- **v1.0.0 Behavior**: `layer.comment = "SANTYPE_STATE:" + JSON.stringify(payload)` overwrote the entire layer comment.
- **v1.1.0-RC2 Behavior**:
  - If a layer already has user notes or third-party tags in `layer.comment`, `TA.saveState()` preserves all text before `SANTYPE_STATE:` and only replaces the `SANTYPE_STATE:{...}` line.
  - `TA.api.getLayerState()` parses only the JSON line beginning with `SANTYPE_STATE:`, maintaining 100% backward compatibility with v1.0.0 layers while protecting user comments.

### Custom Presets & Settings (`localStorage`)
- Custom presets stored under `ta_custom_presets_v1` and license keys stored under `SANTYPE_LICENSE_KEY_V1` remain 100% compatible with v1.1.0-RC2.
- Newly added schema fields (`schemaVersion: 1` for `SubtitleLayoutPlan`, `color2`, `gradType`, `stroke2Width`, `stroke2Color`, `shadowBlur`, `shadowDistance`, `shadowAngle`) default gracefully when loading older v1.0.0 presets.

---

## 3. Rollback Procedure

### Option A: Automatic Installer Backup Rollback
Every execution of `Install-Windows.bat` creates a timestamped backup of the previously installed extension before modifying `%APPDATA%\Adobe\CEP\extensions\TextAnimator`:
- Backup path pattern:
  `%APPDATA%\Adobe\CEP\extensions\TextAnimator_backup_<YYYYMMDD_HHMMSS>`
- To roll back:
  1. Close Adobe After Effects.
  2. Remove `%APPDATA%\Adobe\CEP\extensions\TextAnimator`.
  3. Rename the desired `TextAnimator_backup_<timestamp>` folder back to `TextAnimator`.
  4. Restart Adobe After Effects.

### Option B: Baseline v1.0.0 Restore
A clean, unmodified copy of the original v1.0.0 extension is preserved at:
- `C:\Users\ADMIN\.gemini\antigravity\scratch\SANTYPE-BASELINE\TextAnimator`

To restore v1.0.0 via PowerShell:
```powershell
Remove-Item -Recurse -Force "$env:APPDATA\Adobe\CEP\extensions\TextAnimator"
Copy-Item -Recurse -Force "C:\Users\ADMIN\.gemini\antigravity\scratch\SANTYPE-BASELINE\TextAnimator" "$env:APPDATA\Adobe\CEP\extensions\TextAnimator"
```
