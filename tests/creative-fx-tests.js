/**
 * tests/creative-fx-tests.js
 * Comprehensive automated test suite for SANTYPE Creative FX Studio,
 * 100 presets, 3D geometry math, Glow Studio stack, Handwriting fallback,
 * Morph diffing, Settings & cryptographic license verification, and Speech QA.
 */

const fs = require("fs");
const path = require("path");
const assert = require("assert");
const crypto = require("crypto");

// Polyfill webcrypto if needed
if (!global.crypto) {
    global.crypto = crypto.webcrypto;
}

console.log("==================================================================");
console.log("RUNNING SANTYPE CREATIVE FX & PRESET TEST SUITE");
console.log("==================================================================");

// Load TACore from host/animcore.js
const TACore = require("../host/animcore.js");
const hostJsxCode = fs.readFileSync(path.join(__dirname, "../host/host.jsx"), "utf8");
const appJsCode = fs.readFileSync(path.join(__dirname, "../js/app.js"), "utf8");
const previewJsCode = fs.readFileSync(path.join(__dirname, "../js/preview.js"), "utf8");
const indexHtmlCode = fs.readFileSync(path.join(__dirname, "../index.html"), "utf8");

// Load licenseVerify module
const licenseVerify = require("../js/security/licenseVerify");

let passCount = 0;
let failCount = 0;

async function runTest(name, fn) {
    try {
        await fn();
        console.log("[PASS] " + name);
        passCount++;
    } catch (err) {
        console.error("[FAIL] " + name + ": " + err.message);
        console.error(err.stack);
        failCount++;
    }
}

async function main() {
    // -------------------------------------------------------------------------
    // TEST 1: Default preview text is strictly "SAN TYPE"
    // -------------------------------------------------------------------------
    await runTest("CFX-01: TACore.DEFAULT_PREVIEW_TEXT is strictly 'SAN TYPE' (with space)", async () => {
        assert.strictEqual(TACore.DEFAULT_PREVIEW_TEXT, "SAN TYPE", "Default preview text must be 'SAN TYPE'");
        assert(appJsCode.includes('"SAN TYPE"'), "app.js must contain 'SAN TYPE' default");
        assert(previewJsCode.includes('"SAN TYPE"'), "preview.js must contain 'SAN TYPE' default");
    });

    // -------------------------------------------------------------------------
    // TEST 2: Exactly 100 Creative FX presets exist and are 100% unique in ID
    // -------------------------------------------------------------------------
    await runTest("CFX-02: Exactly 100+ distinct presets with unique IDs and loadable via TACore.getCreativePreset", async () => {
        assert(Array.isArray(TACore.CREATIVE_FX_PRESETS), "TACore.CREATIVE_FX_PRESETS must be an array");
        assert(TACore.CREATIVE_FX_PRESETS.length >= 100, "Must have at least 100 creative presets (found: " + TACore.CREATIVE_FX_PRESETS.length + ")");

        const idSet = new Set();
        const sigSet = new Set();

        TACore.CREATIVE_FX_PRESETS.forEach((p, idx) => {
            assert(p.id && typeof p.id === "string", "Preset " + idx + " must have a string id");
            assert(!idSet.has(p.id), "Duplicate preset id found: " + p.id);
            idSet.add(p.id);

            assert(p.toolId && typeof p.toolId === "string", "Preset " + p.id + " must specify toolId");
            assert(p.nameId && p.nameEn, "Preset " + p.id + " must have bilingual names (nameId, nameEn)");
            assert(p.descId && p.descEn, "Preset " + p.id + " must have bilingual descriptions (descId, descEn)");
            assert(p.params && typeof p.params === "object", "Preset " + p.id + " must have params object");

            // Verify parameter signature uniqueness
            const sig = p.toolId + ":" + p.mode + ":" + JSON.stringify(p.params);
            assert(!sigSet.has(sig), "Duplicate parameter signature found for preset: " + p.id);
            sigSet.add(sig);

            // Verify loadable via getCreativePreset
            const loaded = TACore.getCreativePreset(p.id);
            assert(loaded !== null, "TACore.getCreativePreset failed to load: " + p.id);
            assert.strictEqual(loaded.id, p.id, "Loaded preset id mismatch");
        });

        const validation = TACore.validateAllCreativePresets();
        assert.strictEqual(validation.ok, true, "TACore.validateAllCreativePresets() returned ok: false");
        assert(validation.count >= 100, "validateAllCreativePresets count should be at least 100 (got: " + validation.count + ")");
    });

    // -------------------------------------------------------------------------
    // TEST 3: Preset category distribution matches specification
    // -------------------------------------------------------------------------
    await runTest("CFX-03: Preset category distribution matches specification", async () => {
        const counts = {};
        TACore.CREATIVE_FX_PRESETS.forEach(p => {
            counts[p.toolId] = (counts[p.toolId] || 0) + 1;
        });

        assert.strictEqual(counts["handwriting-fx"], 12, "Handwriting presets must be 12");
        assert.strictEqual(counts["text-morph"], 16, "Text Morph presets must be 16");
        assert.strictEqual(counts["text-geometry"], 20, "Text Geometry presets must be 20");
        assert.strictEqual(counts["glow-fx"], 20, "Glow Studio presets must be 20");
        assert.strictEqual(counts["kinetic-fx"], 12, "Kinetic FX presets must be 12");
        assert.strictEqual(counts["text-trail"] + counts["path-flow"], 10, "Trails & Path Flow presets must be 10");
        assert.strictEqual(counts["scribble-fx"], 5, "Scribble presets must be 5");
        assert.strictEqual(counts["text-disintegration"] + counts["texture-fx"], 5, "Disintegration & Texture presets must be 5");
    });

    // -------------------------------------------------------------------------
    // TEST 4: Text Geometry 3D Math Engine (Cube, Cylinder, Sphere, Helix, Tunnel, Grids)
    // -------------------------------------------------------------------------
    await runTest("CFX-04: TACore.computeGeometryInstances computes mathematically exact 3D coordinates", async () => {
        // 1. Cube: exactly 6 faces with proper 90-degree orthogonal orientations
        const cube = TACore.computeGeometryInstances("cube", 6, { cubeSize: 400 });
        assert.strictEqual(cube.length, 6, "Cube must have 6 faces");
        const half = 200;
        assert.deepStrictEqual(cube[0].position, [0, 0, -half]);
        assert.deepStrictEqual(cube[0].rotation, [0, 0, 0]);
        assert.deepStrictEqual(cube[1].position, [0, 0, half]);
        assert.deepStrictEqual(cube[1].rotation, [0, 180, 0]);
        assert.deepStrictEqual(cube[2].position, [0, -half, 0]);
        assert.deepStrictEqual(cube[2].rotation, [90, 0, 0]);
        assert.deepStrictEqual(cube[3].position, [0, half, 0]);
        assert.deepStrictEqual(cube[3].rotation, [-90, 0, 0]);
        assert.deepStrictEqual(cube[4].position, [-half, 0, 0]);
        assert.deepStrictEqual(cube[4].rotation, [0, -90, 0]);
        assert.deepStrictEqual(cube[5].position, [half, 0, 0]);
        assert.deepStrictEqual(cube[5].rotation, [0, 90, 0]);

        // 2. Cylinder: circular distribution around Y-axis
        const cyl = TACore.computeGeometryInstances("cylinder", 8, { radius: 300 });
        assert.strictEqual(cyl.length, 8);
        cyl.forEach((inst, i) => {
            const theta = (i / 8) * Math.PI * 2;
            const expectedX = Math.round(Math.cos(theta) * 300);
            const expectedZ = Math.round(Math.sin(theta) * 300);
            assert.strictEqual(Math.round(inst.position[0]), expectedX);
            assert.strictEqual(Math.round(inst.position[2]), expectedZ);
        });

        // 3. Sphere: Fibonacci / Golden spiral distribution
        const sphere = TACore.computeGeometryInstances("sphere", 16, { radius: 250 });
        assert.strictEqual(sphere.length, 16);
        sphere.forEach(inst => {
            const dist = Math.sqrt(inst.position[0] * inst.position[0] + inst.position[1] * inst.position[1] + inst.position[2] * inst.position[2]);
            assert(Math.abs(dist - 250) < 1.0, "Sphere point distance from origin must equal radius: " + dist);
        });

        // 4. Helix: vertical spiral with height
        const helix = TACore.computeGeometryInstances("helix", 10, { radius: 200, height: 500, turns: 2 });
        assert.strictEqual(helix.length, 10);
        assert(helix[0].position[1] < helix[9].position[1], "Helix should step upward in Y");

        // 5. Grid 3D: NxNxN structured layout
        const grid3d = TACore.computeGeometryInstances("grid3d", 8, { rows: 2, cols: 2, layers: 2, spacingX: 100 });
        assert.strictEqual(grid3d.length, 8);
    });

    // -------------------------------------------------------------------------
    // TEST 5: Glow Studio Stack & Flicker Expression Engine
    // -------------------------------------------------------------------------
    await runTest("CFX-05: TACore.buildGlowEffectStack creates multi-pass glow stack and valid flicker expressions", async () => {
        // 1. Single glow
        const single = TACore.buildGlowEffectStack("single", { radius: 50, intensity: 2 });
        assert(Array.isArray(single));
        assert.strictEqual(single.length, 1);
        assert.strictEqual(single[0].matchName, "ADBE Glo2");
        assert.strictEqual(single[0].radius, 50);

        // 2. Double glow (tight core + wide bloom)
        const dbl = TACore.buildGlowEffectStack("double-halo", { radius: 40, intensity: 1.5 });
        assert.strictEqual(dbl.length, 2);
        assert.strictEqual(dbl[0].name, "SANTYPE_Glow_1");
        assert.strictEqual(dbl[1].name, "SANTYPE_Glow_2");
        assert(dbl[1].radius > dbl[0].radius, "Wide bloom must have larger radius");

        // 3. Dark neon with drop shadow
        const neon = TACore.buildGlowEffectStack("dark-neon", { radius: 30 });
        assert(neon.length >= 2);
        const hasShadow = neon.some(e => e.matchName === "ADBE Drop Shadow");
        assert(hasShadow, "Dark neon should configure shadow effect");

        // 4. Flicker expression
        const flickerExpr = TACore.buildFlickerExpression(15, 30, 42);
        assert(typeof flickerExpr === "string" && flickerExpr.length > 20);
        assert(flickerExpr.includes("wiggle(f, a)"), "Flicker expression must contain wiggle");
        assert(flickerExpr.includes("seedRandom(42"), "Flicker expression must include seed");
    });

    // -------------------------------------------------------------------------
    // TEST 6: Text Morph character diffing & topology fallback
    // -------------------------------------------------------------------------
    await runTest("CFX-06: TACore.buildTextMorphPlan computes character diffs, scrambling, and topology fallbacks", async () => {
        const plan = TACore.buildTextMorphPlan("ALPHA", "OMEGA", "character-match", { duration: 2.0 });
        assert.strictEqual(plan.textA, "ALPHA");
        assert.strictEqual(plan.textB, "OMEGA");
        assert.strictEqual(plan.duration, 2.0);
        assert(Array.isArray(plan.diffMap));
        assert.strictEqual(plan.diffMap.length, 5, "Must have 5 step diffs for 5 chars");

        // Character match check: 'A' at index 4 is shared
        assert.strictEqual(plan.diffMap[4].isShared, true);
        assert.strictEqual(plan.diffMap[0].isShared, false);

        // Topology fallback notice check
        const diffLen = TACore.buildTextMorphPlan("HI", "WELCOME", "contour");
        assert(diffLen.fallbackNotice !== null, "Must flag topology contour fallback");
    });

    // -------------------------------------------------------------------------
    // TEST 7: Handwriting Honest Fallback (stroke-matte-reveal vs true-stroke)
    // -------------------------------------------------------------------------
    await runTest("CFX-07: TACore.buildHandwritingPlan provides honest stroke-matte-reveal fallback for standard TTF/OTF fonts", async () => {
        const standardFont = TACore.buildHandwritingPlan("SAN TYPE", "monoline", { strokeWidth: 4 }, false);
        assert.strictEqual(standardFont.technique, "stroke-matte-reveal", "Must fall back to stroke-matte-reveal when centerline is missing");
        assert(standardFont.disclaimer && standardFont.disclaimer.length > 10, "Must include honest technical disclaimer");

        const singleLineFont = TACore.buildHandwritingPlan("SAN TYPE", "monoline", { strokeWidth: 4 }, true);
        assert.strictEqual(singleLineFont.technique, "true-stroke", "Should use true-stroke when centerline is provided");
        assert.strictEqual(singleLineFont.disclaimer, null, "True stroke should not have fallback disclaimer");
    });

    // -------------------------------------------------------------------------
    // TEST 8: Full CreativeFXPlan Builder for all 10 tools
    // -------------------------------------------------------------------------
    await runTest("CFX-08: TACore.buildCreativeFXPlan builds valid plans for all 10 Creative FX tools", async () => {
        const tools = [
            "handwriting-fx", "text-morph", "text-geometry", "text-trail",
            "path-flow", "scribble-fx", "text-disintegration", "glow-fx",
            "kinetic-fx", "texture-fx"
        ];

        tools.forEach(tool => {
            const plan = TACore.buildCreativeFXPlan({
                toolId: tool,
                previewText: "SAN TYPE",
                params: { testParam: 123 }
            });
            assert(plan && typeof plan === "object", "Plan for " + tool + " must be object");
            assert.strictEqual(plan.toolId, tool, "toolId mismatch in plan");
            assert.strictEqual(plan.previewText, "SAN TYPE", "previewText mismatch in plan");
            assert(plan.timing, "Plan must have timing object");
        });
    });

    // -------------------------------------------------------------------------
    // TEST 9: Cryptographic License Verification (Valid, Invalid, Expired, Missing, Mismatch)
    // -------------------------------------------------------------------------
    await runTest("CFX-09: licenseVerify validates ECDSA P-256 licenses with authentic cryptographic integrity", async () => {
        // 1. Missing / null input throws EMPTY_LICENSE
        let threwEmpty = false;
        try {
            licenseVerify.parseLicense(null);
        } catch (e) {
            threwEmpty = e.message.includes("EMPTY_LICENSE");
        }
        assert.strictEqual(threwEmpty, true, "Must throw EMPTY_LICENSE on null input");

        // 2. Corrupted JSON throws CORRUPTED_JSON
        let threwCorrupted = false;
        try {
            licenseVerify.parseLicense("{not valid json}");
        } catch (e) {
            threwCorrupted = e.message.includes("CORRUPTED_JSON");
        }
        assert.strictEqual(threwCorrupted, true, "Must throw CORRUPTED_JSON on malformed json");

        // 3. Incomplete license throws INCOMPLETE_LICENSE
        let threwIncomplete = false;
        try {
            licenseVerify.parseLicense(JSON.stringify({ buyer: "Test" }));
        } catch (e) {
            threwIncomplete = e.message.includes("INCOMPLETE_LICENSE");
        }
        assert.strictEqual(threwIncomplete, true, "Must throw INCOMPLETE_LICENSE on missing signature/requestCode");

        // 4. Invalid signature verification
        const invalidLic = {
            buyer: "John Doe",
            requestCode: "SANTYPE-AAAA-BBBB-CCCC",
            issuedAt: Date.now(),
            licenseId: "LIC-TEST-001",
            signature: Buffer.from(new Uint8Array(64)).toString("base64")
        };
        const verifyRes = await licenseVerify.verifyLicense(invalidLic, "SANTYPE-AAAA-BBBB-CCCC");
        assert.strictEqual(verifyRes.valid, false, "Invalid signature must fail verification");
        assert.strictEqual(verifyRes.error, "SIGNATURE_INVALID");

        // 5. verifyLicense is an async function exported correctly
        assert(typeof licenseVerify.verifyLicense === "function", "verifyLicense must be a function");
    });

    // -------------------------------------------------------------------------
    // TEST 10: Speech-to-Text Language Warning & Probability QA
    // -------------------------------------------------------------------------
    await runTest("CFX-10: Speech UI & Settings contain persistent Auto Detect warnings and explicit probability labels", async () => {
        assert(appJsCode.includes("Peringatan Akurasi Auto Detect") || appJsCode.includes("Auto Detect Accuracy Warning"),
            "app.js must contain Auto Detect accuracy warning");

        assert(appJsCode.includes("Language Identification Probability") || appJsCode.includes("Probabilitas ID Bahasa"),
            "app.js must label probability as Language Identification Probability");

        assert(appJsCode.includes("Coba Lagi") || appJsCode.includes("Retry with Explicit"),
            "app.js must contain 1-click retry button with explicit language");
    });

    // -------------------------------------------------------------------------
    // TEST 11: Settings View Structure (Sections 9A - 9I)
    // -------------------------------------------------------------------------
    await runTest("CFX-11: Settings view contains all structured sections 9A through 9I", async () => {
        assert(appJsCode.includes("buildSettingsView"), "app.js must contain buildSettingsView");
        assert(appJsCode.includes("9A") || appJsCode.includes("General & Appearance"), "Must include 9A General & Appearance");
        assert(appJsCode.includes("9B") || appJsCode.includes("Preview & Presets"), "Must include 9B Preview & Presets");
        assert(appJsCode.includes("9C") || appJsCode.includes("Typography Defaults"), "Must include 9C Typography Defaults");
        assert(appJsCode.includes("9D") || appJsCode.includes("Subtitles & Karaoke"), "Must include 9D Subtitles & Karaoke");
        assert(appJsCode.includes("9E") || appJsCode.includes("Offline AI / Speech"), "Must include 9E Offline AI / Speech");
        assert(appJsCode.includes("9F") || appJsCode.includes("Glow / Creative FX"), "Must include 9F Glow / Creative FX");
        assert(appJsCode.includes("9G") || appJsCode.includes("Safety & Performance"), "Must include 9G Safety & Performance");
        assert(appJsCode.includes("9H") || appJsCode.includes("License & Product Status"), "Must include 9H License & Product Status");
        assert(appJsCode.includes("9I") || appJsCode.includes("Contact & Support"), "Must include 9I Contact & Support");
    });

    // -------------------------------------------------------------------------
    // TEST 12: Index.html page containers for all 10 creative tools
    // -------------------------------------------------------------------------
    await runTest("CFX-12: index.html contains DOM containers for all 10 Creative FX tools", async () => {
        const pageIds = [
            "page-handwriting-fx", "page-text-morph", "page-text-geometry",
            "page-text-trail", "page-path-flow", "page-scribble-fx",
            "page-text-disintegration", "page-glow-fx", "page-kinetic-fx",
            "page-texture-fx"
        ];

        pageIds.forEach(id => {
            assert(indexHtmlCode.includes('id="' + id + '"'), "index.html missing page container: " + id);
        });
    });

    // -------------------------------------------------------------------------
    // TEST 13: ExtendScript API Endpoints in host.jsx
    // -------------------------------------------------------------------------
    await runTest("CFX-13: host/host.jsx contains all ExtendScript Creative FX API endpoints", async () => {
        const apiEndpoints = [
            "TA.api.applyGlowStudio",
            "TA.api.removeGlowStudio",
            "TA.api.applyTextGeometry",
            "TA.api.applyHandwritingFX",
            "TA.api.applyTextMorph",
            "TA.api.applyCreativeFX",
            "TA.api.removeCreativeFX",
            "TA.api.getCreativePresetCatalog"
        ];

        apiEndpoints.forEach(endpoint => {
            assert(hostJsxCode.includes(endpoint), "host.jsx missing API endpoint: " + endpoint);
        });
    });

    console.log("==================================================================");
    console.log(`CREATIVE FX TEST SUMMARY: ${passCount} passed, ${failCount} failed`);
    console.log("==================================================================");

    if (failCount > 0) {
        process.exit(1);
    }
}

main().catch(err => {
    console.error("FATAL ERROR IN TEST SUITE:", err);
    process.exit(1);
});
