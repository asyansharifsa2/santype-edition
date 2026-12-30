---
name: release-manager
description: Packaging, multi-edition building, version synchronization, checksum verification, and release certification for SANTYPE. Use when preparing releases, running build-editions.js, generating distribution ZIPs, or auditing package integrity.
---

# Release Manager Skill (SANTYPE EDITION)

This skill governs the build packaging, multi-edition distribution architecture, checksum generation, and release certification protocols for SANTYPE.

---

## 1. Multi-Edition Product Matrix

SANTYPE is distributed in 4 distinct commercial editions configured via `js/edition.js` and compiled via `scripts/build-editions.js`:

| Edition ID | Label | Features Included | Excluded |
|---|---|---|---|
| `core` | SANTYPE Core Edition | Intro/Outro kinetic presets, Box/Outline, Preset Library | Offline AI STT, Handwriting, Hover |
| `offline-ai` | SANTYPE Offline AI Edition | Core + Local Faster-Whisper / Whisper.cpp speech-to-text | Handwriting, Hover |
| `creative` | SANTYPE Creative Motion | Core + Handwriting Animation + Hover Reactive Text | Offline AI STT |
| `complete` | SANTYPE Complete Edition | ALL features: Core + Subtitles AI + Handwriting + Hover | None |

---

## 2. Release Build Execution (`scripts/build-editions.js`)

To produce clean distribution artifacts:

```bash
node scripts/build-editions.js
```

### Build Pipeline Steps:
1. **Version Gate**: Verifies that `package.json`, `CSXS/manifest.xml`, and `js/edition.js` match the target semver (e.g., `1.1.2`).
2. **Quality Gate Verification**:
   - `node scripts/audit_es3_reserved.js` (Must pass with 0 errors).
   - `node scripts/sync-core.js --check` (Must be 100% identical).
   - `node tests/regression.cjs` (All 42 tests must pass).
3. **Artifact Assembly**:
   - Filters source tree per edition configuration.
   - Packages distribution ZIP files in `dist/`.
   - Generates SHA256 checksums written to `dist/CHECKSUMS.txt`.

---

## 3. Pre-Release Verification Checklist

Before publishing any distribution build:
- [ ] Verify `dist/CHECKSUMS.txt` contains valid SHA256 hashes for all 4 ZIP archives.
- [ ] Extract each ZIP into a clean temporary directory and verify that no hidden files (`.git`, `.agents`, `tests`, `node_modules`) are present.
- [ ] Confirm `Enable-Debug-Mode.bat` and `Install-Windows.bat` are executable and contain correct paths.
- [ ] Verify that `CSXS/manifest.xml` specifies correct host version constraints (`[22.0, 99.9]` for AE and `[14.0, 99.9]` for Premiere Pro).
- [ ] Update `.santype/PROJECT_CONTEXT.md` and `docs/CHANGELOG.md` with release notes and date.
