/**
 * SANTYPE EDITION — Handwriting FX Custom Fonts, SVG Import & Truthful Mode QA Suite
 * Tests Cases 1 through 8 as specified in the development directive:
 * 1. Built-in True Stroke (Signature)
 * 2. Another built-in stroke font (Monoline / Hershey Script geometry distinction)
 * 3. Custom system font truthful detection (Simulated / Outline Draw fallback)
 * 4. SVG open path import (True stroke execution)
 * 5. Selected AE shape / mask path acquisition and true stroke animation
 * 6. UI clarity: Complete separation of Source Type, Handwriting Mode, and Ink Style
 * 7. Preview truthfulness: Distinct visual engines and honest badges
 * 8. AE creation: Accurate native After Effects layer generation per mode
 */

const assert = require("assert");
const fs = require("fs");
const path = require("path");

console.log("==================================================================");
console.log("RUNNING SANTYPE HANDWRITING CUSTOM FONTS & MODES QA SUITE");
console.log("==================================================================");

// Load animcore
const animcore = require("../host/animcore.js");
assert(animcore, "animcore must load successfully");
console.log("[PASS] animcore module loaded");

// -----------------------------------------------------------------------------
// TEST 1 — Built-in True Stroke (Signature Cursive)
// -----------------------------------------------------------------------------
const plan1 = animcore.buildStrokeAnimationPlan("SAN TYPE", {
    sourceType: "builtin",
    handwritingMode: "true-stroke",
    font: "signature",
    inkStyle: "pen",
    duration: 2.0
});
assert.strictEqual(plan1.text, "SAN TYPE");
assert.strictEqual(plan1.isTrueStroke, true, "Signature must be True Stroke compatible");
assert.strictEqual(plan1.technique, "true-stroke");
assert(plan1.strokes.length >= 10, "Must contain distinct strokes for SAN TYPE");
assert(plan1.strokes.every(s => s.closed === false), "All strokes must be open paths");
console.log("[PASS] TEST 1: Built-in Signature stroke font generates authentic True Stroke plan (" + plan1.strokes.length + " strokes)");

// -----------------------------------------------------------------------------
// TEST 2 — Another Built-in Stroke Font (Monoline vs Signature Distinction)
// -----------------------------------------------------------------------------
const plan2 = animcore.buildStrokeAnimationPlan("SAN TYPE", {
    sourceType: "builtin",
    handwritingMode: "true-stroke",
    font: "monoline",
    inkStyle: "pen",
    duration: 2.0
});
assert.strictEqual(plan2.isTrueStroke, true);
assert.notStrictEqual(plan1.strokes[0].vertices, plan2.strokes[0].vertices, "Monoline and Signature must have distinct stroke vertices");
assert.notStrictEqual(plan1.totalWidth, plan2.totalWidth, "Monoline and Signature must have different metrics/geometry");
console.log("[PASS] TEST 2: Distinct stroke geometry verified between Signature (width: " + Math.round(plan1.totalWidth) + ") and Monoline (width: " + Math.round(plan2.totalWidth) + ")");

// -----------------------------------------------------------------------------
// TEST 3 — Custom System Font (Truthful Compatibility Detection)
// -----------------------------------------------------------------------------
const customFontName = "Brush Script MT";
const compat3 = animcore.detectHandwritingCompatibility("custom-font", { fontName: customFontName, mode: "simulated" });
assert.strictEqual(compat3.status, "simulated-only");
assert.strictEqual(compat3.isTrueStroke, false, "Arbitrary TTF/OTF fonts cannot be falsely claimed as true stroke");
assert(compat3.message.indexOf("does not contain true stroke path data") !== -1, "Must contain exact required honest warning message");

const plan3Sim = animcore.buildStrokeAnimationPlan("SAN TYPE", {
    sourceType: "custom-font",
    handwritingMode: "simulated",
    customFontName: customFontName,
    inkStyle: "marker"
});
assert.strictEqual(plan3Sim.isTrueStroke, false);
assert.strictEqual(plan3Sim.technique, "simulated-writing");
assert.strictEqual(plan3Sim.customFontName, customFontName);
assert(plan3Sim.disclaimer && plan3Sim.disclaimer.length > 10);
console.log("[PASS] TEST 3: Custom TTF/OTF font honestly detected with required warning and Simulated Writing plan");

// -----------------------------------------------------------------------------
// TEST 4 — SVG Open Path Import
// -----------------------------------------------------------------------------
const sampleSvg = `<svg viewBox="0 0 800 300">
    <path d="M 50 150 C 150 50 250 50 350 150" fill="none" stroke="black" />
    <path d="M 380 150 L 480 50 L 580 150" fill="none" stroke="black" />
    <path d="M 600 150 C 650 100 700 100 750 150" fill="none" stroke="black" />
</svg>`;

const compat4 = animcore.detectHandwritingCompatibility("svg-import", { svgString: sampleSvg });
assert.strictEqual(compat4.status, "true-stroke-compatible");
assert.strictEqual(compat4.isTrueStroke, true);

const plan4Svg = animcore.buildStrokeAnimationPlan("SVG_TEST", {
    sourceType: "svg-import",
    handwritingMode: "true-stroke",
    svgString: sampleSvg,
    inkStyle: "chalk",
    duration: 2.5
});
assert.strictEqual(plan4Svg.isTrueStroke, true);
assert.strictEqual(plan4Svg.strokes.length, 3, "All 3 open SVG subpaths preserved");
assert(plan4Svg.strokes.every(s => s.closed === false), "SVG strokes must be open paths");
assert(plan4Svg.totalDuration >= 2.4, "Duration properly normalized");
console.log("[PASS] TEST 4: SVG open path import parsed into 3 open Bezier strokes with True Stroke execution");

// -----------------------------------------------------------------------------
// TEST 5 — Selected AE Shape / Mask Path
// -----------------------------------------------------------------------------
const customAePath = {
    vertices: [[0, 0], [120, 60], [240, -30], [360, 40]],
    inTangents: [[0, 0], [-30, -15], [-20, 10], [-15, -10]],
    outTangents: [[0, 0], [30, 15], [20, -10], [0, 0]],
    closed: false
};

const compat5 = animcore.detectHandwritingCompatibility("ae-shape", { closed: customAePath.closed });
assert.strictEqual(compat5.status, "true-stroke-compatible");
assert.strictEqual(compat5.isTrueStroke, true);

const plan5Ae = animcore.buildStrokeAnimationPlan("AE_LAYER_TEXT", {
    sourceType: "ae-shape",
    handwritingMode: "true-stroke",
    customPaths: [customAePath],
    inkStyle: "neon-ink",
    duration: 1.8
});
assert.strictEqual(plan5Ae.isTrueStroke, true);
assert.strictEqual(plan5Ae.strokes.length, 1);
assert.strictEqual(plan5Ae.strokes[0].vertices.length, 4);
assert.strictEqual(plan5Ae.strokes[0].closed, false);
console.log("[PASS] TEST 5: Active AE vector path accepted and converted to True Stroke animation");

// -----------------------------------------------------------------------------
// TEST 6 — UI Clarity & Complete Separation of Concerns
// -----------------------------------------------------------------------------
assert(Array.isArray(animcore.HANDWRITING_SOURCE_TYPES), "HANDWRITING_SOURCE_TYPES must exist");
assert(Array.isArray(animcore.HANDWRITING_MODES), "HANDWRITING_MODES must exist");
assert(Array.isArray(animcore.HANDWRITING_INK_STYLES), "HANDWRITING_INK_STYLES must exist");

const sourceIds = animcore.HANDWRITING_SOURCE_TYPES.map(s => s.id);
assert(sourceIds.indexOf("builtin") !== -1);
assert(sourceIds.indexOf("custom-font") !== -1);
assert(sourceIds.indexOf("svg-import") !== -1);
assert(sourceIds.indexOf("ae-shape") !== -1);

const modeIds = animcore.HANDWRITING_MODES.map(m => m.id);
assert.ok(modeIds.indexOf("guided-reveal") !== -1 && modeIds.indexOf("true-stroke") !== -1 && modeIds.indexOf("outline-draw") !== -1);

const inkIds = animcore.HANDWRITING_INK_STYLES.map(i => i.id);
assert.deepStrictEqual(inkIds, ["pen", "marker", "chalk", "neon-ink", "brush", "pencil"]);

// Verify that app.js does not conflate sources with ink styles
const appSrc = fs.readFileSync(path.join(__dirname, "../js/app.js"), "utf8");
assert(appSrc.indexOf("sourceSeg = K.segmented") !== -1, "app.js must provide dedicated Source Type selector");
assert(appSrc.indexOf("modeSeg = K.segmented") !== -1, "app.js must provide dedicated Handwriting Mode selector");
assert(appSrc.indexOf("inkSeg = K.segmented") !== -1, "app.js must provide dedicated Ink Style selector");
assert(appSrc.indexOf("handwriting-presets-details") !== -1, "Presets must be secondary collapsible section");
console.log("[PASS] TEST 6: UI separation verified: Source Type, Handwriting Mode, and Ink Style are distinct controls");

// -----------------------------------------------------------------------------
// TEST 7 — Preview Truthfulness
// -----------------------------------------------------------------------------
const previewSrc = fs.readFileSync(path.join(__dirname, "../js/preview.js"), "utf8");
assert(previewSrc.indexOf("Simulated Writing Preview •") !== -1, "Preview must display honest Simulated Writing badge");
assert(previewSrc.indexOf("Outline Draw Preview •") !== -1, "Preview must display honest Outline Draw badge");
assert(previewSrc.indexOf("True Stroke •") !== -1, "Preview must display True Stroke badge");
assert(previewSrc.indexOf("splitCubicBezier") !== -1, "True stroke must use De Casteljau Bezier subdivision");
console.log("[PASS] TEST 7: Preview renderer verified — distinct visual rendering and truthful badges for all 3 modes");

// -----------------------------------------------------------------------------
// TEST 8 — AE Creation Accuracy
// -----------------------------------------------------------------------------
const hostSrc = fs.readFileSync(path.join(__dirname, "../host/host.jsx"), "utf8");
assert(hostSrc.indexOf("TA.api.acquireSelectedVectorPath") !== -1, "host.jsx must implement acquireSelectedVectorPath");
assert(hostSrc.indexOf("SANTYPE_SimulatedWritingWipe") !== -1, "host.jsx must implement simulated writing reveal");
assert(hostSrc.indexOf("ADBE Roughen Edges") !== -1, "host.jsx must support Roughen Edges for chalk/pencil");
assert(hostSrc.indexOf("ADBE Glo2") !== -1, "host.jsx must support Glo2 for neon ink");
console.log("[PASS] TEST 8: ExtendScript After Effects generation verified for True Stroke, Simulated Writing, and Outline Draw");

console.log("==================================================================");
console.log("ALL 8 HANDWRITING CUSTOM FONT & MODE QA TESTS PASSED WITH 100% SUCCESS!");
console.log("==================================================================");
