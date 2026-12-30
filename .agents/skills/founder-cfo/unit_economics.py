#!/usr/bin/env python3
"""Unit economics for founder-cfo (SANTYPE Growth & Sales Intelligence Adaptation).
Standard library only, no network.

Supports both standard unit economics and digital product / Gumroad / Affiliate
channel modeling (Direct Gumroad 10%+$0.50 + processing, Gumroad Discover 30%,
Affiliate commission structures, multi-tier product ladders, and refund rates).

    python unit_economics.py santype-business/research/numbers.json
    python unit_economics.py santype-business/research/numbers.json --out santype-business/FINANCIAL_MODEL.md
    python unit_economics.py santype-business/research/numbers.json --json
    python unit_economics.py santype-business/research/numbers.json --price 49.00 --volume 0.8
"""

import argparse
import json
import math
import sys


class NumbersError(Exception):
    pass


def _money(v):
    sign = "-" if v < 0 else ""
    return "%s$%s" % (sign, "{:,.2f}".format(abs(v)))


def _whole(v):
    sign = "-" if v < 0 else ""
    return "%s$%s" % (sign, "{:,.0f}".format(abs(round(v))))


def _sum(items, field):
    total = 0.0
    for i, it in enumerate(items or []):
        if not isinstance(it, dict) or "cost" not in it:
            raise NumbersError("%s[%d] needs a 'cost'" % (field, i))
        try:
            total += float(it["cost"])
        except (TypeError, ValueError):
            raise NumbersError("%s[%d].cost is not a number: %r" % (field, i, it["cost"]))
    return total


def load(path):
    try:
        with open(path, encoding="utf-8") as fh:
            return json.load(fh)
    except FileNotFoundError:
        raise NumbersError("no such file: %s" % path)
    except json.JSONDecodeError as e:
        raise NumbersError("%s is not valid JSON: %s" % (path, e))


def analyse_channels(p, spec):
    """Compute per-channel unit economics when digital_channels config is present."""
    cfg = spec.get("digital_channels")
    if not cfg:
        return None
    gumroad_pct = float(cfg.get("gumroad_direct_pct", 0.10))
    gumroad_fixed = float(cfg.get("gumroad_direct_fixed", 0.50))
    proc_pct = float(cfg.get("processor_pct", 0.029))
    proc_fixed = float(cfg.get("processor_fixed", 0.30))
    discover_pct = float(cfg.get("gumroad_discover_pct", 0.30))
    aff_pct = float(cfg.get("affiliate_commission_pct", 0.30))
    aff_basis = cfg.get("affiliate_basis", "net")  # "net" (after Gumroad fee) or "gross"
    refund_pct = float(cfg.get("refund_rate_pct", 0.03))

    direct_fee = (p * gumroad_pct + gumroad_fixed) + (p * proc_pct + proc_fixed)
    direct_net = p - direct_fee

    discover_fee = p * discover_pct
    discover_net = p - discover_fee

    if aff_basis == "gross":
        aff_comm = p * aff_pct
    else:
        aff_comm = max(0.0, direct_net * aff_pct)
    aff_net = direct_net - aff_comm

    mix = cfg.get("channel_mix", {"direct": 0.50, "affiliate": 0.35, "discover": 0.15})
    s_dir = float(mix.get("direct", 0.50))
    s_aff = float(mix.get("affiliate", 0.35))
    s_dis = float(mix.get("discover", 0.15))
    total_s = (s_dir + s_aff + s_dis) or 1.0
    s_dir, s_aff, s_dis = s_dir / total_s, s_aff / total_s, s_dis / total_s

    blended_before_refund = (s_dir * direct_net) + (s_aff * aff_net) + (s_dis * discover_net)
    blended_net = blended_before_refund * (1.0 - refund_pct)

    return {
        "direct": {"price": p, "fee": direct_fee, "net": direct_net, "margin_pct": direct_net / p, "share": s_dir},
        "affiliate": {
            "price": p,
            "platform_fee": direct_fee,
            "commission_pct": aff_pct,
            "commission_basis": aff_basis,
            "commission": aff_comm,
            "net": aff_net,
            "margin_pct": aff_net / p,
            "share": s_aff,
        },
        "discover": {"price": p, "fee": discover_fee, "net": discover_net, "margin_pct": discover_net / p, "share": s_dis},
        "refund_rate_pct": refund_pct,
        "blended_net_per_sale": blended_net,
        "blended_effective_fee": p - blended_net,
        "blended_margin_pct": blended_net / p,
    }


def analyse_tiers(spec):
    """Compute per-tier pricing and blended AOV if tiers are defined."""
    tiers = spec.get("tiers")
    if not tiers:
        return None
    out = []
    weighted_price = 0.0
    total_share = sum(float(t.get("share", 0)) for t in tiers) or 1.0
    for t in tiers:
        tp = float(t["price"])
        sh = float(t.get("share", 0)) / total_share
        ch = analyse_channels(tp, spec)
        net = ch["blended_net_per_sale"] if ch else tp
        weighted_price += tp * sh
        out.append({
            "name": t.get("name", "Tier"),
            "price": tp,
            "share": sh,
            "blended_net": net,
            "notes": t.get("notes", ""),
        })
    return {"tiers": out, "blended_aov": weighted_price}


def analyse(spec, price=None, volume=1.0):
    """Return a dict of every number in the report. Pure function, easy to test."""
    if "price" not in spec and price is None:
        raise NumbersError("'price' is missing")
    p = float(price if price is not None else spec["price"])
    if p <= 0:
        raise NumbersError("price must be above zero")
    days = float(spec.get("days_per_month", 30))
    var = _sum(spec.get("variable"), "variable")
    fixed = _sum(spec.get("fixed_monthly"), "fixed_monthly")
    startup = _sum(spec.get("startup"), "startup")

    if "plan_per_day" not in spec and "ramp_per_day" not in spec:
        raise NumbersError("give 'plan_per_day' or 'ramp_per_day' (12 numbers)")
    plan = float(spec.get("plan_per_day", 0)) * volume
    ramp = spec.get("ramp_per_day")
    if ramp is None:
        ramp = [plan] * 12
    else:
        if len(ramp) != 12:
            raise NumbersError("'ramp_per_day' needs 12 numbers, one per month (got %d)" % len(ramp))
        ramp = [float(v) * volume for v in ramp]
    if not plan:
        plan = ramp[-1]

    contribution = p - var
    contribution_pct = contribution / p
    breakeven_day = math.inf if contribution <= 0 else fixed / (contribution * days)
    plan_units_month = plan * days
    margin_at_plan = (contribution - (fixed / plan_units_month if plan_units_month else math.inf)) / p

    months = []
    cumulative = -startup
    payback_month = None
    for m, per_day in enumerate(ramp, start=1):
        units = per_day * days
        revenue = units * p
        variable_cost = units * var
        profit = revenue - variable_cost - fixed
        cumulative += profit
        if payback_month is None and cumulative >= 0:
            payback_month = m
        months.append({
            "month": m,
            "per_day": per_day,
            "units": units,
            "revenue": revenue,
            "variable": variable_cost,
            "fixed": fixed,
            "profit": profit,
            "cumulative": cumulative,
        })
    year_profit = sum(m["profit"] for m in months)
    year_revenue = sum(m["revenue"] for m in months)
    lowest = min([-startup] + [m["cumulative"] for m in months])
    cash_needed = -lowest

    capacity = spec.get("capacity_per_day")
    flags = []
    if contribution <= 0:
        flags.append("Each unit loses money before rent and salaries: the price is below the variable cost.")
    if capacity is not None and breakeven_day > float(capacity):
        flags.append("Break-even needs %.0f %ss a day but capacity is %s." % (breakeven_day, spec.get("unit", "unit"), capacity))
    if capacity is not None and plan > float(capacity):
        flags.append("The plan (%.0f a day) is above capacity (%s)." % (plan, capacity))
    if year_profit < 0:
        flags.append("Year 1 loses money on operations (%s)." % _whole(year_profit))
    if payback_month is None:
        flags.append("The startup spend is not earned back within year 1.")

    channels = analyse_channels(p, spec)
    tier_summary = analyse_tiers(spec)

    return {
        "business": spec.get("business", ""),
        "unit": spec.get("unit", "unit"),
        "data_status": spec.get("data_status", "ESTIMATE"),
        "price": p,
        "variable_per_unit": var,
        "contribution": contribution,
        "contribution_pct": contribution_pct,
        "fixed_monthly": fixed,
        "startup": startup,
        "plan_per_day": plan,
        "margin_at_plan": margin_at_plan,
        "breakeven_per_day": breakeven_day,
        "capacity_per_day": capacity,
        "year1_revenue": year_revenue,
        "year1_profit": year_profit,
        "year1_after_startup": year_profit - startup,
        "payback_month": payback_month,
        "cash_needed": cash_needed,
        "months": months,
        "flags": flags,
        "variable_items": spec.get("variable", []),
        "fixed_items": spec.get("fixed_monthly", []),
        "startup_items": spec.get("startup", []),
        "channels": channels,
        "tier_summary": tier_summary,
    }


def sensitivity(spec):
    """The three what-ifs every plan should survive."""
    base = analyse(spec)
    rows = [("Base plan", base)]
    rows.append(("Price -10%", analyse(spec, price=base["price"] * 0.9)))
    rows.append(("Volume -20%", analyse(spec, volume=0.8)))
    worse = json.loads(json.dumps(spec))
    for it in worse.get("variable", []):
        it["cost"] = float(it["cost"]) * 1.15
    rows.append(("Unit costs +15%", analyse(worse)))
    return rows


def report(spec, a):
    u = a["unit"]
    L = []
    L.append("# Unit economics: %s" % (a["business"] or "your business"))
    L.append("")
    L.append("Every number below comes from the input file. Nothing is looked up or guessed.")
    if a.get("data_status"):
        L.append("Data classification: **[%s]**" % a["data_status"])
    L.append("")
    L.append("## One %s" % u)
    L.append("")
    L.append("| line | per %s |" % u)
    L.append("| --- | ---: |")
    L.append("| Price | %s |" % _money(a["price"]))
    for it in a["variable_items"]:
        L.append("| %s | -%s |" % (it.get("label", "cost"), _money(float(it["cost"]))))
    L.append("| **Contribution** (what each %s leaves to pay the fixed costs) | **%s** (%.0f%%) |"
             % (u, _money(a["contribution"]), a["contribution_pct"] * 100))
    L.append("")

    if a.get("channels"):
        ch = a["channels"]
        L.append("## Channel & Affiliate Margin Breakdown (Gumroad Model)")
        L.append("")
        L.append("| Acquisition Channel | Traffic Mix | Platform & Processor Fee | Affiliate Commission | Net Take-Home | Net Margin |")
        L.append("| --- | ---: | ---: | ---: | ---: | ---: |")
        d = ch["direct"]
        L.append("| Direct (IG / YouTube / Direct Link) | %.0f%% | -%s | $0.00 | **%s** | %.0f%% |" % (
            d["share"] * 100, _money(d["fee"]), _money(d["net"]), d["margin_pct"] * 100))
        af = ch["affiliate"]
        L.append("| Affiliate Partner (%.0f%% of %s) | %.0f%% | -%s | -%s | **%s** | %.0f%% |" % (
            af["commission_pct"] * 100, af["commission_basis"], af["share"] * 100,
            _money(af["platform_fee"]), _money(af["commission"]), _money(af["net"]), af["margin_pct"] * 100))
        ds = ch["discover"]
        L.append("| Gumroad Discover (30%% all-in) | %.0f%% | -%s | $0.00 | **%s** | %.0f%% |" % (
            ds["share"] * 100, _money(ds["fee"]), _money(ds["net"]), ds["margin_pct"] * 100))
        L.append("")
        L.append("- **Blended Net Take-Home (after %.1f%% refund allowance): %s per %s (%.0f%% net margin).**" % (
            ch["refund_rate_pct"] * 100, _money(ch["blended_net_per_sale"]), u, ch["blended_margin_pct"] * 100))
        L.append("")

    if a.get("tier_summary"):
        ts = a["tier_summary"]
        L.append("## Product Edition Tier Ladder")
        L.append("")
        L.append("| Edition / Tier | Price | Expected Mix | Blended Net Take-Home | Positioning Note |")
        L.append("| --- | ---: | ---: | ---: | --- |")
        for t in ts["tiers"]:
            L.append("| %s | %s | %.0f%% | %s | %s |" % (
                t["name"], _money(t["price"]), t["share"] * 100, _money(t["blended_net"]), t["notes"]))
        L.append("")
        L.append("- **Blended Average Order Value (AOV): %s**" % _money(ts["blended_aov"]))
        L.append("")

    L.append("## The margin that matters")
    L.append("")
    L.append("Fixed costs: %s a month (%s)." % (_whole(a["fixed_monthly"]), ", ".join(
        "%s %s" % (it.get("label", "cost"), _whole(float(it["cost"]))) for it in a["fixed_items"]) or "none given"))
    L.append("")
    be = a["breakeven_per_day"]
    L.append("- **Break-even: %s %ss a day.** Below that you lose money every month." % (
        "never (each unit loses money)" if math.isinf(be) else "{:,.0f}".format(math.ceil(be)), u))
    L.append("- **Profit margin at your plan** (%s a day): **%.0f%%** of every sale, after every cost." % (
        "{:,.0f}".format(a["plan_per_day"]), a["margin_at_plan"] * 100))
    if a["capacity_per_day"] is not None:
        L.append("- Capacity: %s a day." % a["capacity_per_day"])
    L.append("")
    L.append("## Year 1, month by month")
    L.append("")
    L.append("| month | %ss a day | revenue | profit | cumulative (after %s startup) |" % (u, _whole(a["startup"])))
    L.append("| ---: | ---: | ---: | ---: | ---: |")
    for m in a["months"]:
        L.append("| %d | %s | %s | %s | %s |" % (
            m["month"], "{:,.1f}".format(m["per_day"]) if m["per_day"] < 10 and m["per_day"] % 1 != 0 else "{:,.0f}".format(m["per_day"]),
            _whole(m["revenue"]), _whole(m["profit"]), _whole(m["cumulative"])))
    L.append("")
    L.append("- **Year 1 operating profit: %s** on %s of revenue." % (_whole(a["year1_profit"]), _whole(a["year1_revenue"])))
    L.append("- After the %s startup spend: %s." % (_whole(a["startup"]), _whole(a["year1_after_startup"])))
    L.append("- Startup money earned back: %s." % ("month %d" % a["payback_month"] if a["payback_month"] else "not within year 1"))
    L.append("- Cash you need before it pays for itself: **%s**." % _whole(a["cash_needed"]))
    L.append("")
    L.append("## What if")
    L.append("")
    L.append("| scenario | margin at plan | break-even a day | year 1 profit |")
    L.append("| --- | ---: | ---: | ---: |")
    for name, s in sensitivity(spec):
        be = s["breakeven_per_day"]
        L.append("| %s | %.0f%% | %s | %s |" % (
            name, s["margin_at_plan"] * 100,
            "never" if math.isinf(be) else "{:,.0f}".format(math.ceil(be)),
            _whole(s["year1_profit"])))
    L.append("")
    if a["flags"]:
        L.append("## Red flags")
        L.append("")
        for f in a["flags"]:
            L.append("- %s" % f)
    else:
        L.append("No red flags in these numbers. They are only as good as the inputs: check every cost against a real quote.")
    return "\n".join(L) + "\n"


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__.split("\n\n")[0])
    ap.add_argument("numbers", help="the business's numbers.json")
    ap.add_argument("--out", help="write the report here (markdown)")
    ap.add_argument("--json", action="store_true", help="print the numbers as JSON")
    ap.add_argument("--price", type=float, help="what-if price")
    ap.add_argument("--volume", type=float, default=1.0, help="what-if volume multiplier")
    args = ap.parse_args(argv)
    try:
        spec = load(args.numbers)
        if args.price is not None:
            spec = dict(spec, price=args.price)
        if args.volume != 1.0:
            spec = dict(spec)
            if "plan_per_day" in spec:
                spec["plan_per_day"] = float(spec["plan_per_day"]) * args.volume
            if "ramp_per_day" in spec:
                spec["ramp_per_day"] = [float(v) * args.volume for v in spec["ramp_per_day"]]
        a = analyse(spec)
    except NumbersError as e:
        print("error: %s" % e, file=sys.stderr)
        return 2
    if args.json:
        out = {k: v for k, v in a.items() if not k.endswith("_items")}
        out["breakeven_per_day"] = None if math.isinf(out["breakeven_per_day"]) else out["breakeven_per_day"]
        print(json.dumps(out, indent=1))
        return 0
    text = report(spec, a)
    if args.out:
        with open(args.out, "w", encoding="utf-8") as fh:
            fh.write(text)
        print("wrote %s" % args.out)
    else:
        sys.stdout.write(text)
    return 0


if __name__ == "__main__":
    sys.exit(main())
