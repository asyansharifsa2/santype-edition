/**
 * SANTYPE EDITION — Text Morphing Engine Unit Tests
 * File: tests/test_text_morph.cjs
 */

const assert = require('assert');
const path = require('path');
const TME = require('../js/textMorphEngine.js');

console.log('==================================================================');
console.log('  TEST SUITE: Text Morphing Engine (MagicMorphing Core)');
console.log('==================================================================');

let totalTests = 0;
let passedTests = 0;

function runTest(name, fn) {
    totalTests++;
    try {
        fn();
        passedTests++;
        console.log(`  [PASS] ${name}`);
    } catch (err) {
        console.error(`  [FAIL] ${name}`);
        console.error('         ' + err.message);
        if (err.stack) {
            console.error(err.stack.split('\n').slice(1, 3).join('\n'));
        }
    }
}

// -----------------------------------------------------------------------------
// TEST 1: De Casteljau Subdivision Math & Zero-Pixel Silhouette Deviation
// -----------------------------------------------------------------------------
runTest('De Casteljau cubic subdivision splits curve accurately without distortion', () => {
    const p0 = [0, 0];
    const cp0 = [0, 100];
    const cp1 = [100, 100];
    const p1 = [100, 0];

    const split = TME.subdivideCubicBezier(p0, cp0, cp1, p1, 0.5);
    assert(split.splitPoint, 'Must return splitPoint');
    
    // For symmetric curve at t=0.5:
    // x = 0.125*0 + 3*0.25*0.5*0 + 3*0.5*0.25*100 + 0.125*100 = 37.5 + 12.5 = 50
    // y = 0.125*0 + 3*0.25*0.5*100 + 3*0.5*0.25*100 + 0.125*0 = 37.5 + 37.5 = 75
    assert.strictEqual(Math.round(split.splitPoint[0]), 50);
    assert.strictEqual(Math.round(split.splitPoint[1]), 75);

    // End of left must match splitPoint
    assert.strictEqual(split.left.p1[0], split.splitPoint[0]);
    assert.strictEqual(split.left.p1[1], split.splitPoint[1]);
    // Start of right must match splitPoint
    assert.strictEqual(split.right.p0[0], split.splitPoint[0]);
    assert.strictEqual(split.right.p0[1], split.splitPoint[1]);
});

// -----------------------------------------------------------------------------
// TEST 2: Equalizer Point Count: NA == NB
// -----------------------------------------------------------------------------
runTest('equalizePathPoints ensures N_A == N_B using De Casteljau subdivision', () => {
    // Triangle (3 vertices)
    const triangle = {
        vertices: [[0, 0], [100, 0], [50, 100]],
        inTangents: [[0, 0], [0, 0], [0, 0]],
        outTangents: [[0, 0], [0, 0], [0, 0]],
        closed: true
    };

    // Octagon (8 vertices)
    const octagon = {
        vertices: [
            [30, 0], [70, 0], [100, 30], [100, 70],
            [70, 100], [30, 100], [0, 70], [0, 30]
        ],
        inTangents: Array(8).fill([0, 0]),
        outTangents: Array(8).fill([0, 0]),
        closed: true
    };

    const res = TME.equalizePathPoints(triangle, octagon);
    assert.strictEqual(res.shapeA.vertices.length, res.shapeB.vertices.length);
    assert.strictEqual(res.shapeA.vertices.length, 8);
    assert.strictEqual(res.shapeB.vertices.length, 8);
    assert.strictEqual(res.shapeA.inTangents.length, 8);
    assert.strictEqual(res.shapeA.outTangents.length, 8);
});

// -----------------------------------------------------------------------------
// TEST 3: Anti-Twist Optimizer (findOptimalCyclicShift)
// -----------------------------------------------------------------------------
runTest('findOptimalCyclicShift detects shifted starting vertex and prevents twist', () => {
    // Shape A: Square with vertices at (0,0), (10,0), (10,10), (0,10)
    const shapeA = {
        vertices: [[0, 0], [10, 0], [10, 10], [0, 10]],
        inTangents: [[0, 0], [0, 0], [0, 0], [0, 0]],
        outTangents: [[0, 0], [0, 0], [0, 0], [0, 0]],
        closed: true
    };

    // Shape B: Same square but cyclically rotated by 2 (starting at 10,10)
    const shapeB = {
        vertices: [[10, 10], [0, 10], [0, 0], [10, 0]],
        inTangents: [[0, 0], [0, 0], [0, 0], [0, 0]],
        outTangents: [[0, 0], [0, 0], [0, 0], [0, 0]],
        closed: true
    };

    const opt = TME.findOptimalCyclicShift(shapeA, shapeB);
    assert.strictEqual(opt.minCost, 0, 'Cost must be 0 for identical geometry');
    // Aligned Shape B must now have vertices matching Shape A in exact 1-to-1 order
    assert.deepStrictEqual(opt.alignedShapeB.vertices[0], [0, 0]);
    assert.deepStrictEqual(opt.alignedShapeB.vertices[1], [10, 0]);
    assert.deepStrictEqual(opt.alignedShapeB.vertices[2], [10, 10]);
    assert.deepStrictEqual(opt.alignedShapeB.vertices[3], [0, 10]);
});

runTest('findOptimalCyclicShift handles reversed winding direction without twist', () => {
    const shapeA = {
        vertices: [[0, 0], [10, 0], [10, 10], [0, 10]],
        inTangents: [[0, 0], [0, 0], [0, 0], [0, 0]],
        outTangents: [[0, 0], [0, 0], [0, 0], [0, 0]],
        closed: true
    };

    // Shape B: Reversed order (0,0), (0,10), (10,10), (10,0)
    const shapeB = {
        vertices: [[0, 0], [0, 10], [10, 10], [10, 0]],
        inTangents: [[0, 0], [0, 0], [0, 0], [0, 0]],
        outTangents: [[0, 0], [0, 0], [0, 0], [0, 0]],
        closed: true
    };

    const opt = TME.findOptimalCyclicShift(shapeA, shapeB);
    assert.strictEqual(opt.dir, -1, 'Must detect reversed winding direction');
    assert.strictEqual(opt.minCost, 0, 'Cost must be 0 after reversing direction');
    assert.deepStrictEqual(opt.alignedShapeB.vertices[0], [0, 0]);
    assert.deepStrictEqual(opt.alignedShapeB.vertices[1], [10, 0]);
});

// -----------------------------------------------------------------------------
// TEST 4: Counter Glyphs / Hole Detection and Pairing (e.g. 'O' -> 'I')
// -----------------------------------------------------------------------------
runTest('pairTextGlyphs correctly handles hollow letter (O) morphing into solid (I)', () => {
    // Generate 'O' (has 1 outer + 1 inner hole)
    const contoursO = TME.generateSyntheticGlyphContours('O', 100, 0, 100);
    assert.strictEqual(contoursO.length, 2, "Glyph 'O' must produce 2 contours (outer + hole)");

    // Generate 'I' (has 1 outer + 0 inner hole)
    const contoursI = TME.generateSyntheticGlyphContours('I', 100, 0, 100);
    assert.strictEqual(contoursI.length, 1, "Glyph 'I' must produce 1 contour (solid)");

    const pairs = TME.pairTextGlyphs(contoursO, contoursI);
    assert.strictEqual(pairs.length, 2, 'Must create 2 pairs: 1 outer-to-outer and 1 hole collapse');

    const outerPair = pairs.find(p => p.type === 'outer');
    const holePair = pairs.find(p => p.type === 'hole');

    assert(outerPair, 'Must have an outer pair');
    assert(holePair, 'Must have a hole pair');

    assert.strictEqual(outerPair.startShape.vertices.length, outerPair.endShape.vertices.length);
    assert.strictEqual(holePair.startShape.vertices.length, holePair.endShape.vertices.length);

    // In holePair, endShape must be collapsed at centroid
    const endVerts = holePair.endShape.vertices;
    const firstX = endVerts[0][0];
    const firstY = endVerts[0][1];
    for (let i = 1; i < endVerts.length; i++) {
        assert(Math.abs(endVerts[i][0] - firstX) < 1e-4, 'Hole end shape vertices must converge at centroid');
        assert(Math.abs(endVerts[i][1] - firstY) < 1e-4, 'Hole end shape vertices must converge at centroid');
    }
});

// -----------------------------------------------------------------------------
// TEST 5: Shape Interpolation at progress 0, 0.5, 1.0 (60 FPS Simulation)
// -----------------------------------------------------------------------------
runTest('interpolateShapeKeyframe smoothly interpolates vertices and tangents', () => {
    const shapeA = {
        vertices: [[0, 0], [100, 0]],
        inTangents: [[0, -10], [0, -10]],
        outTangents: [[0, 10], [0, 10]],
        closed: true
    };
    const shapeB = {
        vertices: [[20, 40], [120, 80]],
        inTangents: [[-5, -20], [-5, -20]],
        outTangents: [[5, 20], [5, 20]],
        closed: true
    };

    // At progress 0: equals shapeA
    const at0 = TME.interpolateShapeKeyframe(shapeA, shapeB, 0.0);
    assert.strictEqual(at0.vertices[0][0], 0);
    assert.strictEqual(at0.vertices[0][1], 0);

    // At progress 0.5: exactly halfway
    const atHalf = TME.interpolateShapeKeyframe(shapeA, shapeB, 0.5);
    assert.strictEqual(atHalf.vertices[0][0], 10);
    assert.strictEqual(atHalf.vertices[0][1], 20);
    assert.strictEqual(atHalf.vertices[1][0], 110);
    assert.strictEqual(atHalf.vertices[1][1], 40);

    // At progress 1: equals shapeB
    const at1 = TME.interpolateShapeKeyframe(shapeA, shapeB, 1.0);
    assert.strictEqual(at1.vertices[0][0], 20);
    assert.strictEqual(at1.vertices[0][1], 40);
});

// -----------------------------------------------------------------------------
// TEST 6: buildMorphPlan with Stagger and Easing
// -----------------------------------------------------------------------------
runTest('buildMorphPlan computes wave stagger offsets and durations cleanly', () => {
    const cA = TME.generateSyntheticGlyphContours('HI', 80, 0, 80);
    const cB = TME.generateSyntheticGlyphContours('BYE', 80, 0, 80);

    const plan = TME.buildMorphPlan(cA, cB, {
        duration: 2.0,
        stagger: 0.25,
        curve: 'elastic'
    });

    assert.strictEqual(plan.duration, 2.0);
    assert.strictEqual(plan.stagger, 0.25);
    assert.strictEqual(plan.curve, 'elastic');
    assert(plan.pairs.length >= 2, 'Should pair all glyph contours');

    // First pair starts at ratio 0
    assert.strictEqual(plan.pairs[0].startRatio, 0);
    // Last pair starts at ratio close to stagger (0.25)
    const lastPair = plan.pairs[plan.pairs.length - 1];
    assert(lastPair.startRatio <= 0.25);
    assert(lastPair.endRatio > lastPair.startRatio);
});

// -----------------------------------------------------------------------------
// TEST 7: Integration & File Structure Verification
// -----------------------------------------------------------------------------
runTest('host.jsx contains SANT_inspectTextForMorph & SANT_applyTextMorph (ES3)', () => {
    const fs = require('fs');
    const hostCode = fs.readFileSync(path.join(__dirname, '../host/host.jsx'), 'utf8');
    assert(hostCode.includes('function SANT_inspectTextForMorph'), 'host.jsx must define SANT_inspectTextForMorph');
    assert(hostCode.includes('function SANT_applyTextMorph'), 'host.jsx must define SANT_applyTextMorph');
    assert(hostCode.includes('TA.api.inspectTextForMorph'), 'host.jsx must register TA.api.inspectTextForMorph');
    assert(hostCode.includes('TA.api.applyTextMorph'), 'host.jsx must register TA.api.applyTextMorph');
    assert(hostCode.includes('app.beginUndoGroup("SANTYPE Text Morphing")'), 'host.jsx must wrap apply in undo group');
});

runTest('index.html has #page-text-morph and loads js/textMorphEngine.js', () => {
    const fs = require('fs');
    const indexHtml = fs.readFileSync(path.join(__dirname, '../index.html'), 'utf8');
    assert(indexHtml.includes('id="page-text-morph"'), 'index.html must have page-text-morph container');
    assert(/src="js\/textMorphEngine\.js(\?[^"]*)?"/.test(indexHtml), 'index.html must load js/textMorphEngine.js');
});

runTest('js/app.js registers text-morph under CREATIVE MOTION and defines buildTextMorphTool', () => {
    const fs = require('fs');
    const appJs = fs.readFileSync(path.join(__dirname, '../js/app.js'), 'utf8');
    assert(appJs.includes('id: "text-morph"'), 'app.js must register text-morph tool');
    assert(appJs.includes('category: "CREATIVE MOTION"'), 'text-morph must be in CREATIVE MOTION category');
    assert(appJs.includes('function buildTextMorphTool'), 'app.js must define buildTextMorphTool');
});

runTest('js/preview.js defines P.renderTextMorphCanvas without re-adding legacy dictionary', () => {
    const fs = require('fs');
    const previewJs = fs.readFileSync(path.join(__dirname, '../js/preview.js'), 'utf8');
    assert(previewJs.includes('P.renderTextMorphCanvas = function'), 'preview.js must define renderTextMorphCanvas');
    assert(!previewJs.includes('"text-morph": renderMorphPreview'), 'preview.js must not register removed legacy dict entry');
});

// -----------------------------------------------------------------------------
// TEST 8: Canvas Renderer Execution with Mock 2D Context
// -----------------------------------------------------------------------------
runTest('P.renderTextMorphCanvas renders without throwing on mock canvas', () => {
    // Setup minimal DOM window mock if not in browser
    const mockCtx = {
        clearRect: () => {},
        fillRect: () => {},
        beginPath: () => {},
        moveTo: () => {},
        lineTo: () => {},
        bezierCurveTo: () => {},
        closePath: () => {},
        stroke: () => {},
        fill: () => {},
        save: () => {},
        restore: () => {},
        arc: () => {},
        setLineDash: () => {},
        fillText: () => {}
    };
    const mockCanvas = {
        width: 680,
        height: 240,
        getContext: () => mockCtx
    };

    // Require preview.js in simulated window
    const windowMock = { TAPreview: {}, SANTYPEPreviewEngine: {} };
    const fs = require('fs');
    const previewCode = fs.readFileSync(path.join(__dirname, '../js/preview.js'), 'utf8');
    const fn = new Function('window', 'global', previewCode);
    fn(windowMock, windowMock);

    const cA = TME.generateSyntheticGlyphContours('O', 80, 0, 80);
    const cB = TME.generateSyntheticGlyphContours('A', 80, 0, 80);
    const plan = TME.buildMorphPlan(cA, cB, { duration: 1.5, stagger: 0.1 });

    global.SANT_TextMorphEngine = TME;
    assert.doesNotThrow(() => {
        windowMock.TAPreview.renderTextMorphCanvas(mockCanvas, plan, 0.5, { showVertices: true });
    }, 'renderTextMorphCanvas should execute cleanly on 2D context');
});

console.log('==================================================================');
console.log(`  RESULTS: ${passedTests} / ${totalTests} tests passed`);
console.log('==================================================================');

if (passedTests !== totalTests) {
    process.exit(1);
}
