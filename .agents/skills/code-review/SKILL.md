---
name: code-review
description: Rigorous code review protocol and quality checklist for SANTYPE pull requests, diffs, and agent handoffs. Use when reviewing code changes, validating ES3 compliance, ensuring mathematical parity, or auditing non-destructive operations.
---

# Code Review Skill (SANTYPE EDITION)

This skill defines the technical code review standards and acceptance criteria for all pull requests, commits, and agent handoffs in SANTYPE.

---

## 1. Non-Negotiable Acceptance Checklist

Every review must verify these 6 core gates before approving changes:

### Gate 1: ExtendScript ES3 Compliance
- [ ] No `let`, `const`, arrow functions, template strings, or default args in `host/host.jsx`, `host/animcore.js`, or any `.jsx` file.
- [ ] No unquoted reserved words used as dot identifiers (e.g., `rule["default"]`, not `rule.default`).
- [ ] `node scripts/audit_es3_reserved.js` passes with 0 violations.

### Gate 2: Dual-Engine Math Parity
- [ ] All motion math lives in `host/animcore.js` (`TACore`).
- [ ] The canvas preview in `js/preview.js` and the expression string generator in `host/` use identical math formulas.
- [ ] `node scripts/sync-core.js --check` passes with 100% identity.

### Gate 3: Non-Destructive Host Operations
- [ ] All ExtendScript actions that modify comp/layers are wrapped in `app.beginUndoGroup(...)` and `app.endUndoGroup()`.
- [ ] Layer source text, fonts, and base styling are preserved.
- [ ] No circular dependencies: `sourceRectAtTime()` is NOT evaluated inside active text animator expressions.

### Gate 4: Panel Memory & Lifecycle Cleanliness
- [ ] All `requestAnimationFrame` loops are properly cancelled in tool `onHide()`.
- [ ] Event listeners added to `window` or `document` are unbound when tools unmount.
- [ ] TAKit components unwrap `.el` safely without passing non-Node objects to `appendChild`.

### Gate 5: Security & Subprocess Safety
- [ ] No un-sanitized string concatenation into `evalScript()` or `child_process.exec()`.
- [ ] File paths to binaries (`ffmpeg.exe`, `whisper-cli.exe`) are validated and enclosed in quotes.

### Gate 6: Automated Test Certification
- [ ] All 42 regression tests pass: `node tests/regression.cjs`.
- [ ] Specific feature unit tests pass (`test_hover_*.js`, `test_handwriting_*.js`).

---

## 2. Review Process & Handoff Sign-off

When reviewing another agent's work:
1. Run `git diff` or review the proposed changes line-by-line.
2. Run the test commands locally.
3. If an issue is discovered, write a clear, reproducible failure report specifying file, line number, and the required fix.
4. Record the review summary in `.santype/DEVELOPMENT_LOG.md`.
