---
name: documentation-engineering
description: Standards for maintaining shared project memory, Architectural Decision Records (ADRs), task boards, bug matrices, and technical documentation in SANTYPE. Use when creating or updating .santype/ memory files, documenting architectural decisions, or updating user guides.
---

# Documentation Engineering Skill (SANTYPE EDITION)

This skill governs the structure, maintenance standards, and synchronization rules for project memory, technical references, and architectural records in SANTYPE.

---

## 1. Shared Project Memory Architecture (`.santype/`)

All cross-agent project memory is maintained in the canonical `.santype/` directory at the repository root:

```
.santype/
├── PROJECT_CONTEXT.md      # Current product version, system capabilities, host requirements
├── ARCHITECTURE.md         # Subsystem topology, data flow, dual-engine expression model
├── TASK_BOARD.md           # Kanban task board (Backlog, In Progress, Review, Completed)
├── DEVELOPMENT_LOG.md      # Chronological timeline of technical achievements and updates
├── DECISIONS.md            # Architectural Decision Records (ADRs)
├── BUG_TRACKER.md          # Active defects, triage status, reproduction steps, resolutions
├── HANDOFF.md              # Live handoff status between Google Antigravity & OpenAI Codex
├── FILE_OWNERSHIP.md       # Directory layout and agent responsibility matrix
├── TEST_MATRIX.md          # Master regression test cases and quality gate checklist
└── references/             # Adobe CEP, ExtendScript, and After Effects reference sheets
```

---

## 2. Architectural Decision Records (ADRs) in `DECISIONS.md`

Every non-trivial architectural choice, library selection, or structural constraint must be recorded using the lightweight MADR (Markdown Architectural Decision Record) format:

### Structure:
```markdown
## ADR-XXX: [Short Title]
- **Date**: YYYY-MM-DD
- **Status**: [Proposed | Accepted | Superseded | Deprecated]
- **Context**: What problem are we solving? What are the host constraints?
- **Decision**: What did we decide to do?
- **Consequences**:
  - Positive impacts (e.g., zero circular dependency, 60 FPS panel performance).
  - Trade-offs or negative impacts (e.g., pre-baking requires re-bake on text edit).
```

---

## 3. Documentation Integrity Rules

1. **Code-First Truth**: Documentation must reflect the actual verified state of the codebase. Never document a feature or capability as working before its tests pass.
2. **Preserve Existing Comments**: Retain all existing code comments, docstrings, and license headers unless explicitly requested by the user.
3. **No Redundant Bloat**: Keep summaries concise and actionable. Prefer structured tables and lists over lengthy narrative prose.
4. **Clickable Relative Links**: When referencing project files, use markdown links with exact relative paths (e.g., `[host/host.jsx](host/host.jsx)`).
