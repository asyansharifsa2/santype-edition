# SANTYPE File Ownership & Agent Responsibility Matrix

**Clear Boundary Definitions for Multi-Agent Collaboration**

---

## 1. Domain Ownership Breakdown

To avoid conflicting edits and race conditions, file ownership is allocated according to agent specializations:

| Subsystem / Path | Primary Owner | Secondary Reviewer | Governing Skill |
|---|---|---|---|
| `js/app.js` (UI Shell & Router) | Google Antigravity | OpenAI Codex | `ui-ux-specialist` |
| `js/ui.js` (TAKit Components) | Google Antigravity | OpenAI Codex | `ui-ux-specialist` |
| `css/style.css` (Theming & Layout) | Google Antigravity | OpenAI Codex | `ui-ux-specialist` |
| `js/preview.js` (Canvas Sandboxes) | Google Antigravity | OpenAI Codex | `performance-optimization` |
| `host/host.jsx` (ExtendScript Host) | OpenAI Codex | Google Antigravity | `extendscript-ae-specialist` |
| `host/animcore.js` (TACore Math) | Shared (50/50) | Shared (50/50) | `santype-architect` |
| `host/json2.js` (ES3 JSON) | Read-Only (Vendored) | Read-Only (Vendored) | `extendscript-ae-specialist` |
| `js/bridge.js` (IPC RPC Layer) | Shared | Shared | `cep-specialist` |
| `js/hoverProps.js` (Property Registry) | Shared | Shared | `santype-architect` |
| `js/hoverTextEngine.js` (Hover Engine)| Shared | Shared | `santype-architect` |
| `js/speechToText.js` (Offline AI STT) | OpenAI Codex | Google Antigravity | `security-audit` |
| `CSXS/manifest.xml` (CEP Manifest) | Google Antigravity | OpenAI Codex | `cep-specialist` |
| `scripts/` (Build & Audit Tools) | Shared | Shared | `release-manager` |
| `tests/` (QA & Regression) | Google Antigravity | OpenAI Codex | `testing-qa` |
| `.santype/` (Shared Memory) | Shared | Shared | `documentation-engineering` |

---

## 2. Collaboration Protocol

1. **Non-Overlapping Edits**: When working on a feature, edit only files within your assigned primary ownership domain unless coordinating a cross-cutting change via `.santype/HANDOFF.md`.
2. **Shared File Protocol (`animcore.js`, `bridge.js`)**:
   - Any modification to `host/animcore.js` MUST be accompanied by running `node scripts/sync-core.js` to propagate changes to `host/host.jsx`.
   - Never edit the embedded `TACore` block in `host/host.jsx` manually.
3. **ExtendScript Gatekeeper**: Any change touching `host/*.jsx` or `host/*.js` must be certified by running `node scripts/audit_es3_reserved.js` before handoff.
