/**
 * SANTYPE EDITION — Hover Reactive Text Expression & Math Parity Suite
 *
 * Verifies:
 *  1. Generated expressions for all 5 default presets (Dock Magnify, Fat Lean, Repel, Spotlight, Stretch Wave).
 *  2. ES5 compliance (no let/const/arrow/template literals in generated AE expression strings).
 *  3. Locale independence: uses `effect("Radius")(1)` instead of `("Slider")`.
 *  4. Evaluates generated expressions in a simulated After Effects sandbox with mock objects.
 *  5. Mode B per-character expression generation and swap hysteresis.
 */
var assert = require("assert");
var engine = require("../js/hoverTextEngine.js");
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

console.log("=== Hover Reactive Text — Expression & Parity Suite ===");

var sampleText = "Hover Reactive Text";
var measured = engine.measureCharacterPositionsPx(sampleText, { font: "ArialMT", fontSize: 72, tracking: 0 });
var fakeRect = { left: -300, top: -50, width: 600, height: 100 };
var bake = engine.bakeCharacterCenters(measured, fakeRect, "center", "characters");

test("1. bake object contains cx, cy, w, and line arrays", function () {
    assert.strictEqual(bake.cx.length, bake.characters.length);
    assert.strictEqual(bake.cy.length, bake.characters.length);
    assert.strictEqual(bake.w.length, bake.characters.length);
    assert.strictEqual(bake.line.length, bake.characters.length);
    assert.ok(bake.w[0] > 0, "First character width > 0");
    assert.strictEqual(bake.line[0], 0);
});

test("2. Default config builds clean animators without ES6 syntax", function () {
    var cfg = hoverProps.createDefaultHoverConfig();
    var animators = engine.buildAnimators(cfg, bake);
    assert.ok(Array.isArray(animators) && animators.length >= 1);

    animators.forEach(function (anim) {
        assert.ok(anim.name, "Animator has name");
        assert.ok(anim.selector, "Animator has selector expression");
        assert.ok(anim.props.length > 0, "Animator has at least 1 property");

        // Verify ES5 compliance in selector
        assert.ok(anim.selector.indexOf("let ") < 0, "No 'let ' in selector");
        assert.ok(anim.selector.indexOf("const ") < 0, "No 'const ' in selector");
        assert.ok(anim.selector.indexOf("=>") < 0, "No '=>' in selector");
        assert.ok(anim.selector.indexOf("`") < 0, "No template literals in selector");

        // Verify locale independence
        assert.ok(anim.selector.indexOf('effect("Radius")(1)') >= 0, "Uses effect('Radius')(1)");
        assert.ok(anim.selector.indexOf('effect("Softness")(1)') >= 0, "Uses effect('Softness')(1)");
        assert.ok(anim.selector.indexOf('effect("Trail")(1)') >= 0, "Uses effect('Trail')(1)");
        assert.ok(anim.selector.indexOf('effect("Intensity")(1)') >= 0, "Uses effect('Intensity')(1)");
    });
});

test("3. All default presets generate valid animators", function () {
    var presets = hoverProps.HOVER_DEFAULT_PRESETS;
    assert.ok(presets.length >= 5, "Has at least 5 default presets");

    presets.forEach(function (preset) {
        var baseCfg = hoverProps.createDefaultHoverConfig();
        var cfg = hoverProps.applyPresetToConfig(baseCfg, preset);
        var anims = engine.buildAnimators(cfg, bake);
        assert.ok(anims.length >= 1, "Preset '" + preset.name + "' produces at least 1 animator");

        if (preset.id === "dock_magnify") {
            var roomAnim = anims.find(function (a) { return a.name === "SANT Hover Room"; });
            assert.ok(roomAnim, "Dock Magnify creates 'SANT Hover Room'");
        }
        if (preset.id === "repel") {
            var othVec = anims.find(function (a) { return a.name === "SANT Hover Others Vec"; });
            assert.ok(othVec, "Repel creates 'SANT Hover Others Vec'");
        }
        if (preset.id === "fat_lean") {
            var dirAnim = anims.find(function (a) { return a.name === "SANT Hover Core Dir"; });
            assert.ok(dirAnim, "Fat Lean creates 'SANT Hover Core Dir'");
        }
    });
});

test("4. Sandbox evaluation of generated Core & Room selectors", function () {
    var baseCfg = hoverProps.createDefaultHoverConfig();
    var dockPreset = hoverProps.HOVER_DEFAULT_PRESETS.find(function (p) { return p.id === "dock_magnify"; });
    var cfg = hoverProps.applyPresetToConfig(baseCfg, dockPreset);
    var anims = engine.buildAnimators(cfg, bake);
    var coreAnim = anims.find(function (a) { return a.name === "SANT Hover Core"; });
    var roomAnim = anims.find(function (a) { return a.name === "SANT Hover Room"; });

    // Create After Effects expression sandbox environment
    function runExpression(exprStr, tIdx, cursorX, cursorY) {
        var mockCtrl = {
            effect: function (name) {
                return function (propIdx) {
                    if (name === "Radius") return 180;
                    if (name === "Softness") return 60;
                    if (name === "Trail") return 0.35;
                    if (name === "Intensity") return 100;
                    return 0;
                };
            },
            anchorPoint: [0, 0],
            toComp: function (pt) { return [cursorX, cursorY]; }
        };
        var thisComp = {
            layer: function (name) { return mockCtrl; }
        };
        var fromComp = function (pt) { return pt; };
        var time = 0.5;
        var textIndex = tIdx;
        var textTotal = bake.cx.length;

        // In AE expressions, the last statement value is returned. In JS eval(expr) does the same.
        return eval(exprStr);
    }

    // Evaluate for character 1 when cursor is right at char 1 position
    var c1 = runExpression(coreAnim.selector, 1, bake.cx[0], bake.cy[0]);
    assert.ok(typeof c1 === "number" && isFinite(c1), "Core selector returns finite number");
    assert.ok(c1 > 80, "Char 1 near cursor has strong influence (>80%)");

    // Evaluate for character 1 when cursor is very far away
    var cFar = runExpression(coreAnim.selector, 1, 9999, 9999);
    assert.strictEqual(cFar, 0, "Char 1 far from cursor has 0% influence");

    // Evaluate Make Room selector
    var r1 = runExpression(roomAnim.selector, 1, bake.cx[2], bake.cy[2]);
    assert.ok(Array.isArray(r1) && r1.length === 3, "Room selector returns [x, 0, 0]");
    assert.strictEqual(r1[1], 0);
    assert.strictEqual(r1[2], 0);
});

test("5. Mode B expression generator produces valid expressions", function () {
    var cfg = hoverProps.createDefaultHoverConfig();
    var exprs = engine.buildModeBExpressions(cfg, "SANT Hover 1", "ALT", 0.5);
    assert.ok(exprs.scale, "Mode B has scale expr");
    assert.ok(exprs.rotation, "Mode B has rotation expr");
    assert.ok(exprs.position, "Mode B has position expr");
    assert.ok(exprs.opacity, "Mode B has opacity expr");
    assert.ok(exprs.sourceText, "Mode B has sourceText expr");
    assert.ok(exprs.sourceText.indexOf('infl > 0.5') >= 0, "Source text has hysteresis threshold");
});

console.log("\nSummary: " + passed + " passed, " + failed + " failed.");
if (failed > 0) process.exit(1);
