/**
 * SANTYPE EDITION — Phase 1 Handwriting Engine Automated Test Suite
 * Verifies:
 *   1. resolveFontFamily (PostScript -> Family mapping & fallback)
 *   2. Zhang-Suen thinning + L-corner cleanup on synthetic strokes & loops
 *   3. traceSkeleton on open strokes, T-junctions, and closed loops ('O')
 *   4. pruneSpurs removing short spurs (< 6% font height) and healing junctions
 *   5. Ramer-Douglas-Peucker (rdp) + Catmull-Rom relative Bezier (toBezier)
 *   6. orderAndOrientStrokes (LTR per-glyph, top/left start orientation, i/j dot deferral)
 *   7. assignTiming (proportional arc-length duration + pen-lift pause budget)
 *   8. computeAutoStrokeWidth (inkPixels / skeletonPixels * scale * 1.15)
 *   9. Safe handling of empty / whitespace-only inputs
 */
'use strict';

const assert = require('assert');
const path = require('path');
const E = require(path.join(__dirname, '..', 'js', 'handwritingEngine.js'));

let passed = 0;
let failed = 0;

function test(id, name, fn) {
  try {
    fn();
    passed++;
    console.log('  [PASS] ' + id + ' — ' + name);
  } catch (err) {
    failed++;
    console.error('  [FAIL] ' + id + ' — ' + name + '\n         ' + (err.message || err));
  }
}

console.log('==================================================================');
console.log('  SANTYPE HANDWRITING ENGINE — PHASE 1 UNIT & PIPELINE TESTS');
console.log('==================================================================');

// 1. Font PostScript Resolution
test('HW-P1-01', 'resolveFontFamily maps PostScript names (ArialMT, TimesNewRomanPSMT, Montserrat-ExtraBoldItalic, LucidaHandwriting-Ita)', () => {
  const f1 = E.resolveFontFamily('ArialMT');
  assert.strictEqual(f1.family, 'Arial');
  assert.strictEqual(f1.weight, '400');

  const f2 = E.resolveFontFamily('TimesNewRomanPS-BoldMT');
  assert.strictEqual(f2.family, 'Times New Roman');
  assert.strictEqual(f2.weight, '700');

  const f3 = E.resolveFontFamily('Montserrat-ExtraBoldItalic');
  assert.strictEqual(f3.family, 'Montserrat');
  assert.strictEqual(f3.weight, '800');
  assert.strictEqual(f3.style, 'italic');

  const f4 = E.resolveFontFamily('LucidaHandwriting-Ita');
  assert.strictEqual(f4.family, 'Lucida Handwriting');
  assert.strictEqual(f4.style, 'italic');

  const f5 = E.resolveFontFamily('CustomCamelFont-Roman');
  assert.strictEqual(f5.family, 'Custom Camel Font');

  const fEmpty = E.resolveFontFamily('   ');
  assert.strictEqual(fEmpty.fallbackUsed, true);
  assert(fEmpty.warning && fEmpty.warning.length > 0);
});

// 2. Empty / Whitespace Input Safety
test('HW-P1-02', 'buildHandwritingPlan and rasterize safely skip empty or whitespace-only text', () => {
  const rEmpty = E.rasterize('   ', 'Arial', 340);
  assert.strictEqual(rEmpty.empty, true);
  assert.strictEqual(rEmpty.inkPixels, 0);

  const planEmpty = E.buildHandwritingPlan({ text: '   \t\n ', family: 'Arial', fontSize: 340 });
  assert.strictEqual(planEmpty.ok, false);
  assert.strictEqual(planEmpty.empty, true);
  assert.strictEqual(planEmpty.strokes.length, 0);
});

// 3. Zhang-Suen Thinning + Trace on Synthetic Thick Bar & Closed Loop
test('HW-P1-03', 'thin() + cleanupCorners() + traceSkeleton() reduces thick bar and closed O-ring to 1px centerline', () => {
  const w = 120, h = 80;
  const bin = new Uint8Array(w * h);
  let inkCount = 0;

  // Draw a 9px thick horizontal bar from x=15..65, y=36..44
  for (let y = 36; y <= 44; y++) {
    for (let x = 15; x <= 65; x++) {
      bin[y * w + x] = 1;
      inkCount++;
    }
  }
  // Draw a thick ring (letter O) centered at (92, 40), outer R=18, inner R=10
  for (let y = 15; y <= 65; y++) {
    for (let x = 68; x <= 115; x++) {
      const d = Math.hypot(x - 92, y - 40);
      if (d >= 10 && d <= 18) {
        bin[y * w + x] = 1;
        inkCount++;
      }
    }
  }

  const skel = E.thin(bin, w, h);
  let skelCount = 0;
  for (let i = 0; i < skel.length; i++) if (skel[i]) skelCount++;
  assert(skelCount > 20 && skelCount < inkCount * 0.25, 'Skeleton pixel count must be ~1px wide centerline');

  E.cleanupCorners(skel, w, h);
  const traces = E.traceSkeleton(skel, w, h);
  assert.strictEqual(traces.length, 2, 'Should trace 1 open bar + 1 closed loop');

  const autoW = E.computeAutoStrokeWidth(inkCount, skelCount, 1);
  assert(autoW > 6 && autoW < 15, 'Auto stroke width should match ~9px * 1.15');
});

// 4. Spur Pruning (< ~6% font height) & Junction Healing
test('HW-P1-04', 'pruneSpurs removes short terminal spurs (< 6% font height) and heals split main stem', () => {
  // Main vertical stem from (50, 20) to (50, 120) split at junction (50, 70) with a 6px spur to (56, 70)
  const rawStrokes = [
    [[50, 20], [50, 45], [50, 70]],
    [[50, 70], [50, 95], [50, 120]],
    [[50, 70], [53, 70], [56, 70]] // length = 6px (< 340 * 0.06 = 20.4px)
  ];
  const pruned = E.pruneSpurs(rawStrokes, 340);
  assert.strictEqual(pruned.length, 1, 'Spur must be removed and the two collinear stem halves merged into 1 stroke');
  assert.deepStrictEqual(pruned[0][0], [50, 20]);
  assert.deepStrictEqual(pruned[0][pruned[0].length - 1], [50, 120]);
});

// 5. RDP Simplification + Catmull-Rom Relative Bezier Conversion
test('HW-P1-05', 'rdp() simplifies polyline and toBezier() outputs relative tangents with zeroed endpoints', () => {
  const noisyLine = [
    [10, 10], [20, 10.3], [30, 9.8], [40, 10.1], [50, 10], [50, 40]
  ];
  const simp = E.rdp(noisyLine, 1.0);
  assert.strictEqual(simp.length, 3, 'Collinear horizontal points must simplify to corner keypoints');

  const bz = E.toBezier(simp);
  assert.strictEqual(bz.vertices.length, 3);
  assert.strictEqual(bz.closed, false);
  assert.deepStrictEqual(bz.inTangents[0], [0, 0]);
  assert.deepStrictEqual(bz.outTangents[2], [0, 0]);
  // Middle vertex tangent = (P[2] - P[0]) / 6 = ([50,40] - [10,10]) / 6 = [40/6, 30/6]
  assert(Math.abs(bz.outTangents[1][0] - (40 / 6)) < 1e-6);
  assert(Math.abs(bz.outTangents[1][1] - (30 / 6)) < 1e-6);
  assert(Math.abs(bz.inTangents[1][0] + (40 / 6)) < 1e-6);
  assert(Math.abs(bz.inTangents[1][1] + (30 / 6)) < 1e-6);
});

// 6. Stroke Ordering, Orientation (Bottom->Top reversed to Top->Bottom) & i/j Dot Deferral
test('HW-P1-06', 'orderAndOrientStrokes orders glyphs LTR, forces top-to-bottom direction, and defers i/j dot to end', () => {
  const bbox = { minX: 10, minY: 20, maxX: 120, maxY: 160, width: 110, height: 140 };
  const strokes = [
    // Glyph 2 stem at x=100 drawn bottom-to-top (should be second, and reversed to top-to-bottom)
    [[100, 155], [100, 90], [100, 55]],
    // Glyph 1 'i' dot at x=25, y=24..28 (compact, near top of bbox -> should be deferred after stems!)
    [[25, 24], [25, 28]],
    // Glyph 1 'i' stem at x=25, y=55..155 (should be first!)
    [[25, 55], [25, 105], [25, 155]]
  ];

  const ordered = E.orderAndOrientStrokes(strokes, { fontSize: 340, bbox, deferDots: true });
  assert.strictEqual(ordered.length, 3);
  // First: Glyph 1 stem (x=25, starting at top y=55)
  assert.deepStrictEqual(ordered[0][0], [25, 55]);
  // Second: Glyph 2 stem (x=100, reversed so it starts at top y=55 instead of y=155!)
  assert.deepStrictEqual(ordered[1][0], [100, 55]);
  assert.deepStrictEqual(ordered[1][ordered[1].length - 1], [100, 155]);
  // Third (Last): Glyph 1 'i' dot
  assert.strictEqual(ordered[2].isDot, true);
  assert.deepStrictEqual(ordered[2][0], [25, 24]);
});

// 7. Constant-Velocity Timing & Pen-Lift Pause
test('HW-P1-07', 'assignTiming allocates duration proportional to length and finishes at exact startAt + total', () => {
  const s1 = [[0, 0], [100, 0]]; // len = 100
  const s2 = [[0, 0], [300, 0]]; // len = 300 (3x longer than s1)
  const timings = E.assignTiming([s1, s2], 2.0, 0.2, 1.5);
  assert.strictEqual(timings.length, 2);
  assert(Math.abs(timings[0].start - 1.5) < 1e-6);
  const d1 = timings[0].end - timings[0].start;
  const d2 = timings[1].end - timings[1].start;
  const gap = timings[1].start - timings[0].end;
  // Total = 2.0s, lift = 0.2 -> gap = 0.4s, active = 1.6s -> d1 = 0.4s, d2 = 1.2s
  assert(Math.abs(d1 - 0.4) < 1e-6);
  assert(Math.abs(gap - 0.4) < 1e-6);
  assert(Math.abs(d2 - 1.2) < 1e-6);
  assert(Math.abs(timings[1].end - 3.5) < 1e-6);
});

// 8. Self-Healing Fallback Guarantee on Non-Empty Text ("Santype", "gjcvb", "HALO")
test('HW-P1-08', 'rasterize and buildHandwritingPlan guarantee non-empty pixels & strokes via self-healing fallback', () => {
  const samples = ['Santype', 'gjcvb', 'HALO'];
  for (let i = 0; i < samples.length; i++) {
    const plan = E.buildHandwritingPlan({
      text: samples[i],
      family: 'LucidaHandwriting-Ita',
      fontSize: 340
    });
    assert.strictEqual(plan.ok, true, 'Plan must succeed for "' + samples[i] + '"');
    assert.strictEqual(plan.empty, false, 'Plan must not be empty for "' + samples[i] + '"');
    assert(plan.inkPixels > 0, 'inkPixels must be > 0 for "' + samples[i] + '"');
    assert(plan.strokes.length > 0, 'strokes.length must be > 0 for "' + samples[i] + '"');
  }
});

// 9. Momentum Continuity at Junctions & Crossbar ('t'/'f') Deferral
test('HW-P1-09', 'traceSkeleton maintains momentum continuity across junction and orderAndOrientStrokes defers t/f crossbar', () => {
  const w = 100, h = 120;
  const skel = new Uint8Array(w * h);
  // Vertical stem of 't' from y=15 to y=95 at x=50
  for (let y = 15; y <= 95; y++) skel[y * w + 50] = 1;
  // Horizontal crossbar of 't' from x=36 to x=64 at y=42
  for (let x = 36; x <= 64; x++) skel[42 * w + x] = 1;

  const raw = E.traceSkeleton(skel, w, h);
  const bbox = { minX: 36, minY: 15, maxX: 64, maxY: 95, width: 29, height: 81 };
  const ordered = E.orderAndOrientStrokes(raw, { fontSize: 340, bbox, deferDots: true });
  // Should result in 2 strokes (1 continuous vertical stem + 1 horizontal crossbar, NOT 4 broken pieces!)
  assert.strictEqual(ordered.length, 2, 'T-junction should trace as 1 continuous vertical stem + 1 horizontal crossbar');
  // First stroke is the vertical stem (top-to-bottom), second is the deferred crossbar (left-to-right)
  const firstDy = Math.abs(ordered[0][ordered[0].length - 1][1] - ordered[0][0][1]);
  const secondDx = ordered[1][ordered[1].length - 1][0] - ordered[1][0][0];
  assert(firstDy > 60, 'First stroke must be the full continuous vertical stem');
  assert(secondDx > 15, 'Second stroke must be the left-to-right horizontal crossbar');
});

// 10. Adobe CEP --enable-nodejs --mixed-context UMD Global Export + "halo" (BradleyHandITC)
test('HW-P1-10', 'UMD wrapper attaches window.SANT_HandwritingEngine even when module.exports exists (CEP mixed-context) & builds "halo" with BradleyHandITC', () => {
  const fs = require('fs');
  const vm = require('vm');
  const code = fs.readFileSync(path.join(__dirname, '..', 'js', 'handwritingEngine.js'), 'utf8');
  const cepWindow = {};
  const cepModule = { exports: {} };
  const sandbox = {
    window: cepWindow,
    self: cepWindow,
    globalThis: cepWindow,
    module: cepModule,
    exports: cepModule.exports,
    Uint8Array,
    Int32Array,
    Float64Array,
    Math,
    Number,
    String,
    Array,
    Object
  };
  vm.runInNewContext(code, sandbox);

  assert(cepWindow.SANT_HandwritingEngine, 'window.SANT_HandwritingEngine must be defined in CEP mixed-context');
  assert.strictEqual(typeof cepWindow.SANT_HandwritingEngine.buildHandwritingPlan, 'function');
  assert.strictEqual(cepWindow.SANT_HandwritingEngine, cepModule.exports);

  const plan = cepWindow.SANT_HandwritingEngine.buildHandwritingPlan({
    text: 'halo',
    family: 'BradleyHandITC',
    fontSize: 340,
    keepBuffers: true
  });
  assert.strictEqual(plan.ok, true, 'Plan for "halo" (BradleyHandITC) must be ok');
  assert(plan.strokes.length > 0, 'Plan for "halo" (BradleyHandITC) must have > 0 strokes');
  assert(plan.autoStrokeWidth > 0, 'Plan for "halo" (BradleyHandITC) must have valid autoStrokeWidth');
});

console.log('==================================================================');
console.log('  PHASE 1 SUMMARY: ' + passed + ' passed, ' + failed + ' failed');
console.log('==================================================================');
if (failed > 0) process.exit(1);
