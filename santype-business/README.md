# SANTYPE Growth & Sales Intelligence System (`santype-business/`)

**Status**: `COMPLETED`  
**Last Updated**: `2026-11-10`  
**Owner Skill**: `founder-plan`  
**License**: MIT (Adapted from [Jakeschincariol/founder-skill](https://github.com/Jakeschincariol/founder-skill), Copyright (c) 2026 Jake Schincariol)

---

## 1. System Purpose

This directory is the **Persistent Business Knowledge & Sales Execution System** for **SANTYPE** (and future product lines including **SANSHAPE**). It powers a coordinated 16-agent business and growth team inside Google Antigravity dedicated to generating qualified traffic, improving Gumroad conversion rates, recruiting affiliates, and scaling global digital product revenue.

---

## 2. Directory Architecture

```text
santype-business/
├── README.md                        # System guide & quick reference
├── AGENTS.md                        # Central Orchestrator & multi-agent rules
├── GEMINI.md                        # Google Antigravity workspace entry point
├── LICENSE                          # MIT License (original attribution preserved)
├── BUSINESS_CONTEXT.md              # Brand hierarchy, strategy, & onboarding audit
├── PRODUCT_MASTER.md                # Verified SANTYPE v1.1.2 capabilities & 4 ZIP packages
├── BRAND_GUIDELINES.md              # SANTYPE/SANSHAPE naming, voice, & visual tokens
├── CUSTOMER_INTELLIGENCE.md         # 7-segment profitability ranking, personas, objections
├── COMPETITOR_DATABASE.md           # Cited competitor matrix (aescripts, Mister Horse, etc.)
├── PRICING_STRATEGY.md              # 3-tier Good/Better/Best pricing & PPP strategy
├── OFFER_STRATEGY.md                # Value Equation offer stack, bonuses, & risk reversal
├── SALES_FUNNEL.md                  # Awareness-to-Gumroad purchase journeys
├── AFFILIATE_SYSTEM.md              # 30%-40% creator partner system & outreach playbooks
├── CONTENT_STRATEGY.md              # IG/TikTok/YT/Pinterest content pillars & storyboards
├── MARKETING_STRATEGY.md            # Channel prioritization, 10 hooks, & 30-day calendar
├── FINANCIAL_MODEL.md               # Gumroad/Affiliate unit economics & 12-month forecast
├── SALES_PERFORMANCE.md             # Acquisition, Conversion, Revenue, & Growth KPI ledger
├── DECISION_LOG.md                  # Structured decision records with review triggers
├── ASSUMPTIONS.md                   # Business hypotheses & validation status
├── EXPERIMENT_LOG.md                # Pricing, conversion, funnel, & content experiments
├── SOURCE_REGISTRY.md               # Verified URLs & internal codebase citations
├── TASK_BOARD.md                    # Prioritized sales execution roadmap
├── tools/
│   ├── knowledge_manager.py         # Orchestrator router, duplicate guard, & status auditor
│   └── sales_metrics.py             # Funnel, Gumroad fee, & affiliate payout calculator
├── skills/                          # All 16 specialized skills & Python tools
├── .agents/skills/                  # Workspace-level Antigravity skill discovery
├── tests/                           # Automated test suite (unit economics, panel, routing, audit)
├── reports/                         # Compiled master plans & operational SOPs
├── research/                        # Structured JSON/CSV inputs (numbers.json, competitors.csv, panel/)
├── campaigns/                       # Ready-to-deploy Gumroad copy, outreach scripts, & calendars
├── experiments/                     # Experiment run sheets & A/B logs
└── archive/                         # Superseded reports and historical snapshots
```

---

## 3. Core CLI Tools (Standard-Library Python 3.11+)

```powershell
# 1. Check shared knowledge status & evidence counts
python tools/knowledge_manager.py --dir . status

# 2. Route a business objective to the minimal necessary agents (Central Orchestrator)
python tools/knowledge_manager.py --dir . route "Optimize Gumroad pricing and affiliate commission"

# 3. Check duplicate research guard before running new analysis
python tools/knowledge_manager.py --dir . check-duplicate COMPETITOR_DATABASE.md

# 4. Run CFO unit economics & Gumroad/Affiliate margin analysis
python skills/founder-cfo/unit_economics.py research/numbers.json --out FINANCIAL_MODEL.md

# 5. Simulate Acquisition -> Conversion -> Net Revenue funnel
python tools/sales_metrics.py simulate --reach 50000 --ctr 0.025 --page-conv 0.06 --checkout-conv 0.55 --price 49.00

# 6. Compile Master Growth Plan & computed profitability verdict
python skills/founder-plan/compile.py --dir . --check
```
