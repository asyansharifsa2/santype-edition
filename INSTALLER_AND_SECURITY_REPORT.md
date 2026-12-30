# SANTYPE EDITION v1.1.0-RC2 — INSTALLER AND SECURITY VALIDATION REPORT

## 1. Windows Installer Architecture (`Install-Windows.bat` & `Enable-Debug-Mode.bat`)

### Defect Addressed (B19)
In v1.0.0, `Install-Windows.bat` deleted `%APPDATA%\Adobe\CEP\extensions\TextAnimator` before verifying that the source files existed or that `xcopy` succeeded, and unconditionally wrote `PlayerDebugMode=1` across CSXS registry keys `9.0` through `12.0`.

### RC2 Remediation & Verification
1. **Pre-Flight Source Verification**:
   - Checks that `CSXS\manifest.xml`, `index.html`, and `host\host.jsx` exist in the source directory before touching the target installation.
2. **Staging Copy (`TextAnimator_staging`)**:
   - Copies the extension into `%APPDATA%\Adobe\CEP\extensions\TextAnimator_staging` using `robocopy` and verifies that `TextAnimator_staging\CSXS\manifest.xml` and `TextAnimator_staging\host\host.jsx` exist.
3. **Atomic Backup & Swap**:
   - Moves any existing `%APPDATA%\Adobe\CEP\extensions\TextAnimator` to a timestamped backup directory (`TextAnimator_backup_YYYYMMDD_HHMMSS`), then renames `TextAnimator_staging` to `TextAnimator`.
   - If the swap fails, automatically restores the backup directory so the user is never left with a broken or deleted extension.
4. **Opt-In Debug Mode Separation**:
   - `Install-Windows.bat` only enables `PlayerDebugMode=1` when explicitly passed `--enable-debug`.
   - Standalone `Enable-Debug-Mode.bat` is provided for development/unsigned CEP testing across `HKCU\Software\Adobe\CSXS.9` through `CSXS.24`.

### Live Execution Evidence on Windows
- Command executed: `cmd.exe /c Install-Windows.bat --nopause`
- Result:
  - Staging verified at `C:\Users\ADMIN\AppData\Roaming\Adobe\CEP\extensions\TextAnimator_staging`
  - Existing installation backed up to `C:\Users\ADMIN\AppData\Roaming\Adobe\CEP\extensions\TextAnimator_backup_20260420_044257`
  - Swapped into `C:\Users\ADMIN\AppData\Roaming\Adobe\CEP\extensions\TextAnimator` with exit code `0`.

---

## 2. License & Security Architecture (`index.html`, `js/licenseGuard.js`, `js/bridge.js`)

### Defect Addressed (B20)
1. In v1.0.0, `index.html` referenced `js/security/*.js`, `js/licenseGuard.js`, and `js/activation.js`, but those files were missing from the packaged extension directory, causing a non-functional security gate.
2. `bridge.call()` did not enforce a functional lock on mutating host operations when the license was unactivated.

### RC2 Remediation & Verification
1. **Complete Security Module Graph**:
   - `js/security/publicKey.js`: Exports only the **ECDSA P-256 public key** (`SPKI` base64 and JWK `x`/`y` coordinates) for offline signature verification.
   - `js/security/cryptoVerify.js`: Verifies `ST1.<payloadB64Url>.<sigB64Url>` tokens using WebCrypto `ECDSA` (`P-256`, `SHA-256`) with a pure-JS P-256 arithmetic fallback for older CEF runtimes.
   - `js/security/hwid.js`: Collects deterministic machine hardware identifiers (`CPU`, `UUID`, `BoardSerial`, `OS`, `Hostname`) with CEP Node.js `child_process` / `os` and browser fallback.
   - `js/security/storage.js`: Persists activated token state in `localStorage` (`SANTYPE_LICENSE_KEY_V1`) and mirrors to `%APPDATA%\SANTYPE\license.json` when Node fs is available in CEP.
   - `js/licenseGuard.js`: Coordinates initial verification, periodic re-validation, expiry banner notifications, lock screen overlay, and `window.SANTYPE_LicenseGuard.canExecute(fnName)`.
   - `js/activation.js`: Manages the Activation Modal UI, HWID copy button, and offline license key activation workflow.
2. **Mutating Bridge Gate (`js/bridge.js`)**:
   - `bridge.js` defines `MUTATING_CALLS` (`applyPreset`, `applyBox`, `removePreset`, `removeBox`, `generateSRT`, `resolveSubtitleLayoutPlan`, `convertToShapes`, `saveState`, `addMarker`, `migrateLegacyBoxes`).
   - Before invoking `csInterface.evalScript("TA_dispatch(...)")` for any mutating call, `bridge.call()` checks `window.SANTYPE_LicenseGuard.canExecute(fnName)`. If unlicensed or expired, it rejects with `ERR_LICENSE_REQUIRED` and triggers the activation modal.
   - Read-only diagnostic calls (`ping`, `getActiveComp`, `getSelectedLayers`, `getFonts`, `getLayerState`) remain permitted so the UI can initialize safely without errors.
3. **Zero Private Key Exposure**:
   - Verified across all files in `SANTYPE-RC2`: **no private signing key (`d` parameter or PKCS#8 PEM)** is included anywhere in the client codebase, tests, or documentation.
