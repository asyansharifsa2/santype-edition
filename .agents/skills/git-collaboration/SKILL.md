---
name: git-collaboration
description: Git version control conventions, branching strategies, atomic commits, and cross-agent handoff protocols using the portable Git environment. Use when committing changes, creating feature branches, preparing handoffs, or inspecting repository status.
---

# Git Collaboration & Handoff Skill (SANTYPE EDITION)

This skill governs version control operations, atomic commit standards, and structured handoff protocols between Google Antigravity and OpenAI Codex.

---

## 1. Portable Git Environment

On the SANTYPE development machine, Git is operated via the portable MinGit binary:
- **Git Binary Path**: `C:\Users\ADMIN\.gemini\antigravity\bin\mingit\cmd\git.exe`
- **Execution in PowerShell / CMD**:
  ```powershell
  $env:PATH = 'C:\Users\ADMIN\.gemini\antigravity\bin\mingit\cmd;' + $env:PATH
  git status
  ```
  Or directly:
  ```powershell
  & 'C:\Users\ADMIN\.gemini\antigravity\bin\mingit\cmd\git.exe' status
  ```

---

## 2. Collaboration & Safety Rules

1. **Never Overwrite Uncommitted User Changes**:
   - Always run `git status` before starting any major task.
   - If uncommitted changes exist, preserve them cleanly. Never run destructive reset commands (`git reset --hard` or `git clean -fd`) without explicit user instruction.

2. **Atomic, Descriptive Commits**:
   - Group related file changes into a single atomic commit.
   - Commit message structure:
     ```
     <type>(<scope>): <concise description in imperative mood>

     - Detailed bullet point 1
     - Detailed bullet point 2
     ```
   - Types: `feat`, `fix`, `refactor`, `perf`, `test`, `docs`, `chore`.

3. **Branching Strategy**:
   - `main`: Production-ready, verified release code.
   - `develop`: Shared integration branch for active agent sprints.
   - `feat/<feature-name>`: Isolated branches for multi-stage feature work.

---

## 3. Dual-Agent Handoff Protocol

When handing off work from one agent (Antigravity) to another (Codex), or vice versa:

1. **Step 1 — Verify Quality Gates**:
   Ensure code compiles, passes `node scripts/audit_es3_reserved.js`, and passes `node tests/regression.cjs`.
2. **Step 2 — Commit Checkpoint**:
   Stage and commit all work with a clear checkpoint message.
3. **Step 3 — Update Handoff Memory**:
   Update `.santype/HANDOFF.md` with:
   - Current commit hash and branch.
   - Tasks completed in this session.
   - Specific next steps for the incoming agent.
   - Known edge cases or active blockers.
4. **Step 4 — Update Task Board**:
   Move completed tasks in `.santype/TASK_BOARD.md` from `In Progress` to `Completed`.
