#!/usr/bin/env python3
"""Price sensitivity (Van Westendorp) for founder-pricing (SANTYPE Adaptation).
Standard library only, no network.

Computes PMC, PME, OPP, and IPP from simulated buyer panel answers or real survey CSVs,
and optionally calculates Gumroad net take-home at each price point.

    python van_westendorp.py santype-business/research/panel/answers
    python van_westendorp.py prices.csv --out santype-business/research/pricing-curve.md
    python van_westendorp.py santype-business/research/panel/answers --price 49.00 --gumroad-fees
"""

import argparse
import csv
import glob
import json
import os
import sys

KEYS = ("too_cheap", "cheap", "expensive", "too_expensive")


class PricingError(Exception):
    pass


def _f(v):
    try:
        x = float(str(v).replace("$", "").replace(",", "").strip())
    except (TypeError, ValueError):
        return None
    return x if x > 0 else None


def read(path):
    """Return (rows, dropped) where rows are (too_cheap, cheap, expensive, too_expensive)."""
    raw = []
    if os.path.isdir(path):
        for fp in sorted(glob.glob(os.path.join(path, "*.json"))):
            try:
                with open(fp, encoding="utf-8") as fh:
                    a = json.load(fh)
            except (json.JSONDecodeError, UnicodeDecodeError):
                raw.append(None)
                continue
            raw.append(tuple(_f(a.get("price_" + k)) for k in KEYS))
    elif path.endswith(".csv"):
        with open(path, newline="", encoding="utf-8") as fh:
            for r in csv.DictReader(fh):
                raw.append(tuple(_f(r.get(k)) for k in KEYS))
    else:
        raise PricingError("give the panel's answers folder or a .csv")
    rows, dropped = [], 0
    for r in raw:
        if r is None or any(v is None for v in r) or not (r[0] <= r[1] <= r[2] <= r[3]):
            dropped += 1
            continue
        rows.append(r)
    return rows, dropped


def curves(rows, grid):
    n = float(len(rows))
    tc = [sum(1 for r in rows if r[0] >= p) / n for p in grid]
    ch = [sum(1 for r in rows if r[1] >= p) / n for p in grid]
    ex = [sum(1 for r in rows if r[2] <= p) / n for p in grid]
    te = [sum(1 for r in rows if r[3] <= p) / n for p in grid]
    return tc, ch, ex, te


def cross(grid, falling, rising):
    """First price where the rising curve meets the falling one (linear interpolation)."""
    for i in range(1, len(grid)):
        d0 = rising[i - 1] - falling[i - 1]
        d1 = rising[i] - falling[i]
        if d0 <= 0 <= d1 and d1 != d0:
            t = -d0 / (d1 - d0)
            return grid[i - 1] + t * (grid[i] - grid[i - 1])
        if d0 == 0:
            return grid[i - 1]
    return None


def gumroad_net(price, aff_pct=0.30):
    if price is None or price <= 0:
        return None
    direct_fee = (price * 0.10 + 0.50) + (price * 0.029 + 0.30)
    direct_net = price - direct_fee
    discover_net = price * 0.70
    aff_net = direct_net * (1.0 - aff_pct)
    return {
        "direct_net": round(direct_net, 2),
        "affiliate_net": round(aff_net, 2),
        "discover_net": round(discover_net, 2),
    }


def analyse(rows, step=None):
    if len(rows) < 5:
        raise PricingError("need at least 5 complete answers (got %d)" % len(rows))
    lo = min(r[0] for r in rows)
    hi = max(r[3] for r in rows)
    step = step or max(0.01, round((hi - lo) / 400, 2))
    grid, p = [], lo
    while p <= hi + 1e-9:
        grid.append(round(p, 4))
        p += step
    tc, ch, ex, te = curves(rows, grid)
    not_cheap = [1 - v for v in ch]
    not_exp = [1 - v for v in ex]
    pts = {
        "PMC": cross(grid, tc, not_cheap),
        "PME": cross(grid, not_exp, te),
        "OPP": cross(grid, tc, te),
        "IPP": cross(grid, ch, ex),
    }
    return {
        "n": len(rows),
        "points": pts,
        "range": [pts["PMC"], pts["PME"]],
        "median": {k: sorted(r[i] for r in rows)[len(rows) // 2] for i, k in enumerate(KEYS)},
    }


def report(res, dropped, price=None, show_gumroad=False):
    m = lambda v: "n/a" if v is None else "$%.2f" % v
    p = res["points"]
    L = [
        "# Price sensitivity",
        "",
        "%d complete answers%s. Simulated buyers: use this to pick what to test, not as the final word." % (
            res["n"], (", %d dropped (incomplete or out of order)" % dropped) if dropped else ""),
        "",
        "| point | price | what it means |",
        "| --- | ---: | --- |",
        "| PMC | %s | below this, too many think it is too cheap to be good |" % m(p["PMC"]),
        "| OPP | %s | as many say too cheap as too expensive: the least resistance |" % m(p["OPP"]),
        "| IPP | %s | as many call it a bargain as call it expensive |" % m(p["IPP"]),
        "| PME | %s | above this, too many say it is too expensive to buy |" % m(p["PME"]),
        "",
        "**Acceptable range: %s to %s.**" % (m(p["PMC"]), m(p["PME"])),
        "",
    ]
    md = res["median"]
    L.append("Median answers: too cheap %s, a bargain %s, getting expensive %s, too expensive %s." % (
        m(md["too_cheap"]), m(md["cheap"]), m(md["expensive"]), m(md["too_expensive"])))
    if price is not None and p["PMC"] is not None and p["PME"] is not None:
        where = "inside" if p["PMC"] <= price <= p["PME"] else ("below" if price < p["PMC"] else "above")
        L += ["", "Your current price, %s, is **%s** the acceptable range." % (m(price), where)]
    if show_gumroad:
        L += [
            "",
            "## Net Take-Home on Gumroad (After Fees)",
            "",
            "| Point | Gross Price | Direct Net (After 12.9%+$0.80) | Affiliate Net (30% Comm.) | Gumroad Discover Net (30% Fee) |",
            "| --- | ---: | ---: | ---: | ---: |",
        ]
        for label in ("PMC", "OPP", "IPP", "PME"):
            val = p.get(label)
            gn = gumroad_net(val)
            if gn:
                L.append("| %s | %s | %s | %s | %s |" % (
                    label, m(val), m(gn["direct_net"]), m(gn["affiliate_net"]), m(gn["discover_net"])))
    return "\n".join(L) + "\n"


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__.split("\n\n")[0])
    ap.add_argument("source", help="the panel's answers folder, or a CSV")
    ap.add_argument("--price", type=float, help="your current price, to place it on the range")
    ap.add_argument("--gumroad-fees", action="store_true", help="include Gumroad & Affiliate net margin table")
    ap.add_argument("--out", help="write the report here (markdown)")
    ap.add_argument("--json", action="store_true")
    a = ap.parse_args(argv)
    try:
        rows, dropped = read(a.source)
        res = analyse(rows)
    except (PricingError, FileNotFoundError) as e:
        print("error: %s" % e, file=sys.stderr)
        return 2
    if a.json:
        print(json.dumps(dict(res, dropped=dropped), indent=1))
        return 0
    text = report(res, dropped, a.price, show_gumroad=a.gumroad_fees)
    if a.out:
        with open(a.out, "w", encoding="utf-8") as fh:
            fh.write(text)
        print("wrote %s" % a.out)
    else:
        sys.stdout.write(text)
    return 0


if __name__ == "__main__":
    sys.exit(main())
