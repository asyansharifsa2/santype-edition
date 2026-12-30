#!/usr/bin/env python3
"""SANTYPE Persistent Business Knowledge Manager & Central Agent Orchestrator.
Standard library only, no network.

Implements:
1. Central Orchestrator routing (`route "<objective>"`) across the 16 specialized skills
   and the 8-stage Sales Execution Framework.
2. Duplicate Research Prevention (`check-duplicate <file_or_topic> [--max-age-days 30]`).
3. Shared Knowledge Status & Evidence Audit (`status` and `audit`).
4. Structured Decision Logging (`log-decision`) and Source Registry Logging (`log-source`).

Valid Research Statuses:
    NOT_STARTED | IN_PROGRESS | COMPLETED | NEEDS_UPDATE | BLOCKED
"""

import argparse
from datetime import datetime, date
import json
import os
import re
import sys

VALID_STATUSES = {"NOT_STARTED", "IN_PROGRESS", "COMPLETED", "NEEDS_UPDATE", "BLOCKED"}

CANONICAL_FILES = [
    ("README.md", "founder-plan", "System overview and quickstart"),
    ("BUSINESS_CONTEXT.md", "founder-board", "Brand architecture, SANTYPE/SANSHAPE family, strategy"),
    ("PRODUCT_MASTER.md", "founder-board", "Verified product capabilities, editions, readiness"),
    ("BRAND_GUIDELINES.md", "founder-brand", "Positioning, voice, promise, visual tokens"),
    ("CUSTOMER_INTELLIGENCE.md", "founder-consumer", "Segments, personas, objections, willingness to pay"),
    ("COMPETITOR_DATABASE.md", "founder-competitors", "Direct/indirect AE/PPRO competitors, pricing, gaps"),
    ("PRICING_STRATEGY.md", "founder-pricing", "Tiered pricing, PPP, Van Westendorp, Gumroad net margins"),
    ("OFFER_STRATEGY.md", "founder-offer", "Value equation stack, bonuses, risk reversal"),
    ("SALES_FUNNEL.md", "sales-funnel-architect", "Discovery-to-Gumroad conversion journey & page optimization"),
    ("AFFILIATE_SYSTEM.md", "affiliate-growth-manager", "Affiliate personas, commissions, recruitment, outreach"),
    ("CONTENT_STRATEGY.md", "content-strategist", "IG/TikTok/YT/Pinterest content pillars, hooks, demos"),
    ("MARKETING_STRATEGY.md", "founder-marketing", "Channel strategy, 30-day campaign calendar, CAC caps"),
    ("FINANCIAL_MODEL.md", "founder-cfo", "Unit economics, Gumroad/Affiliate fees, break-even, forecast"),
    ("SALES_PERFORMANCE.md", "customer-feedback-analyst", "Acquisition, conversion, revenue, feedback metrics"),
    ("DECISION_LOG.md", "founder-board", "Chronological decision records with evidence and review triggers"),
    ("ASSUMPTIONS.md", "founder-board", "Tracked business assumptions and validation methods"),
    ("EXPERIMENT_LOG.md", "founder-launch", "Conversion, pricing, content, and offer experiments"),
    ("SOURCE_REGISTRY.md", "founder-competitors", "Verified external URLs and internal codebase citations"),
    ("TASK_BOARD.md", "founder-plan", "Prioritized sales execution tasks and owners"),
]

REQUIRED_DIRS = ["reports", "research", "campaigns", "experiments", "archive"]

AGENT_REGISTRY = {
    "founder-board": {
        "role": "CEO & Business Strategist",
        "stage": "PRODUCT POSITIONING",
        "inputs": ["BUSINESS_CONTEXT.md", "PRODUCT_MASTER.md", "DECISION_LOG.md", "ASSUMPTIONS.md"],
        "outputs": ["BUSINESS_CONTEXT.md", "DECISION_LOG.md", "ASSUMPTIONS.md", "reports/board_evaluation.md"],
        "authority": "Strategic prioritization, go/no-go decisions, assumption challenges",
        "keywords": ["strategy", "board", "evaluate", "idea", "priority", "prioritize", "pmf", "product-market fit", "roadmap", "ceo", "vision", "sanshape"],
    },
    "founder-competitors": {
        "role": "Competitor Intelligence",
        "stage": "RESEARCH",
        "inputs": ["PRODUCT_MASTER.md", "COMPETITOR_DATABASE.md", "SOURCE_REGISTRY.md"],
        "outputs": ["COMPETITOR_DATABASE.md", "research/competitors.csv", "SOURCE_REGISTRY.md"],
        "authority": "Competitor feature/price matrix, market gap identification, source verification",
        "keywords": ["competitor", "competitors", "competing", "aescripts", "mister horse", "textevo", "typemonkey", "captioneer", "submachine", "alternative", "market gap", "comparison"],
    },
    "founder-consumer": {
        "role": "Customer Intelligence",
        "stage": "CUSTOMER INSIGHT",
        "inputs": ["CUSTOMER_INTELLIGENCE.md", "COMPETITOR_DATABASE.md", "PRODUCT_MASTER.md"],
        "outputs": ["CUSTOMER_INTELLIGENCE.md", "research/customer.json", "research/pitch.md", "research/panel/results.md"],
        "authority": "Buyer personas, segment ranking, objection mapping, simulated buyer panel",
        "keywords": ["buyer", "buyers", "customer", "customers", "persona", "personas", "segment", "segments", "pain point", "objection", "panel", "simulate", "who buys", "target audience"],
    },
    "founder-pricing": {
        "role": "Pricing Strategist",
        "stage": "OFFER",
        "inputs": ["PRICING_STRATEGY.md", "COMPETITOR_DATABASE.md", "CUSTOMER_INTELLIGENCE.md", "FINANCIAL_MODEL.md"],
        "outputs": ["PRICING_STRATEGY.md", "research/pricing-curve.md", "DECISION_LOG.md"],
        "authority": "Edition tier pricing, bundle pricing, PPP discounts, Van Westendorp sensitivity",
        "keywords": ["price", "pricing", "tier", "tiers", "charge", "cost", "discount", "bundle", "ppp", "willingness to pay", "van westendorp", "how much"],
    },
    "founder-offer": {
        "role": "Offer Architect",
        "stage": "OFFER",
        "inputs": ["OFFER_STRATEGY.md", "PRODUCT_MASTER.md", "CUSTOMER_INTELLIGENCE.md", "PRICING_STRATEGY.md"],
        "outputs": ["OFFER_STRATEGY.md", "research/pitch.md", "EXPERIMENT_LOG.md"],
        "authority": "Offer stack, bonus structure, value perception, ethical urgency",
        "keywords": ["offer", "bonuses", "bonus", "value stack", "guarantee", "package", "value equation", "promotion", "grand slam"],
    },
    "founder-cfo": {
        "role": "CFO & Revenue Analyst",
        "stage": "REVENUE ANALYSIS",
        "inputs": ["FINANCIAL_MODEL.md", "PRICING_STRATEGY.md", "AFFILIATE_SYSTEM.md", "research/numbers.json"],
        "outputs": ["FINANCIAL_MODEL.md", "research/numbers.json", "SOURCE_REGISTRY.md"],
        "authority": "Unit economics, Gumroad/processor fee math, affiliate margin impact, break-even, cash flow",
        "keywords": ["cfo", "margin", "margins", "revenue", "profit", "break-even", "breakeven", "unit economics", "financial", "forecast", "fees", "cash flow", "commission math"],
    },
    "founder-marketing": {
        "role": "Global Marketing Director",
        "stage": "TRAFFIC ACQUISITION",
        "inputs": ["MARKETING_STRATEGY.md", "CUSTOMER_INTELLIGENCE.md", "COMPETITOR_DATABASE.md", "OFFER_STRATEGY.md", "FINANCIAL_MODEL.md"],
        "outputs": ["MARKETING_STRATEGY.md", "campaigns/", "TASK_BOARD.md"],
        "authority": "Global channel allocation, 30-day campaign plans, acquisition strategy, max CAC",
        "keywords": ["marketing", "campaign", "acquisition", "channel", "channels", "traffic", "growth plan", "advertise", "ads", "positioning"],
    },
    "founder-brand": {
        "role": "Brand Strategist",
        "stage": "PRODUCT POSITIONING",
        "inputs": ["BRAND_GUIDELINES.md", "BUSINESS_CONTEXT.md", "PRODUCT_MASTER.md", "COMPETITOR_DATABASE.md"],
        "outputs": ["BRAND_GUIDELINES.md", "DECISION_LOG.md"],
        "authority": "SANTYPE/SANSHAPE brand architecture, naming, voice, tagline, visual consistency",
        "keywords": ["brand", "branding", "name", "naming", "tagline", "voice", "identity", "logo", "visual"],
    },
    "founder-ops": {
        "role": "Sales Operations Manager",
        "stage": "OPTIMIZATION",
        "inputs": ["BUSINESS_CONTEXT.md", "PRODUCT_MASTER.md", "SALES_FUNNEL.md", "AFFILIATE_SYSTEM.md"],
        "outputs": ["TASK_BOARD.md", "reports/sales_ops_sop.md"],
        "authority": "Release/fulfillment workflows, license delivery SOPs, asset organization, operational bottlenecks",
        "keywords": ["operations", "ops", "workflow", "sop", "process", "bottleneck", "fulfillment", "license delivery", "support workflow"],
    },
    "founder-launch": {
        "role": "Product Launch Manager",
        "stage": "TRAFFIC ACQUISITION",
        "inputs": ["PRODUCT_MASTER.md", "OFFER_STRATEGY.md", "PRICING_STRATEGY.md", "MARKETING_STRATEGY.md", "AFFILIATE_SYSTEM.md"],
        "outputs": ["campaigns/launch_plan.md", "EXPERIMENT_LOG.md", "TASK_BOARD.md"],
        "authority": "Pre-launch validation test, launch countdown, launch-day run sheet, 30-day post-launch review",
        "keywords": ["launch", "go live", "release", "countdown", "run sheet", "checklist", "pre-order", "waitlist", "soft launch"],
    },
    "founder-plan": {
        "role": "Business Intelligence Planner",
        "stage": "OPTIMIZATION",
        "inputs": ["BUSINESS_CONTEXT.md", "FINANCIAL_MODEL.md", "CUSTOMER_INTELLIGENCE.md", "TASK_BOARD.md"],
        "outputs": ["reports/growth_master_plan.md", "reports/executive_one_pager.md", "TASK_BOARD.md"],
        "authority": "Master plan compilation, computed profitability verdict, cross-system alignment",
        "keywords": ["business plan", "master plan", "compile", "consolidate", "summary", "one-pager", "verdict"],
    },
    "sales-funnel-architect": {
        "role": "Sales Funnel Architect",
        "stage": "SALES CONVERSION",
        "inputs": ["SALES_FUNNEL.md", "CUSTOMER_INTELLIGENCE.md", "OFFER_STRATEGY.md", "MARKETING_STRATEGY.md"],
        "outputs": ["SALES_FUNNEL.md", "EXPERIMENT_LOG.md", "TASK_BOARD.md"],
        "authority": "Awareness-to-purchase journey, landing page architecture, demo funnel, friction removal, retargeting",
        "keywords": ["funnel", "funnels", "landing page", "journey", "drop-off", "friction", "retargeting", "awareness", "discovery funnel"],
    },
    "affiliate-growth-manager": {
        "role": "Affiliate Growth Manager",
        "stage": "TRAFFIC ACQUISITION",
        "inputs": ["AFFILIATE_SYSTEM.md", "FINANCIAL_MODEL.md", "PRODUCT_MASTER.md", "OFFER_STRATEGY.md"],
        "outputs": ["AFFILIATE_SYSTEM.md", "campaigns/affiliate_outreach.md", "TASK_BOARD.md"],
        "authority": "Affiliate recruitment, partner personas, commission tiers, outreach scripts, promo asset kits",
        "keywords": ["affiliate", "affiliates", "partner", "partners", "creator", "educator", "outreach", "commission", "recruitment", "influencer"],
    },
    "content-strategist": {
        "role": "Content Strategist",
        "stage": "TRAFFIC ACQUISITION",
        "inputs": ["CONTENT_STRATEGY.md", "PRODUCT_MASTER.md", "BRAND_GUIDELINES.md", "CUSTOMER_INTELLIGENCE.md"],
        "outputs": ["CONTENT_STRATEGY.md", "campaigns/content_calendar.md", "TASK_BOARD.md"],
        "authority": "Instagram/TikTok/YouTube/Pinterest content pillars, hooks, before/after reels, tutorial scripts",
        "keywords": ["content", "instagram", "reels", "tiktok", "youtube", "pinterest", "post", "posts", "hook", "hooks", "video", "tutorial", "before and after"],
    },
    "gumroad-conversion-optimizer": {
        "role": "Gumroad Conversion Optimizer",
        "stage": "SALES CONVERSION",
        "inputs": ["SALES_FUNNEL.md", "OFFER_STRATEGY.md", "PRICING_STRATEGY.md", "PRODUCT_MASTER.md"],
        "outputs": ["SALES_FUNNEL.md", "campaigns/gumroad_listing_copy.md", "EXPERIMENT_LOG.md"],
        "authority": "Gumroad product title, copy, thumbnail/GIF stack, variant layout, FAQ, checkout CTA optimization",
        "keywords": ["gumroad", "checkout", "conversion", "listing", "product page", "cta", "faq", "description", "screenshots"],
    },
    "customer-feedback-analyst": {
        "role": "Customer Feedback Analyst",
        "stage": "OPTIMIZATION",
        "inputs": ["CUSTOMER_INTELLIGENCE.md", "SALES_PERFORMANCE.md", "PRODUCT_MASTER.md"],
        "outputs": ["CUSTOMER_INTELLIGENCE.md", "SALES_PERFORMANCE.md", "TASK_BOARD.md"],
        "authority": "Review analysis, support/refund root-cause analysis, Sales Performance tracking, feedback-to-feature translation",
        "keywords": ["feedback", "review", "reviews", "support", "refund", "refunds", "complaint", "feature request", "sales performance", "metrics", "analytics"],
    },
}


def parse_metadata(filepath):
    """Extract Status, Last Updated, and Owner Skill from markdown metadata block."""
    if not os.path.exists(filepath):
        return {"exists": False, "status": "MISSING", "updated": None, "owner": None, "verified_count": 0, "estimate_count": 0, "hypothesis_count": 0}
    with open(filepath, encoding="utf-8") as fh:
        text = fh.read()
    status_m = re.search(r"\*\*Status\*\*:\s*`?([A-Z_]+)`?", text)
    updated_m = re.search(r"\*\*Last Updated\*\*:\s*`?(\d{4}-\d{2}-\d{2})`?", text)
    owner_m = re.search(r"\*\*Owner Skill\*\*:\s*`?([a-z0-9\-]+)`?", text)
    status = status_m.group(1) if status_m else "UNKNOWN"
    updated = updated_m.group(1) if updated_m else None
    owner = owner_m.group(1) if owner_m else None
    verified_count = len(re.findall(r"\[VERIFIED\]", text))
    estimate_count = len(re.findall(r"\[ESTIMATE\]", text))
    hypothesis_count = len(re.findall(r"\[HYPOTHESIS\]", text))
    return {
        "exists": True,
        "status": status,
        "updated": updated,
        "owner": owner,
        "verified_count": verified_count,
        "estimate_count": estimate_count,
        "hypothesis_count": hypothesis_count,
        "lines": len(text.splitlines()),
    }


def check_freshness(meta, max_age_days=30):
    if not meta["exists"] or meta["status"] not in ("COMPLETED", "IN_PROGRESS"):
        return False, "Status is %s" % meta["status"]
    if not meta["updated"]:
        return False, "Missing Last Updated date"
    try:
        dt = datetime.strptime(meta["updated"], "%Y-%m-%d").date()
        age = (date.today() - dt).days
        if age > max_age_days:
            return False, "Outdated (%d days old > %d max)" % (age, max_age_days)
        return True, "Fresh (%s, %d days old)" % (meta["status"], max(0, age))
    except ValueError:
        return False, "Invalid date format: %s" % meta["updated"]


def route_query(query, d):
    """Select the minimal set of specialized agents (1-4 max) for a given objective."""
    q_low = query.lower()
    scores = []
    for skill_id, info in AGENT_REGISTRY.items():
        score = 0
        matched = []
        for kw in info["keywords"]:
            if kw in q_low:
                score += 3 if " " in kw else 2
                matched.append(kw)
        if score > 0:
            scores.append((score, skill_id, matched))
    scores.sort(key=lambda x: (-x[0], x[1]))

    # Apply collaboration rules from Section 7
    selected = [s[1] for s in scores[:3]]
    if not selected:
        selected = ["founder-board", "founder-plan"]

    primary = selected[0]
    supporting = selected[1:]

    # Domain-specific collaboration enrichments (Section 7 rules)
    if primary == "founder-pricing":
        for req in ("founder-cfo", "founder-consumer"):
            if req not in supporting and req != primary:
                supporting.append(req)
    elif primary == "founder-marketing":
        for req in ("content-strategist", "sales-funnel-architect"):
            if req not in supporting and req != primary:
                supporting.append(req)
    elif primary == "gumroad-conversion-optimizer":
        for req in ("founder-offer", "sales-funnel-architect"):
            if req not in supporting and req != primary:
                supporting.append(req)
    elif primary == "affiliate-growth-manager":
        for req in ("founder-cfo", "founder-offer"):
            if req not in supporting and req != primary:
                supporting.append(req)
    elif primary == "founder-competitors":
        supporting = [s for s in supporting if s in ("founder-pricing", "founder-offer")][:1]

    supporting = supporting[:3]
    all_assigned = [primary] + supporting

    # Gather input file statuses to prevent duplicate research
    input_files = []
    seen = set()
    for sk in all_assigned:
        for f in AGENT_REGISTRY[sk]["inputs"]:
            if f not in seen:
                seen.add(f)
                meta = parse_metadata(os.path.join(d, f))
                fresh, reason = check_freshness(meta)
                input_files.append({
                    "file": f,
                    "status": meta["status"],
                    "updated": meta["updated"],
                    "reuse_existing": fresh,
                    "note": "REUSE EXISTING (Do NOT re-analyze from scratch)" if fresh else ("NEEDS ANALYSIS (%s)" % reason),
                })

    return {
        "objective": query,
        "execution_stage": AGENT_REGISTRY[primary]["stage"],
        "primary_agent": {
            "skill": primary,
            "role": AGENT_REGISTRY[primary]["role"],
            "authority": AGENT_REGISTRY[primary]["authority"],
            "outputs": AGENT_REGISTRY[primary]["outputs"],
        },
        "supporting_agents": [
            {
                "skill": s,
                "role": AGENT_REGISTRY[s]["role"],
                "authority": AGENT_REGISTRY[s]["authority"],
            }
            for s in supporting
        ],
        "inactive_agents_count": len(AGENT_REGISTRY) - len(all_assigned),
        "shared_knowledge_check": input_files,
    }


def cmd_status(d, as_json=False):
    rows = []
    for fname, owner, desc in CANONICAL_FILES:
        meta = parse_metadata(os.path.join(d, fname))
        fresh, reason = check_freshness(meta)
        rows.append({
            "file": fname,
            "owner": owner,
            "status": meta["status"],
            "updated": meta["updated"] or "n/a",
            "fresh": fresh,
            "verified_tags": meta["verified_count"],
            "estimate_tags": meta["estimate_count"],
            "hypothesis_tags": meta["hypothesis_count"],
            "description": desc,
        })
    if as_json:
        print(json.dumps(rows, indent=1))
        return 0
    print("# SANTYPE Shared Business Knowledge Status (%s)" % d)
    print("")
    print("| File | Status | Last Updated | Owner Skill | Evidence Tags (V/E/H) |")
    print("| --- | --- | --- | --- | --- |")
    for r in rows:
        print("| `%s` | `%s` | %s | `%s` | %dV / %dE / %dH |" % (
            r["file"], r["status"], r["updated"], r["owner"],
            r["verified_tags"], r["estimate_tags"], r["hypothesis_tags"]))
    return 0


def cmd_audit(d):
    problems = []
    for sub in REQUIRED_DIRS:
        if not os.path.isdir(os.path.join(d, sub)):
            problems.append("Missing required directory: %s/" % sub)
    for fname, _, _ in CANONICAL_FILES:
        fp = os.path.join(d, fname)
        meta = parse_metadata(fp)
        if not meta["exists"]:
            problems.append("Missing canonical file: %s" % fname)
            continue
        if fname != "README.md" and meta["status"] not in VALID_STATUSES:
            problems.append("%s has invalid Status %r (expected one of %s)" % (
                fname, meta["status"], ", ".join(sorted(VALID_STATUSES))))
        if fname != "README.md" and not meta["updated"]:
            problems.append("%s is missing **Last Updated** metadata" % fname)
    if problems:
        for p in problems:
            print("AUDIT FAIL: %s" % p, file=sys.stderr)
        return 1
    print("AUDIT PASS: All %d canonical files and %d subdirectories verified in %s." % (
        len(CANONICAL_FILES), len(REQUIRED_DIRS), d))
    return 0


def cmd_check_duplicate(d, target, max_age_days=30):
    fp = os.path.join(d, target) if not os.path.isabs(target) else target
    if not fp.endswith(".md") and not os.path.exists(fp):
        # Try matching canonical file by substring
        matches = [f for f, _, _ in CANONICAL_FILES if target.upper() in f.upper()]
        if matches:
            fp = os.path.join(d, matches[0])
    meta = parse_metadata(fp)
    fresh, reason = check_freshness(meta, max_age_days=max_age_days)
    if fresh:
        print("DUPLICATE GUARD [REUSE]: %s is already %s (%s). Read existing findings; do NOT repeat baseline analysis." % (
            os.path.basename(fp), meta["status"], reason))
        return 0
    print("DUPLICATE GUARD [PROCEED]: %s requires analysis or update (%s)." % (
        os.path.basename(fp), reason))
    return 1


def cmd_log_decision(d, args):
    fp = os.path.join(d, "DECISION_LOG.md")
    if not os.path.exists(fp):
        print("error: %s does not exist" % fp, file=sys.stderr)
        return 2
    today = args.date or date.today().isoformat()
    entry = (
        "\n### [%s] %s\n"
        "- **Decision**: %s\n"
        "- **Reason**: %s\n"
        "- **Supporting Evidence**: %s\n"
        "- **Expected Outcome**: %s\n"
        "- **Risks**: %s\n"
        "- **Date**: `%s`\n"
        "- **Review Condition**: %s\n"
    ) % (today, args.title, args.decision, args.reason, args.evidence, args.outcome, args.risks, today, args.review)
    with open(fp, "a", encoding="utf-8") as fh:
        fh.write(entry)
    print("logged decision '%s' to %s" % (args.title, fp))
    return 0


def cmd_log_source(d, args):
    fp = os.path.join(d, "SOURCE_REGISTRY.md")
    if not os.path.exists(fp):
        print("error: %s does not exist" % fp, file=sys.stderr)
        return 2
    today = args.date or date.today().isoformat()
    row = "| `%s` | %s | %s | %s | %s | `%s` |\n" % (
        args.id, args.category, args.title, args.url, args.fact, today
    )
    with open(fp, "a", encoding="utf-8") as fh:
        fh.write(row)
    print("logged source '%s' to %s" % (args.id, fp))
    return 0


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__.split("\n\n")[0])
    ap.add_argument("--dir", default="santype-business", help="path to santype-business directory")
    sub = ap.add_subparsers(dest="cmd", required=True)

    st = sub.add_parser("status", help="display status of all shared knowledge files")
    st.add_argument("--json", action="store_true")

    sub.add_parser("audit", help="verify all canonical files, directories, statuses, and evidence tags")

    rt = sub.add_parser("route", help="route a user objective to the minimal necessary agents")
    rt.add_argument("objective", help="the user question or business task")
    rt.add_argument("--json", action="store_true")

    cd = sub.add_parser("check-duplicate", help="check if valid research already exists before running analysis")
    cd.add_argument("target", help="file name or topic keyword (e.g. COMPETITOR_DATABASE.md)")
    cd.add_argument("--max-age-days", type=int, default=30)

    ld = sub.add_parser("log-decision", help="record a structured decision in DECISION_LOG.md")
    ld.add_argument("--title", required=True)
    ld.add_argument("--decision", required=True)
    ld.add_argument("--reason", required=True)
    ld.add_argument("--evidence", required=True)
    ld.add_argument("--outcome", required=True)
    ld.add_argument("--risks", required=True)
    ld.add_argument("--review", required=True)
    ld.add_argument("--date")

    ls = sub.add_parser("log-source", help="record a verified source in SOURCE_REGISTRY.md")
    ls.add_argument("--id", required=True)
    ls.add_argument("--category", required=True)
    ls.add_argument("--title", required=True)
    ls.add_argument("--url", required=True)
    ls.add_argument("--fact", required=True)
    ls.add_argument("--date")

    a = ap.parse_args(argv)
    
    # Auto-resolve directory only if default path ('santype-business') isn't found in current working directory
    d = a.dir
    if d == "santype-business" and not os.path.exists("santype-business"):
        if os.path.exists("BUSINESS_CONTEXT.md"):
            d = "."
        else:
            script_parent = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
            if os.path.exists(os.path.join(script_parent, "BUSINESS_CONTEXT.md")):
                d = script_parent
    a.dir = d

    if a.cmd == "status":
        return cmd_status(a.dir, as_json=a.json)
    if a.cmd == "audit":
        return cmd_audit(a.dir)
    if a.cmd == "route":
        plan = route_query(a.objective, a.dir)
        if a.json:
            print(json.dumps(plan, indent=1))
        else:
            print("# Orchestrator Routing Plan")
            print("- **Objective**: %s" % plan["objective"])
            print("- **Sales Execution Stage**: `%s`" % plan["execution_stage"])
            print("- **Primary Lead Agent**: `%s` (%s)" % (plan["primary_agent"]["skill"], plan["primary_agent"]["role"]))
            if plan["supporting_agents"]:
                print("- **Supporting Agents**: %s" % ", ".join("`%s` (%s)" % (s["skill"], s["role"]) for s in plan["supporting_agents"]))
            else:
                print("- **Supporting Agents**: None required (single-specialist task)")
            print("- **Agents Kept Inactive**: %d of 16 (prevents unnecessary parallel analysis)" % plan["inactive_agents_count"])
            print("\n## Shared Memory Pre-Flight Check")
            for f in plan["shared_knowledge_check"]:
                print("- `%s` [%s, updated %s]: %s" % (f["file"], f["status"], f["updated"] or "n/a", f["note"]))
        return 0
    if a.cmd == "check-duplicate":
        return cmd_check_duplicate(a.dir, a.target, max_age_days=a.max_age_days)
    if a.cmd == "log-decision":
        return cmd_log_decision(a.dir, a)
    if a.cmd == "log-source":
        return cmd_log_source(a.dir, a)
    return 0


if __name__ == "__main__":
    sys.exit(main())
