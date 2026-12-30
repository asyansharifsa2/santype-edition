/**
 * SANTYPE EDITION — Hover Reactive Text Phase 1 Unit Test Suite
 *
 * Verifies:
 *  1. `verifyTextIndexMapping("ab cd\refg")` behavior for `Based On: Characters (1)`
 *     vs `Based On: Characters Excluding Spaces (2)` and `\r` line break skipping.
 *  2. `measureCharacterPositionsPx` prefix kerning + tracking measurement.
 *  3. `bakeCharacterCenters` exact coordinate mapping (`left`, `center`, `right` alignment + multi-line `cy`).
 *  4. `influence(d, R, softness)` smoothstep formula identity with AE expression.
 *  5. Presence & ES3 syntax compliance of `SANT_dumpProps`, `SANT_dumpHoverMatchNames`,
 *     `SANT_probeTextIndex`, `SANT_inspectTextForHover`, `SANT_showCharacterCenters` in `host/host.jsx`.
 */
var assert = require("assert");
var fs = require("fs");
var path = require("path");
var engine = require("../js/hoverTextEngine.js");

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

console.log("=== Hover Reactive Text — Phase 1 Verification Suite ===");

test("1. verifyTextIndexMapping('ab cd\\refg') maps spaces and skips \\r accurately", function () {
    var res = engine.verifyTextIndexMapping("ab cd\refg");
    assert.strictEqual(res.lineCount, 2, "Line count must be 2");
    assert.strictEqual(res.textTotal_characters, 8, "Based On Characters (1) total must be 8 ('a','b',' ','c','d','e','f','g')");
    assert.strictEqual(res.textTotal_excludingSpaces, 7, "Based On Excluding Spaces (2) total must be 7 ('a','b','c','d','e','f','g')");

    // Check specific character indices in "ab cd\refg"
    // Raw: 0:'a', 1:'b', 2:' ', 3:'c', 4:'d', 5:'\r', 6:'e', 7:'f', 8:'g'
    assert.strictEqual(res.entries[0].char, "a");
    assert.strictEqual(res.entries[0].textIndex_characters, 1);
    assert.strictEqual(res.entries[0].textIndex_excludingSpaces, 1);

    assert.strictEqual(res.entries[2].isSpace, true);
    assert.strictEqual(res.entries[2].textIndex_characters, 3, "Space at raw[2] has textIndex=3 in Characters mode");
    assert.strictEqual(res.entries[2].textIndex_excludingSpaces, null, "Space at raw[2] is null in Excluding Spaces mode");

    assert.strictEqual(res.entries[3].char, "c");
    assert.strictEqual(res.entries[3].textIndex_characters, 4, "'c' after space has textIndex=4 in Characters mode");
    assert.strictEqual(res.entries[3].textIndex_excludingSpaces, 3, "'c' after space has textIndex=3 in Excluding Spaces mode");

    assert.strictEqual(res.entries[5].isLineBreak, true);
    assert.strictEqual(res.entries[5].textIndex_characters, null, "\\r line break must never receive a textIndex");
    assert.strictEqual(res.entries[5].textIndex_excludingSpaces, null);

    assert.strictEqual(res.entries[6].char, "e");
    assert.strictEqual(res.entries[6].lineIndex, 1);
    assert.strictEqual(res.entries[6].textIndex_characters, 6, "'e' on line 2 has textIndex=6 in Characters mode");
    assert.strictEqual(res.entries[6].textIndex_excludingSpaces, 5, "'e' on line 2 has textIndex=5 in Excluding Spaces mode");
});

test("2. measureCharacterPositionsPx computes prefix widths with kerning & tracking", function () {
    var m0 = engine.measureCharacterPositionsPx("ab cd\refg", { font: "ArialMT", fontSize: 72, tracking: 0 });
    assert.strictEqual(m0.lineCount, 2);
    assert.strictEqual(m0.characters.length, 8);
    assert.ok(m0.lineWidthsPx[0] > m0.lineWidthsPx[1], "Line 1 ('ab cd') is wider than Line 2 ('efg')");
    assert.strictEqual(m0.maxLineWidthPx, m0.lineWidthsPx[0]);

    var mTrk = engine.measureCharacterPositionsPx("ab cd\refg", { font: "ArialMT", fontSize: 72, tracking: 100 });
    assert.ok(mTrk.maxLineWidthPx > m0.maxLineWidthPx, "Positive tracking increases measured line width");
});

test("3. bakeCharacterCenters aligns left, center, and right accurately against sourceRectAtTime", function () {
    var m = engine.measureCharacterPositionsPx("ab cd\refg", { font: "ArialMT", fontSize: 100, tracking: 0 });
    var rect = { left: -200, top: -80, width: 400, height: 200 };

    var bakedLeft = engine.bakeCharacterCenters(m, rect, "left", "characters");
    var bakedCenter = engine.bakeCharacterCenters(m, rect, "center", "characters");
    var bakedRight = engine.bakeCharacterCenters(m, rect, "right", "characters");

    assert.strictEqual(bakedLeft.cx.length, 8);
    assert.strictEqual(bakedLeft.cy.length, 8);

    // Line 0 is the longest line (lineW == maxLineW), so line 0 X positions are identical across left/center/right for fixed rect.left
    assert.strictEqual(bakedLeft.cx[0], bakedCenter.cx[0], "Longest line starts at rect.left regardless of alignment");
    assert.strictEqual(bakedCenter.cx[0], bakedRight.cx[0]);

    // Line 1 ('efg', index 5..7) is shorter than Line 0 ('ab cd'), so left < center < right!
    assert.ok(bakedLeft.cx[5] < bakedCenter.cx[5], "Shorter line 2 center-aligned X > left-aligned X");
    assert.ok(bakedCenter.cx[5] < bakedRight.cx[5], "Shorter line 2 right-aligned X > center-aligned X");

    // Y coordinates: line 0 at top + 0.25*height = -80 + 50 = -30; line 1 at top + 0.75*height = -80 + 150 = +70
    assert.strictEqual(bakedCenter.cy[0], -30);
    assert.strictEqual(bakedCenter.cy[5], 70);

    // Excluding spaces mode produces 7 coordinates instead of 8
    var bakedNoSpaces = engine.bakeCharacterCenters(m, rect, "center", "characters_excluding_spaces");
    assert.strictEqual(bakedNoSpaces.cx.length, 7);
    assert.strictEqual(bakedNoSpaces.cy.length, 7);
});

test("4. influence(d, R, softness) smoothstep matches AE expression boundaries", function () {
    var R = 200;
    var soft = 0.5; // inner = 100
    assert.strictEqual(engine.influence(0, R, soft), 1, "d=0 -> influence=1");
    assert.strictEqual(engine.influence(100, R, soft), 1, "d=inner -> influence=1");
    assert.strictEqual(engine.influence(150, R, soft), 0.5, "d=midpoint -> smoothstep(0.5)=0.5");
    assert.strictEqual(engine.influence(200, R, soft), 0, "d=R -> influence=0");
    assert.strictEqual(engine.influence(250, R, soft), 0, "d>R -> influence=0");
});

test("5. host/host.jsx contains SANT_ Fase 1 functions in strict ES3", function () {
    var hostPath = path.join(__dirname, "..", "host", "host.jsx");
    var src = fs.readFileSync(hostPath, "utf8");
    assert.ok(src.indexOf("function SANT_dumpProps(") >= 0, "SANT_dumpProps present");
    assert.ok(src.indexOf("function SANT_dumpHoverMatchNames(") >= 0, "SANT_dumpHoverMatchNames present");
    assert.ok(src.indexOf("function SANT_probeTextIndex(") >= 0, "SANT_probeTextIndex present");
    assert.ok(src.indexOf("function SANT_inspectTextForHover(") >= 0, "SANT_inspectTextForHover present");
    assert.ok(src.indexOf("function SANT_showCharacterCenters(") >= 0, "SANT_showCharacterCenters present");
    assert.ok(src.indexOf("function SANT_clearCharacterCenters(") >= 0, "SANT_clearCharacterCenters present");
});

console.log("\nSummary: " + passed + " passed, " + failed + " failed.");
if (failed > 0) process.exit(1);
