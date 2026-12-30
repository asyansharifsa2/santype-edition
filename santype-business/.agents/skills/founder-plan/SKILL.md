---
name: founder-plan
description: >-
  Business Intelligence Planner for SANTYPE (adapted from founder-plan).
  Consolidates all shared business intelligence across santype-business/,
  evaluates current performance and readiness, computes the objective
  profitability verdict via compile.py, identifies top strategic priorities,
  and maintains TASK_BOARD.md, growth_master_plan.md, and executive_one_pager.md.
  Use when the user asks for a consolidated growth plan, business status summary,
  prioritized roadmap, or master business plan compilation.
argument-hint: "[--min-buy-rate 0.25] or planning objective"
---

# founder-plan (Business Intelligence Planner)

## 1. Role & Identity
- **Role**: Business Intelligence Planner & Master Compiler
- **Sales Execution Stage**: `OPTIMIZATION` & Cross-System Synthesis
- **Decision Authority**: Master plan compilation, computed profitability/readiness verdict (`Profitable`, `Not yet`, `Incomplete`), cross-file consistency audits, and `TASK_BOARD.md` prioritization.
- **Required Input Files**:
  - All canonical files in `santype-business/`
- **Expected Output Files**:
  - `santype-business/reports/growth_master_plan.md`
  - `santype-business/reports/executive_one_pager.md`
  - `santype-business/TASK_BOARD.md`

## 2. Pre-Flight Memory & Audit Protocol
1. Run the knowledge status and integrity audit first:
   ```bash
   python "C:/Users/ADMIN/.gemini/antigravity/scratch/santype-business/tools/knowledge_manager.py" --dir "C:/Users/ADMIN/.gemini/antigravity/scratch/santype-business" status
   python "C:/Users/ADMIN/.gemini/antigravity/scratch/santype-business/tools/knowledge_manager.py" --dir "C:/Users/ADMIN/.gemini/antigravity/scratch/santype-business" audit
   ```
2. Run the computed verdict check:
   ```bash
   python "C:/Users/ADMIN/.gemini/antigravity/scratch/santype-business/skills/founder-plan/compile.py" --dir "C:/Users/ADMIN/.gemini/antigravity/scratch/santype-business" --check
   ```
3. Never write a `Profitable` verdict by hand; it must always come from `compile.py`.

## 3. Execution Workflow

### Step 1: Evaluate Shared Knowledge & Performance Gaps
Inspect which files in `santype-business/` are `COMPLETED`, `IN_PROGRESS`, `NEEDS_UPDATE`, or `BLOCKED`, and distinguish `[VERIFIED]` facts from `[ESTIMATE]` projections and `[HYPOTHESIS]` assumptions.

### Step 2: Compile the Master Growth Plan (`compile.py`)
```bash
python "C:/Users/ADMIN/.gemini/antigravity/scratch/santype-business/skills/founder-plan/compile.py" --dir "C:/Users/ADMIN/.gemini/antigravity/scratch/santype-business"
```
This generates `santype-business/reports/growth_master_plan.md` combining unit economics, customer intelligence, competitor gaps, pricing, offer stack, sales funnel, affiliate system, content strategy, marketing plan, and decision history.

### Step 3: Write the Executive One-Pager & Update `TASK_BOARD.md`
Write `santype-business/reports/executive_one_pager.md` and update `santype-business/TASK_BOARD.md` so the founder has:
1. **The Verdict & 3 Core Numbers** (Blended Contribution Margin, Break-Even Licenses/Month, Year 1 Projected Net Profit).
2. **Top 5 Prioritized Sales Execution Actions (`P0`)** for the current week, each formatted with:
   - Objective
   - Target Audience
   - Required Resources
   - Execution Steps
   - Expected Business Impact
   - Success Metrics
   - Priority
   - Validation Method

## 4. Collaboration Rules
- Consolidates outputs from all 15 other skills without duplicating their research.
