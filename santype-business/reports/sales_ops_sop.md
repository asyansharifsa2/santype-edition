# SANTYPE Sales Operations & Fulfillment SOP (`founder-ops`)

**Status**: `COMPLETED`  
**Last Updated**: `2026-11-10`  
**Owner Skill**: `founder-ops`

---

## 1. Daily & Weekly Digital Product Operations Cycle

Unlike a physical store, SANTYPE's fulfillment on Gumroad is 100% automated once packaged correctly. The Sales Operations Manager enforces four zero-defect routines:

### Routine 1: Pre-Upload Release & Security Verification SOP
Before uploading any new build to Gumroad (`Documents/Asyan/Text Animator/*.zip`), always run the 4 automated gates in `C:\Users\ADMIN\.gemini\antigravity\scratch\SANTYPE-RC2`:
```powershell
node tests/regression.cjs              # Must pass 42/42
node scripts/audit_es3_reserved.js     # Must report 0 ES3 violations
node scripts/sync-core.js --check      # Must report 100% TACore parity
node scripts/sync-all-3-locations.js   # Rebuilds & verifies SHA-256 for all 4 official ZIPs
```
- **Security Gate**: Verify that `SantypeLicenseAdmin/` (containing the ECDSA master private key) is **NEVER** inside any folder packaged for Gumroad.

### Routine 2: Gumroad File-to-Tier Mapping SOP
Ensure the exact verified ZIP files in `C:\Users\ADMIN\Documents\Asyan\Text Animator\` are attached to the corresponding Gumroad Version tiers:
1. **Tier 1 (`SANTYPE Standard Edition - $29`)**:
   - Upload `SANTYPE-EDITION-STANDARD.zip` (`509,798 bytes`).
2. **Tier 2 (`SANTYPE Pro + Offline AI Studio - $49`)**:
   - Upload `SANTYPE-EDITION-OFFLINE-AI.zip` (`312,433,834 bytes`) AND `SANTYPE-EDITION-STANDARD.zip` + `SANTYPE_Native_Starter_Sample.aep`.
3. **Tier 3 (`SANTYPE Complete Dual-Host Studio Bundle - $69`)**:
   - Upload all 4 official ZIPs (`SANTYPE-EDITION-OFFLINE-AI.zip`, `SANTYPE-PREMIERE-PRO-OFFLINE-AI.zip`, `SANTYPE-EDITION-STANDARD.zip`, `SANTYPE-PREMIERE-PRO-STANDARD.zip`) + `SANTYPE_Native_Starter_Sample.aep`.

### Routine 3: Licensing Policy & Zero-Friction Onboarding SOP
- **Current Operational Decision (`DEC-002`)**:
  - In `SANTYPE EDITION v1.1.2`, `<MainPath>./index.html</MainPath>` opens directly into the working workspace without requiring a hardware-locked `.lic` request/response loop (`SANTYPE_PLUGIN_FULL_OVERVIEW.md`).
  - **Why this is critical for global Gumroad sales**: Motion designers in the US/EU buying while Indonesia (`UTC+7`) is asleep expect immediate use within 60 seconds of payment. Requiring manual DM/email `.lic` generation would cause high refund/chargeback rates.
  - Keep `SantypeLicenseAdmin/` strictly for custom enterprise/school multi-seat contracts where time-limited keys (`+90d`, `+1y`) are explicitly requested.

### Routine 4: 60-Second Customer Support Triage Macros
Keep these 3 instant reply macros ready for buyer DMs/emails:
1. **Macro A ("Panel doesn't show up or says Not Properly Signed")**:
   - *Fix*: On Windows, double-click `Enable-Debug-Mode.bat` inside the extracted folder and restart After Effects. On macOS, open Terminal, paste `defaults write com.adobe.CSXS.11 PlayerDebugMode 1 && defaults write com.adobe.CSXS.12 PlayerDebugMode 1`, and restart After Effects.
2. **Macro B ("Where is the Offline AI Speech-to-Text model?")**:
   - *Fix*: Check that you extracted `SANTYPE-EDITION-OFFLINE-AI.zip` (`~298 MB`, which includes `bin/whisper/` and `models/`), not the lightweight `STANDARD.zip` (`~510 KB`).
3. **Macro C ("Handwriting tool says select a text layer or viewer focus")**:
   - *Fix*: Click once inside your active Composition Viewer panel so After Effects has comp focus, select your Text Layer, and click **Apply Handwriting**.

---

## 2. Operational Risk Register

| # | Risk Scenario | Likelihood | Impact | Mitigation / Contingency Plan |
| :--- | :--- | :---: | :---: | :--- |
| **1** | Buyer on macOS doesn't know how to enable `PlayerDebugMode` or find `~/Library/Application Support/Adobe/CEP/extensions` | High | High | Include a 1-click `Install-Mac.command` shell script in all 4 ZIPs that copies the extension and sets `PlayerDebugMode=1` across `CSXS.9`–`CSXS.12` automatically. |
| **2** | Buyer with slow internet struggles to download the 298 MB `OFFLINE-AI.zip` on Gumroad | Medium | Medium | Include `SANTYPE-EDITION-STANDARD.zip` (510 KB) inside the Pro & Bundle tiers too, so buyers can install the core panel in 2 seconds while the 298 MB Offline AI package downloads. |
| **3** | Future Adobe After Effects 2026/2027 update increments CSXS version beyond `CSXS.12` | Low | Medium | `Enable-Debug-Mode.bat` in `SANTYPE-RC2` already loops through `CSXS.9` to `CSXS.24` (`INSTALLER_AND_SECURITY_REPORT.md` `[VERIFIED]`). |
| **4** | Unauthorized redistribution / piracy of the ZIP file | Medium | Low | Offer frequent preset drops and `v1.x` feature updates (Hover Phase 3/4) via Gumroad's authenticated customer library + leverage Gumroad PDF/ZIP stamping if needed. |
