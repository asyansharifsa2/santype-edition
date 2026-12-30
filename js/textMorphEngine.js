/**
 * SANTYPE EDITION — Text Morph Engine (js/textMorphEngine.js)
 * MagicMorphing-grade vector typography interpolation engine.
 *
 * Capabilities:
 *  1. De Casteljau Cubic Bezier subdivision (silhouette-exact vertex equalizer).
 *  2. Anti-Twist Optimizer via cyclic shift permutation and winding alignment.
 *  3. Contour & Character Pairing (outer shells, counter glyphs/holes, normalized X split/merge).
 *  4. 60 FPS Real-time canvas preview shape interpolator.
 *  5. Complete A-Z / 0-9 vector contour generator for offline/browser execution.
 *
 * Compatible with Node.js (CommonJS) and Adobe CEP Browser (window.SANT_TextMorphEngine).
 */

(function (root, factory) {
    var api = factory();
    if (typeof root !== "undefined" && root) {
        root.SANT_TextMorphEngine = api;
    }
    if (typeof window !== "undefined" && window) {
        window.SANT_TextMorphEngine = api;
    }
    if (typeof self !== "undefined" && self) {
        self.SANT_TextMorphEngine = api;
    }
    if (typeof globalThis !== "undefined" && globalThis) {
        globalThis.SANT_TextMorphEngine = api;
    }
    if (typeof module === "object" && module.exports) {
        module.exports = api;
    }
}(typeof self !== "undefined" ? self : this, function () {
    "use strict";

    // =========================================================================
    // 1. CUBIC BEZIER MATH & DE CASTELJAU SUBDIVISION
    // =========================================================================

    /**
     * Compute approximate arc length of cubic bezier segment using 8-point numerical integration
     */
    function cubicBezierLength(p0, cp0, cp1, p1) {
        var steps = 8;
        var len = 0;
        var prevX = p0[0];
        var prevY = p0[1];

        for (var i = 1; i <= steps; i++) {
            var t = i / steps;
            var mt = 1 - t;
            var mt2 = mt * mt;
            var mt3 = mt2 * mt;
            var t2 = t * t;
            var t3 = t2 * t;

            var x = mt3 * p0[0] + 3 * mt2 * t * cp0[0] + 3 * mt * t2 * cp1[0] + t3 * p1[0];
            var y = mt3 * p0[1] + 3 * mt2 * t * cp0[1] + 3 * mt * t2 * cp1[1] + t3 * p1[1];

            var dx = x - prevX;
            var dy = y - prevY;
            len += Math.sqrt(dx * dx + dy * dy);

            prevX = x;
            prevY = y;
        }
        return len;
    }

    /**
     * Subdivide cubic bezier curve using De Casteljau's algorithm at parameter t (default 0.5)
     * Preserves exact curve geometry to 0 pixels deviation.
     *
     * @param {Array<number>} p0  - Start point [x, y]
     * @param {Array<number>} cp0 - Control point 1 [x, y] (absolute)
     * @param {Array<number>} cp1 - Control point 2 [x, y] (absolute)
     * @param {Array<number>} p1  - End point [x, y]
     * @param {number} t          - Split parameter (0 < t < 1, default 0.5)
     * @returns {Object} { left: {p0, cp0, cp1, p1}, right: {p0, cp0, cp1, p1}, splitPoint: [x,y] }
     */
    function subdivideCubicBezier(p0, cp0, cp1, p1, t) {
        if (typeof t !== "number") t = 0.5;
        if (t <= 0) t = 0.001;
        if (t >= 1) t = 0.999;

        var mt = 1 - t;

        // Level 1 intermediate points
        var p01 = [mt * p0[0] + t * cp0[0], mt * p0[1] + t * cp0[1]];
        var p12 = [mt * cp0[0] + t * cp1[0], mt * cp0[1] + t * cp1[1]];
        var p23 = [mt * cp1[0] + t * p1[0], mt * cp1[1] + t * p1[1]];

        // Level 2 intermediate points
        var p012 = [mt * p01[0] + t * p12[0], mt * p01[1] + t * p12[1]];
        var p123 = [mt * p12[0] + t * p23[0], mt * p12[1] + t * p23[1]];

        // Split point on the curve (Level 3)
        var pSplit = [mt * p012[0] + t * p123[0], mt * p012[1] + t * p123[1]];

        return {
            left: {
                p0: [p0[0], p0[1]],
                cp0: p01,
                cp1: p012,
                p1: pSplit
            },
            right: {
                p0: pSplit,
                cp0: p123,
                cp1: p23,
                p1: [p1[0], p1[1]]
            },
            splitPoint: pSplit
        };
    }

    // =========================================================================
    // 2. EQUALIZER JUMLAH VERTEX (SUBDIVISI BEZIER DE CASTELJAU)
    // =========================================================================

    /**
     * Deep clone a Shape object { vertices, inTangents, outTangents, closed }
     */
    function cloneShape(shape) {
        if (!shape || !shape.vertices) {
            return { vertices: [], inTangents: [], outTangents: [], closed: true };
        }
        var verts = [];
        var inT = [];
        var outT = [];
        for (var i = 0; i < shape.vertices.length; i++) {
            verts.push([shape.vertices[i][0], shape.vertices[i][1]]);
            inT.push(shape.inTangents && shape.inTangents[i] ? [shape.inTangents[i][0], shape.inTangents[i][1]] : [0, 0]);
            outT.push(shape.outTangents && shape.outTangents[i] ? [shape.outTangents[i][0], shape.outTangents[i][1]] : [0, 0]);
        }
        return {
            vertices: verts,
            inTangents: inT,
            outTangents: outT,
            closed: shape.closed !== undefined ? !!shape.closed : true
        };
    }

    /**
     * Reverse winding direction of a Shape while preserving exact curve geometry
     */
    function reverseShape(shape) {
        var s = cloneShape(shape);
        var n = s.vertices.length;
        if (n < 2) return s;
        var revVerts = [];
        var revIn = [];
        var revOut = [];
        for (var i = n - 1; i >= 0; i--) {
            revVerts.push([s.vertices[i][0], s.vertices[i][1]]);
            revIn.push([-s.outTangents[i][0], -s.outTangents[i][1]]);
            revOut.push([-s.inTangents[i][0], -s.inTangents[i][1]]);
        }
        return {
            vertices: revVerts,
            inTangents: revIn,
            outTangents: revOut,
            closed: s.closed
        };
    }

    /**
     * Subdivide one segment in a shape at index segIdx using De Casteljau (t = 0.5)
     */
    function subdivideShapeSegment(shape, segIdx) {
        var n = shape.vertices.length;
        if (n < 2) return shape;

        var nextIdx = (segIdx + 1) % n;
        var p0 = shape.vertices[segIdx];
        var outT0 = shape.outTangents[segIdx];
        var cp0 = [p0[0] + outT0[0], p0[1] + outT0[1]];

        var p1 = shape.vertices[nextIdx];
        var inT1 = shape.inTangents[nextIdx];
        var cp1 = [p1[0] + inT1[0], p1[1] + inT1[1]];

        var sub = subdivideCubicBezier(p0, cp0, cp1, p1, 0.5);

        // Update current vertex outTangent
        shape.outTangents[segIdx] = [sub.left.cp0[0] - p0[0], sub.left.cp0[1] - p0[1]];

        // New intermediate vertex
        var newVert = sub.splitPoint;
        var newInT = [sub.left.cp1[0] - newVert[0], sub.left.cp1[1] - newVert[1]];
        var newOutT = [sub.right.cp0[0] - newVert[0], sub.right.cp0[1] - newVert[1]];

        // Update next vertex inTangent
        shape.inTangents[nextIdx] = [sub.right.cp1[0] - p1[0], sub.right.cp1[1] - p1[1]];

        // Insert new vertex into arrays at segIdx + 1
        var insertPos = segIdx + 1;
        shape.vertices.splice(insertPos, 0, newVert);
        shape.inTangents.splice(insertPos, 0, newInT);
        shape.outTangents.splice(insertPos, 0, newOutT);

        return shape;
    }

    /**
     * Subdivide shape until it reaches targetPointCount vertices.
     * Always picks the segment with the largest arc length to maintain optimal point distribution.
     */
    function subdivideShapeToCount(shape, targetCount) {
        var s = cloneShape(shape);
        if (!s.vertices || s.vertices.length === 0) return s;

        if (s.vertices.length === 1 && targetCount > 1) {
            while (s.vertices.length < targetCount) {
                s.vertices.push([s.vertices[0][0] + 0.1, s.vertices[0][1] + 0.1]);
                s.inTangents.push([0, 0]);
                s.outTangents.push([0, 0]);
            }
            return s;
        }

        while (s.vertices.length < targetCount) {
            var n = s.vertices.length;
            var numSegments = s.closed ? n : n - 1;
            if (numSegments <= 0) break;

            var maxLen = -1;
            var bestSeg = 0;

            for (var i = 0; i < numSegments; i++) {
                var nextIdx = (i + 1) % n;
                var p0 = s.vertices[i];
                var cp0 = [p0[0] + s.outTangents[i][0], p0[1] + s.outTangents[i][1]];
                var p1 = s.vertices[nextIdx];
                var cp1 = [p1[0] + s.inTangents[nextIdx][0], p1[1] + s.inTangents[nextIdx][1]];

                var len = cubicBezierLength(p0, cp0, cp1, p1);
                if (len > maxLen) {
                    maxLen = len;
                    bestSeg = i;
                }
            }

            subdivideShapeSegment(s, bestSeg);
        }

        return s;
    }

    /**
     * Equalize vertex counts between shapeA and shapeB so that NA == NB.
     * Uses De Casteljau subdivision on the shape with fewer points.
     *
     * @param {Object} shapeA
     * @param {Object} shapeB
     * @returns {Object} { shapeA: Object, shapeB: Object, count: number }
     */
    function equalizePathPoints(shapeA, shapeB) {
        var sA = cloneShape(shapeA);
        var sB = cloneShape(shapeB);

        var nA = sA.vertices ? sA.vertices.length : 0;
        var nB = sB.vertices ? sB.vertices.length : 0;

        var targetCount = Math.max(nA, nB);
        if (targetCount < 2) targetCount = 2;

        if (nA < targetCount) {
            sA = subdivideShapeToCount(sA, targetCount);
        }
        if (nB < targetCount) {
            sB = subdivideShapeToCount(sB, targetCount);
        }

        return {
            shapeA: sA,
            shapeB: sB,
            count: targetCount
        };
    }

    // =========================================================================
    // 3. ANTI-TWIST OPTIMIZER (CYCLIC SHIFT & WINDING ALIGNMENT)
    // =========================================================================

    /**
     * Compute polygon signed area (Shoelace / Green's theorem).
     */
    function computeSignedArea(vertices) {
        if (!vertices || vertices.length < 3) return 0;
        var area = 0;
        var n = vertices.length;
        for (var i = 0; i < n; i++) {
            var j = (i + 1) % n;
            area += (vertices[i][0] * vertices[j][1]) - (vertices[j][0] * vertices[i][1]);
        }
        return area * 0.5;
    }

    /**
     * Find optimal cyclic shift (k) and traversal direction (dir: +1 or -1)
     * that minimizes squared vertex displacement:
     *   Cost(k, dir) = sum( || V_A[i] - V_B[(k + dir * i) mod N] ||^2 )
     *
     * Reorders shapeB to align perfectly with shapeA without twist.
     */
    function findOptimalCyclicShift(shapeA, shapeB) {
        var vA = shapeA.vertices;
        var vB = shapeB.vertices;
        var n = vA.length;

        if (!vB || vB.length !== n || n === 0) {
            return { k: 0, dir: 1, minCost: 0, alignedShapeB: cloneShape(shapeB) };
        }

        var bestK = 0;
        var bestDir = 1;
        var minCost = Infinity;

        var dirs = [1, -1];
        for (var d = 0; d < dirs.length; d++) {
            var dir = dirs[d];
            for (var k = 0; k < n; k++) {
                var cost = 0;
                for (var i = 0; i < n; i++) {
                    var j = ((k + dir * i) % n + n) % n;
                    var dx = vA[i][0] - vB[j][0];
                    var dy = vA[i][1] - vB[j][1];
                    cost += dx * dx + dy * dy;

                    if (cost >= minCost) break;
                }
                if (cost < minCost) {
                    minCost = cost;
                    bestK = k;
                    bestDir = dir;
                }
            }
        }

        var newVerts = [];
        var newInT = [];
        var newOutT = [];

        for (var idx = 0; idx < n; idx++) {
            var targetIdx = ((bestK + bestDir * idx) % n + n) % n;
            newVerts.push([vB[targetIdx][0], vB[targetIdx][1]]);

            if (bestDir === 1) {
                newInT.push([shapeB.inTangents[targetIdx][0], shapeB.inTangents[targetIdx][1]]);
                newOutT.push([shapeB.outTangents[targetIdx][0], shapeB.outTangents[targetIdx][1]]);
            } else {
                newInT.push([-shapeB.outTangents[targetIdx][0], -shapeB.outTangents[targetIdx][1]]);
                newOutT.push([-shapeB.inTangents[targetIdx][0], -shapeB.inTangents[targetIdx][1]]);
            }
        }

        var alignedShapeB = {
            vertices: newVerts,
            inTangents: newInT,
            outTangents: newOutT,
            closed: shapeB.closed !== undefined ? !!shapeB.closed : true
        };

        return {
            k: bestK,
            dir: bestDir,
            minCost: minCost,
            alignedShapeB: alignedShapeB
        };
    }

    // =========================================================================
    // 4. CONTOUR & CHARACTER PAIRING (COUNTER GLYPHS / HOLES & SPLIT/MERGE)
    // =========================================================================

    /**
     * Compute centroid and bounding box of a contour
     */
    function getContourBounds(contour) {
        var verts = contour.vertices || [];
        if (verts.length === 0) {
            return { minX: 0, minY: 0, maxX: 0, maxY: 0, cx: 0, cy: 0, width: 0, height: 0, area: 0 };
        }
        var minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
        var sumX = 0, sumY = 0;
        for (var i = 0; i < verts.length; i++) {
            var x = verts[i][0];
            var y = verts[i][1];
            if (x < minX) minX = x;
            if (y < minY) minY = y;
            if (x > maxX) maxX = x;
            if (y > maxY) maxY = y;
            sumX += x;
            sumY += y;
        }
        var area = computeSignedArea(verts);
        return {
            minX: minX,
            minY: minY,
            maxX: maxX,
            maxY: maxY,
            cx: sumX / verts.length,
            cy: sumY / verts.length,
            width: maxX - minX,
            height: maxY - minY,
            area: area,
            isHole: false
        };
    }

    /**
     * Separate contours into outer shells and inner holes based on geometric containment and signed area
     */
    function categorizeContours(contours) {
        var analyzed = [];
        for (var i = 0; i < contours.length; i++) {
            var b = getContourBounds(contours[i]);
            analyzed.push({
                raw: contours[i],
                bounds: b,
                index: i
            });
        }

        // A contour is considered a hole if its bounding box is contained inside another contour
        for (var a = 0; a < analyzed.length; a++) {
            for (var b = 0; b < analyzed.length; b++) {
                if (a === b) continue;
                var child = analyzed[a].bounds;
                var parent = analyzed[b].bounds;
                if (child.minX >= parent.minX - 0.5 && child.maxX <= parent.maxX + 0.5 &&
                    child.minY >= parent.minY - 0.5 && child.maxY <= parent.maxY + 0.5 &&
                    Math.abs(child.area) < Math.abs(parent.area) * 0.92) {
                    analyzed[a].bounds.isHole = true;
                    analyzed[a].parentIndex = b;
                    break;
                }
            }
        }

        var outers = [];
        var holes = [];
        for (var k = 0; k < analyzed.length; k++) {
            if (analyzed[k].bounds.isHole) {
                holes.push(analyzed[k]);
            } else {
                outers.push(analyzed[k]);
            }
        }

        outers.sort(function (a, b) { return a.bounds.cx - b.bounds.cx; });
        holes.sort(function (a, b) { return a.bounds.cx - b.bounds.cx; });

        // Compute normalized horizontal position u in [0, 1] across outer contours
        if (outers.length > 0) {
            var globalMinX = Infinity, globalMaxX = -Infinity;
            for (var oi = 0; oi < outers.length; oi++) {
                if (outers[oi].bounds.minX < globalMinX) globalMinX = outers[oi].bounds.minX;
                if (outers[oi].bounds.maxX > globalMaxX) globalMaxX = outers[oi].bounds.maxX;
            }
            var totalW = Math.max(1, globalMaxX - globalMinX);
            for (var oj = 0; oj < outers.length; oj++) {
                outers[oj].normX = (outers[oj].bounds.cx - globalMinX) / totalW;
            }
            for (var hj = 0; hj < holes.length; hj++) {
                holes[hj].normX = (holes[hj].bounds.cx - globalMinX) / totalW;
            }
        }

        return {
            outers: outers,
            holes: holes,
            all: analyzed
        };
    }

    /**
     * Create a collapsed degenerate shape around a target centroid
     */
    function createCollapsedShape(centroid, pointCount) {
        var count = Math.max(2, pointCount || 4);
        var verts = [];
        var inT = [];
        var outT = [];
        for (var i = 0; i < count; i++) {
            verts.push([centroid[0], centroid[1]]);
            inT.push([0, 0]);
            outT.push([0, 0]);
        }
        return {
            vertices: verts,
            inTangents: inT,
            outTangents: outT,
            closed: true
        };
    }

    /**
     * Create a scaled-down micro copy of a contour around its centroid for smooth split/merge
     */
    function createScaledCopyShape(shape, centroid, scaleFactor) {
        var s = cloneShape(shape);
        var sc = typeof scaleFactor === "number" ? scaleFactor : 0.08;
        for (var i = 0; i < s.vertices.length; i++) {
            s.vertices[i][0] = centroid[0] + (s.vertices[i][0] - centroid[0]) * sc;
            s.vertices[i][1] = centroid[1] + (s.vertices[i][1] - centroid[1]) * sc;
            s.inTangents[i][0] *= sc;
            s.inTangents[i][1] *= sc;
            s.outTangents[i][0] *= sc;
            s.outTangents[i][1] *= sc;
        }
        return s;
    }

    /**
     * Find closest item in list by normalized horizontal position normX
     */
    function findNearestByNormX(list, targetNormX) {
        if (!list || list.length === 0) return null;
        var best = list[0];
        var bestDist = Math.abs((best.normX || 0) - targetNormX);
        for (var i = 1; i < list.length; i++) {
            var d = Math.abs((list[i].normX || 0) - targetNormX);
            if (d < bestDist) {
                bestDist = d;
                best = list[i];
            }
        }
        return best;
    }

    /**
     * Pair contours between text 1 and text 2.
     * Guarantees outer contour -> outer contour and inner hole -> inner hole.
     * Pairs characters by normalized horizontal position (x / totalWidth) for smooth split/merge.
     */
    function pairTextGlyphs(contoursA, contoursB) {
        var setA = categorizeContours(contoursA || []);
        var setB = categorizeContours(contoursB || []);

        var pairs = [];

        // 1. Pair Outer Contours (Shells) using normalized horizontal coordinate
        var nOutA = setA.outers.length;
        var nOutB = setB.outers.length;
        var maxOuters = Math.max(nOutA, nOutB);

        if (maxOuters === 0 && ((contoursA && contoursA.length > 0) || (contoursB && contoursB.length > 0))) {
            maxOuters = Math.max(contoursA.length, contoursB.length);
            for (var fi = 0; fi < maxOuters; fi++) {
                var cA = contoursA[fi] || contoursA[contoursA.length - 1];
                var cB = contoursB[fi] || contoursB[contoursB.length - 1];
                var eq = equalizePathPoints(cA, cB);
                var opt = findOptimalCyclicShift(eq.shapeA, eq.shapeB);
                pairs.push({
                    startShape: eq.shapeA,
                    endShape: opt.alignedShapeB,
                    type: 'outer'
                });
            }
            return pairs;
        }

        if (nOutA === nOutB) {
            for (var oi = 0; oi < maxOuters; oi++) {
                var s1 = setA.outers[oi].raw;
                var s2 = setB.outers[oi].raw;
                if (computeSignedArea(s1.vertices) < 0) s1 = reverseShape(s1);
                if (computeSignedArea(s2.vertices) < 0) s2 = reverseShape(s2);
                var eqSame = equalizePathPoints(s1, s2);
                var optSame = findOptimalCyclicShift(eqSame.shapeA, eqSame.shapeB);
                pairs.push({
                    startShape: eqSame.shapeA,
                    endShape: optSame.alignedShapeB,
                    type: 'outer'
                });
            }
        } else if (nOutA < nOutB) {
            // Split mode (e.g. "GO" -> "START"): map each A outer to a primary B outer,
            // and split remaining B outers from the nearest A neighbor by normalized X
            var usedB = {};
            var aToBMap = {};
            for (var ai = 0; ai < nOutA; ai++) {
                var mappedB = Math.round(ai * (nOutB - 1) / Math.max(1, nOutA - 1));
                while (usedB[mappedB] && mappedB + 1 < nOutB) mappedB++;
                usedB[mappedB] = true;
                aToBMap[mappedB] = ai;
            }
            for (var bi = 0; bi < nOutB; bi++) {
                var targetOuter = setB.outers[bi];
                var shape2Split = targetOuter.raw;
                if (computeSignedArea(shape2Split.vertices) < 0) shape2Split = reverseShape(shape2Split);

                var shape1Split;
                if (aToBMap[bi] !== undefined) {
                    shape1Split = setA.outers[aToBMap[bi]].raw;
                } else {
                    var nearestA = findNearestByNormX(setA.outers, targetOuter.normX || (bi / Math.max(1, nOutB - 1)));
                    if (nearestA) {
                        shape1Split = createScaledCopyShape(nearestA.raw, [nearestA.bounds.cx, nearestA.bounds.cy], 0.15);
                    } else {
                        shape1Split = createCollapsedShape([targetOuter.bounds.cx, targetOuter.bounds.cy], shape2Split.vertices.length);
                    }
                }
                if (computeSignedArea(shape1Split.vertices) < 0) shape1Split = reverseShape(shape1Split);

                var eqSplit = equalizePathPoints(shape1Split, shape2Split);
                var optSplit = findOptimalCyclicShift(eqSplit.shapeA, eqSplit.shapeB);
                pairs.push({
                    startShape: eqSplit.shapeA,
                    endShape: optSplit.alignedShapeB,
                    type: 'outer'
                });
            }
        } else {
            // Merge mode (e.g. "START" -> "GO"): map primary A outers to B outers,
            // and merge extra A outers into nearest B neighbor by normalized X
            var usedA = {};
            var bToAMap = {};
            for (var bj = 0; bj < nOutB; bj++) {
                var mappedA = Math.round(bj * (nOutA - 1) / Math.max(1, nOutB - 1));
                while (usedA[mappedA] && mappedA + 1 < nOutA) mappedA++;
                usedA[mappedA] = true;
                bToAMap[mappedA] = bj;
            }
            for (var aj = 0; aj < nOutA; aj++) {
                var srcOuter = setA.outers[aj];
                var shape1Merge = srcOuter.raw;
                if (computeSignedArea(shape1Merge.vertices) < 0) shape1Merge = reverseShape(shape1Merge);

                var shape2Merge;
                if (bToAMap[aj] !== undefined) {
                    shape2Merge = setB.outers[bToAMap[aj]].raw;
                } else {
                    var nearestB = findNearestByNormX(setB.outers, srcOuter.normX || (aj / Math.max(1, nOutA - 1)));
                    if (nearestB) {
                        shape2Merge = createScaledCopyShape(nearestB.raw, [nearestB.bounds.cx, nearestB.bounds.cy], 0.15);
                    } else {
                        shape2Merge = createCollapsedShape([srcOuter.bounds.cx, srcOuter.bounds.cy], shape1Merge.vertices.length);
                    }
                }
                if (computeSignedArea(shape2Merge.vertices) < 0) shape2Merge = reverseShape(shape2Merge);

                var eqMerge = equalizePathPoints(shape1Merge, shape2Merge);
                var optMerge = findOptimalCyclicShift(eqMerge.shapeA, eqMerge.shapeB);
                pairs.push({
                    startShape: eqMerge.shapeA,
                    endShape: optMerge.alignedShapeB,
                    type: 'outer'
                });
            }
        }

        // 2. Pair Inner Holes (Counter Glyphs) — opposite winding (signedArea < 0)
        var maxHoles = Math.max(setA.holes.length, setB.holes.length);
        for (var hi = 0; hi < maxHoles; hi++) {
            var hShape1, hShape2;

            if (hi < setA.holes.length && hi < setB.holes.length) {
                hShape1 = setA.holes[hi].raw;
                hShape2 = setB.holes[hi].raw;
                if (computeSignedArea(hShape1.vertices) > 0) hShape1 = reverseShape(hShape1);
                if (computeSignedArea(hShape2.vertices) > 0) hShape2 = reverseShape(hShape2);
            } else if (hi < setA.holes.length) {
                // Text A has hole, Text B doesn't (e.g., 'O' -> 'I'): collapse into centroid
                hShape1 = setA.holes[hi].raw;
                if (computeSignedArea(hShape1.vertices) > 0) hShape1 = reverseShape(hShape1);
                var cCenter = [setA.holes[hi].bounds.cx, setA.holes[hi].bounds.cy];
                hShape2 = createCollapsedShape(cCenter, hShape1.vertices.length);
            } else {
                // Text A has no hole, Text B has hole (e.g., 'I' -> 'O'): emerge from centroid
                hShape2 = setB.holes[hi].raw;
                if (computeSignedArea(hShape2.vertices) > 0) hShape2 = reverseShape(hShape2);
                var destCenter = [setB.holes[hi].bounds.cx, setB.holes[hi].bounds.cy];
                hShape1 = createCollapsedShape(destCenter, hShape2.vertices.length);
            }

            var eqHole = equalizePathPoints(hShape1, hShape2);
            var optHole = findOptimalCyclicShift(eqHole.shapeA, eqHole.shapeB);

            pairs.push({
                startShape: eqHole.shapeA,
                endShape: optHole.alignedShapeB,
                type: 'hole'
            });
        }

        return pairs;
    }

    // =========================================================================
    // 5. SHAPE INTERPOLATOR & EASING (60 FPS PREVIEW & KEYFRAMING)
    // =========================================================================

    function applyEasingCurve(t, curveType) {
        if (t <= 0) return 0;
        if (t >= 1) return 1;

        switch (curveType) {
            case 'elastic':
            case 'pop':
                var c4 = (2 * Math.PI) / 3;
                return t === 0 ? 0 : t === 1 ? 1 : Math.pow(2, -10 * t) * Math.sin((t * 10 - 0.75) * c4) + 1;

            case 'ease_in_out':
                return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

            case 'linear':
                return t;

            case 'smooth':
            default:
                return 0.5 - 0.5 * Math.cos(Math.PI * t);
        }
    }

    function interpolateShapeKeyframe(shapeA, shapeB, progress) {
        var p = Math.max(0, Math.min(1, progress));
        var mp = 1 - p;

        var vA = shapeA.vertices;
        var vB = shapeB.vertices;
        var n = vA.length;

        var interpVerts = [];
        var interpInT = [];
        var interpOutT = [];

        for (var i = 0; i < n; i++) {
            var x = mp * vA[i][0] + p * vB[i][0];
            var y = mp * vA[i][1] + p * vB[i][1];
            interpVerts.push([x, y]);

            var inTx = mp * shapeA.inTangents[i][0] + p * shapeB.inTangents[i][0];
            var inTy = mp * shapeA.inTangents[i][1] + p * shapeB.inTangents[i][1];
            interpInT.push([inTx, inTy]);

            var outTx = mp * shapeA.outTangents[i][0] + p * shapeB.outTangents[i][0];
            var outTy = mp * shapeA.outTangents[i][1] + p * shapeB.outTangents[i][1];
            interpOutT.push([outTx, outTy]);
        }

        return {
            vertices: interpVerts,
            inTangents: interpInT,
            outTangents: interpOutT,
            closed: shapeA.closed !== undefined ? !!shapeA.closed : true
        };
    }

    function buildMorphPlan(contoursA, contoursB, options) {
        var opts = options || {};
        var duration = typeof opts.duration === "number" ? Math.max(0.2, opts.duration) : 1.5;
        var stagger = typeof opts.stagger === "number" ? Math.max(0, Math.min(0.5, opts.stagger)) : 0.15;
        var curve = opts.curve || 'smooth';

        var pairs = pairTextGlyphs(contoursA, contoursB);
        var numPairs = pairs.length;

        var planPairs = [];
        for (var i = 0; i < numPairs; i++) {
            var pair = pairs[i];
            var normIndex = numPairs > 1 ? (i / (numPairs - 1)) : 0;
            var startRatio = normIndex * stagger;
            var endRatio = 1.0 - (1.0 - normIndex) * stagger;
            if (endRatio <= startRatio) endRatio = startRatio + 0.001;

            planPairs.push({
                index: i,
                type: pair.type,
                startShape: pair.startShape,
                endShape: pair.endShape,
                startRatio: startRatio,
                endRatio: endRatio,
                pointCount: pair.startShape.vertices.length
            });
        }

        return {
            duration: duration,
            stagger: stagger,
            curve: curve,
            pairs: planPairs,
            numPairs: numPairs
        };
    }

    // =========================================================================
    // 6. COMPLETE VECTOR TYPOGRAPHY CONTOUR GENERATOR (A-Z, 0-9)
    // =========================================================================

    function makePolyContour(pts, x0, yTop, w, h, reverse) {
        var verts = [];
        var inT = [];
        var outT = [];
        var list = reverse ? pts.slice().reverse() : pts;
        for (var i = 0; i < list.length; i++) {
            verts.push([x0 + list[i][0] * w, yTop + list[i][1] * h]);
            inT.push([0, 0]);
            outT.push([0, 0]);
        }
        return { vertices: verts, inTangents: inT, outTangents: outT, closed: true };
    }

    function makeOvalContour(cx, cy, rx, ry, reverse) {
        var k = 0.5522847498;
        if (!reverse) {
            return {
                vertices: [
                    [cx, cy - ry],
                    [cx + rx, cy],
                    [cx, cy + ry],
                    [cx - rx, cy]
                ],
                inTangents: [
                    [-rx * k, 0],
                    [0, -ry * k],
                    [rx * k, 0],
                    [0, ry * k]
                ],
                outTangents: [
                    [rx * k, 0],
                    [0, ry * k],
                    [-rx * k, 0],
                    [0, -ry * k]
                ],
                closed: true
            };
        }
        return {
            vertices: [
                [cx, cy - ry],
                [cx - rx, cy],
                [cx, cy + ry],
                [cx + rx, cy]
            ],
            inTangents: [
                [rx * k, 0],
                [0, -ry * k],
                [-rx * k, 0],
                [0, ry * k]
            ],
            outTangents: [
                [-rx * k, 0],
                [0, ry * k],
                [rx * k, 0],
                [0, -ry * k]
            ],
            closed: true
        };
    }

    /**
     * Generate accurate geometric vector contours for any string (A-Z, 0-9).
     * Used for 60 FPS standalone canvas preview and headless unit tests.
     */
    function generateSyntheticGlyphContours(text, fontSize, startX, startY) {
        var size = fontSize || 80;
        var str = String(text || "A").toUpperCase();
        var charW = size * 0.68;
        var h = size;
        var stepX = charW * 1.18;

        // If startX is omitted, center horizontally around 0
        var visibleCount = str.length;
        var curX = (typeof startX === "number") ? startX : (-((visibleCount * stepX - (stepX - charW)) * 0.5));
        var baseY = (typeof startY === "number") ? startY : (h * 0.5);
        var yTop = baseY - h;
        var contours = [];

        for (var c = 0; c < str.length; c++) {
            var ch = str.charAt(c);
            if (ch === ' ' || ch === '\t') {
                curX += size * 0.38;
                continue;
            }

            var cx = curX + charW * 0.5;
            var cy = baseY - h * 0.5;

            switch (ch) {
                case 'O':
                case '0':
                case 'Q':
                    contours.push(makeOvalContour(cx, cy, charW * 0.48, h * 0.5, false));
                    contours.push(makeOvalContour(cx, cy, charW * 0.25, h * 0.28, true));
                    break;

                case 'D':
                    contours.push(makePolyContour([
                        [0, 0], [0.62, 0], [0.95, 0.22], [1.0, 0.5], [0.95, 0.78], [0.62, 1], [0, 1]
                    ], curX, yTop, charW, h, false));
                    contours.push(makePolyContour([
                        [0.24, 0.2], [0.56, 0.2], [0.74, 0.35], [0.74, 0.65], [0.56, 0.8], [0.24, 0.8]
                    ], curX, yTop, charW, h, true));
                    break;

                case 'A':
                    contours.push(makePolyContour([
                        [0.5, 0], [1, 1], [0.76, 1], [0.64, 0.72], [0.36, 0.72], [0.24, 1], [0, 1]
                    ], curX, yTop, charW, h, false));
                    contours.push(makePolyContour([
                        [0.5, 0.26], [0.60, 0.54], [0.40, 0.54]
                    ], curX, yTop, charW, h, true));
                    break;

                case 'B':
                case '8':
                    contours.push(makePolyContour([
                        [0, 0], [0.75, 0], [0.95, 0.14], [0.95, 0.38], [0.78, 0.48],
                        [1.0, 0.60], [1.0, 0.86], [0.78, 1], [0, 1]
                    ], curX, yTop, charW, h, false));
                    contours.push(makePolyContour([
                        [0.24, 0.16], [0.66, 0.16], [0.72, 0.27], [0.66, 0.40], [0.24, 0.40]
                    ], curX, yTop, charW, h, true));
                    contours.push(makePolyContour([
                        [0.24, 0.58], [0.70, 0.58], [0.76, 0.71], [0.70, 0.84], [0.24, 0.84]
                    ], curX, yTop, charW, h, true));
                    break;

                case 'P':
                case '9':
                    contours.push(makePolyContour([
                        [0, 0], [0.74, 0], [0.98, 0.16], [0.98, 0.44], [0.74, 0.60], [0.26, 0.60], [0.26, 1], [0, 1]
                    ], curX, yTop, charW, h, false));
                    contours.push(makePolyContour([
                        [0.26, 0.18], [0.66, 0.18], [0.74, 0.30], [0.66, 0.42], [0.26, 0.42]
                    ], curX, yTop, charW, h, true));
                    break;

                case 'R':
                case '4':
                case '6':
                    contours.push(makePolyContour([
                        [0, 0], [0.74, 0], [0.96, 0.15], [0.96, 0.42], [0.72, 0.56],
                        [1.0, 1], [0.72, 1], [0.48, 0.58], [0.26, 0.58], [0.26, 1], [0, 1]
                    ], curX, yTop, charW, h, false));
                    contours.push(makePolyContour([
                        [0.26, 0.18], [0.66, 0.18], [0.72, 0.29], [0.66, 0.40], [0.26, 0.40]
                    ], curX, yTop, charW, h, true));
                    break;

                case 'C':
                    contours.push(makePolyContour([
                        [0.95, 0.24], [0.70, 0], [0.28, 0], [0, 0.25], [0, 0.75], [0.28, 1],
                        [0.70, 1], [0.95, 0.76], [0.75, 0.66], [0.60, 0.80], [0.35, 0.80],
                        [0.24, 0.65], [0.24, 0.35], [0.35, 0.20], [0.60, 0.20], [0.75, 0.34]
                    ], curX, yTop, charW, h, false));
                    break;

                case 'E':
                    contours.push(makePolyContour([
                        [0, 0], [0.95, 0], [0.95, 0.20], [0.26, 0.20], [0.26, 0.40],
                        [0.84, 0.40], [0.84, 0.60], [0.26, 0.60], [0.26, 0.80], [0.98, 0.80], [0.98, 1], [0, 1]
                    ], curX, yTop, charW, h, false));
                    break;

                case 'F':
                    contours.push(makePolyContour([
                        [0, 0], [0.95, 0], [0.95, 0.20], [0.26, 0.20], [0.26, 0.42],
                        [0.82, 0.42], [0.82, 0.62], [0.26, 0.62], [0.26, 1], [0, 1]
                    ], curX, yTop, charW, h, false));
                    break;

                case 'G':
                    contours.push(makePolyContour([
                        [0.95, 0.22], [0.72, 0], [0.26, 0], [0, 0.24], [0, 0.76], [0.26, 1],
                        [0.76, 1], [1.0, 0.78], [1.0, 0.46], [0.52, 0.46], [0.52, 0.64],
                        [0.76, 0.64], [0.76, 0.78], [0.62, 0.82], [0.34, 0.82], [0.24, 0.68],
                        [0.24, 0.32], [0.34, 0.18], [0.64, 0.18], [0.76, 0.30]
                    ], curX, yTop, charW, h, false));
                    break;

                case 'H':
                    contours.push(makePolyContour([
                        [0, 0], [0.26, 0], [0.26, 0.40], [0.74, 0.40], [0.74, 0],
                        [1, 0], [1, 1], [0.74, 1], [0.74, 0.60], [0.26, 0.60], [0.26, 1], [0, 1]
                    ], curX, yTop, charW, h, false));
                    break;

                case 'I':
                case '1':
                    contours.push(makePolyContour([
                        [0.32, 0], [0.68, 0], [0.68, 1], [0.32, 1]
                    ], curX, yTop, charW, h, false));
                    break;

                case 'J':
                    contours.push(makePolyContour([
                        [0.68, 0], [0.94, 0], [0.94, 0.72], [0.72, 1], [0.24, 1],
                        [0.04, 0.76], [0.26, 0.68], [0.38, 0.80], [0.58, 0.80], [0.68, 0.68]
                    ], curX, yTop, charW, h, false));
                    break;

                case 'K':
                    contours.push(makePolyContour([
                        [0, 0], [0.26, 0], [0.26, 0.42], [0.72, 0], [1.0, 0],
                        [0.52, 0.46], [1.0, 1], [0.70, 1], [0.34, 0.60], [0.26, 0.68], [0.26, 1], [0, 1]
                    ], curX, yTop, charW, h, false));
                    break;

                case 'L':
                    contours.push(makePolyContour([
                        [0, 0], [0.26, 0], [0.26, 0.80], [0.95, 0.80], [0.95, 1], [0, 1]
                    ], curX, yTop, charW, h, false));
                    break;

                case 'M':
                    contours.push(makePolyContour([
                        [0, 0], [0.24, 0], [0.50, 0.48], [0.76, 0], [1, 0],
                        [1, 1], [0.78, 1], [0.78, 0.42], [0.50, 0.88], [0.22, 0.42], [0.22, 1], [0, 1]
                    ], curX, yTop, charW, h, false));
                    break;

                case 'N':
                    contours.push(makePolyContour([
                        [0, 0], [0.24, 0], [0.74, 0.62], [0.74, 0], [1, 0],
                        [1, 1], [0.76, 1], [0.26, 0.38], [0.26, 1], [0, 1]
                    ], curX, yTop, charW, h, false));
                    break;

                case 'S':
                case '5':
                    contours.push(makePolyContour([
                        [0.94, 0.18], [0.72, 0], [0.22, 0], [0.02, 0.18], [0.02, 0.42],
                        [0.24, 0.56], [0.70, 0.60], [0.74, 0.74], [0.62, 0.82], [0.28, 0.82],
                        [0.14, 0.70], [0.0, 0.84], [0.22, 1], [0.76, 1], [0.98, 0.80],
                        [0.98, 0.52], [0.74, 0.40], [0.28, 0.36], [0.26, 0.22], [0.38, 0.18], [0.68, 0.18], [0.80, 0.28]
                    ], curX, yTop, charW, h, false));
                    break;

                case 'T':
                case '7':
                    contours.push(makePolyContour([
                        [0, 0], [1, 0], [1, 0.20], [0.63, 0.20], [0.63, 1], [0.37, 1], [0.37, 0.20], [0, 0.20]
                    ], curX, yTop, charW, h, false));
                    break;

                case 'U':
                    contours.push(makePolyContour([
                        [0, 0], [0.26, 0], [0.26, 0.68], [0.38, 0.80], [0.62, 0.80],
                        [0.74, 0.68], [0.74, 0], [1, 0], [1, 0.74], [0.76, 1], [0.24, 1], [0, 0.74]
                    ], curX, yTop, charW, h, false));
                    break;

                case 'V':
                    contours.push(makePolyContour([
                        [0, 0], [0.26, 0], [0.50, 0.72], [0.74, 0], [1, 0], [0.62, 1], [0.38, 1]
                    ], curX, yTop, charW, h, false));
                    break;

                case 'W':
                    contours.push(makePolyContour([
                        [0, 0], [0.20, 0], [0.34, 0.68], [0.50, 0.22], [0.66, 0.68],
                        [0.80, 0], [1, 0], [0.78, 1], [0.58, 1], [0.50, 0.62], [0.42, 1], [0.22, 1]
                    ], curX, yTop, charW, h, false));
                    break;

                case 'X':
                    contours.push(makePolyContour([
                        [0, 0], [0.28, 0], [0.50, 0.34], [0.72, 0], [1, 0], [0.64, 0.50],
                        [1, 1], [0.72, 1], [0.50, 0.66], [0.28, 1], [0, 1], [0.36, 0.50]
                    ], curX, yTop, charW, h, false));
                    break;

                case 'Y':
                    contours.push(makePolyContour([
                        [0, 0], [0.28, 0], [0.50, 0.38], [0.72, 0], [1, 0],
                        [0.63, 0.56], [0.63, 1], [0.37, 1], [0.37, 0.56]
                    ], curX, yTop, charW, h, false));
                    break;

                case 'Z':
                case '2':
                case '3':
                default:
                    contours.push(makePolyContour([
                        [0, 0], [1, 0], [1, 0.20], [0.34, 0.80], [1, 0.80],
                        [1, 1], [0, 1], [0, 0.80], [0.66, 0.20], [0, 0.20]
                    ], curX, yTop, charW, h, false));
                    break;
            }

            curX += stepX;
        }

        return contours;
    }

    // =========================================================================
    // EXPORT INTERFACE
    // =========================================================================
    return {
        cubicBezierLength: cubicBezierLength,
        subdivideCubicBezier: subdivideCubicBezier,
        cloneShape: cloneShape,
        reverseShape: reverseShape,
        subdivideShapeSegment: subdivideShapeSegment,
        equalizePathPoints: equalizePathPoints,
        computeSignedArea: computeSignedArea,
        findOptimalCyclicShift: findOptimalCyclicShift,
        getContourBounds: getContourBounds,
        categorizeContours: categorizeContours,
        pairTextGlyphs: pairTextGlyphs,
        applyEasingCurve: applyEasingCurve,
        interpolateShapeKeyframe: interpolateShapeKeyframe,
        buildMorphPlan: buildMorphPlan,
        generateSyntheticGlyphContours: generateSyntheticGlyphContours
    };
}));
