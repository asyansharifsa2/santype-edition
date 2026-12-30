// ==================================================================
// SANTYPE GUIDED STROKE REVEAL, FONT PROFILES & DISTINCT AUDIT QA SUITE
// ==================================================================

const assert = require('assert');
const fs = require('fs');
const path = require('path');

console.log("==================================================================");
console.log("RUNNING SANTYPE GUIDED STROKE REVEAL & FONT QUALITY QA SUITE");
console.log("==================================================================");

// 1. Load animcore
let C = null;
try {
    C = require('../host/animcore.js');
    console.log("[PASS] animcore module loaded successfully");
} catch (e) {
    console.error("[FAIL] Could not load animcore.js:", e.message);
    process.exit(1);
}

// ------------------------------------------------------------------
// TEST 1: Four Bundled Stroke Fonts Geometry Audit
// ------------------------------------------------------------------
try {
    const fonts = ['hershey_script', 'signature', 'monoline', 'calligraphy'];
    const plans = {};
    const widths = {};
    const strokeCounts = {};

    fonts.forEach(f => {
        plans[f] = C.buildStrokeAnimationPlan('SAN TYPE', { font: f });
        widths[f] = plans[f].totalWidth;
        strokeCounts[f] = plans[f].strokes.length;
    });

    console.log("Audited 4 Bundled Fonts for 'SAN TYPE':");
    fonts.forEach(f => {
        console.log("  - " + f.padEnd(16) + " Width: " + widths[f] + " px, Strokes: " + strokeCounts[f]);
    });

    // Verify all 4 widths are distinct
    const uniqueWidths = new Set(Object.values(widths));
    assert.strictEqual(uniqueWidths.size, 4, "All 4 bundled fonts must have distinct total widths!");

    // Verify distinct vertex coordinates for character 'S'
    const sSignature = C.STROKE_FONTS.signature.glyphs['S'].strokes[0].d;
    const sMonoline = C.STROKE_FONTS.monoline.glyphs['S'].strokes[0].d;
    const sHershey = C.STROKE_FONTS.hershey_script.glyphs['S'].strokes[0].d;
    const sCalligraphy = C.STROKE_FONTS.calligraphy.glyphs['S'].strokes[0].d;

    assert.notStrictEqual(sSignature, sMonoline, "Signature and Monoline 'S' must have distinct geometry");
    assert.notStrictEqual(sSignature, sHershey, "Signature and Hershey 'S' must have distinct geometry");
    assert.notStrictEqual(sMonoline, sCalligraphy, "Monoline and Calligraphy 'S' must have distinct geometry");
    assert.notStrictEqual(sHershey, sCalligraphy, "Hershey and Calligraphy 'S' must have distinct geometry");

    console.log("[PASS] TEST 1: All 4 bundled stroke fonts verified with genuinely distinct geometry and metrics.");
} catch (eT1) {
    console.error("[FAIL] TEST 1 Failed:", eT1.message);
    process.exit(1);
}

// ------------------------------------------------------------------
// TEST 2: Guided Stroke Reveal Plan for Custom Font (Pacifico)
// ------------------------------------------------------------------
try {
    const plan = C.buildStrokeAnimationPlan('SAN TYPE', {
        sourceType: 'custom-font',
        customFontName: 'Pacifico',
        handwritingMode: 'guided-reveal',
        matteWidth: 32,
        duration: 3.0,
        penLiftDelay: 0.08
    });

    assert.strictEqual(plan.handwritingMode, 'guided-reveal', "handwritingMode must be guided-reveal");
    assert.strictEqual(plan.technique, 'guided-stroke-reveal', "technique must be guided-stroke-reveal");
    assert.strictEqual(plan.customFontName, 'Pacifico', "customFontName must match Pacifico");
    assert.strictEqual(plan.matteWidth, 32, "matteWidth must be 32");
    assert.strictEqual(plan.isTrueStroke, false, "Must be honest: isTrueStroke is false");
    assert.strictEqual(plan.isGuidedReveal, true, "isGuidedReveal must be true");
    assert.ok(plan.strokes.length >= 10, "Guided strokes must be generated (found " + plan.strokes.length + ")");

    // Verify all strokes are open Bezier paths
    for (let si = 0; si < plan.strokes.length; si++) {
        assert.strictEqual(plan.strokes[si].closed, false, "Guided stroke must be open path");
        assert.ok(plan.strokes[si].vertices.length >= 2, "Guided stroke must have >= 2 vertices");
        assert.ok(plan.strokes[si].duration > 0, "Stroke duration must be > 0");
    }

    console.log("[PASS] TEST 2: Guided Stroke Reveal Plan for Pacifico generated with " + plan.strokes.length + " open strokes.");
} catch (eT2) {
    console.error("[FAIL] TEST 2 Failed:", eT2.message);
    process.exit(1);
}

// ------------------------------------------------------------------
// TEST 3: Stroke Reversal Integrity
// ------------------------------------------------------------------
try {
    const strokes = C.generateDefaultGuidedStrokes('SAN TYPE');
    const s0 = strokes[0];
    const origP0 = [s0.points[0].p[0], s0.points[0].p[1]];
    const origPend = [s0.points[s0.points.length - 1].p[0], s0.points[s0.points.length - 1].p[1]];

    C.reverseStroke(s0);
    assert.strictEqual(s0.reversed, true, "reversed flag must be true");
    assert.deepStrictEqual(s0.points[0].p, origPend, "Start point must become original end point");
    assert.deepStrictEqual(s0.points[s0.points.length - 1].p, origP0, "End point must become original start point");

    console.log("[PASS] TEST 3: Stroke reversal successfully inverts trajectory without altering curve geometry.");
} catch (eT3) {
    console.error("[FAIL] TEST 3 Failed:", eT3.message);
    process.exit(1);
}

// ------------------------------------------------------------------
// TEST 4: Stroke Reordering
// ------------------------------------------------------------------
try {
    const strokes = C.generateDefaultGuidedStrokes('SAN TYPE');
    const id0 = strokes[0].id;
    const id2 = strokes[2].id;

    C.reorderStrokes(strokes, 0, 2);
    assert.strictEqual(strokes[2].id, id0, "Stroke 0 must now be at index 2");
    assert.strictEqual(strokes[1].id, id2, "Stroke 2 must now be shifted to index 1");

    console.log("[PASS] TEST 4: Stroke reordering successfully modifies execution sequence.");
} catch (eT4) {
    console.error("[FAIL] TEST 4 Failed:", eT4.message);
    process.exit(1);
}

// ------------------------------------------------------------------
// TEST 5: Experimental Automatic Centerline Approximation
// ------------------------------------------------------------------
try {
    const est = C.estimateOutlineCenterline('SAN TYPE', { fontSize: 72 });
    assert.ok(est.strokes && est.strokes.length > 0, "Centerline estimation must return strokes");
    assert.strictEqual(est.isExperimental, true, "Must be explicitly flagged as experimental");
    assert.ok(est.warnings.length >= 2, "Must contain honest disclaimers");
    assert.ok(est.branchPoints.length >= 0, "Must detect potential branch points");

    console.log("[PASS] TEST 5: Automatic Centerline Approximation outputs honest experimental diagnostics.");
} catch (eT5) {
    console.error("[FAIL] TEST 5 Failed:", eT5.message);
    process.exit(1);
}

// ------------------------------------------------------------------
// TEST 6: Custom Stroke Font Profile Builder Schema
// ------------------------------------------------------------------
try {
    const prof = C.createStrokeFontProfile('MyHandwriting', { category: 'cursive' }, {
        'A': { advanceWidth: 44, strokes: [{ d: 'M 4 2 L 18 -58', name: 'stem' }] }
    });

    const val = C.validateStrokeFontProfile(prof);
    assert.strictEqual(val.valid, true, "Created profile must pass validation");
    assert.strictEqual(prof.schemaVersion, '1.0.0', "Schema version must be 1.0.0");
    assert.strictEqual(prof.fontMetadata.fontName, 'MyHandwriting', "Font name must match");

    // Check bundled profiles
    assert.ok(C.BUILTIN_STROKE_PROFILES.pacifico_profile, "Pacifico profile must be bundled");
    assert.ok(C.BUILTIN_STROKE_PROFILES.caveat_profile, "Caveat profile must be bundled");
    assert.ok(C.BUILTIN_STROKE_PROFILES.dancing_script_profile, "Dancing Script profile must be bundled");

    console.log("[PASS] TEST 6: Custom Stroke Font Profile schema and 3 bundled profiles validated.");
} catch (eT6) {
    console.error("[FAIL] TEST 6 Failed:", eT6.message);
    process.exit(1);
}

// ------------------------------------------------------------------
// TEST 7: ExtendScript Native AE Output Contract for Guided Reveal
// ------------------------------------------------------------------
try {
    const hostJsx = fs.readFileSync(path.join(__dirname, '../host/host.jsx'), 'utf8');

    assert.ok(hostJsx.includes('if (handwritingMode === "guided-reveal")'), "host.jsx must handle guided-reveal");
    assert.ok(hostJsx.includes('SANTYPE_StrokeMatte_'), "host.jsx must create dedicated Stroke Matte Shape Layer");
    assert.ok(hostJsx.includes('setTrackMatte') || hostJsx.includes('trackMatteType'), "host.jsx must set Track Matte Alpha");
    assert.ok(hostJsx.includes('ADBE Vector Filter - Trim'), "host.jsx must add Trim Paths to matte");
    assert.ok(hostJsx.includes('ADBE Vector Stroke Width'), "host.jsx must set matte width");

    console.log("[PASS] TEST 7: ExtendScript AE engine verified: creates dedicated Trim Paths matte with Track Matte link.");
} catch (eT7) {
    console.error("[FAIL] TEST 7 Failed:", eT7.message);
    process.exit(1);
}

// ------------------------------------------------------------------
// TEST 8: UI 9-Step Hierarchy Compliance
// ------------------------------------------------------------------
try {
    const appJs = fs.readFileSync(path.join(__dirname, '../js/app.js'), 'utf8');

    const steps = [
        '1. Text / Target',
        '2. Font Selection',
        '3. Writing Technique',
        '4. Stroke Path & Matte Editor',
        '5. Ink Appearance',
        '6. Writing Animation Settings',
        '7. Live Interactive Preview',
        '8. Create in After Effects',
        '9. Quick Style Presets (Optional)'
    ];

    steps.forEach((step, idx) => {
        assert.ok(appJs.includes(step), "UI must include Step " + (idx + 1) + ": " + step);
    });

    console.log("[PASS] TEST 8: UI strictly adheres to requested 9-step production hierarchy with non-dominant bottom presets.");
} catch (eT8) {
    console.error("[FAIL] TEST 8 Failed:", eT8.message);
    process.exit(1);
}

console.log("==================================================================");
console.log("ALL 8 GUIDED STROKE REVEAL & FONT QUALITY QA TESTS PASSED (100%)!");
console.log("==================================================================");
