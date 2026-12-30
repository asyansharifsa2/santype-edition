# SANTYPE Core System Rules (`SYSTEM_RULES.md`)

**Applicability**: Mandatory permanent engineering & operational rules for **Google Antigravity** and **OpenAI Codex**.

---

## RULE 1 — MANDATORY 3-LOCATION SYNCHRONIZATION (PERMANENT NON-NEGOTIABLE RULE)

> [!CAUTION]
> Whenever **ANY** code change is made (no matter how small), the active agent **MUST ALWAYS** update and synchronize all **3 locations** simultaneously in a single workflow **without waiting to be reminded**:

1. **Location 1 (Workspace Repo — Single Source of Truth)**:
   `C:\Users\ADMIN\.gemini\antigravity\scratch\SANTYPE-RC2\`
2. **Location 2 (Live Installed CEP Extension)**:
   `C:\Users\ADMIN\AppData\Roaming\Adobe\CEP\extensions\TextAnimator\`
3. **Location 3 (Distribution Packages, Extracted Folder & 4 Official ZIPs)**:
   `C:\Users\ADMIN\Documents\Asyan\Text Animator\`
   - `SANTYPE-EDITION-STANDARD.zip`
   - `SANTYPE-EDITION-OFFLINE-AI.zip`
   - `SANTYPE-PREMIERE-PRO-STANDARD.zip`
   - `SANTYPE-PREMIERE-PRO-OFFLINE-AI.zip`
   - `SANTYPE-EDITION-OFFLINE-AI\` (extracted distribution folder)

### Mandatory Single-Command Execution
After every code change, run:
```bash
node scripts/sync-all-3-locations.js
```
*(Which executes `node scripts/sync-core.js`, `node scripts/sync_installed_extension.js`, `node scripts/audit_es3_reserved.js`, and `node scripts/build-editions.js`, then verifies SHA-256 parity across all 3 locations and all 4 ZIP packages.)*

---

## RULE 2 — STRICT EXTENDSCRIPT ES3 COMPLIANCE (`host/host.jsx`, `host/animcore.js`, `host/json2.js`)

Adobe After Effects and Premiere Pro execute ExtendScript inside an ECMAScript 3 (1999) virtual machine:
1. **No `let` or `const`**: Use `var` exclusively.
2. **No arrow functions**: Use `function () { ... }` exclusively.
3. **No template literals**: Use standard string concatenation (`"a" + b`).
4. **No unquoted ES3 reserved words as property identifiers**:
   - Never write `obj.default`, `obj.catch`, `obj.class`, `obj.delete`, `obj.in`, `obj.return`.
   - Always use bracket notation: `obj["default"]`, `obj["catch"]`, `obj["class"]`.
5. **No trailing commas** in array or object literals.
6. **Mandatory Gate**: Every change to `host/*` must pass `node scripts/audit_es3_reserved.js` with **0 violations**.

---

## RULE 3 — DUAL-ENGINE MATHEMATICAL PARITY (`host/animcore.js` ↔ `host/host.jsx`)

- `host/animcore.js` (`TACore`) is the **single source of truth** for shared motion math, easing curves, rule compilation, and SRT/color helpers.
- Never manually edit the embedded `TACore` block inside `host/host.jsx`.
- Always propagate changes via `node scripts/sync-core.js` and verify zero drift via `node scripts/sync-core.js --check`.

---

## RULE 4 — ATOMIC UNDO GROUPS & PANEL ISOLATION

1. **Atomic Undo**: Every ExtendScript host mutation affecting compositions, layers, or project items in `host/host.jsx` must be wrapped in `app.beginUndoGroup("...")` and `app.endUndoGroup()` inside `try / finally`.
2. **Pure Local Preview**: Interactive canvas previews (`js/preview.js`) must execute 100% locally in panel memory (`<canvas>`) and must **never** block on `CSInterface.evalScript` or mutate After Effects compositions during parameter scrubbing.

---

## RULE 5 — RETRIEVAL-FIRST INTELLIGENCE (NO REPEATED FULL-CODEBASE AUDITS)

- **Analyze once, document once, reuse continuously, verify when necessary.**
- Always start by reading `.ai-knowledge/INDEX.md`, `.ai-knowledge/MEMORY/ACTIVE_CONTEXT.md`, and `.ai-knowledge/MAPS/CODEBASE_MAP.md`.
- Do NOT re-scan the entire repository, re-research resolved bugs, or regenerate all maps unless source file hashes have changed.
- When source files change, run `node scripts/generate-repomap.js` to incrementally update `.ai-knowledge/MAPS/CODEBASE_MAP.md`.
