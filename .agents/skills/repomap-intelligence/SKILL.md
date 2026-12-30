---
name: repomap-intelligence
description: "SANTYPE Codebase & IPC Dependency Mapper + 3-Location Sync Verifier. Use to inspect module relationships, global namespaces (TACore, TAKit, TAPreview, SANT_HandwritingEngine, SANT_HoverTextEngine), ExtendScript RPC endpoints (TA.api.*, SANT_*), and incremental codebase map updates without re-reading the entire repository."
license: MIT
---

# SANTYPE Repomap & Codebase Intelligence Skill

Provides instant structural mapping, symbol lookup, IPC boundary tracing, and incremental `.ai-knowledge/MAPS/` updates for the SANTYPE CEP + ExtendScript ES3 codebase.

## 1. Retrieval-First Protocol (Zero Redundant Full-Repo Scans)

1. **Always check `.ai-knowledge/INDEX.md` and `.ai-knowledge/MAPS/CODEBASE_MAP.md` first** before scanning source files.
2. Check the `Last Verified Timestamp` and `Git Status / File Hashes` recorded in `.ai-knowledge/MAPS/CODEBASE_MAP.md`.
3. If the target module has not changed since the last map generation, reuse the existing symbol and line references directly.
4. Only run `node scripts/generate-repomap.js` when source files (`js/*.js`, `host/*.js`, `host/*.jsx`, `scripts/*.js`) have been modified.

## 2. Commands

- **Incremental / Full Codebase & Dependency Map Generation**:
  ```bash
  node scripts/generate-repomap.js
  ```
  Automatically updates:
  - `.ai-knowledge/MAPS/CODEBASE_MAP.md`
  - `.ai-knowledge/MAPS/DEPENDENCY_MAP.md`
  - `.ai-knowledge/MAPS/PROJECT_MINDMAP.md`

- **Mandatory 3-Location Synchronization & Verification**:
  ```bash
  node scripts/sync-all-3-locations.js
  ```
  Executes:
  1. `node scripts/sync-core.js` (`host/animcore.js` -> `host/host.jsx`)
  2. `node scripts/audit_es3_reserved.js` (0 ES3 violations gate)
  3. `node scripts/sync_installed_extension.js` (syncs Location 1 `SANTYPE-RC2` -> Location 2 `%APPDATA%\Adobe\CEP\extensions\TextAnimator` & extracted distro folder)
  4. `node scripts/build-editions.js` (builds & verifies all 4 official ZIPs in Location 3 `C:\Users\ADMIN\Documents\Asyan\Text Animator\`)
