---
name: testing-qa
description: Quality assurance protocols, regression test suite execution, automated ES3 audits, mathematical parity verification, and DOM mocking. Use when running tests, verifying bug fixes, writing new test cases, or certifying builds for release.
---

# Testing & QA Skill (SANTYPE EDITION)

This skill defines the quality assurance procedures, automated regression testing suite, and compliance verification gates required for all SANTYPE changes.

---

## 1. Automated Quality Gates

Every code modification must pass 4 non-negotiable automated quality gates before certification:

```
[Gate 1: ES3 Audit] -> [Gate 2: Core Sync] -> [Gate 3: Feature Units] -> [Gate 4: 42-Case Regression]
```

### Gate 1: Strict ES3 & Reserved Word Audit
Scans all ExtendScript files (`host/animcore.js`, `host/host.jsx`, `host/json2.js`) for forbidden ES5/ES6 syntax and raw reserved words:
```bash
node scripts/audit_es3_reserved.js
```
- **Threshold**: Must report exactly `0` issues across all files.

### Gate 2: Dual-Engine Math Parity Check
Verifies that `host/animcore.js` and the `TACore` block embedded inside `host/host.jsx` are 100% byte-for-byte identical:
```bash
node scripts/sync-core.js --check
```
- **Threshold**: Must report `[sync-core] OK: 100% identical`.

### Gate 3: Specialized Feature Unit Tests
Executes isolated mathematical and expression generation tests:
```bash
node tests/test_hover_phase1.js
node tests/test_hover_expr.js
node tests/test_hover_phase2a.js
node tests/test_handwriting_phase1.js
```
- **Threshold**: All tests must report `[PASS]` with 0 failures.

### Gate 4: Master Regression Suite (`tests/regression.cjs`)
Runs 42 end-to-end integration tests covering:
- Kinetic presets (Intro/Outro)
- Text Box & Outline auto-sizing
- Offline Whisper speech-to-text
- Premiere Pro MOGRT and SRT generation
- Multi-layer subtitle auto-drafting
- Handwriting skeleton & guided stroke reveals
- Hover reactive text property registry & expressions
```bash
node tests/regression.cjs
```
- **Threshold**: Must report `REGRESSION TEST SUMMARY: 42 passed, 0 failed`.

---

## 2. Headless Browser Verification Protocol

Because SANTYPE runs inside CEF Chromium, verify panel initialization and DOM mounting headlessly:

```javascript
// Test harness script:
const chromePath = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const out = execFileSync(chromePath, [
    '--headless=new',
    '--disable-gpu',
    '--allow-file-access-from-files',
    '--disable-web-security',
    '--dump-dom',
    'file:///C:/path/to/index.html'
]);
```
- Check that `window.__captured_errors` is empty.
- Verify `#page-[tool-id]` contains mounted tool cards with `hasErrorCard === false`.

---

## 3. Writing New Regression Tests

When adding a test to `tests/regression.cjs`:
1. Use `runSyncTest(testId, description, fn)` or `runAsyncTest(testId, description, fn)`.
2. Mock environment dependencies (such as `CSInterface`, `localStorage`, or `bridge`) cleanly in test scope.
3. Assert both positive paths and edge-case boundary conditions (empty text `""`, special characters `\r\n`, missing fonts, extreme scale percentages).
