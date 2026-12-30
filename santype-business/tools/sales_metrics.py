#!/usr/bin/env python3
"""SANTYPE Sales Funnel, Gumroad Conversion, & Affiliate Revenue Metrics Engine.
Standard library only, no network.

Implements Section 9 (Sales Metrics) across Acquisition, Conversion, Revenue, and Growth.
Strictly separates actual input data ([ACTUAL]) from modeled projections ([ESTIMATE]),
and never fabricates missing metrics.

    python sales_metrics.py simulate --reach 50000 --ctr 0.025 --conv 0.035 --price 49 --affiliate-share 0.35
    python sales_metrics.py csv path/to/gumroad_sales.csv
"""

import argparse
import csv
import json
import os
import sys


def compute_funnel(reach, ctr, page_conv, checkout_conv, price, direct_share=0.50, affiliate_share=0.35,
                   discover_share=0.15, affiliate_comm_pct=0.30, refund_rate=0.03, ad_spend=0.0, data_type="ESTIMATE"):
    clicks = reach * ctr
    gumroad_views = clicks
    checkouts_started = gumroad_views * page_conv
    purchases = checkouts_started * checkout_conv
    overall_page_to_purchase = page_conv * checkout_conv

    total_s = (direct_share + affiliate_share + discover_share) or 1.0
    s_dir = direct_share / total_s
    s_aff = affiliate_share / total_s
    s_dis = discover_share / total_s

    gross_rev = purchases * price
    refunds = gross_rev * refund_rate

    # Per-unit fees
    direct_fee_unit = (price * 0.10 + 0.50) + (price * 0.029 + 0.30)
    discover_fee_unit = price * 0.30
    aff_comm_unit = max(0.0, (price - direct_fee_unit) * affiliate_comm_pct)

    direct_units = purchases * s_dir
    aff_units = purchases * s_aff
    dis_units = purchases * s_dis

    platform_fees = (direct_units + aff_units) * direct_fee_unit + (dis_units * discover_fee_unit)
    affiliate_payouts = aff_units * aff_comm_unit
    net_rev = (gross_rev - platform_fees - affiliate_payouts) * (1.0 - refund_rate)
    cac = (ad_spend + affiliate_payouts) / purchases if purchases > 0 else None

    return {
        "data_classification": data_type,
        "acquisition": {
            "social_reach": round(reach),
            "outbound_clicks": round(clicks),
            "gumroad_page_views": round(gumroad_views),
            "ctr_pct": round(ctr * 100, 2),
            "channel_split": {"direct": round(s_dir, 2), "affiliate": round(s_aff, 2), "discover": round(s_dis, 2)},
        },
        "conversion": {
            "checkouts_initiated": round(checkouts_started, 1),
            "completed_purchases": round(purchases, 1),
            "page_to_checkout_pct": round(page_conv * 100, 2),
            "checkout_completion_pct": round(checkout_conv * 100, 2),
            "overall_product_page_conversion_pct": round(overall_page_to_purchase * 100, 2),
        },
        "revenue": {
            "average_order_value": round(price, 2),
            "gross_revenue": round(gross_rev, 2),
            "gumroad_and_processor_fees": round(platform_fees, 2),
            "affiliate_commissions": round(affiliate_payouts, 2),
            "refund_allowance": round(refunds, 2),
            "net_revenue": round(net_rev, 2),
            "net_margin_pct": round((net_rev / gross_rev) * 100, 1) if gross_rev > 0 else 0.0,
        },
        "growth": {
            "ad_spend": round(ad_spend, 2),
            "effective_cac": round(cac, 2) if cac is not None else "n/a",
        },
    }


def format_funnel_md(res):
    a = res["acquisition"]
    c = res["conversion"]
    r = res["revenue"]
    g = res["growth"]
    L = [
        "# SANTYPE Sales Funnel & Revenue Model [%s]" % res["data_classification"],
        "",
        "> **Data Integrity Note**: Classification is **[%s]**. Never present modeled funnel estimates as actual historical Gumroad analytics." % res["data_classification"],
        "",
        "## 1. Acquisition Metrics",
        "| Metric | Value | Source / Status |",
        "| --- | ---: | --- |",
        "| Social / Content Reach | %s | [%s] |" % ("{:,}".format(a["social_reach"]), res["data_classification"]),
        "| Click-Through Rate (CTR) | %.2f%% | [%s] |" % (a["ctr_pct"], res["data_classification"]),
        "| Gumroad Product Page Visits | %s | [%s] |" % ("{:,}".format(a["gumroad_page_views"]), res["data_classification"]),
        "| Traffic Split (Direct / Affiliate / Discover) | %.0f%% / %.0f%% / %.0f%% | [%s] |" % (
            a["channel_split"]["direct"] * 100, a["channel_split"]["affiliate"] * 100, a["channel_split"]["discover"] * 100, res["data_classification"]),
        "",
        "## 2. Conversion Metrics",
        "| Metric | Value | Source / Status |",
        "| --- | ---: | --- |",
        "| Page-to-Checkout Rate | %.2f%% | [%s] |" % (c["page_to_checkout_pct"], res["data_classification"]),
        "| Checkout Completion Rate | %.2f%% | [%s] |" % (c["checkout_completion_pct"], res["data_classification"]),
        "| **Overall Product Page Conversion Rate** | **%.2f%%** | [%s] |" % (c["overall_product_page_conversion_pct"], res["data_classification"]),
        "| Completed Purchases | %s | [%s] |" % (c["completed_purchases"], res["data_classification"]),
        "",
        "## 3. Revenue & Fee Breakdown",
        "| Metric | Value | Notes |",
        "| --- | ---: | --- |",
        "| Average Order Value (AOV) | $%.2f | Base / Blended Tier Price |" % r["average_order_value"],
        "| Gross Revenue | $%s | Before platform fees & commissions |" % "{:,.2f}".format(r["gross_revenue"]),
        "| Gumroad + Payment Processor Fees | -$%s | 10%%+$0.50 + 2.9%%+$0.30 Direct / 30%% Discover |" % "{:,.2f}".format(r["gumroad_and_processor_fees"]),
        "| Affiliate Commissions | -$%s | Partner payouts |" % "{:,.2f}".format(r["affiliate_commissions"]),
        "| Refund Reserve | -$%s | Modeled refund buffer |" % "{:,.2f}".format(r["refund_allowance"]),
        "| **Net Take-Home Revenue** | **$%s** | **%.1f%% Net Margin** |" % ("{:,.2f}".format(r["net_revenue"]), r["net_margin_pct"]),
        "",
        "## 4. Growth & CAC",
        "- **Paid Ad Spend**: $%.2f" % g["ad_spend"],
        "- **Effective Customer Acquisition Cost (Paid + Affiliate)**: %s" % ("$%.2f" % g["effective_cac"] if isinstance(g["effective_cac"], (int, float)) else g["effective_cac"]),
    ]
    return "\n".join(L) + "\n"


def parse_gumroad_csv(path):
    if not os.path.exists(path):
        raise FileNotFoundError("No Gumroad CSV file at %s" % path)
    with open(path, newline="", encoding="utf-8") as fh:
        rows = list(csv.DictReader(fh))
    if not rows:
        raise ValueError("CSV file is empty")
    gross = 0.0
    fees = 0.0
    aff = 0.0
    refunded = 0
    for r in rows:
        gross += float(r.get("Purchase Price", r.get("price", 0)) or 0)
        fees += float(r.get("Gumroad Fee", r.get("fee", 0)) or 0)
        aff += float(r.get("Affiliate Commission", r.get("affiliate_commission", 0)) or 0)
        if str(r.get("Refunded", r.get("refunded", ""))).lower() in ("true", "1", "yes"):
            refunded += 1
    n = len(rows)
    net = gross - fees - aff
    return {
        "data_classification": "ACTUAL",
        "orders": n,
        "refunded_orders": refunded,
        "refund_rate_pct": round((refunded / n) * 100, 2) if n else 0.0,
        "gross_revenue": round(gross, 2),
        "gumroad_fees": round(fees, 2),
        "affiliate_commissions": round(aff, 2),
        "net_revenue": round(net, 2),
        "aov": round(gross / n, 2) if n else 0.0,
    }


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__.split("\n\n")[0])
    sub = ap.add_subparsers(dest="cmd", required=True)

    sim = sub.add_parser("simulate", help="simulate Acquisition -> Conversion -> Revenue funnel")
    sim.add_argument("--reach", type=float, default=50000)
    sim.add_argument("--ctr", type=float, default=0.025, help="click-through rate (0.025 = 2.5%)")
    sim.add_argument("--page-conv", type=float, default=0.06, help="page to checkout rate")
    sim.add_argument("--checkout-conv", type=float, default=0.55, help="checkout completion rate")
    sim.add_argument("--price", type=float, default=49.0)
    sim.add_argument("--direct-share", type=float, default=0.50)
    sim.add_argument("--affiliate-share", type=float, default=0.35)
    sim.add_argument("--discover-share", type=float, default=0.15)
    sim.add_argument("--affiliate-comm", type=float, default=0.30)
    sim.add_argument("--refund-rate", type=float, default=0.03)
    sim.add_argument("--ad-spend", type=float, default=0.0)
    sim.add_argument("--json", action="store_true")
    sim.add_argument("--out")

    c = sub.add_parser("csv", help="analyze actual Gumroad sales CSV export")
    c.add_argument("path")

    a = ap.parse_args(argv)
    if a.cmd == "simulate":
        res = compute_funnel(
            a.reach, a.ctr, a.page_conv, a.checkout_conv, a.price,
            direct_share=a.direct_share, affiliate_share=a.affiliate_share,
            discover_share=a.discover_share, affiliate_comm_pct=a.affiliate_comm,
            refund_rate=a.refund_rate, ad_spend=a.ad_spend,
        )
        if a.json:
            print(json.dumps(res, indent=1))
            return 0
        md = format_funnel_md(res)
        if a.out:
            with open(a.out, "w", encoding="utf-8") as fh:
                fh.write(md)
            print("wrote %s" % a.out)
        else:
            sys.stdout.write(md)
        return 0
    if a.cmd == "csv":
        res = parse_gumroad_csv(a.path)
        print(json.dumps(res, indent=1))
        return 0
    return 0


if __name__ == "__main__":
    sys.exit(main())
