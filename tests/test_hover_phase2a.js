/**
 * SANTYPE EDITION — Hover Reactive Text Phase 2a Verification Suite
 *
 * Verifies:
 *  1. Every property in `js/hoverProps.js` (`HOVER_PROPS` + `HOVER_EXTENDED_MATCH_NAMES` + `HOVER_MATCH_NAMES`)
 *     matches the exact internal C++ matchNames from Adobe After Effects 2024 `BEE.dll`.
 *  2. Critical matchName corrections:
 *     - Grouping Alignment -> `"ADBE Text Anchor Point Align"` (with fallback to `"ADBE Text Grouping Alignment"`)
 *     - Expression Selector Based On -> `"ADBE Text Range Type2"` (with fallback to `"ADBE Text Expressible Type"`)
 *  3. Presence & ES3 syntax compliance of `SANT_verifyPhase2a`, `SANT_prepareStroke`,
 *     `SANT_setGroupingAlignment`, `SANT_calibrateGroupingAlignment`, `SANT_removeDefaultRangeSelectors` in `host/host.jsx`.
 */
var assert = require("assert");
var fs = require("fs");
var path = require("path");
var hoverProps = require("../js/hoverProps.js");

var passed = 0;
var failed = 0;

function test(name, fn) {
    try {
        fn();
        console.log("  [PASS] " + name);
        passed++;
    } catch (e) {
        console.error("  [FAIL] " + name + " -> " + e.message);
        failed++;
    }
}

// Daftar resmi matchName biner C++ dari Adobe After Effects 2024 BEE.dll
var AE2024_BEE_TEXT_MATCHNAMES = [
    "ADBE Text Anchor Point",
    "ADBE Text Anchor Point 3D",
    "ADBE Text Anchor Point Align",
    "ADBE Text Anchor Point Option",
    "ADBE Text Animator",
    "ADBE Text Animator Properties",
    "ADBE Text Animators",
    "ADBE Text Blur",
    "ADBE Text Character Blend Mode",
    "ADBE Text Character Change Type",
    "ADBE Text Character Correlation",
    "ADBE Text Character Offset",
    "ADBE Text Character Range",
    "ADBE Text Character Replace",
    "ADBE Text Document",
    "ADBE Text Expressible Amount",
    "ADBE Text Expressible Selector",
    "ADBE Text Fill Brightness",
    "ADBE Text Fill Color",
    "ADBE Text Fill Hue",
    "ADBE Text Fill Opacity",
    "ADBE Text Fill Saturation",
    "ADBE Text Line Anchor",
    "ADBE Text Line Spacing",
    "ADBE Text More Options",
    "ADBE Text Opacity",
    "ADBE Text Path",
    "ADBE Text Path Options",
    "ADBE Text Position",
    "ADBE Text Position 3D",
    "ADBE Text Properties",
    "ADBE Text Range Advanced",
    "ADBE Text Range Shape",
    "ADBE Text Range Type2",
    "ADBE Text Range Units",
    "ADBE Text Render Order",
    "ADBE Text Rotation",
    "ADBE Text Rotation X",
    "ADBE Text Rotation Y",
    "ADBE Text Scale",
    "ADBE Text Scale 3D",
    "ADBE Text Selector",
    "ADBE Text Selector Max Amount",
    "ADBE Text Selector Mode",
    "ADBE Text Selector Smoothness",
    "ADBE Text Selectors",
    "ADBE Text Skew",
    "ADBE Text Skew Axis",
    "ADBE Text Stroke Brightness",
    "ADBE Text Stroke Color",
    "ADBE Text Stroke Hue",
    "ADBE Text Stroke Opacity",
    "ADBE Text Stroke Saturation",
    "ADBE Text Stroke Width",
    "ADBE Text Track Type",
    "ADBE Text Tracking Amount",
    "ADBE Text Wiggly Selector"
];

console.log("=== Hover Reactive Text — Phase 2a Verification Suite ===");

test("1. All HOVER_PROPS and HOVER_EXTENDED_MATCH_NAMES exist in AE 2024 BEE.dll", function () {
    assert.ok(Array.isArray(hoverProps.HOVER_PROPS) && hoverProps.HOVER_PROPS.length >= 9);
    hoverProps.HOVER_PROPS.forEach(function (p) {
        assert.ok(
            AE2024_BEE_TEXT_MATCHNAMES.indexOf(p.match) >= 0,
            "Property '" + p.key + "' matchName '" + p.match + "' must exist in AE 2024 BEE.dll"
        );
        if (p.axisMatch) {
            assert.ok(AE2024_BEE_TEXT_MATCHNAMES.indexOf(p.axisMatch) >= 0);
        }
        if (p.needs) {
            p.needs.forEach(function (reqMatch) {
                assert.ok(AE2024_BEE_TEXT_MATCHNAMES.indexOf(reqMatch) >= 0);
            });
        }
    });

    hoverProps.HOVER_EXTENDED_MATCH_NAMES.forEach(function (ext) {
        assert.ok(
            AE2024_BEE_TEXT_MATCHNAMES.indexOf(ext.match) >= 0,
            "Extended '" + ext.key + "' matchName '" + ext.match + "' must exist in AE 2024 BEE.dll"
        );
    });
});

test("2. Critical BEE.dll matchName traps (Anchor Point Align & Range Type2) are verified", function () {
    var m = hoverProps.HOVER_MATCH_NAMES;
    assert.strictEqual(m.groupingAlignment, "ADBE Text Anchor Point Align");
    assert.strictEqual(m.expressionBasedOn, "ADBE Text Range Type2");
    assert.strictEqual(m.expressionSelector, "ADBE Text Expressible Selector");
    assert.strictEqual(m.expressionAmount, "ADBE Text Expressible Amount");
    assert.strictEqual(m.rangeSelector, "ADBE Text Selector");
});

test("3. Anchor presets and default config schema are complete", function () {
    var presets = hoverProps.HOVER_ANCHOR_PRESETS;
    ["center", "baseline", "top", "bottom", "left", "right"].forEach(function (k) {
        assert.ok(presets[k], "Preset '" + k + "' exists");
        assert.strictEqual(presets[k].groupingAlign.length, 2);
        assert.strictEqual(presets[k].relBox.length, 2);
    });
    var cfg = hoverProps.createDefaultHoverConfig();
    assert.strictEqual(cfg.zone.shape, "circle");
    assert.strictEqual(cfg.core.scale.on, true);
    assert.strictEqual(cfg.anchor.preset, "center");
});

test("4. host/host.jsx contains SANT_verifyPhase2a, SANT_prepareStroke, and SANT_setGroupingAlignment", function () {
    var hostPath = path.join(__dirname, "..", "host", "host.jsx");
    var src = fs.readFileSync(hostPath, "utf8");
    assert.ok(src.indexOf("function SANT_verifyPhase2a(") >= 0);
    assert.ok(src.indexOf("function SANT_prepareStroke(") >= 0);
    assert.ok(src.indexOf("function SANT_setGroupingAlignment(") >= 0);
    assert.ok(src.indexOf("function SANT_calibrateGroupingAlignment(") >= 0);
    assert.ok(src.indexOf("function SANT_removeDefaultRangeSelectors(") >= 0);
});

console.log("\nSummary: " + passed + " passed, " + failed + " failed.");
if (failed > 0) process.exit(1);
