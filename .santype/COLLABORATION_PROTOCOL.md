# SANTYPE Multi-Agent Collaboration Protocol

This protocol defines the strict operational rules for **Google Antigravity** and **OpenAI Codex** collaborating on the single local SANTYPE codebase.

---

## 1. Single Working Directory Rule

Both agents operate on the **exact same physical repository path**:
```text
C:\Users\ADMIN\.gemini\antigravity\scratch\SANTYPE-RC2
```

- **Rule 1.1**: No secondary clones or split workspaces.
- **Rule 1.2**: No independent git branches as default workflow. Changes are verified directly on the shared tree.
- **Rule 1.3**: All project memories, task states, bug reports, and handoff tokens reside exclusively inside `.santype/`.

---

## 2. File Ownership & Conflict Avoidance

Domain separation is defined in `.santype/FILE_OWNERSHIP.md`.

- **Antigravity Exclusive Ownership**:
  - `js/app.js`, `js/ui.js`, `css/style.css`, `js/preview.js`
  - `.santype/TASK_BOARD.md`, `.santype/PROJECT_CONTEXT.md`
- **Codex Exclusive Ownership**:
  - `host/host.jsx`, `host/animcore.js`, `host/json2.js`, `js/bridge.js`
  - `scripts/sync-core.js`, `scripts/audit_es3_reserved.js`
- **Shared / Co-Authored Files**:
  - `index.html`, `js/edition.js`, `js/hoverProps.js`, `js/hoverTextEngine.js`
  - Modification requires setting the lock token in `.santype/HANDOFF.md`.

---

## 3. Active Handoff & Synchronization Lifecycle

Before any agent begins modifying code:

1. **Step 1 — Read Handoff State**:
   Inspect `.santype/HANDOFF.md`. If `lock_status` is `LOCKED` by the other agent, do not write to shared files. Wait or coordinate via task notes.
2. **Step 2 — Acquire Lock**:
   Set `lock_status: LOCKED`, `current_owner: [Antigravity|Codex]`, and define the `active_task_id`.
3. **Step 3 — Execute Work**:
   Implement changes strictly following domain conventions (ES3 rules for host code, dark graphite UI standards for frontend).
4. **Step 4 — Verify Regressions**:
   Run the regression test suite:
   ```bash
   node tests/regression.cjs
   ```
5. **Step 5 — Release Lock**:
   Update `.santype/HANDOFF.md` with summary of changes, uncommitted file diffs, next recommended actions, and set `lock_status: UNLOCKED`.
6. **Step 6 — Record Log**:
   Append a milestone entry to `.santype/DEVELOPMENT_LOG.md`.

---

## 4. Git Collaboration Rules

- **Portable MinGit Location**:
  `C:\Users\ADMIN\.gemini\antigravity\bin\mingit\cmd\git.exe`
- **Safety Precaution**: Never run destructive git commands (`git reset --hard`, `git clean -fd`, `git checkout -- .`) that discard uncommitted user changes.
- **Commit Formatting**:
  ```text
  [SCOPE]: Brief description of changes
  
  - Detailed milestone points
  - Agent signature: [Antigravity | Codex]
  ```
