/**
 * tests/test_progressive_blur_and_custom_presets.js
 * Comprehensive QA Verification Suite for:
 * 1. Live Animation Preview System across all 11 Creative Motion Tools
 * 2. Figma-Style Progressive Blur Studio (16 factory presets, plan, preview, host JSX)
 * 3. Custom FX Preset Builder (Dependency detection for BCC/Sapphire/Universe, schema validation, selection safety)
 * 4. Settings Sections 9J, 9K, 9L and Bilingual Localization
 */

const fs = require("fs");
const path = require("path");
const assert = require("assert");

const TACore = require("../host/animcore.js");

console.log("==================================================================");
console.log("RUNNING SANTYPE PROGRESSIVE BLUR & CUSTOM FX PRESET BUILDER QA SUITE");
console.log("==================================================================");

let passedCount = 0;
let failedCount = 0;

async function runTest(name, fn) {
    try {
        await fn();
        console.log("[PASS] " + name);
        passedCount++;
    } catch (err) {
        console.error("[FAIL] " + name + ": " + (err.message || err));
        failedCount++;
    }
}

async function main() {
    const previewJsPath = path.resolve(__dirname, "../js/preview.js");
    const appJsPath = path.resolve(__dirname, "../js/app.js");
    const hostJsxPath = path.resolve(__dirname, "../host/host.jsx");
    const indexHtmlPath = path.resolve(__dirname, "../index.html");

    const previewJs = fs.readFileSync(previewJsPath, "utf8");
    const appJs = fs.readFileSync(appJsPath, "utf8");
    const hostJsx = fs.readFileSync(hostJsxPath, "utf8");
    const indexHtml = fs.readFileSync(indexHtmlPath, "utf8");

    // -------------------------------------------------------------------------
    // TEST 1: PreviewRendererRegistry contains all 11 Creative Motion renderers
    // -------------------------------------------------------------------------
    await runTest("QA-01: PreviewRendererRegistry has all 11 Creative Motion renderers", async () => {
        const expectedTools = [
            "handwriting-fx",
            "text-morph",
            "text-geometry",
            "text-trail",
            "path-flow",
            "scribble-fx",
            "text-disintegration",
            "glow-fx",
            "kinetic-fx",
            "texture-fx",
            "progressive-blur"
        ];

        expectedTools.forEach(toolId => {
            assert(previewJs.includes('"' + toolId + '":'), "preview.js must register renderer for " + toolId);
        });

        assert(previewJs.includes("function renderProgressiveBlurPreview"), "preview.js must define renderProgressiveBlurPreview");
        assert(previewJs.includes("function renderScribblePreview"), "preview.js must define renderScribblePreview");
    });

    // -------------------------------------------------------------------------
    // TEST 2: Scribble FX Preview supports strokeWidth, duration, and all modes
    // -------------------------------------------------------------------------
    await runTest("QA-02: Scribble FX Preview supports thickness, duration, and all requested modes", async () => {
        assert(previewJs.includes("strokeWidth"), "renderScribblePreview must reference strokeWidth");
        assert(previewJs.includes("p.thickness"), "renderScribblePreview must fallback to p.thickness");
        assert(previewJs.includes("dur"), "renderScribblePreview must calculate dur");
        assert(previewJs.includes("p.trimDuration"), "renderScribblePreview must support trimDuration");

        // Modes check
        const modes = ["circle", "strike-through", "arrow", "highlight-box", "chalk", "underline"];
        modes.forEach(m => {
            assert(previewJs.includes(m), "renderScribblePreview must support mode: " + m);
        });
    });

    // -------------------------------------------------------------------------
    // TEST 3: Progressive Blur Studio has exactly 16 distinct presets
    // -------------------------------------------------------------------------
    await runTest("QA-03: Progressive Blur Studio has 16 distinct curated presets", async () => {
        const pbPresets = TACore.CREATIVE_FX_PRESETS.filter(p => p.toolId === "progressive-blur");
        assert.strictEqual(pbPresets.length, 16, "Must have exactly 16 Progressive Blur presets");

        const idSet = new Set();
        pbPresets.forEach(p => {
            assert(p.id.startsWith("pb-"), "Preset id must start with 'pb-': " + p.id);
            assert(!idSet.has(p.id), "Duplicate preset id found: " + p.id);
            idSet.add(p.id);

            assert(p.nameId && p.nameEn, "Preset must have bilingual names: " + p.id);
            assert(p.descId && p.descEn, "Preset must have bilingual descriptions: " + p.id);
            assert(p.params && typeof p.params.maxBlur === "number", "Preset must specify maxBlur: " + p.id);
        });

        assert.strictEqual(TACore.CREATIVE_FX_PRESETS.length, 116, "Total factory presets must be 116 (100 + 16)");
    });

    // -------------------------------------------------------------------------
    // TEST 4: TACore.buildProgressiveBlurPlan generates mathematically sound plans
    // -------------------------------------------------------------------------
    await runTest("QA-04: TACore.buildProgressiveBlurPlan creates valid plans across modes", async () => {
        assert(typeof TACore.buildProgressiveBlurPlan === "function", "buildProgressiveBlurPlan must be a function");

        // Test Horizontal
        const planH = TACore.buildProgressiveBlurPlan("horizontal", { maxBlur: 60, sharpHold: 0.35 });
        assert.strictEqual(planH.mode, "horizontal");
        assert.strictEqual(planH.maxBlur, 60);
        assert.strictEqual(planH.sharpHold, 0.35);
        assert.strictEqual(planH.gradientType, "linear");
        assert.deepStrictEqual(planH.startPoint, [0.1, 0.5]);
        assert.deepStrictEqual(planH.endPoint, [0.9, 0.5]);

        // Test Radial
        const planRad = TACore.buildProgressiveBlurPlan("radial-edge", { maxBlur: 40 });
        assert.strictEqual(planRad.gradientType, "radial");
        assert.deepStrictEqual(planRad.startPoint, [0.5, 0.5]);

        // Test Animated
        const planSweep = TACore.buildProgressiveBlurPlan("focus-sweep", { duration: 2.5 });
        assert.strictEqual(planSweep.animated, true);
        assert.strictEqual(planSweep.durationSec, 2.5);

        // Test CreativeFX master plan integration
        const masterPlan = TACore.buildCreativeFXPlan({
            toolId: "progressive-blur",
            mode: "horizontal",
            previewText: "SAN TYPE",
            params: { maxBlur: 50 }
        });
        assert(masterPlan.progressiveBlur !== null, "Master plan must contain progressiveBlur plan");
        assert.strictEqual(masterPlan.progressiveBlur.maxBlur, 50);
        assert.strictEqual(masterPlan.previewText, "SAN TYPE");
    });

    // -------------------------------------------------------------------------
    // TEST 5: Custom Preset Schema Version & TACore.validateCustomPreset
    // -------------------------------------------------------------------------
    await runTest("QA-05: Custom Preset Schema Version 1 and validation engine", async () => {
        assert.strictEqual(TACore.CUSTOM_PRESET_SCHEMA_VERSION, 1, "CUSTOM_PRESET_SCHEMA_VERSION must be 1");
        assert(typeof TACore.validateCustomPreset === "function", "validateCustomPreset must be a function");

        // Valid custom preset
        const validPreset = {
            schemaVersion: 1,
            id: "cust-glow-bcc",
            name: "Cyber Neon with BCC Prism",
            category: "custom",
            description: "High energy glow stack",
            author: "Motion Designer",
            dependencies: [
                { type: "third-party", suite: "Continuum", matchName: "BCC Prism", effectName: "BCC Prism", installed: true }
            ],
            effectStack: [
                { matchName: "ADBE Glo2", name: "Glow" },
                { matchName: "BCC Prism", name: "BCC Prism" }
            ],
            previewMode: "browser"
        };

        const res1 = TACore.validateCustomPreset(validPreset);
        assert.strictEqual(res1.ok, true, "Valid custom preset must pass validation");
        assert.strictEqual(res1.preset.name, "Cyber Neon with BCC Prism");
        assert.strictEqual(res1.preset.dependencies.length, 1);
    });

    // -------------------------------------------------------------------------
    // TEST 6: ExtendScript Host APIs for Progressive Blur & Custom Presets
    // -------------------------------------------------------------------------
    await runTest("QA-06: host.jsx contains all Progressive Blur & Custom FX API endpoints", async () => {
        assert(hostJsx.includes("TA.api.applyProgressiveBlur"), "host.jsx must define TA.api.applyProgressiveBlur");
        assert(hostJsx.includes("TA.api.removeProgressiveBlur"), "host.jsx must define TA.api.removeProgressiveBlur");
        assert(hostJsx.includes("TA.api.scanInstalledEffects"), "host.jsx must define TA.api.scanInstalledEffects");
        assert(hostJsx.includes("TA.api.captureLayerEffectStack"), "host.jsx must define TA.api.captureLayerEffectStack");
        assert(hostJsx.includes("TA.api.applyCustomPreset"), "host.jsx must define TA.api.applyCustomPreset");
        assert(hostJsx.includes("TA.api.renderNativePresetPreview"), "host.jsx must define TA.api.renderNativePresetPreview");

        // Check Compound Blur effect matching
        assert(hostJsx.includes("ADBE Compound Blur"), "host.jsx must use ADBE Compound Blur");
        assert(hostJsx.includes("_SANTYPE_BlurMap"), "host.jsx must use _SANTYPE_BlurMap control layer");

        // Check Selection preservation safeguard
        assert(hostJsx.includes("targetLayer.selected = true;"), "host.jsx must isolate selection during preset apply");
    });

    // -------------------------------------------------------------------------
    // TEST 7: Third-Party Plugin Detection (BCC, Sapphire, Universe, Native)
    // -------------------------------------------------------------------------
    await runTest("QA-07: Third-party dependency scanner identifies BCC, Sapphire, Universe", async () => {
        assert(hostJsx.includes("Continuum"), "host.jsx must detect Boris FX Continuum");
        assert(hostJsx.includes("Sapphire"), "host.jsx must detect Boris FX Sapphire");
        assert(hostJsx.includes("Universe"), "host.jsx must detect Red Giant Universe");
        assert(appJs.includes("Boris FX Continuum (BCC)"), "app.js must display BCC status");
        assert(appJs.includes("Boris FX Sapphire"), "app.js must display Sapphire status");
        assert(appJs.includes("Red Giant Universe"), "app.js must display Universe status");
    });

    // -------------------------------------------------------------------------
    // TEST 8: Preset Library overhaul: Tabs, Capture Modal, Import/Export
    // -------------------------------------------------------------------------
    await runTest("QA-08: Preset Library includes My Presets, Third-Party tabs and builder actions", async () => {
        assert(appJs.includes('"my-presets"'), "app.js must have my-presets category");
        assert(appJs.includes('"third-party"'), "app.js must have third-party category");
        assert(appJs.includes("openCaptureLayerModal"), "app.js must define openCaptureLayerModal");
        assert(appJs.includes("exportCustomPresetsFile"), "app.js must define exportCustomPresetsFile");
        assert(appJs.includes("importCustomPresetFile"), "app.js must define importCustomPresetFile");
        assert(appJs.includes("custom-preset-card"), "app.js must render custom preset cards");
    });

    // -------------------------------------------------------------------------
    // TEST 9: TOOL_REGISTRY & index.html DOM mount for Progressive Blur
    // -------------------------------------------------------------------------
    await runTest("QA-09: TOOL_REGISTRY and index.html mount for progressive-blur", async () => {
        assert(appJs.includes('id: "progressive-blur"'), "TOOL_REGISTRY must contain progressive-blur");
        assert(appJs.includes("buildProgressiveBlurTool"), "app.js must define buildProgressiveBlurTool");
        assert(indexHtml.includes('id="page-progressive-blur"'), "index.html must have page-progressive-blur container");
    });

    // -------------------------------------------------------------------------
    // TEST 10: Settings Sections 9J, 9K, 9L and Preservation of Section 9I
    // -------------------------------------------------------------------------
    await runTest("QA-10: Settings contains Sections 9J, 9K, 9L while preserving 9I Instagram Support", async () => {
        // Section 9I Instagram Preservation
        assert(appJs.includes("9I. Kontak & Bantuan"), "Section 9I Indonesian title must be preserved");
        assert(appJs.includes("9I. Contact & Support"), "Section 9I English title must be preserved");
        assert(appJs.includes("@sanlab.studio") || appJs.includes("@asyan_sharif.s.a"), "Developer Instagram account must be preserved");

        // Section 9J: Preview System
        assert(appJs.includes("9J. Sistem Pratinjau & Performa"), "Section 9J Indonesian title must exist");
        assert(appJs.includes("9J. Live Preview System & Performance"), "Section 9J English title must exist");

        // Section 9K: Progressive Blur
        assert(appJs.includes("9K. Studio Blur Progresif"), "Section 9K Indonesian title must exist");
        assert(appJs.includes("9K. Progressive Blur Studio"), "Section 9K English title must exist");

        // Section 9L: Custom Presets
        assert(appJs.includes("9L. Pembuat Preset Kustom & Dependensi"), "Section 9L Indonesian title must exist");
        assert(appJs.includes("9L. Custom FX Preset Builder & Dependencies"), "Section 9L English title must exist");
    });

    // -------------------------------------------------------------------------
    // TEST 11: Bilingual Localization Completeness
    // -------------------------------------------------------------------------
    await runTest("QA-11: I18N_PAIRS contains all new terminology in Indonesian and English", async () => {
        const requiredTerms = [
            "Blur Progresif",
            "Figma-Style Progressive Blur",
            "9J. Sistem Pratinjau & Performa",
            "9K. Studio Blur Progresif",
            "9L. Pembuat Preset Kustom & Dependensi",
            "Preset Saya (Kustom)",
            "Efek Pihak Ketiga (BCC / Saph)",
            "Tangkap Layer AE",
            "Maksimal Radius Blur (px)",
            "Zona Tahan Tajam (Sharp Hold)",
            "Lebar Transisi Gradien"
        ];

        requiredTerms.forEach(term => {
            assert(appJs.includes(term), "I18N dictionary must contain term: " + term);
        });
    });

    console.log("==================================================================");
    console.log("PROGRESSIVE BLUR & CUSTOM PRESETS TEST SUMMARY: " + passedCount + " passed, " + failedCount + " failed");
    console.log("==================================================================");

    if (failedCount > 0) {
        process.exit(1);
    }
}

main();
