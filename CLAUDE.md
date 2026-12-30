# SANTYPE EDITION — Universal AI Agent Bootstrap

> **MANDATORY:** Read and follow [AGENTS.md](./AGENTS.md) and [docs/AI_HANDOFF_MASTER.md](./docs/AI_HANDOFF_MASTER.md) as the canonical project rules before making any changes.
> Also read [docs/AI_SESSION_LOG.md](./docs/AI_SESSION_LOG.md), [docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md), and the Mermaid diagrams in [diagrams/](./diagrams/) to get full context and history.

## Quick Rules for Any AI Agent on Any Laptop
1. **Never obfuscate or overwrite source files** (`js/`, `host/`, `index.html`). All obfuscation/packaging goes strictly to `dist/` via `node scripts/harden-release.cjs`.
2. **ExtendScript ES3 only** in `host/host.jsx` and `host/animcore.js`. Always run `node scripts/audit_es3_reserved.js` after editing host code.
3. **Sync & Verify** after code edits:
   - `node tests/regression.cjs` (must pass 49/49)
   - `node scripts/audit_es3_reserved.js` (0 issues)
   - `node scripts/harden-release.cjs` (when building Gumroad release ZIPs for AE & Premiere Pro)
4. **Update History Before Push**: Always append a dated entry to `docs/AI_SESSION_LOG.md` describing what changed, files touched, and test results before `git commit` / `git push`.
