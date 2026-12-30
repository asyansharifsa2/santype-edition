#!/usr/bin/env python3
"""Compiles the business intelligence plan for founder-plan (SANTYPE Adaptation).
Standard library only, no network.

Supports both the SANTYPE persistent knowledge directory (santype-business/) and
the legacy founder/ directory format so all original unit tests and new SANTYPE
workflows pass seamlessly.

    python compile.py --dir santype-business
    python compile.py --dir santype-business --check
"""

import argparse
import importlib.util
import json
import math
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))

LEGACY_SECTIONS = [
    ("summary.md", "Summary", "founder-plan"),
    ("board.md", "What the board said", "founder-board"),
    ("competitors.md", "The competition", "founder-competitors"),
    ("panel/results.md", "The buyer panel", "founder-consumer"),
    ("pricing.md", "Pricing", "founder-pricing"),
    ("offer.md", "The offer", "founder-offer"),
    ("cfo.md", "The numbers", "founder-cfo"),
    ("marketing.md", "Marketing", "founder-marketing"),
    ("brand.md", "Brand", "founder-brand"),
    ("ops.md", "Operations", "founder-ops"),
    ("launch.md", "Launch plan", "founder-launch"),
]

SANTYPE_SECTIONS = [
    ("BUSINESS_CONTEXT.md", "Business Context", "founder-board"),
    ("PRODUCT_MASTER.md", "Product Capabilities & Readiness", "founder-board"),
    ("BRAND_GUIDELINES.md", "Brand Strategy & Guidelines", "founder-brand"),
    ("CUSTOMER_INTELLIGENCE.md", "Customer Intelligence & Segments", "founder-consumer"),
    ("COMPETITOR_DATABASE.md", "Competitor Intelligence & Market Gaps", "founder-competitors"),
    ("PRICING_STRATEGY.md", "Pricing & Tier Strategy", "founder-pricing"),
    ("OFFER_STRATEGY.md", "Offer Architecture", "founder-offer"),
    ("SALES_FUNNEL.md", "Sales Funnel & Gumroad Conversion", "sales-funnel-architect"),
    ("AFFILIATE_SYSTEM.md", "Affiliate Growth System", "affiliate-growth-manager"),
    ("CONTENT_STRATEGY.md", "Content Strategy", "content-strategist"),
    ("MARKETING_STRATEGY.md", "Global Marketing Strategy", "founder-marketing"),
    ("FINANCIAL_MODEL.md", "Financial Model & Unit Economics", "founder-cfo"),
    ("SALES_PERFORMANCE.md", "Sales Performance & Metrics", "customer-feedback-analyst"),
    ("DECISION_LOG.md", "Strategic Decision Log", "founder-board"),
    ("TASK_BOARD.md", "Prioritized Growth Task Board", "founder-plan"),
]


def _load_unit_economics():
    path = os.path.join(HERE, "..", "founder-cfo", "unit_economics.py")
    spec = importlib.util.spec_from_file_location("founder_unit_economics", path)
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


def _read(path):
    try:
        with open(path, encoding="utf-8") as fh:
            return fh.read().strip()
    except FileNotFoundError:
        return None


def _strip_h1(text):
    lines = text.splitlines()
    if lines and lines[0].startswith("# "):
        lines = lines[1:]
    return "\n".join(("#" + l) if l.startswith("#") else l for l in lines).strip()


def _is_santype_dir(d):
    return os.path.exists(os.path.join(d, "BUSINESS_CONTEXT.md")) or os.path.exists(os.path.join(d, "PRODUCT_MASTER.md"))


def verdict(d, min_buy_rate=0.25):
    """Return (verdict, checks, numbers, panel). checks = [(ok, text)]."""
    checks = []
    numbers = panel = None
    num_path = os.path.join(d, "numbers.json")
    if not os.path.exists(num_path):
        num_path = os.path.join(d, "research", "numbers.json")
    raw = _read(num_path)
    if raw:
        ue = _load_unit_economics()
        numbers = ue.analyse(json.loads(raw))
        u = numbers["unit"]
        c = numbers["contribution"]
        checks.append((c > 0, "Each %s earns $%.2f before fixed costs (%.0f%% contribution)." % (u, c, numbers["contribution_pct"] * 100)
                       if c > 0 else "Each %s LOSES $%.2f before fixed costs." % (u, -c)))
        y = numbers["year1_profit"]
        checks.append((y > 0, "Year 1 operating profit: $%s." % "{:,.0f}".format(y) if y > 0
                       else "Year 1 operating LOSS: $%s." % "{:,.0f}".format(-y)))
        be, cap = numbers["breakeven_per_day"], numbers["capacity_per_day"]
        if cap is not None:
            fits = not math.isinf(be) and be <= float(cap)
            checks.append((fits, "Break-even is %s %ss a day against a capacity of %s." % (
                "never reached" if math.isinf(be) else "{:,.0f}".format(math.ceil(be)), u, cap)))

    panel_path = os.path.join(d, "panel", "results.json")
    if not os.path.exists(panel_path):
        panel_path = os.path.join(d, "research", "panel", "results.json")
    raw = _read(panel_path)
    if raw:
        panel = json.loads(raw)
        r = panel["buy_rate"]
        checks.append((r >= min_buy_rate, "%d of %d simulated buyers buy (%.0f%%, the bar is %.0f%%)." % (
            panel["buys"], panel["answered"], r * 100, min_buy_rate * 100)))
    if numbers is None:
        v = "Incomplete"
    elif all(ok for ok, _ in checks):
        v = "Profitable"
    else:
        v = "Not yet"
    return v, checks, numbers, panel


def compile_plan(d, min_buy_rate=0.25):
    is_st = _is_santype_dir(d)
    idea = _read(os.path.join(d, "idea.md"))
    name = None
    if idea:
        first = idea.splitlines()[0]
        name = first[2:].strip() if first.startswith("# ") else None
    elif is_st:
        name = "SANTYPE Growth & Sales Intelligence"
    v, checks, numbers, panel = verdict(d, min_buy_rate)
    title = name or (numbers["business"] if numbers and numbers.get("business") else "Your business")
    L = ["# %s · Business plan" % title, ""]
    L.append("**Verdict: %s**" % v)
    L.append("")
    for ok, text in checks:
        L.append("- %s %s" % ("✓" if ok else "✗", text))
    if v == "Incomplete":
        L.append("- No numbers yet. Run /founder-cfo, then compile again.")
    L.append("")
    if numbers:
        be = numbers["breakeven_per_day"]
        L += [
            "| key number | |",
            "| --- | ---: |",
            "| Price | $%.2f a %s |" % (numbers["price"], numbers["unit"]),
            "| Profit margin at plan | %.0f%% per %s |" % (numbers["margin_at_plan"] * 100, numbers["unit"]),
            "| Break-even | %s %ss a day |" % ("never" if math.isinf(be) else "{:,.0f}".format(math.ceil(be)), numbers["unit"]),
            "| Year 1 operating profit | $%s |" % "{:,.0f}".format(numbers["year1_profit"]),
            "| Startup spend | $%s |" % "{:,.0f}".format(numbers["startup"]),
            "| Cash needed before it pays for itself | $%s |" % "{:,.0f}".format(numbers["cash_needed"]),
            "| Startup money earned back | %s |" % ("month %d" % numbers["payback_month"] if numbers["payback_month"] else "not in year 1"),
        ]
        if panel:
            L.append("| Buyer panel | %d buy · %d pass |" % (panel["buys"], panel["passes"]))
        L.append("")
    if idea:
        L += ["## The idea", "", _strip_h1(idea), ""]
    sections = SANTYPE_SECTIONS if is_st else LEGACY_SECTIONS
    missing = []
    for fname, heading, skill in sections:
        text = _read(os.path.join(d, fname))
        if text:
            L += ["## %s" % heading, "", _strip_h1(text), ""]
        else:
            missing.append((heading, skill))
    if missing:
        L += ["## Not done yet", ""]
        for heading, skill in missing:
            L.append("- %s: run /%s" % (heading, skill))
        L.append("")
    L.append("_The panel is simulated buyers and the numbers are projections from your inputs. Confirm demand with real"
             " customers and costs with real quotes before you spend. Not financial, legal or tax advice._")
    return v, "\n".join(L) + "\n"


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__.split("\n\n")[0])
    ap.add_argument("--dir", default="santype-business")
    ap.add_argument("--min-buy-rate", type=float, default=0.25)
    ap.add_argument("--check", action="store_true", help="print the verdict only; exit 0 if Profitable")
    ap.add_argument("--out", help="default: <dir>/reports/growth_master_plan.md or <dir>/business-plan.md")
    a = ap.parse_args(argv)
    if not os.path.isdir(a.dir):
        print("error: no %s/ folder here. Run the other founder skills first." % a.dir, file=sys.stderr)
        return 2
    v, text = compile_plan(a.dir, a.min_buy_rate)
    if a.check:
        _, checks, _, _ = verdict(a.dir, a.min_buy_rate)
        print("Verdict: %s" % v)
        for ok, t in checks:
            print("  %s %s" % ("✓" if ok else "✗", t))
        return 0 if v == "Profitable" else 1
    if a.out:
        out = a.out
    elif _is_santype_dir(a.dir):
        os.makedirs(os.path.join(a.dir, "reports"), exist_ok=True)
        out = os.path.join(a.dir, "reports", "growth_master_plan.md")
    else:
        out = os.path.join(a.dir, "business-plan.md")
    with open(out, "w", encoding="utf-8") as fh:
        fh.write(text)
    print("Verdict: %s. Wrote %s" % (v, out))
    return 0


if __name__ == "__main__":
    sys.exit(main())
