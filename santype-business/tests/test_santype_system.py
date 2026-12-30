import csv
import importlib.util
import json
import os
import re
import tempfile
import unittest

from _load import ROOT, SKILLS_DIR, load

ALL_16_SKILLS = [
    "founder-board",
    "founder-competitors",
    "founder-consumer",
    "founder-pricing",
    "founder-offer",
    "founder-cfo",
    "founder-marketing",
    "founder-brand",
    "founder-ops",
    "founder-launch",
    "founder-plan",
    "sales-funnel-architect",
    "affiliate-growth-manager",
    "content-strategist",
    "gumroad-conversion-optimizer",
    "customer-feedback-analyst",
]

PLUGIN_DIR = r"C:\Users\ADMIN\.gemini\config\plugins\santype-growth"
RC2_SKILLS_DIR = r"C:\Users\ADMIN\.gemini\antigravity\scratch\SANTYPE-RC2\.agents\skills"


def _load_tool(name):
    path = os.path.join(ROOT, "tools", name + ".py")
    spec = importlib.util.spec_from_file_location("santype_" + name, path)
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


def _frontmatter(path):
    with open(path, encoding="utf-8") as fh:
        text = fh.read()
    m = re.match(r"^---\n(.*?)\n---\n", text, re.S)
    return (m.group(1) if m else ""), text


class SantypeSystemTests(unittest.TestCase):
    def test_01_skill_discovery_and_frontmatter_across_all_16_skills(self):
        found = sorted(d for d in os.listdir(SKILLS_DIR) if os.path.isfile(os.path.join(SKILLS_DIR, d, "SKILL.md")))
        self.assertEqual(found, sorted(ALL_16_SKILLS))

        # Verify workspace .agents/skills, SANTYPE-RC2 .agents/skills, and Global Plugin skills
        ws_skills = os.path.join(ROOT, ".agents", "skills")
        plugin_skills = os.path.join(PLUGIN_DIR, "skills")
        for s in ALL_16_SKILLS:
            for base in (SKILLS_DIR, ws_skills, RC2_SKILLS_DIR, plugin_skills):
                sp = os.path.join(base, s, "SKILL.md")
                self.assertTrue(os.path.isfile(sp), "Missing %s in %s" % (s, base))
            fm, text = _frontmatter(os.path.join(SKILLS_DIR, s, "SKILL.md"))
            self.assertIn("name: %s\n" % s, fm + "\n", s)
            self.assertRegex(fm, r"description: ", s)
            self.assertGreater(len(fm), 250, "%s description too short" % s)
            self.assertIn("Role & Identity", text, s)
            self.assertIn("Required Input Files", text, s)
            self.assertIn("Expected Output Files", text, s)

    def test_02_plugin_manifest_and_existing_skill_compatibility(self):
        manifest_path = os.path.join(PLUGIN_DIR, "plugin.json")
        self.assertTrue(os.path.isfile(manifest_path))
        with open(manifest_path, encoding="utf-8") as fh:
            manifest = json.load(fh)
        self.assertEqual(manifest["name"], "santype-growth")
        self.assertEqual(len(manifest["suggestedPrompts"]), 3)
        self.assertTrue(os.path.isfile(os.path.join(PLUGIN_DIR, "rules", "AGENTS.md")))
        self.assertTrue(os.path.isfile(os.path.join(PLUGIN_DIR, "assets", "logo.svg")))

        # Check that none of the original 39 engineering skills in SANTYPE-RC2 were removed
        rc2_all = os.listdir(RC2_SKILLS_DIR)
        for eng_skill in ("santype-architect", "cep-specialist", "extendscript-ae-specialist", "ui-ux-specialist", "tdd"):
            self.assertIn(eng_skill, rc2_all)

    def test_03_shared_knowledge_access_and_audit(self):
        km = _load_tool("knowledge_manager")
        rc = km.cmd_audit(ROOT)
        self.assertEqual(rc, 0)
        for fname, _, _ in km.CANONICAL_FILES:
            meta = km.parse_metadata(os.path.join(ROOT, fname))
            self.assertTrue(meta["exists"], fname)
            if fname != "README.md":
                self.assertIn(meta["status"], km.VALID_STATUSES, fname)

    def test_04_agent_routing_and_cross_agent_collaboration(self):
        km = _load_tool("knowledge_manager")

        # Scenario 1: Pricing question -> Pricing Strategist + CFO + Customer Intelligence
        p1 = km.route_query("Optimize our product pricing tiers and check margins", ROOT)
        self.assertEqual(p1["primary_agent"]["skill"], "founder-pricing")
        sup1 = [s["skill"] for s in p1["supporting_agents"]]
        self.assertIn("founder-cfo", sup1)
        self.assertIn("founder-consumer", sup1)
        self.assertGreaterEqual(p1["inactive_agents_count"], 12)

        # Scenario 2: Marketing campaign -> Marketing Director + Content Strategist + Sales Funnel Architect
        p2 = km.route_query("Build a global marketing campaign for customer acquisition", ROOT)
        self.assertEqual(p2["primary_agent"]["skill"], "founder-marketing")
        sup2 = [s["skill"] for s in p2["supporting_agents"]]
        self.assertIn("content-strategist", sup2)
        self.assertIn("sales-funnel-architect", sup2)

        # Scenario 3: Competitor analysis -> Competitor Intelligence primarily
        p3 = km.route_query("Research competing After Effects plugins on aescripts and Mister Horse", ROOT)
        self.assertEqual(p3["primary_agent"]["skill"], "founder-competitors")
        self.assertLessEqual(len(p3["supporting_agents"]), 1)

        # Scenario 4: Gumroad conversion -> Gumroad Conversion Optimizer + Offer + Funnel
        p4 = km.route_query("Improve Gumroad conversion rate and checkout FAQ", ROOT)
        self.assertEqual(p4["primary_agent"]["skill"], "gumroad-conversion-optimizer")
        sup4 = [s["skill"] for s in p4["supporting_agents"]]
        self.assertIn("founder-offer", sup4)
        self.assertIn("sales-funnel-architect", sup4)

        # Scenario 5: Affiliate recruitment -> Affiliate Growth Manager + CFO + Offer
        p5 = km.route_query("Recruit affiliate creators and set partner commission structure", ROOT)
        self.assertEqual(p5["primary_agent"]["skill"], "affiliate-growth-manager")
        sup5 = [s["skill"] for s in p5["supporting_agents"]]
        self.assertIn("founder-cfo", sup5)

        # Scenario 6: Instagram content -> Content Strategist
        p6 = km.route_query("Plan Instagram Reels and TikTok video hooks", ROOT)
        self.assertEqual(p6["primary_agent"]["skill"], "content-strategist")

    def test_05_duplicate_research_prevention(self):
        km = _load_tool("knowledge_manager")
        # Completed fresh file should return 0 (REUSE EXISTING)
        rc_reuse = km.cmd_check_duplicate(ROOT, "COMPETITOR_DATABASE.md", max_age_days=30)
        self.assertEqual(rc_reuse, 0)

        # Non-existent or unstarted file should return 1 (PROCEED WITH RESEARCH)
        rc_proceed = km.cmd_check_duplicate(ROOT, "NON_EXISTENT_FILE.md", max_age_days=30)
        self.assertEqual(rc_proceed, 1)

    def test_06_evidence_tracking_and_decision_logging(self):
        km = _load_tool("knowledge_manager")
        comp_meta = km.parse_metadata(os.path.join(ROOT, "COMPETITOR_DATABASE.md"))
        self.assertGreater(comp_meta["verified_count"], 5)

        with tempfile.TemporaryDirectory() as tmp:
            dec_file = os.path.join(tmp, "DECISION_LOG.md")
            src_file = os.path.join(tmp, "SOURCE_REGISTRY.md")
            with open(dec_file, "w", encoding="utf-8") as fh:
                fh.write("# Decisions\n")
            with open(src_file, "w", encoding="utf-8") as fh:
                fh.write("# Sources\n")
            rc1 = km.main([
                "--dir", tmp, "log-decision",
                "--title", "Test Decision",
                "--decision", "Use 3 tiers",
                "--reason", "Higher AOV",
                "--evidence", "SRC-007",
                "--outcome", "$49 AOV",
                "--risks", "None",
                "--review", "After 50 sales",
            ])
            self.assertEqual(rc1, 0)
            rc2 = km.main([
                "--dir", tmp, "log-source",
                "--id", "SRC-999",
                "--category", "Test",
                "--title", "Gumroad",
                "--url", "https://gumroad.com/pricing",
                "--fact", "10% + $0.50",
            ])
            self.assertEqual(rc2, 0)
            with open(dec_file, encoding="utf-8") as fh:
                self.assertIn("Test Decision", fh.read())
            with open(src_file, encoding="utf-8") as fh:
                self.assertIn("https://gumroad.com/pricing", fh.read())

    def test_07_financial_calculation_accuracy_gumroad_and_affiliates(self):
        ue = load("founder-cfo", "unit_economics")
        spec = ue.load(os.path.join(ROOT, "research", "numbers.json"))
        res = ue.analyse(spec)
        self.assertEqual(res["price"], 49.00)
        self.assertAlmostEqual(res["contribution"], 34.85, places=2)
        self.assertIsNotNone(res["channels"])
        # Direct Gumroad fee on $49: (4.90 + 0.50) + (1.421 + 0.30) = 7.121 -> Net = 41.879
        self.assertAlmostEqual(res["channels"]["direct"]["fee"], 7.121, places=2)
        self.assertAlmostEqual(res["channels"]["direct"]["net"], 41.879, places=2)
        # Discover 30% fee on $49: 14.70 -> Net = 34.30
        self.assertAlmostEqual(res["channels"]["discover"]["fee"], 14.70, places=2)
        self.assertAlmostEqual(res["channels"]["discover"]["net"], 34.30, places=2)
        # Tier blended AOV: 0.25*29 + 0.50*49 + 0.25*69 = 49.00
        self.assertAlmostEqual(res["tier_summary"]["blended_aov"], 49.00, places=2)

    def test_08_sales_metrics_funnel_and_csv_parser(self):
        sm = _load_tool("sales_metrics")
        f = sm.compute_funnel(50000, 0.025, 0.06, 0.55, 49.00)
        self.assertEqual(f["data_classification"], "ESTIMATE")
        self.assertEqual(f["acquisition"]["gumroad_page_views"], 1250)
        self.assertAlmostEqual(f["conversion"]["completed_purchases"], 41.2, places=1)
        self.assertGreater(f["revenue"]["net_revenue"], 1000)

        with tempfile.TemporaryDirectory() as tmp:
            csv_path = os.path.join(tmp, "gumroad.csv")
            with open(csv_path, "w", newline="", encoding="utf-8") as fh:
                w = csv.writer(fh)
                w.writerow(["Purchase Price", "Gumroad Fee", "Affiliate Commission", "Refunded"])
                w.writerow(["49.00", "7.12", "0.00", "false"])
                w.writerow(["69.00", "9.70", "17.79", "false"])
            parsed = sm.parse_gumroad_csv(csv_path)
            self.assertEqual(parsed["data_classification"], "ACTUAL")
            self.assertEqual(parsed["orders"], 2)
            self.assertAlmostEqual(parsed["gross_revenue"], 118.00, places=2)
            self.assertAlmostEqual(parsed["net_revenue"], 83.39, places=2)


if __name__ == "__main__":
    unittest.main()
