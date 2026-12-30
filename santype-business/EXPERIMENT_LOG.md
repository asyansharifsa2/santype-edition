# SANTYPE Growth & Conversion Experiment Log

**Status**: `COMPLETED`  
**Last Updated**: `2026-11-10`  
**Owner Skill**: `founder-launch`

---

## 1. Active & Planned Validation Experiments

| Exp ID | Owner Skill | Hypothesis Tested | Experiment Design | Success Metric & Pass Threshold | Status | Result / Action |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `EXP-PANEL-01` | `founder-consumer` | Simulated motion designers & hybrid editors will show `>= 35%` buy intent at the $49 Pro price point once shown the 100% Native `.AEP` + 6-in-1 value stack. | Run `panel.py` deterministic 20-buyer quick panel (`--seed 7`) + Van Westendorp sensitivity (`van_westendorp.py`). | Simulated buy rate `>= 35%`; `$49` sits inside `[PMC, PME]` range. | `COMPLETED` | Verified via `panel.py` & `van_westendorp.py` (`research/panel/results.md` & `research/pricing-curve.md`). |
| `EXP-PRICE-01` | `founder-pricing` | Founding Cohort #1 pricing (`$39 Pro / $59 Bundle` via `FOUNDER50`) will accelerate the first 50 sales and establish the optimal tier mix before stepping up to `$49 / $69`. | Cap `FOUNDER50` at 50 uses on Gumroad; compare conversion rate and Revenue Per 1,000 Visitors (`RPV`) against Cohort #2 at full price. | Conversion rate `>= 3.0%`; Tier 2 + Tier 3 share `>= 65%`. | `NOT_STARTED` | Ready to execute upon Gumroad listing publication. |
| `EXP-FUNNEL-01` | `sales-funnel-architect` | Publishing a **$0+ Free Native Starter `.AEP`** on Gumroad alongside the paid listing will unlock Gumroad Discover impressions and convert skeptical motion designers via a 3-email sequence. | Launch `$0+ Starter .AEP` listing linked to a 3-email Gumroad Workflow (`Day 0`, `Day 2`, `Day 5` with `UPGRADE10`). | Free download conversion `>= 15%`; 7-day upgrade rate to paid `>= 8%`. | `NOT_STARTED` | Export sample `.aep` and activate Gumroad Workflow. |
| `EXP-CONTENT-01` | `content-strategist` | Reels leading with **Centerline Handwriting (Pillar 1)** and **Hover Reactive Dock Text (Pillar 2)** will outperform standard text-preset Reels in saves and outbound clicks by `>= 2x`. | Publish the first 4 Hero Reels in `campaigns/content_calendar.md` with distinct comment keywords (`WRITE`, `HOVER`, `OFFLINE`, `TYPE`). | Comment keyword + bio click rate `>= 2.0%` of views. | `NOT_STARTED` | Record 4 Hero Reels using `SANTYPE-RC2` panel. |
| `EXP-AFF-01` | `affiliate-growth-manager` | Value-first 2-step NFR gifting ("Free Pro Bundle, no strings attached") will achieve `>= 25%` creator reply rate and recruit 10+ active 30% affiliates from the first 50 outreaches. | Send 5 personalized DMs/emails per day for 10 days using `campaigns/affiliate_outreach.md`. | `>= 12` replies and `>= 10` activated Gumroad affiliate links. | `NOT_STARTED` | Assemble `SANTYPE-Partner-Kit/` Drive folder first. |
