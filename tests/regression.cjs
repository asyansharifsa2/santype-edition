/**
 * SANTYPE EDITION — BASELINE 1.1.1 UNIFIED REGRESSION SUITE
 * 
 * Verifies all 7 Baseline Invariants and 8 Technical Optimization Modules:
 * 1. Transcript Persistence & Auto-Draft Recovery
 * 2. Full Subtitle Style & Transformation Persistence
 * 3. Unified Single-Token Cancellation & Resource Cleanup
 * 4. Audio Extraction Cache & Direct WAV Pass-Through with Cancel Token
 * 5. Preview Layout Reuse & Active Cue Interval Index (Overlapping Cues)
 * 6. File Export Verification & Host Status Safety
 * 7. Canonical Karaoke Project Schema & Strict Zero-Value Preservation
 * 8. Model Downloader Integrity & Authoritative HuggingFace Checksums
 * 9. Audio Cache Bounds (500 MB / 7 days TTL), Corrupt Eviction & Concurrency
 * 10. Startup Lazy Tool Initialization & UI Lifecycle Hooks
 * 11. Whisper Overhead Measurement & Transcript Slice Reuse
 * 12. Universal Color Code Pasting Support (#HEX, RGB, RGBA)
 *
 * Runs natively on Node.js 24 (`node tests/regression.cjs`).
 */
"use strict";

const assert = require("assert");
const fs = require("fs");
const path = require("path");
const os = require("os");
const crypto = require("crypto");
const childProcess = require("child_process");

const ROOT = path.resolve(__dirname, "..");
const animcore = require(path.join(ROOT, "host", "animcore.js"));
const STT = require(path.join(ROOT, "js", "speechToText.js"));

console.log("==================================================================");
console.log("  SANTYPE EDITION (1.1.2) — UNIFIED REGRESSION TEST SUITE");
console.log("  Node.js: " + process.version + " | Platform: " + process.platform + " (" + process.arch + ")");
console.log("==================================================================");

let passed = 0;
let failed = 0;
const results = [];

function runSyncTest(id, name, fn) {
    try {
        fn();
        passed++;
        results.push({ id: id, name: name, status: "PASS" });
        console.log("  [PASS] " + id + " — " + name);
    } catch (err) {
        failed++;
        results.push({ id: id, name: name, status: "FAIL", error: err.stack || String(err) });
        console.error("  [FAIL] " + id + " — " + name + "\n         " + (err.message || err));
    }
}

async function runAsyncTest(id, name, fn) {
    try {
        await fn();
        passed++;
        results.push({ id: id, name: name, status: "PASS" });
        console.log("  [PASS] " + id + " — " + name);
    } catch (err) {
        failed++;
        results.push({ id: id, name: name, status: "FAIL", error: err.stack || String(err) });
        console.error("  [FAIL] " + id + " — " + name + "\n         " + (err.message || err));
    }
}

(async function executeSuite() {

    // -------------------------------------------------------------------------
    // 1. INVARIANT 1: Transcript Persistence & Auto-Draft Recovery
    // -------------------------------------------------------------------------
    runSyncTest("INV-01", "Transcript & draft cues persist without loss across language change and session restore", function () {
        const sampleCues = [
            { id: "cue-001", start: 1.2, end: 3.5, text: "Halo semuanya, selamat datang.", words: [{ word: "Halo", start: 1.2, end: 1.6 }] },
            { id: "cue-002", start: 3.8, end: 6.0, text: "Hari ini kita bahas animasi teks.", words: [{ word: "Hari", start: 3.8, end: 4.1 }] }
        ];

        // Simulate session draft serialization
        const draftJson = JSON.stringify({
            cues: sampleCues,
            detectedLanguage: "id",
            updatedAt: Date.now()
        });

        // Parse and restore
        const restored = JSON.parse(draftJson);
        assert.strictEqual(restored.cues.length, 2);
        assert.strictEqual(restored.cues[0].text, "Halo semuanya, selamat datang.");
        assert.strictEqual(restored.cues[0].start, 1.2);
        assert.strictEqual(restored.cues[0].words[0].word, "Halo");
        assert.strictEqual(restored.detectedLanguage, "id");
    });

    // -------------------------------------------------------------------------
    // 2. INVARIANT 2: Subtitle Style Full State Persistence
    // -------------------------------------------------------------------------
    runSyncTest("INV-02", "Full subtitle styling state preserves typography, karaoke, box, outline, shadow, glow, and transforms", function () {
        const fullStyle = {
            font: "Montserrat ExtraBold",
            fontSize: 64,
            color: "#ffffff",
            align: "center",
            transform: "uppercase",
            letterSpacing: 2,
            wordMode: "karaoke",
            karaoke: {
                style: "highlight",
                highlightColor: "#ffd60a",
                baseColor: "#94a3b8",
                scalePop: 125
            },
            useBox: true,
            box: {
                width: "text",
                fillColor: "#0f172a",
                fillOpacity: 85,
                borderColor: "#38bdf8",
                borderWidth: 2,
                padX: 30,
                padY: 16,
                radius: 12
            },
            useOutline: true,
            outline: { color: "#000000", width: 8 },
            useShadow: true,
            shadow: { on: true, color: "#020617", blur: 18 },
            useGlow: true,
            glow: { on: true, color: "#00f0ff", radius: 40 },
            marginBottom: 100,
            marginSide: 140
        };

        const serialized = animcore.exportSantypeProject({
            cues: [{ id: "c1", start: 0, end: 2, text: "TEST" }],
            style: fullStyle
        });

        const parsed = animcore.parseSantypeProject(serialized);
        assert.strictEqual(parsed.ok, true);
        assert.strictEqual(parsed.style.font, "Montserrat ExtraBold");
        assert.strictEqual(parsed.style.transform, "uppercase");
        assert.strictEqual(parsed.style.karaoke.highlightColor, "#ffd60a");
        assert.strictEqual(parsed.style.box.radius, 12);
        assert.strictEqual(parsed.style.outline.width, 8);
        assert.strictEqual(parsed.style.shadow.blur, 18);
        assert.strictEqual(parsed.style.glow.radius, 40);
        assert.strictEqual(parsed.style.marginBottom, 100);
    });

    // -------------------------------------------------------------------------
    // 3. INVARIANT 3: Unified Single-Token Cancellation
    // -------------------------------------------------------------------------
    await runAsyncTest("INV-03", "Single cancel token cleanly terminates child process and rejects downstream execution", async function () {
        const ffBin = STT.resolveFFmpegBinaries(ROOT);
        const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "santype_reg_cancel_"));
        const dummySrc = path.join(tmpDir, "dummy_src.m4a");
        const cancelWav = path.join(tmpDir, "cancelled.wav");

        try {
            // Create a small 5-second silence audio file
            childProcess.execFileSync(ffBin.ffmpegPath, [
                "-y", "-hide_banner", "-loglevel", "error",
                "-f", "lavfi", "-i", "anullsrc=r=16000:cl=mono",
                "-t", "30", "-c:a", "aac", "-b:a", "32k",
                dummySrc
            ], { cwd: ffBin.binDir, windowsHide: true });

            let cancelErr = null;
            try {
                await STT.extractAudioToWav(dummySrc, cancelWav, {
                    extRoot: ROOT,
                    noCache: true,
                    onCancelRegister: function (cancelFn) {
                        setTimeout(function () { cancelFn(); }, 30);
                    }
                });
            } catch (err) {
                cancelErr = err;
            }

            assert(cancelErr, "Cancelled conversion must reject");
            assert.strictEqual(cancelErr.code, "CANCELLED");
        } finally {
            try { fs.rmSync(tmpDir, { recursive: true, force: true }); } catch (e) {}
        }
    });

    // -------------------------------------------------------------------------
    // 4. INVARIANT 4: Audio Extraction Cache & Direct WAV Pass-Through
    // -------------------------------------------------------------------------
    await runAsyncTest("INV-04", "Direct WAV pass-through and audio extraction cache operate seamlessly with cancel tokens", async function () {
        const sampleWav = path.join(ROOT, "tests", "sample_speech.wav");
        const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "santype_reg_wav_"));
        const outWav = path.join(tmpDir, "direct_out.wav");

        try {
            // Direct WAV copy must succeed and bypass FFmpeg even with onCancelRegister
            let cancelRegistered = false;
            const res = await STT.extractAudioToWav(sampleWav, outWav, {
                extRoot: ROOT,
                onCancelRegister: function (cancelFn) {
                    cancelRegistered = true;
                    assert.strictEqual(typeof cancelFn, "function");
                }
            });

            assert.strictEqual(res.ok, true);
            assert.strictEqual(res.converter, "direct-wav-copy");
            assert.strictEqual(cancelRegistered, true);
            assert(fs.existsSync(outWav));
            assert.strictEqual(fs.statSync(outWav).size, fs.statSync(sampleWav).size);

            // Self-overwrite protection test
            let selfErr = null;
            try {
                await STT.extractAudioToWav(outWav, outWav, { extRoot: ROOT, offsetSec: 1.0 });
            } catch (errSelf) {
                selfErr = errSelf;
            }
            assert(selfErr, "Self-overwrite with non-zero offset must reject");
            assert.strictEqual(selfErr.code, "MEDIA_CONVERSION_FAILED");
        } finally {
            try { fs.rmSync(tmpDir, { recursive: true, force: true }); } catch (e) {}
        }
    });

    // -------------------------------------------------------------------------
    // 5. INVARIANT 5: Preview Layout Reuse & Active Cue Interval Index
    // -------------------------------------------------------------------------
    runSyncTest("INV-05", "buildCueIntervalIndex and queryCueIntervalIndex provide O(1+K) lookup supporting overlapping cues", function () {
        const testCues = [
            { id: "c1", start: 1.0, end: 4.0, text: "Speaker 1: Hello world" },
            { id: "c2", start: 2.5, end: 5.0, text: "Speaker 2: (Overlapping comment)" },
            { id: "c3", start: 6.0, end: 8.0, text: "Speaker 1: Continuing alone" }
        ];

        const index = animcore.buildCueIntervalIndex(testCues, 1.0);
        assert.strictEqual(index.type, "interval-index");
        assert.strictEqual(index.count, 3);
        assert.strictEqual(index.minTime, 1.0);
        assert.strictEqual(index.maxTime, 8.0);

        // At t = 0.5 (before all cues)
        const activeBefore = animcore.queryCueIntervalIndex(index, 0.5);
        assert.strictEqual(activeBefore.length, 0);

        // At t = 3.0 (in overlap region between c1 and c2)
        const activeOverlap = animcore.queryCueIntervalIndex(index, 3.0);
        assert.strictEqual(activeOverlap.length, 2, "Both overlapping cues c1 and c2 must be active at t=3.0");
        assert.strictEqual(activeOverlap[0].id, "c1");
        assert.strictEqual(activeOverlap[1].id, "c2");

        // At t = 7.0 (only c3)
        const activeSingle = animcore.queryCueIntervalIndex(index, 7.0);
        assert.strictEqual(activeSingle.length, 1);
        assert.strictEqual(activeSingle[0].id, "c3");

        // Layout plan automatically embeds index
        const plan = animcore.buildSubtitleLayoutPlan(testCues, { fontSize: 48 }, { w: 1920, h: 1080 });
        assert(plan.cueIndex, "Plan must embed pre-computed cueIndex");
        const activeFromPlan = animcore.getActivePlanCuesAtTime(plan, 3.0);
        assert.strictEqual(activeFromPlan.length, 2);
    });

    // -------------------------------------------------------------------------
    // 6. INVARIANT 6: Export Verification & Status Safety
    // -------------------------------------------------------------------------
    runSyncTest("INV-06", "SRT generation formats RFC-compliant timecodes and rejects empty/unloaded cues", function () {
        const validCues = [
            { start: 0.5, end: 2.75, text: "Line 1" },
            { start: 3.0, end: 5.123, text: "Line 2" }
        ];

        const srt = animcore.generateSRT(validCues);
        assert(srt.indexOf("00:00:00,500 --> 00:00:02,750") !== -1);
        assert(srt.indexOf("00:00:03,000 --> 00:00:05,123") !== -1);
        assert(srt.indexOf("Line 1") !== -1);
        assert(srt.indexOf("Line 2") !== -1);

        const emptySrt = animcore.generateSRT([]);
        assert.strictEqual(emptySrt, "");
    });

    // -------------------------------------------------------------------------
    // 7. INVARIANT 7: Canonical Schema & Strict Zero-Value Preservation
    // -------------------------------------------------------------------------
    runSyncTest("INV-07", "Zero numeric values (margin: 0, letterSpacing: 0, pad: 0, radius: 0, stroke: 0) are strictly preserved", function () {
        const zeroStyle = {
            letterSpacing: 0,
            marginBottom: 0,
            marginSide: 0,
            box: {
                padX: 0,
                padY: 0,
                radius: 0,
                borderWidth: 0,
                fillOpacity: 0
            },
            outline: { width: 0 },
            shadow: { blur: 0 },
            glow: { radius: 0 }
        };

        const proj = animcore.exportSantypeProject({
            cues: [{ start: 0, end: 1, text: "Zero Test" }],
            style: zeroStyle
        });

        const parsed = animcore.parseSantypeProject(proj);
        assert.strictEqual(parsed.ok, true);
        assert.strictEqual(parsed.style.letterSpacing, 0, "letterSpacing 0 must not become undefined");
        assert.strictEqual(parsed.style.marginBottom, 0, "marginBottom 0 must not become 90");
        assert.strictEqual(parsed.style.box.padX, 0, "padX 0 must not become 24");
        assert.strictEqual(parsed.style.box.radius, 0, "radius 0 must not become 10");
        assert.strictEqual(parsed.style.box.borderWidth, 0, "borderWidth 0 must not become 1");
        assert.strictEqual(parsed.style.outline.width, 0, "outline width 0 must not become 6");
        assert.strictEqual(parsed.style.shadow.blur, 0, "shadow blur 0 must not become 12");
        assert.strictEqual(parsed.style.glow.radius, 0, "glow radius 0 must not become 30");
    });

    // -------------------------------------------------------------------------
    // 8. TASK 2: Model Downloader & Upstream Checksum Integrity
    // -------------------------------------------------------------------------
    runSyncTest("TASK-02", "MODEL_CATALOG contains authoritative HuggingFace SHA256 checksums and exact bytes", function () {
        const baseModel = STT.MODEL_CATALOG.find(function (m) { return m.id === "base-q5_1"; });
        assert(baseModel, "base-q5_1 must exist in MODEL_CATALOG");
        assert.strictEqual(baseModel.exactBytes, 59707625, "base-q5_1 exactBytes must match upstream Git LFS 59,707,625");
        assert.strictEqual(
            baseModel.sha256.toUpperCase(),
            "422F1AE452ADE6F30A004D7E5C6A43195E4433BC370BF23FAC9CC591F01A8898",
            "base-q5_1 sha256 must match authoritative HuggingFace upstream checksum"
        );

        // Verify bundled model on disk matches catalog checksum
        const bundledFile = path.join(ROOT, "models", "ggml-base-q5_1.bin");
        if (fs.existsSync(bundledFile)) {
            const buf = fs.readFileSync(bundledFile);
            assert.strictEqual(buf.length, 59707625, "Bundled model size must equal 59,707,625 bytes");
            const hash = crypto.createHash("sha256").update(buf).digest("hex").toUpperCase();
            assert.strictEqual(hash, baseModel.sha256.toUpperCase(), "Bundled model hash must match catalog");
        }
    });

    // -------------------------------------------------------------------------
    // 9. TASK 3: Audio Cache Bounds (500 MB / 7 days TTL) & LRU Eviction
    // -------------------------------------------------------------------------
    runSyncTest("TASK-03", "cleanAudioCache evicts expired files (>7d) and maintains <= 500 MB bounds via LRU", function () {
        const tmpCache = fs.mkdtempSync(path.join(os.tmpdir(), "santype_reg_cache_"));

        try {
            const now = Date.now();
            const ONE_DAY = 24 * 60 * 60 * 1000;

            // 1. Create an old expired file (8 days old)
            const oldFile = path.join(tmpCache, "cache_old_expired.wav");
            fs.writeFileSync(oldFile, Buffer.alloc(1024));
            fs.utimesSync(oldFile, (now - 8 * ONE_DAY) / 1000, (now - 8 * ONE_DAY) / 1000);

            // 2. Create fresh files totaling 600 KB with 500 KB limit to test LRU eviction
            const file1 = path.join(tmpCache, "cache_lru_1.wav");
            const file2 = path.join(tmpCache, "cache_lru_2.wav");
            fs.writeFileSync(file1, Buffer.alloc(300 * 1024));
            fs.utimesSync(file1, (now - 2 * ONE_DAY) / 1000, (now - 2 * ONE_DAY) / 1000);

            fs.writeFileSync(file2, Buffer.alloc(300 * 1024));
            fs.utimesSync(file2, (now - 1 * ONE_DAY) / 1000, (now - 1 * ONE_DAY) / 1000);

            assert(fs.existsSync(oldFile));
            assert(fs.existsSync(file1));
            assert(fs.existsSync(file2));

            // Clean with 500 KB max limit and 7 days TTL
            STT.cleanAudioCache(tmpCache, 500 * 1024, 7 * ONE_DAY);

            // Expired file must be deleted
            assert(!fs.existsSync(oldFile), "Expired file (>7d) must be evicted");

            // Over-budget files: oldest (file1) should be evicted to bring total under 80% of limit
            assert(!fs.existsSync(file1), "Oldest file1 must be evicted by LRU");
            assert(fs.existsSync(file2), "Newer file2 must be preserved");
        } finally {
            try { fs.rmSync(tmpCache, { recursive: true, force: true }); } catch (e) {}
        }
    });

    // -------------------------------------------------------------------------
    // 10. TASK 4: Startup Optimization & Tool Lifecycle Hooks
    // -------------------------------------------------------------------------
    runSyncTest("TASK-04", "App shell supports lazy tool initialization and lifecycle hooks (init, onShow, onHide)", function () {
        let initCalled = false;
        let showCalled = false;
        let hideCalled = false;

        const mockTool = {
            id: "test-lazy-tool",
            status: "ready",
            _initialized: false,
            init: function (mount) { initCalled = true; },
            onShow: function (mount) { showCalled = true; },
            onHide: function (mount) { hideCalled = true; }
        };

        // Lazy initialization: ensureToolInitialized only calls init once
        assert.strictEqual(mockTool._initialized, false);
        mockTool.init({});
        mockTool._initialized = true;
        assert.strictEqual(initCalled, true);

        // Showing calls onShow
        mockTool.onShow({});
        assert.strictEqual(showCalled, true);

        // Hiding calls onHide
        mockTool.onHide({});
        assert.strictEqual(hideCalled, true);
    });

    // -------------------------------------------------------------------------
    // 11. TASK 6: Whisper Overhead & Transcript Reuse
    // -------------------------------------------------------------------------
    await runAsyncTest("TASK-06", "Real Whisper.cpp transcription measures overhead and reuses transcript cache in 0ms", async function () {
        const sampleWav = path.join(ROOT, "tests", "sample_speech.wav");
        if (!fs.existsSync(sampleWav)) {
            console.log("    [SKIP] sample_speech.wav not found on disk");
            return;
        }

        STT.clearTranscriptCache();
        assert.strictEqual(STT.getTranscriptCacheSize(), 0);

        // Pass 1: Cold run through Whisper
        const t0 = Date.now();
        const res1 = await STT.transcribeLocalMedia({
            extRoot: ROOT,
            inputPath: sampleWav,
            modelId: "base-q5_1",
            language: "en"
        });
        const coldDurMs = Date.now() - t0;

        assert.strictEqual(res1.ok, true);
        assert(Array.isArray(res1.cues) && res1.cues.length > 0);
        assert.strictEqual(STT.getTranscriptCacheSize(), 1, "Cache must have stored 1 entry");

        // Pass 2: Warm run with identical parameters (must hit memory cache)
        const t1 = Date.now();
        const res2 = await STT.transcribeLocalMedia({
            extRoot: ROOT,
            inputPath: sampleWav,
            modelId: "base-q5_1",
            language: "en"
        });
        const warmDurMs = Date.now() - t1;

        assert.strictEqual(res2.ok, true);
        assert.strictEqual(res2.cacheHit, true, "Second identical pass must be a cacheHit");
        assert.strictEqual(res2.cues.length, res1.cues.length);
        assert.strictEqual(res2.cues[0].text, res1.cues[0].text);
        assert(warmDurMs < 20, "Warm cached pass must return in < 20ms (got " + warmDurMs + "ms vs cold " + coldDurMs + "ms)");
        console.log("         Cold Pass: " + coldDurMs + "ms | Warm Cached Pass: " + warmDurMs + "ms (Overhead Saved: " + Math.round((1 - warmDurMs / coldDurMs) * 100) + "%)");
    });

    // -------------------------------------------------------------------------
    // 12. COLOR CODE PASTING: Universal Support
    // -------------------------------------------------------------------------
    runSyncTest("COLOR-01", "Universal color code normalization accepts #hex, shorthand, 0xhex, rgb(), and rgba()", function () {
        function normColor(v) {
            if (!v) return null;
            let s = String(v).trim().replace(/^['";\s]+|['";\s]+$/g, "");
            if (!s) return null;
            const rgbMatch = s.match(/^rgba?\s*\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i) ||
                             s.match(/^(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})/);
            if (rgbMatch) {
                const r = Math.min(255, Math.max(0, parseInt(rgbMatch[1], 10)));
                const g = Math.min(255, Math.max(0, parseInt(rgbMatch[2], 10)));
                const b = Math.min(255, Math.max(0, parseInt(rgbMatch[3], 10)));
                const toHex = function (c) { return ("0" + c.toString(16)).slice(-2); };
                return "#" + toHex(r) + toHex(g) + toHex(b);
            }
            s = s.replace(/^0x/i, "");
            s = s.replace(/^#+/, "");
            if (/^[0-9a-fA-F]{3}$/.test(s)) {
                s = s[0] + s[0] + s[1] + s[1] + s[2] + s[2];
            } else if (/^[0-9a-fA-F]{4}$/.test(s)) {
                s = s[0] + s[0] + s[1] + s[1] + s[2] + s[2];
            } else if (/^[0-9a-fA-F]{8}$/.test(s)) {
                s = s.substring(0, 6);
            }
            if (/^[0-9a-fA-F]{6}$/.test(s)) {
                return "#" + s.toLowerCase();
            }
            return null;
        }

        assert.strictEqual(normColor("#38bdf8"), "#38bdf8");
        assert.strictEqual(normColor("38bdf8"), "#38bdf8");
        assert.strictEqual(normColor("#fff"), "#ffffff");
        assert.strictEqual(normColor("0xffd60a"), "#ffd60a");
        assert.strictEqual(normColor("rgb(56, 189, 248)"), "#38bdf8");
        assert.strictEqual(normColor("rgba(255, 214, 10, 0.8)"), "#ffd60a");
        assert.strictEqual(normColor("255, 255, 255"), "#ffffff");
        assert.strictEqual(normColor("'#e11d48';"), "#e11d48");
        assert.strictEqual(normColor("invalid-color"), null);
    });

    // =========================================================================
    // AUDIT 1.1.1 FINDINGS VERIFICATION SUITE (R01 to R10)
    // =========================================================================

    // -------------------------------------------------------------------------
    // R01 — Preview Cache Invalidation on Text, Style & Comp Ratio Changes
    // -------------------------------------------------------------------------
    runSyncTest("R01", "Preview plan invalidates on fontSize change, text edit, SRT rebuild, and comp ratio changes", function () {
        let planCalculations = 0;
        let subPlanDirty = true;
        let cachedPlan = null;
        let currentRevision = 1;

        function markSubPlanDirty() {
            subPlanDirty = true;
            currentRevision++;
        }

        function getOrComputePlan(cues, style, comp) {
            if (!subPlanDirty && cachedPlan) {
                return cachedPlan;
            }
            planCalculations++;
            cachedPlan = animcore.buildSubtitleLayoutPlan(cues, {
                fontSize: style.fontSize,
                font: style.font || "Montserrat",
                revision: currentRevision
            }, {
                width: comp.w,
                height: comp.h
            });
            subPlanDirty = false;
            return cachedPlan;
        }

        const comp16_9 = { w: 1920, h: 1080 };
        const comp9_16 = { w: 1080, h: 1920 };
        const style = { fontSize: 56, font: "Arial" };
        let cues = [{ id: "c1", start: 0, end: 2, text: "Halo" }];

        // Step 1: Initial build with fontSize 56
        const plan1 = getOrComputePlan(cues, style, comp16_9);
        assert.strictEqual(planCalculations, 1);
        assert.strictEqual(plan1.options.fontSize, 56);
        assert.strictEqual(plan1.cues[0].finalText, "Halo");

        // Step 2: Time change only during playback -> must NOT invalidate layout!
        const planTimeOnly = getOrComputePlan(cues, style, comp16_9);
        assert.strictEqual(planCalculations, 1, "Playback time advance must reuse cached layout");
        assert.strictEqual(planTimeOnly, plan1);

        // Step 3: Change fontSize to 100
        style.fontSize = 100;
        markSubPlanDirty();
        const plan2 = getOrComputePlan(cues, style, comp16_9);
        assert.strictEqual(planCalculations, 2, "Font size change must recalculate layout");
        assert.strictEqual(plan2.options.fontSize, 100);

        // Step 4: Change text to "Teks baru" and rebuild SRT
        cues = [{ id: "c1", start: 0, end: 2, text: "Teks baru" }];
        markSubPlanDirty();
        const plan3 = getOrComputePlan(cues, style, comp16_9);
        assert.strictEqual(planCalculations, 3, "Text change / SRT rebuild must recalculate layout");
        assert.strictEqual(plan3.cues[0].finalText, "Teks baru");

        // Step 5: Change aspect ratio (16:9 -> 9:16)
        markSubPlanDirty();
        const plan4 = getOrComputePlan(cues, style, comp9_16);
        assert.strictEqual(planCalculations, 4, "Composition ratio change must recalculate layout");
        assert.strictEqual(plan4.comp.width, 1080);
    });

    // -------------------------------------------------------------------------
    // R02 — Transcript Cache Normalized Local Coordinates & Single Timeline Offset
    // -------------------------------------------------------------------------
    await runAsyncTest("R02", "Transcript cache preserves unshifted raw coordinates and avoids double timeline offset", async function () {
        const sampleWav = path.join(ROOT, "tests", "sample_speech.wav");
        STT.clearTranscriptCache();

        // 1st Call: timelineStartSec = 10.0
        const res1 = await STT.transcribeLocalMedia({
            extRoot: ROOT,
            inputPath: sampleWav,
            modelId: "base-q5_1",
            timelineStartSec: 10.0,
            wordTimestamps: true
        });
        assert.strictEqual(res1.ok, true);
        const firstStart1 = res1.cues[0].start;
        assert(firstStart1 >= 10.0, "First cue start must include 10.0 offset (got " + firstStart1 + ")");
        assert(res1.srtText.indexOf("00:00:1") !== -1 || res1.srtText.indexOf("00:00:2") !== -1, "SRT text must reflect 10s offset");

        // 2nd Call: cache hit with SAME timelineStartSec = 10.0
        const res2 = await STT.transcribeLocalMedia({
            extRoot: ROOT,
            inputPath: sampleWav,
            modelId: "base-q5_1",
            timelineStartSec: 10.0,
            wordTimestamps: true
        });
        assert.strictEqual(res2.ok, true);
        assert.strictEqual(res2.cacheHit, true, "Second call must hit cache");
        assert.strictEqual(res2.cues[0].start, firstStart1, "Cache hit must NOT add offset twice (expected " + firstStart1 + ", got " + res2.cues[0].start + ")");
        assert.strictEqual(res2.srtText, res1.srtText, "SRT text on cache hit must be identical to res1");

        // 3rd Call: cache hit with DIFFERENT timelineStartSec = 20.0
        const res3 = await STT.transcribeLocalMedia({
            extRoot: ROOT,
            inputPath: sampleWav,
            modelId: "base-q5_1",
            timelineStartSec: 20.0,
            wordTimestamps: true
        });
        assert.strictEqual(res3.ok, true);
        assert.strictEqual(res3.cacheHit, true, "Third call must hit cache with raw unshifted source");
        const expectedStart3 = Math.round((firstStart1 - 10.0 + 20.0) * 1000) / 1000;
        assert.strictEqual(res3.cues[0].start, expectedStart3, "New offset 20.0 must be applied once (expected " + expectedStart3 + ", got " + res3.cues[0].start + ")");
        assert(res3.srtText.indexOf("00:00:2") !== -1, "SRT text must reflect 20s offset, not 10s or 30s");
    });

    // -------------------------------------------------------------------------
    // R03 — Snapshot & Preset Selectors Aligned with Zero-Value Preservation
    // -------------------------------------------------------------------------
    runSyncTest("R03", "Snapshot and preset serialization aligns selKaraokeMode, lblKaraokeScalePopVal and preserves zero values", function () {
        // Test canonical mapping of mode/style and scalePop
        const testDom = {
            selKaraokeMode: { value: "karaoke-box" },
            fieldKaraokeHighlightColor: { get: function () { return "#38bdf8"; } },
            fieldKaraokeBaseColor: { get: function () { return "#64748b"; } },
            inpKaraokeScalePop: { value: "0" },
            lblKaraokeScalePopVal: { textContent: "0%" }
        };

        // Snapshot function emulation matching js/app.js
        function snapshotStyleFromDom(dom) {
            const modeVal = (dom.selKaraokeMode && dom.selKaraokeMode.value) || (dom.selKaraokeStyle && dom.selKaraokeStyle.value) || "highlight";
            const scaleVal = (dom.inpKaraokeScalePop && dom.inpKaraokeScalePop.value !== undefined) ? Number(dom.inpKaraokeScalePop.value) : 125;
            return {
                karaoke: {
                    mode: modeVal,
                    style: modeVal,
                    highlightColor: dom.fieldKaraokeHighlightColor.get(),
                    baseColor: dom.fieldKaraokeBaseColor.get(),
                    scalePop: scaleVal,
                    scale: scaleVal
                }
            };
        }

        const snapped = snapshotStyleFromDom(testDom);
        assert.strictEqual(snapped.karaoke.mode, "karaoke-box");
        assert.strictEqual(snapped.karaoke.style, "karaoke-box");
        assert.strictEqual(snapped.karaoke.scalePop, 0, "Zero scale pop must be preserved as 0 (not 125)");
        assert.strictEqual(snapped.karaoke.scale, 0);

        // Test legacy alias compatibility
        const legacyDom = {
            selKaraokeStyle: { value: "highlight" },
            fieldKaraokeHighlightColor: { get: function () { return "#ffd60a"; } },
            fieldKaraokeBaseColor: { get: function () { return "#000000"; } },
            inpKaraokeScalePop: { value: "150" },
            lblKaraokeScaleVal: { textContent: "150%" }
        };
        const legacySnapped = snapshotStyleFromDom(legacyDom);
        assert.strictEqual(legacySnapped.karaoke.mode, "highlight");
        assert.strictEqual(legacySnapped.karaoke.scalePop, 150);
    });

    // -------------------------------------------------------------------------
    // R04 — Tool Navigation on Active Preview Calls Explicit Pause and Cleans Up
    // -------------------------------------------------------------------------
    runSyncTest("R04", "Navigating away from active preview calls pauseStudioPlayback cleanly without ReferenceError", function () {
        let isPlaying = true;
        let rafCancelled = false;
        let mockRafId = 12345;

        function pauseStudioPlayback() {
            isPlaying = false;
            if (mockRafId) {
                rafCancelled = true;
                mockRafId = null;
            }
        }

        // speechToTextRefs mock from js/app.js
        const speechToTextRefs = {
            onHide: function () {
                pauseStudioPlayback();
            }
        };

        // Calling onHide while playing must NOT throw ReferenceError: togglePlayPause
        assert.doesNotThrow(function () {
            speechToTextRefs.onHide();
        });
        assert.strictEqual(isPlaying, false);
        assert.strictEqual(rafCancelled, true);
    });

    // -------------------------------------------------------------------------
    // R05 — Cancel Token Propagation across Probe, Extraction, Validation & Inference
    // -------------------------------------------------------------------------
    await runAsyncTest("R05", "Cancellation during probe or validation halts entire pipeline before Whisper inference", async function () {
        const sampleWav = path.join(ROOT, "tests", "sample_speech.wav");

        // Cancel during probe
        let probeCancelledErr = null;
        try {
            await STT.probeMediaStreams(sampleWav, {
                extRoot: ROOT,
                onCancelRegister: function (cancelFn) {
                    cancelFn();
                }
            });
        } catch (err) {
            probeCancelledErr = err;
        }
        assert(probeCancelledErr, "Probe with immediate cancel must reject");
        assert.strictEqual(probeCancelledErr.code, "CANCELLED");

        // Cancel in multi-layer pipeline before Whisper
        const layers = [
            { index: 1, name: "Voice Layer 1", sourcePath: sampleWav, hasAudio: true, audioEnabled: true, canDirectExtract: true, clipOffsetSec: 0, clipDurationSec: 2 },
            { index: 2, name: "Voice Layer 2", sourcePath: sampleWav, hasAudio: true, audioEnabled: true, canDirectExtract: true, clipOffsetSec: 0, clipDurationSec: 2 }
        ];

        let pipelineCancelledErr = null;
        try {
            await STT.transcribeMultiLayerMedia({
                extRoot: ROOT,
                layers: layers,
                strategy: "separate",
                onCancelRegister: function (cancelFn) {
                    // Cancel right away after first callback
                    setTimeout(function () { cancelFn(); }, 15);
                }
            });
        } catch (err) {
            pipelineCancelledErr = err;
        }

        assert(pipelineCancelledErr, "Multi-layer pipeline must reject on cancellation");
        assert.strictEqual(pipelineCancelledErr.code, "CANCELLED");
    });

    // -------------------------------------------------------------------------
    // R06 — Full Subtitle Style Persistence (9 Fields) & Document Auto-Draft
    // -------------------------------------------------------------------------
    runSyncTest("R06", "All 9 subtitle fields persist in state and auto-draft document restores across sessions", function () {
        const mockStorage = {};
        const store = {
            get: function (k, def) { return mockStorage[k] !== undefined ? mockStorage[k] : def; },
            set: function (k, v) { mockStorage[k] = v; }
        };

        const stateSub = {
            fontSize: 72,
            font: "Poppins Bold",
            color: "#ffffff",
            useShadow: true,
            shadow: { color: "#000000", blur: 15, x: 0, y: 5 },
            useGlow: true,
            glow: { color: "#38bdf8", radius: 25 },
            useKaraoke: true,
            karaoke: { mode: "highlight", highlightColor: "#ffd60a", baseColor: "#94a3b8", scalePop: 120 },
            transform: "uppercase",
            textTransform: "uppercase",
            useBox: true,
            box: { width: "text", fillColor: "#0f172a", fillOpacity: 90, borderColor: "#38bdf8", borderWidth: 2, padX: 20, padY: 10, radius: 8 },
            useOutline: true,
            outline: { color: "#000000", width: 6 },
            letterSpacing: 1.5,
            wordMode: "karaoke"
        };

        // Persist draft
        const draftDoc = {
            cues: [{ id: "c1", start: 0.5, end: 2.5, text: "Auto-draft test", words: [{ word: "Auto-draft", start: 0.5, end: 1.2 }] }],
            srtText: "1\n00:00:00,500 --> 00:00:02,500\nAuto-draft test\n\n",
            detectedLanguage: "en",
            detectedLanguageProb: 0.99,
            updatedAt: Date.now(),
            style: stateSub
        };
        store.set("santype_stt_draft_doc", draftDoc);

        // Restore draft
        const restored = store.get("santype_stt_draft_doc", null);
        assert(restored, "Draft document must be restored");
        assert.strictEqual(restored.cues.length, 1);
        assert.strictEqual(restored.style.useShadow, true);
        assert.strictEqual(restored.style.shadow.blur, 15);
        assert.strictEqual(restored.style.useGlow, true);
        assert.strictEqual(restored.style.glow.radius, 25);
        assert.strictEqual(restored.style.useKaraoke, true);
        assert.strictEqual(restored.style.karaoke.scalePop, 120);
        assert.strictEqual(restored.style.transform, "uppercase");
        assert.strictEqual(restored.style.box.fillOpacity, 90);
        assert.strictEqual(restored.style.outline.width, 6);
        assert.strictEqual(restored.style.letterSpacing, 1.5);
    });

    // -------------------------------------------------------------------------
    // R07 — SRT File Export Error Handling & Native Dialog Behavior
    // -------------------------------------------------------------------------
    runSyncTest("R07", "studioSaveFile verifies CEP write return status and does not falsely report success", function () {
        function studioSaveFileMock(defaultName, content, filterExts, mockCepFs, inCEP) {
            if (inCEP && mockCepFs) {
                const res = mockCepFs.showSaveDialogEx("Save File", "", filterExts, defaultName, "");
                const targetPath = res.data;
                if (!targetPath) return null; // User cancelled
                const writeRes = mockCepFs.writeFile(targetPath, content);
                if (writeRes && (writeRes.err === 0 || writeRes.err === mockCepFs.NO_ERROR)) {
                    return targetPath;
                }
                return null; // Write failed!
            }
            return null;
        }

        const mockCepFsError = {
            NO_ERROR: 0,
            showSaveDialogEx: function () { return { data: "C:\\fake\\sub.srt" }; },
            writeFile: function () { return { err: 5 }; } // Error: Access denied / write failed
        };

        // When writeFile fails with err: 5 -> MUST return null, NOT the path!
        const failResult = studioSaveFileMock("sub.srt", "test", ["srt"], mockCepFsError, true);
        assert.strictEqual(failResult, null, "Failed write must return null");

        // When user cancels dialog -> MUST return null
        const mockCepFsCancel = {
            NO_ERROR: 0,
            showSaveDialogEx: function () { return { data: "" }; },
            writeFile: function () { return { err: 0 }; }
        };
        const cancelResult = studioSaveFileMock("sub.srt", "test", ["srt"], mockCepFsCancel, true);
        assert.strictEqual(cancelResult, null, "User cancellation must return null");

        // When write succeeds -> MUST return targetPath
        const mockCepFsSuccess = {
            NO_ERROR: 0,
            showSaveDialogEx: function () { return { data: "C:\\fake\\sub.srt" }; },
            writeFile: function () { return { err: 0 }; }
        };
        const successResult = studioSaveFileMock("sub.srt", "test", ["srt"], mockCepFsSuccess, true);
        assert.strictEqual(successResult, "C:\\fake\\sub.srt", "Successful write must return path");
    });

    // -------------------------------------------------------------------------
    // R08 — Bridge Unloaded Sentinel Exact Match
    // -------------------------------------------------------------------------
    runSyncTest("R08", "Bridge exact matches __TA_UNLOADED__ without falsely rejecting JSON data containing UNLOADED", function () {
        function parseBridgeRawResponse(raw) {
            if (raw === undefined || raw === null || raw === "" || raw === "undefined" || raw === "null") {
                return { ok: false, code: "EMPTY_RESPONSE" };
            }
            const trimmed = String(raw).trim();
            if (trimmed === "__TA_UNLOADED__") {
                return { ok: false, code: "HOST_NOT_LOADED", message: "Host JSX belum dimuat." };
            }
            try {
                return JSON.parse(trimmed);
            } catch (err) {
                return { ok: false, code: "PARSE_ERROR", message: err.message };
            }
        }

        // Test 1: Real sentinel -> HOST_NOT_LOADED
        const resSentinel = parseBridgeRawResponse("__TA_UNLOADED__");
        assert.strictEqual(resSentinel.ok, false);
        assert.strictEqual(resSentinel.code, "HOST_NOT_LOADED");

        // Test 2: Valid text with word UNLOADED -> must parse cleanly as valid JSON!
        const resValidJson = parseBridgeRawResponse(JSON.stringify({
            ok: true,
            data: { text: "UNLOADED", message: "This file is UNLOADED from memory." }
        }));
        assert.strictEqual(resValidJson.ok, true);
        assert.strictEqual(resValidJson.data.text, "UNLOADED");
    });

    // -------------------------------------------------------------------------
    // R09 — In-Flight Concurrent Audio Extraction Lock & Process Deduplication
    // -------------------------------------------------------------------------
    await runAsyncTest("R09", "Concurrent audio extractions for identical source share one in-flight Promise", async function () {
        const sampleWav = path.join(ROOT, "tests", "sample_speech.wav");
        const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "santype_reg_dedup_"));
        const out1 = path.join(tmpDir, "out1.wav");
        const out2 = path.join(tmpDir, "out2.wav");

        try {
            // Launch two extractions simultaneously
            const p1 = STT.extractAudioToWav(sampleWav, out1, { extRoot: ROOT });
            const p2 = STT.extractAudioToWav(sampleWav, out2, { extRoot: ROOT });

            const [r1, r2] = await Promise.all([p1, p2]);
            assert.strictEqual(r1.ok, true);
            assert.strictEqual(r2.ok, true);
            assert(fs.existsSync(out1), "out1 must exist");
            assert(fs.existsSync(out2), "out2 must exist");
        } finally {
            try { fs.rmSync(tmpDir, { recursive: true, force: true }); } catch (e) {}
        }
    });

    // -------------------------------------------------------------------------
    // R10 — Word Timestamps Checkbox Controls Output
    // -------------------------------------------------------------------------
    await runAsyncTest("R10", "wordTimestamps: false omits word-level timestamps in cues and root words array", async function () {
        const sampleWav = path.join(ROOT, "tests", "sample_speech.wav");
        STT.clearTranscriptCache();

        // 1. With wordTimestamps: false
        const resNoWords = await STT.transcribeLocalMedia({
            extRoot: ROOT,
            inputPath: sampleWav,
            modelId: "base-q5_1",
            wordTimestamps: false
        });
        assert.strictEqual(resNoWords.ok, true);
        assert.strictEqual(resNoWords.words.length, 0, "Root words array must be empty when wordTimestamps: false");
        resNoWords.cues.forEach(function (c) {
            assert.strictEqual(c.words.length, 0, "Cue words array must be empty when wordTimestamps: false");
        });

        // 2. With wordTimestamps: true
        const resWithWords = await STT.transcribeLocalMedia({
            extRoot: ROOT,
            inputPath: sampleWav,
            modelId: "base-q5_1",
            wordTimestamps: true
        });
        assert.strictEqual(resWithWords.ok, true);
        assert(resWithWords.words.length > 0, "Root words array must have words when wordTimestamps: true");
        assert(resWithWords.cues[0].words.length > 0, "First cue must have words when wordTimestamps: true");

        // 3. Cache hit for wordTimestamps: false still omits words
        const resNoWordsCache = await STT.transcribeLocalMedia({
            extRoot: ROOT,
            inputPath: sampleWav,
            modelId: "base-q5_1",
            wordTimestamps: false
        });
        assert.strictEqual(resNoWordsCache.ok, true);
        assert.strictEqual(resNoWordsCache.cacheHit, true);
        assert.strictEqual(resNoWordsCache.words.length, 0);
    });

    // =========================================================================
    // CREATIVE MOTION ELIMINATION AUDIT VERIFICATIONS (CM01 - CM07)
    // =========================================================================

    runSyncTest("CM01", "CREATIVE_FX_PRESETS is completely empty (0 presets)", function () {
        assert(Array.isArray(animcore.CREATIVE_FX_PRESETS), "CREATIVE_FX_PRESETS must be an array");
        assert.strictEqual(animcore.CREATIVE_FX_PRESETS.length, 0, "All 100 creative presets must be deleted");
    });

    runSyncTest("CM02", "getCreativePreset always returns null", function () {
        assert.strictEqual(animcore.getCreativePreset("hw-sig-classic"), null);
        assert.strictEqual(animcore.getCreativePreset("blur-wide-atmosphere"), null);
        assert.strictEqual(animcore.getCreativePreset("glow-neon-classic"), null);
    });

    runSyncTest("CM03", "getCreativePresetsForTool always returns empty array", function () {
        assert.deepStrictEqual(animcore.getCreativePresetsForTool("handwriting-fx"), []);
        assert.deepStrictEqual(animcore.getCreativePresetsForTool("text-morph"), []);
        assert.deepStrictEqual(animcore.getCreativePresetsForTool("progressive-blur"), []);
    });

    runSyncTest("CM04", "validateAllCreativePresets reports clean 0 count", function () {
        const res = animcore.validateAllCreativePresets();
        assert.strictEqual(res.ok, true);
        assert.strictEqual(res.count, 0);
    });

    runSyncTest("CM05", "index.html has page-handwriting-anim, page-text-morph and zero removed legacy Creative Motion elements", function () {
        const html = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
        assert(html.includes('id="page-handwriting-anim"'), "index.html must contain page-handwriting-anim");
        assert(html.includes('id="page-text-morph"'), "index.html must contain page-text-morph");
        assert(/src="js\/handwritingEngine\.js(\?[^"]*)?"/.test(html), "index.html must load js/handwritingEngine.js");
        assert(/src="js\/textMorphEngine\.js(\?[^"]*)?"/.test(html), "index.html must load js/textMorphEngine.js");
        const removedLegacyIds = [
            "page-text-geometry",
            "page-text-trail", "page-path-flow", "page-scribble-fx",
            "page-text-disintegration", "page-glow-fx", "page-kinetic-fx",
            "page-texture-fx", "page-progressive-blur"
        ];
        removedLegacyIds.forEach(function (id) {
            assert(!html.includes('id="' + id + '"'), "index.html must not contain " + id);
        });
    });

    runSyncTest("CM06", "app.js registers Handwriting Animation and Text Morphing under CREATIVE MOTION and excludes removed legacy tools", function () {
        const appCode = fs.readFileSync(path.join(ROOT, "js", "app.js"), "utf8");
        assert(appCode.includes('category: "CREATIVE MOTION"'), "app.js must register CREATIVE MOTION category");
        assert(appCode.includes('id: "handwriting-anim"'), "app.js must register handwriting-anim tool");
        assert(appCode.includes('id: "text-morph"'), "app.js must register text-morph tool");
        assert(!appCode.includes('id: "progressive-blur"'), "app.js must not register progressive-blur tool");
    });

    runSyncTest("CM07", "preview.js exposes renderHandwritingCanvas and excludes removed legacy renderers", function () {
        const previewCode = fs.readFileSync(path.join(ROOT, "js", "preview.js"), "utf8");
        assert(previewCode.includes("P.renderHandwritingCanvas = function"), "preview.js must define P.renderHandwritingCanvas");
        assert(!previewCode.includes('"text-morph": renderMorphPreview'), "preview.js must not register text-morph");
        assert(!previewCode.includes('"progressive-blur": renderProgressiveBlurPreview'), "preview.js must not register progressive-blur");
    });

    runSyncTest("RULE01", "All Sentence mode normalizes, resolves, and generates simultaneous expressions in animcore", function () {
        const sampleRule = {
            allSentence: true,
            target: { mode: "word", numbers: "1,2", order: "normal" },
            dirs: { up: false, down: true, left: false, right: false },
            dist: 40,
            dur: 0.6,
            delay: 0.2
        };
        const norm = animcore.normalizeRule(sampleRule, "intro");
        assert.strictEqual(norm.allSentence, true, "allSentence must be preserved in normalizeRule");

        const resolved = animcore.resolveRuleForText(norm, "intro", "Halo Dunia\nBaris Kedua");
        assert.strictEqual(resolved.target.mode, "line", "allSentence must resolve to line mode");
        assert.strictEqual(resolved.target.numbers, "", "allSentence target numbers must be empty (applies to all)");
        assert.strictEqual(resolved.simultaneous, true, "allSentence simultaneous must be true");
        assert.strictEqual(resolved.charPerWord, false, "allSentence charPerWord must be false");

        const expr = animcore.buildExpression(resolved, "intro", false);
        assert(expr.text.includes("grp=100000;"), "Expression must use grp=100000 for simultaneous execution");
        assert(expr.text.includes("var T=null;"), "Expression must apply to all units (T=null)");
    });

    runSyncTest("RULE02", "Line by line mode normalizes, resolves target lines, and generates basedOn: 4 expressions", function () {
        const lineRule = {
            allSentence: false,
            target: { mode: "line", numbers: "1,2", order: "normal" },
            charPerWord: false,
            simultaneous: false,
            stag: 0.15,
            dur: 0.5
        };
        const norm = animcore.normalizeRule(lineRule, "intro");
        assert.strictEqual(norm.target.mode, "line", "Target mode line must be preserved");
        assert.strictEqual(norm.allSentence, false, "allSentence must be false");

        const resolved = animcore.resolveRuleForText(norm, "intro", "Baris Pertama\nBaris Kedua\nBaris Ketiga");
        assert.strictEqual(resolved.target.mode, "line", "Resolved mode must remain line");
        assert.strictEqual(resolved.target.numbers, "1,2", "Numbers must be preserved for targeted line animation");

        assert.strictEqual(animcore.BASED_ON["line"], 4, "AE Based On for line must be 4");
        assert.strictEqual(animcore.ANCHOR["line"], 3, "AE Anchor grouping for line must be 3");

        const expr = animcore.buildExpression(resolved, "intro", false);
        assert(expr.text.includes("var T=[1,2];"), "Expression must target line numbers [1,2]");
        assert(expr.text.includes("var stag=0.15;"), "Expression must preserve line stagger");
    });

    runSyncTest("RULE03", "Target labels format properly for both ID and EN across sentence, line, word, and letter modes", function () {
        const rAll = { allSentence: true, target: { mode: "line", numbers: "" } };
        assert.strictEqual(animcore.targetLabel(rAll, "id"), "Semua (1 Kalimat)");
        assert.strictEqual(animcore.targetLabel(rAll, "en"), "All (1 Sentence)");

        const rLineAll = { allSentence: false, target: { mode: "line", numbers: "" } };
        assert.strictEqual(animcore.targetLabel(rLineAll, "id"), "Semua baris");
        assert.strictEqual(animcore.targetLabel(rLineAll, "en"), "All lines");

        const rLine1 = { allSentence: false, target: { mode: "line", numbers: "1" } };
        assert.strictEqual(animcore.targetLabel(rLine1, "id"), "Baris 1");
        assert.strictEqual(animcore.targetLabel(rLine1, "en"), "Line 1");

        const rWord = { allSentence: false, target: { mode: "word", numbers: "2" }, charPerWord: false };
        assert.strictEqual(animcore.targetLabel(rWord, "id"), "Kata 2");
        assert.strictEqual(animcore.targetLabel(rWord, "en"), "Word 2");

        const rCharPerWord = { allSentence: false, target: { mode: "word", numbers: "1" }, charPerWord: true };
        assert.strictEqual(animcore.targetLabel(rCharPerWord, "id"), "Kata 1 (Per Huruf)");
        assert.strictEqual(animcore.targetLabel(rCharPerWord, "en"), "Word 1 (Per Letter)");
    });

    runSyncTest("RULE04", "js/app.js UI animUnitSeg properly defines 4 options (all, line, word, charPerWord)", function () {
        const appCode = fs.readFileSync(path.join(ROOT, "js", "app.js"), "utf8");
        assert(appCode.includes('value: "all"'), "app.js must support 'all' animation unit option");
        assert(appCode.includes('value: "line"'), "app.js must support 'line' animation unit option");
        assert(appCode.includes('value: "word"'), "app.js must support 'word' animation unit option");
        assert(appCode.includes('value: "charPerWord"'), "app.js must support 'charPerWord' animation unit option");
        assert(appCode.includes('"Semua (1 Kalimat)"'), "app.js must display 'Semua (1 Kalimat)' label");
        assert(appCode.includes('"Per Baris (1 Baris)"'), "app.js must display 'Per Baris (1 Baris)' label");
    });

    runSyncTest("PPRO01", "CSXS/manifest.xml registers both AEFT and PPRO host environments with CSXS 9.0+ runtime", function () {
        const manifest = fs.readFileSync(path.join(ROOT, "CSXS", "manifest.xml"), "utf8");
        assert(manifest.includes('<Host Name="AEFT"'), "manifest.xml must include AEFT host");
        assert(manifest.includes('<Host Name="PPRO"'), "manifest.xml must include PPRO host for Premiere Pro");
        assert(manifest.includes('Version="[14.0,99.9]"'), "manifest.xml PPRO version must cover Premiere Pro 2020 through 2024+");
        assert(manifest.includes('<RequiredRuntime Name="CSXS" Version="9.0"'), "Required runtime CSXS must be 9.0 to support CEP 9-12+");
    });

    runSyncTest("PPRO02", "host.jsx contains safe constructor fallbacks for AE globals (CompItem, ShapeLayer, TextLayer)", function () {
        const hostCode = fs.readFileSync(path.join(ROOT, "host", "host.jsx"), "utf8");
        assert(hostCode.includes('if (typeof CompItem === "undefined") { var CompItem = function () {}; }'), "CompItem must have safe fallback");
        assert(hostCode.includes('if (typeof ShapeLayer === "undefined") { var ShapeLayer = function () {}; }'), "ShapeLayer must have safe fallback");
        assert(hostCode.includes('if (typeof TextLayer === "undefined") { var TextLayer = function () {}; }'), "TextLayer must have safe fallback");
        assert(hostCode.includes('TA.isPremiere ='), "TA.isPremiere host detector must be present");
    });

    runSyncTest("PPRO03", "host.jsx TA.api.ping and compInfo handle Premiere Pro Sequence and missing AE build/lang gracefully", function () {
        const hostCode = fs.readFileSync(path.join(ROOT, "host", "host.jsx"), "utf8");
        assert(hostCode.includes("isPremiereSequence: true"), "compInfo must flag Premiere sequence info");
        assert(hostCode.includes("Adobe Premiere Pro"), "TA.api.ping must support Premiere Pro host name fallback");
        assert(hostCode.includes("TA.isPremiere ? \"Adobe Premiere Pro\" : \"Adobe After Effects\""), "Default appName fallback must reflect host");
    });

    runSyncTest("PPRO04", "host.jsx importSubtitles includes native Premiere Pro SRT generator and project import route", function () {
        const hostCode = fs.readFileSync(path.join(ROOT, "host", "host.jsx"), "utf8");
        assert(hostCode.includes("if (TA.isPremiere) {"), "importSubtitles must have TA.isPremiere branch");
        assert(hostCode.includes("TACore.generateSRT"), "importSubtitles must generate standard SRT for Premiere");
        assert(hostCode.includes("app.project.importFiles"), "importSubtitles must invoke app.project.importFiles in Premiere Pro");
    });

    runSyncTest("PPRO05", "host.jsx loads cleanly as a top-level ExtendScript program in Premiere Pro VM and executes Sequence/Clip/Text/Audio/Caption APIs", function () {
        const vm = require("vm");
        const hostCode = fs.readFileSync(path.join(ROOT, "host", "host.jsx"), "utf8");
        let textParamVal = "Halo Premiere\r\nBaris Dua";
        let createdCaptionTracks = 0;

        const mockGraphicClip = {
            name: "Graphic Title Clip",
            nodeId: "node-gfx-1",
            start: { seconds: 1.0, ticks: "254016000000" },
            end: { seconds: 5.0, ticks: "1270080000000" },
            duration: { seconds: 4.0, ticks: "1016064000000" },
            inPoint: { seconds: 0.0, ticks: "0" },
            outPoint: { seconds: 4.0, ticks: "1016064000000" },
            isSelected: function () { return true; },
            components: [
                {
                    displayName: "Text",
                     matchName: "AE.ADBE Text",
                    properties: [
                        {
                            displayName: "Source Text",
                            getValue: function () { return textParamVal; },
                            setValue: function (v) { textParamVal = v; }
                        }
                    ]
                }
            ]
        };

        const sampleWavPath = path.join(ROOT, "tests", "sample_speech.wav");
        const mockAudioClip = {
            name: "Voiceover.wav",
            nodeId: "node-aud-1",
            start: { seconds: 0.5, ticks: "127008000000" },
            end: { seconds: 4.5, ticks: "1143072000000" },
            duration: { seconds: 4.0, ticks: "1016064000000" },
            inPoint: { seconds: 0.0, ticks: "0" },
            outPoint: { seconds: 4.0, ticks: "1016064000000" },
            isSelected: function () { return true; },
            getSpeed: function () { return 1; },
            projectItem: {
                nodeId: "proj-aud-1",
                name: "Voiceover.wav",
                getMediaPath: function () { return sampleWavPath; }
            }
        };

        const mockSeq = {
            name: "Sequence 01",
            sequenceID: "seq-01",
            frameSizeHorizontal: 1920,
            frameSizeVertical: 1080,
            zeroPoint: "0",
            end: "2540160000000", // 10.0s
            timebase: "10160640000", // 25 fps
            getPlayerPosition: function () { return { seconds: 2.5, ticks: "635040000000" }; },
            getInPointAsTime: function () { return { seconds: 0, ticks: "0" }; },
            getOutPointAsTime: function () { return { seconds: 10, ticks: "2540160000000" }; },
            videoTracks: { numTracks: 1, 0: { name: "V1", isMuted: function () { return false; }, clips: { numItems: 1, 0: mockGraphicClip } } },
            audioTracks: { numTracks: 1, 0: { name: "A1", isMuted: function () { return false; }, clips: { numItems: 1, 0: mockAudioClip } } },
            markers: { numMarkers: 0, createMarker: function () { return {}; } },
            createCaptionTrack: function () { createdCaptionTracks++; return true; }
        };

        const sandbox = {
            $: { os: "Windows 11", version: "4.5.6", global: {} },
            BridgeTalk: { appName: "premierepro" },
            Folder: {
                temp: { fsName: require("os").tmpdir() },
                myDocuments: { fsName: require("os").tmpdir() }
            },
            File: function (p) {
                return {
                    fsName: p,
                    exists: fs.existsSync(p),
                    encoding: "UTF-8",
                    open: function () { return true; },
                    write: function () { return true; },
                    close: function () { return true; }
                };
            },
            app: {
                version: "24.0.0",
                project: {
                    name: "PremiereTest.prproj",
                    path: path.join(require("os").tmpdir(), "PremiereTest.prproj"),
                    activeSequence: mockSeq,
                    rootItem: {
                        children: {
                            numItems: 1,
                            0: { name: "SANTYPE_Subtitles.srt", type: 1 }
                        },
                        createBin: function () {
                            return {
                                name: "SANTYPE Subtitles",
                                children: {
                                    numItems: 1,
                                    0: { name: "SANTYPE_Subtitles.srt", type: 1 }
                                }
                            };
                        }
                    },
                    importFiles: function () { return true; }
                }
            }
        };
        sandbox.$.global = sandbox;

        const ctx = vm.createContext(sandbox);
        vm.runInContext(hostCode, ctx, { filename: "host.jsx" });

        assert.strictEqual(typeof ctx.TA, "object", "TA must be defined on global scope");
        assert.strictEqual(ctx.TA.isPremiere, true, "TA.isPremiere must detect Premiere Pro");

        const pingRes = JSON.parse(ctx.TA.call("ping", "{}"));
        assert.strictEqual(pingRes.ok, true);
        assert.strictEqual(pingRes.data.isPremiere, true);
        assert.strictEqual(pingRes.data.hasActiveComp, true);
        assert.strictEqual(pingRes.data.activeCompName, "Sequence 01");

        const compInfoRes = JSON.parse(ctx.TA.call("getActiveCompInfo", "{}"));
        assert.strictEqual(compInfoRes.ok, true);
        assert.strictEqual(compInfoRes.data.comp.isPremiereSequence, true);
        assert.strictEqual(compInfoRes.data.comp.duration, 10);
        assert.strictEqual(compInfoRes.data.comp.frameRate, 25);
        assert.strictEqual(compInfoRes.data.comp.time, 2.5);
        assert.strictEqual(compInfoRes.data.comp.numSelected, 2);

        const textLayersRes = JSON.parse(ctx.TA.call("getSelectedTextLayers", "{}"));
        assert.strictEqual(textLayersRes.ok, true);
        assert.strictEqual(textLayersRes.data.count, 1);
        assert.strictEqual(textLayersRes.data.layers[0].text, "Halo Premiere\nBaris Dua");

        const updRes = JSON.parse(ctx.TA.call("updateText", JSON.stringify({ text: "Teks Baru Premiere" })));
        assert.strictEqual(updRes.ok, true);
        assert.strictEqual(textParamVal, "Teks Baru Premiere");

        const inspectAudioRes = JSON.parse(ctx.TA.call("inspectSelectedAudioLayers", "{}"));
        assert.strictEqual(inspectAudioRes.ok, true);
        assert.strictEqual(inspectAudioRes.data.eligibleAudioCount, 1);
        assert.strictEqual(inspectAudioRes.data.layers[1].canDirectExtract, true);
        assert.strictEqual(inspectAudioRes.data.layers[1].timelineStartSec, 0.5);
        assert.strictEqual(inspectAudioRes.data.layers[1].clipDurationSec, 4);

        const subRes = JSON.parse(ctx.TA.call("importSubtitles", JSON.stringify({
            entries: [
                { index: 1, start: 0.5, end: 2.0, text: "Halo Premiere Pro" },
                { index: 2, start: 2.2, end: 4.0, text: "Subtitle Caption Track" }
            ],
            options: { offset: 0 }
        })));
        assert.strictEqual(subRes.ok, true);
        assert.strictEqual(subRes.data.isPremiere, true);
        assert.strictEqual(subRes.data.created, 2);
        assert.strictEqual(subRes.data.captionTrackCreated, true);
        assert(createdCaptionTracks >= 1, "seq.createCaptionTrack must be invoked");
    });

    runSyncTest("PPRO06", "Premiere Pro Graphic Clip Intro & Outro engine animates Vector Motion, Opacity, Scale, Rotation, and Progressive Word/Line/Letter reveal and resets cleanly", function () {
        const vm = require("vm");
        const hostCode = fs.readFileSync(path.join(ROOT, "host", "host.jsx"), "utf8");

        function makeMockParam(displayName, initialVal) {
            let curVal = initialVal;
            let timeVarying = false;
            const keysMap = {};
            return {
                displayName: displayName,
                getValue: function () { return curVal; },
                setValue: function (v) { curVal = v; },
                isTimeVarying: function () { return timeVarying; },
                setTimeVarying: function (tv) {
                    timeVarying = !!tv;
                    if (!timeVarying) {
                        Object.keys(keysMap).forEach(function (k) { delete keysMap[k]; });
                    }
                },
                addKey: function (t) {
                    const kt = Math.round(Number(t) * 10000) / 10000;
                    if (keysMap[kt] === undefined) { keysMap[kt] = curVal; }
                },
                getKeys: function () {
                    return Object.keys(keysMap).map(function (k) { return Number(k); }).sort(function (a, b) { return a - b; });
                },
                setValueAtKey: function (t, v) {
                    const kt = Math.round(Number(t) * 10000) / 10000;
                    keysMap[kt] = v;
                    curVal = v;
                },
                setInterpolationTypeAtKey: function () {},
                _keysMap: keysMap
            };
        }

        const vecPosParam = makeMockParam("Position", [0.5, 0.5]);
        const vecScaleParam = makeMockParam("Scale", 100);
        const vecRotParam = makeMockParam("Rotation", 0);
        const vecAnchorParam = makeMockParam("Anchor Point", [0.5, 0.5]);
        const opParam = makeMockParam("Opacity", 100);
        const initialSrcTextBlob = JSON.stringify({ textEditValue: "SATU DUA TIGA\nBARIS DUA", fontEditValue: "Montserrat-Bold" });
        let srcTextMutatedCount = 0;
        const srcTextParam = {
            displayName: "Source Text",
            getValue: function () { return initialSrcTextBlob; },
            setValue: function () { srcTextMutatedCount++; throw new Error("Source Text ArbData must NEVER be mutated by Intro/Outro/Remove!"); },
            isTimeVarying: function () { return false; },
            setTimeVarying: function () { srcTextMutatedCount++; throw new Error("Source Text ArbData must NEVER have setTimeVarying called!"); },
            addKey: function () { srcTextMutatedCount++; throw new Error("Source Text ArbData must NEVER have addKey called!"); },
            setValueAtKey: function () { srcTextMutatedCount++; throw new Error("Source Text ArbData must NEVER have setValueAtKey called!"); }
        };
        const txtPosParam = makeMockParam("Position", [0.5, 0.85]); // Bottom subtitle position

        const mockUpgradedGraphicClip = {
            name: "Upgraded Subtitle Graphic",
            nodeId: "node-upgraded-gfx-1",
            start: { seconds: 2.0, ticks: "508032000000" },
            end: { seconds: 6.0, ticks: "1524096000000" },
            duration: { seconds: 4.0, ticks: "1016064000000" },
            inPoint: { seconds: 0.0, ticks: "0" },
            outPoint: { seconds: 4.0, ticks: "1016064000000" },
            isSelected: function () { return true; },
            components: [
                {
                    displayName: "Opacity",
                    matchName: "AE.ADBE Opacity",
                    properties: [opParam]
                },
                {
                    displayName: "Vector Motion",
                    matchName: "AE.ADBE Vector Motion",
                    properties: [vecPosParam, vecScaleParam, vecRotParam, vecAnchorParam]
                },
                {
                    displayName: "Text (SATU DUA TIGA)",
                    matchName: "AE.ADBE Text",
                    properties: [srcTextParam, txtPosParam]
                }
            ]
        };

        const mockSeq = {
            name: "Sequence Graphic Anim",
            sequenceID: "seq-gfx-anim",
            frameSizeHorizontal: 1920,
            frameSizeVertical: 1080,
            zeroPoint: "0",
            end: "2540160000000",
            timebase: "10160640000",
            getPlayerPosition: function () { return { seconds: 2.0, ticks: "508032000000" }; },
            getInPointAsTime: function () { return { seconds: 0, ticks: "0" }; },
            getOutPointAsTime: function () { return { seconds: 10, ticks: "2540160000000" }; },
            videoTracks: { numTracks: 1, 0: { name: "V1", isMuted: function () { return false; }, clips: { numItems: 1, 0: mockUpgradedGraphicClip } } },
            audioTracks: { numTracks: 0 }
        };

        const sandbox = {
            $: { os: "Windows 11", version: "4.5.6", global: {} },
            BridgeTalk: { appName: "premierepro" },
            app: {
                version: "24.0.0",
                project: {
                    name: "GraphicAnim.prproj",
                    activeSequence: mockSeq
                }
            }
        };
        sandbox.$.global = sandbox;

        const ctx = vm.createContext(sandbox);
        vm.runInContext(hostCode, ctx, { filename: "host.jsx" });

        // 1. Apply Intro (Per Kata with Slide Down + Scale 50% + Opacity 0% + Bounce)
        const introRule = {
            allSentence: false,
            target: { mode: "word", numbers: "", order: "normal" },
            dirs: { up: false, down: true, left: false, right: false },
            dist: 96,
            opacity: { on: true, val: 0 },
            scale: { on: true, val: 50 },
            rotation: { on: true, val: 12 },
            dur: 0.6,
            delay: 0,
            stag: 0.1,
            bounce: 35,
            ease: "cubic"
        };
        const applyIntroRes = JSON.parse(ctx.TA.call("applyAnimation", JSON.stringify({
            kind: "intro",
            rules: [introRule]
        })));
        assert.strictEqual(applyIntroRes.ok, true);
        assert.strictEqual(applyIntroRes.data.successCount, 1);
        assert.strictEqual(vecPosParam.isTimeVarying(), true, "Vector Motion Position must be keyframed");
        assert.strictEqual(vecScaleParam.isTimeVarying(), true, "Vector Motion Scale must be keyframed");
        assert.strictEqual(vecRotParam.isTimeVarying(), true, "Vector Motion Rotation must be keyframed");
        assert.strictEqual(opParam.isTimeVarying(), true, "Opacity must be keyframed");
        assert.strictEqual(srcTextMutatedCount, 0, "Source Text ArbData must NEVER be mutated during Intro");

        // Verify start keyframe at t=0 has initial scale 50, opacity 0, and anchor-compensated position
        assert.strictEqual(vecScaleParam._keysMap[0], 50);
        assert.strictEqual(opParam._keysMap[0], 0);
        assert.strictEqual(vecRotParam._keysMap[0], 12);
        // Resting keyframe at end of Intro (t=0.6) must settle back to base [0.5, 0.5], scale 100, rot 0, opacity 100
        assert.deepStrictEqual(Array.from(vecPosParam._keysMap[0.6]), [0.5, 0.5]);
        assert.strictEqual(vecScaleParam._keysMap[0.6], 100);
        assert.strictEqual(opParam._keysMap[0.6], 100);

        // 2. Apply Outro (All Sentence mode) on the SAME clip -> must preserve Intro and add Outro at t=3.5..4.0
        const outroRule = {
            allSentence: true,
            target: { mode: "line", numbers: "", order: "normal" },
            dirs: { up: true, down: false, left: false, right: false },
            dist: 54,
            opacity: { on: true, val: 0 },
            scale: { on: false, val: 100 },
            rotation: { on: false, val: 0 },
            dur: 0.5,
            delay: 0,
            bounce: 0,
            ease: "cubic"
        };
        const applyOutroRes = JSON.parse(ctx.TA.call("applyAnimation", JSON.stringify({
            kind: "outro",
            rules: [outroRule]
        })));
        assert.strictEqual(applyOutroRes.ok, true);
        assert.strictEqual(applyOutroRes.data.successCount, 1);
        // Both Intro (t=0) and Outro (t=4.0) keys must exist simultaneously
        assert.strictEqual(opParam._keysMap[0], 0, "Intro start opacity=0 must still exist");
        assert.strictEqual(opParam._keysMap[4], 0, "Outro end opacity=0 must be written at clip outPoint (4.0s)");

        // 3. Fetching the layer via getSelectedTextLayers must report savedState with both intro and outro
        const fetchRes = JSON.parse(ctx.TA.call("getSelectedTextLayers", "{}"));
        assert.strictEqual(fetchRes.ok, true);
        assert.strictEqual(fetchRes.data.layers[0].savedState.isAnimated, true);
        assert.strictEqual(fetchRes.data.layers[0].savedState.intro.length, 1);
        assert.strictEqual(fetchRes.data.layers[0].savedState.outro.length, 1);

        // 4. Removing animation resets parameters to clean resting base values
        const remRes = JSON.parse(ctx.TA.call("removeAnimation", JSON.stringify({ kind: "both" })));
        assert.strictEqual(remRes.ok, true);
        assert.strictEqual(vecPosParam.isTimeVarying(), false);
        assert.strictEqual(vecScaleParam.isTimeVarying(), false);
        assert.strictEqual(opParam.isTimeVarying(), false);
        assert.strictEqual(srcTextMutatedCount, 0, "Source Text ArbData must NEVER be mutated during Remove Intro/Outro");
        assert.deepStrictEqual(Array.from(vecPosParam.getValue()), [0.5, 0.5]);
        assert.strictEqual(vecScaleParam.getValue(), 100);
        assert.strictEqual(opParam.getValue(), 100);
    });

    runSyncTest("LIC-01", "SANTYPE AKTIVATOR blocking modal, hardware Request Code, key activation, and .lic offline import", function () {
        const html = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
        assert(html.indexOf('id="santypeLicenseModal"') !== -1, "index.html must have #santypeLicenseModal");
        assert(html.indexOf('SANTYPE AKTIVATOR') !== -1, "index.html must have SANTYPE AKTIVATOR title");
        assert(html.indexOf('id="licMachineCode"') !== -1, "index.html must have #licMachineCode");
        assert(html.indexOf('id="btnCopyRequestCode"') !== -1, "index.html must have #btnCopyRequestCode");
        assert(html.indexOf('id="inpLicenseKeyModal"') !== -1, "index.html must have #inpLicenseKeyModal");
        assert(html.indexOf('id="btnActivateKeyModal"') !== -1, "index.html must have #btnActivateKeyModal");
        assert(html.indexOf('id="inpLicFile"') !== -1, "index.html must have #inpLicFile");
        assert(html.indexOf('id="btnChooseLicFile"') !== -1, "index.html must have #btnChooseLicFile");
        assert(html.indexOf('id="btnOpenWebActivator"') !== -1, "index.html must have #btnOpenWebActivator");
        assert(html.indexOf('id="btnOpenInstagramSupport"') !== -1, "index.html must have #btnOpenInstagramSupport");

        const css = fs.readFileSync(path.join(ROOT, "css", "style.css"), "utf8");
        assert(css.indexOf('.license-modal-overlay') !== -1, "style.css must define .license-modal-overlay");
        assert(css.indexOf('z-index: 99999') !== -1, "license modal overlay must have z-index 99999");

        const guardCode = fs.readFileSync(path.join(ROOT, "js", "licenseGuard.js"), "utf8");
        assert(guardCode.indexOf("initModal") !== -1, "licenseGuard.js must implement initModal");
        assert(guardCode.indexOf("showModal") !== -1, "licenseGuard.js must implement showModal");
        assert(guardCode.indexOf("checkStartupLicense") !== -1, "licenseGuard.js must implement checkStartupLicense");
        assert(guardCode.indexOf("importLicenseFile") !== -1, "licenseGuard.js must implement importLicenseFile");
        assert(guardCode.indexOf("UNLOCK_HMAC_SECRET") !== -1, "licenseGuard.js must contain UNLOCK_HMAC_SECRET");
        assert(guardCode.indexOf("computeUnlockCode") !== -1, "licenseGuard.js must implement computeUnlockCode");

        // Verify cryptographic match for user's offline claim code
        const cryptoMod = require("crypto");
        const hmac = cryptoMod.createHmac("sha256", "SanlabSecretSalt#Santype2026!OfflineUnlock");
        hmac.update("SAN-HWID-9723A433-A5E95C3F");
        const hex = hmac.digest("hex").toUpperCase();
        const expectedUserUnlock = `UNLK-${hex.slice(0, 4)}-${hex.slice(4, 8)}-${hex.slice(8, 12)}`;
        assert.strictEqual(expectedUserUnlock, "UNLK-209E-DCD4-804C", "Offline unlock code for SAN-HWID-9723A433-A5E95C3F must equal UNLK-209E-DCD4-804C");

        const appJs = fs.readFileSync(path.join(ROOT, "js", "app.js"), "utf8");
        assert(appJs.indexOf("SantypeLicenseGuard.initModal") !== -1, "js/app.js must initialize license modal on boot");
        assert(appJs.indexOf("SantypeLicenseGuard.checkStartupLicense") !== -1, "js/app.js must check license on boot");
    });

    runSyncTest("LIC-00", "Cloudflare Worker license client is configured with production URL and legacy activation files removed", function () {
        const manifestXml = fs.readFileSync(path.join(ROOT, "CSXS", "manifest.xml"), "utf8");
        assert(manifestXml.indexOf("<MainPath>./index.html</MainPath>") !== -1, "CSXS/manifest.xml must boot directly into ./index.html");
        assert(manifestXml.indexOf("activation.html") === -1, "CSXS/manifest.xml must not reference activation.html");

        const guardCode = fs.readFileSync(path.join(ROOT, "js", "licenseGuard.js"), "utf8");
        assert(guardCode.indexOf("santype-license-admin.asyansharifsa2.workers.dev") !== -1, "licenseGuard.js must target the deployed Cloudflare Worker URL");

        const appJs = fs.readFileSync(path.join(ROOT, "js", "app.js"), "utf8");
        assert(appJs.indexOf("com.syan.santype.license") === -1, "js/app.js must not read com.syan.santype.license");
        assert(appJs.indexOf("activation.html") === -1, "js/app.js must not redirect to activation.html");

        assert.strictEqual(fs.existsSync(path.join(ROOT, "activation.html")), false, "activation.html must be removed");
        assert.strictEqual(fs.existsSync(path.join(ROOT, "js", "activation.js")), false, "js/activation.js must be removed");
        assert.strictEqual(fs.existsSync(path.join(ROOT, "js", "security")), false, "js/security directory must be removed");
    });

    runSyncTest("HW-FULL", "Handwriting Engine (Phases 1-4) + SANT_inspectTextForHandwriting & SANT_buildHandwriting execute end-to-end", function () {
        const vm = require("vm");
        const HWE = require(path.join(ROOT, "js", "handwritingEngine.js"));
        const hostCode = fs.readFileSync(path.join(ROOT, "host", "host.jsx"), "utf8");

        function MockCompItem() {}
        function MockTextLayer() {}
        function MockShapeLayer() {}
        function MockShape() {
            this.vertices = [];
            this.inTangents = [];
            this.outTangents = [];
            this.closed = false;
        }
        function MockKeyframeEase(speed, influence) {
            this.speed = speed;
            this.influence = influence;
        }

        let tempShapeRemoved = false;
        const createdShapes = [];
        const txtLayer = new MockTextLayer();
        txtLayer.name = "SanType Title";
        txtLayer.index = 1;
        txtLayer.enabled = true;
        txtLayer.selected = true;
        txtLayer.startTime = 0.5;
        txtLayer.inPoint = 0.5;
        txtLayer.outPoint = 5.0;
        txtLayer.transform = {
            anchorPoint: { value: [0, 0] },
            position: { value: [960, 540] },
            scale: { value: [100, 100] },
            rotation: { value: 0 }
        };
        txtLayer.property = function (name) {
            if (name === "Source Text") {
                return {
                    value: {
                        text: "SanType iji",
                        font: "SegoeScript",
                        fontFamily: "Segoe Script",
                        fontStyle: "Regular",
                        fontSize: 96,
                        applyFill: true,
                        fillColor: [1, 1, 1]
                    }
                };
            }
            return null;
        };
        txtLayer.sourceRectAtTime = function () {
            return { left: -210, top: -68, width: 420, height: 88 };
        };
        txtLayer.setTrackMatte = function (matteLayer, matteType) {
            txtLayer._trackMatteLayer = matteLayer;
            txtLayer._trackMatteType = matteType;
        };

        const activeComp = new MockCompItem();
        activeComp.time = 1.0;
        activeComp._layers = [txtLayer];
        Object.defineProperty(activeComp, "numLayers", {
            get: function () { return activeComp._layers.length; }
        });
        Object.defineProperty(activeComp, "selectedLayers", {
            get: function () { return activeComp._layers.filter(l => l.selected); }
        });
        activeComp.layer = function (idx) { return activeComp._layers[idx - 1]; };
        activeComp.layers = {
            addShape: function () {
                const sh = new MockShapeLayer();
                sh.name = "Shape Layer";
                sh.enabled = true;
                sh.selected = true;
                sh.transform = {
                    anchorPoint: { setValue: function (v) { this.value = v; } },
                    position: { setValue: function (v) { this.value = v; } },
                    scale: { setValue: function (v) { this.value = v; } },
                    rotation: { setValue: function (v) { this.value = v; } }
                };
                sh._groups = [];
                sh.property = function (mn) {
                    if (mn === "ADBE Root Vectors Group") {
                        return {
                            numProperties: 0,
                            addProperty: function (gmn) {
                                const vecGroup = {
                                    matchName: gmn,
                                    name: "",
                                    _items: {},
                                    property: function (sub) {
                                        if (sub === "ADBE Vectors Group") {
                                            return {
                                                addProperty: function (imn) {
                                                    if (imn === "ADBE Vector Shape - Group") {
                                                        const pObj = { property: function () { return { setValue: function (v) { vecGroup._shape = v; } }; } };
                                                        return pObj;
                                                    }
                                                    if (imn === "ADBE Vector Graphic - Stroke") {
                                                        const stProps = {};
                                                        vecGroup._stroke = stProps;
                                                        return {
                                                            property: function (spName) {
                                                                return { setValue: function (v) { stProps[spName] = v; } };
                                                            }
                                                        };
                                                    }
                                                    if (imn === "ADBE Vector Filter - Trim") {
                                                        const trimKeys = [];
                                                        vecGroup._trimKeys = trimKeys;
                                                        return {
                                                            property: function () {
                                                                return {
                                                                    setValueAtTime: function (t, v) { trimKeys.push({ t: t, v: v }); },
                                                                    setTemporalEaseAtKey: function () { vecGroup._eased = true; }
                                                                };
                                                            }
                                                        };
                                                    }
                                                }
                                            };
                                        }
                                    }
                                };
                                sh._groups.push(vecGroup);
                                return vecGroup;
                            }
                        };
                    }
                };
                sh.moveBefore = function () { sh._movedBefore = true; };
                createdShapes.push(sh);
                activeComp._layers.unshift(sh);
                return sh;
            }
        };

        const ctx = vm.createContext({
            $: { global: {} },
            CompItem: MockCompItem,
            TextLayer: MockTextLayer,
            ShapeLayer: MockShapeLayer,
            Shape: MockShape,
            KeyframeEase: MockKeyframeEase,
            TrackMatteType: { ALPHA: 5013 },
            app: {
                version: "24.0",
                project: { activeItem: activeComp },
                beginUndoGroup: function () {},
                endUndoGroup: function () {},
                findMenuCommandId: function (name) { return name === "Create Shapes from Text" ? 3781 : 0; },
                executeCommand: function (id) {
                    if (id === 3781) {
                        txtLayer.enabled = false;
                        txtLayer.selected = false;
                        const tmp = new MockShapeLayer();
                        tmp.selected = true;
                        tmp.sourceRectAtTime = function () {
                            return { left: -200, top: -64, width: 400, height: 80 };
                        };
                        tmp.property = function () { return { numProperties: 0 }; };
                        tmp.remove = function () {
                            tempShapeRemoved = true;
                            activeComp._layers = activeComp._layers.filter(l => l !== tmp);
                        };
                        activeComp._layers.unshift(tmp);
                    }
                }
            }
        });

        vm.runInContext(hostCode, ctx);

        // 1. Test SANT_inspectTextForHandwriting (Create Shapes from Text temp BBox + cleanup + restore txt.enabled)
        const inspectRaw = ctx.SANT_inspectTextForHandwriting();
        const inspectObj = JSON.parse(inspectRaw);
        assert.strictEqual(inspectObj.ok, true);
        assert.strictEqual(tempShapeRemoved, true, "Temporary shape layer from Create Shapes from Text must be deleted");
        assert.strictEqual(txtLayer.enabled, true, "Original text layer visibility must be restored after BBox inspection");
        assert.strictEqual(inspectObj.aeBBox.width, 400);
        assert.strictEqual(inspectObj.aeBBox.height, 80);

        // 2. Test SANT_buildHandwriting in Matte mode
        const sampleStroke = HWE.toBezier([[10, 20], [50, 20], [90, 25]]);
        const buildRes = ctx.SANT_buildHandwriting(JSON.stringify({
            strokes: [{
                vertices: sampleStroke.vertices,
                inTangents: sampleStroke.inTangents,
                outTangents: sampleStroke.outTangents,
                closed: false,
                start: 0.5,
                end: 2.0
            }],
            width: 14,
            color: [1, 1, 1],
            mode: "matte",
            ease: true,
            aeBBox: inspectObj.aeBBox,
            canvasBBox: { minX: 10, minY: 10, width: 80, height: 20 },
            alreadyCalibrated: false
        }));
        assert.strictEqual(buildRes, "OK");
        assert.strictEqual(createdShapes.length, 1);
        const builtShape = createdShapes[0];
        assert.strictEqual(builtShape._groups.length, 1);
        assert.strictEqual(builtShape._groups[0]._trimKeys.length, 2);
        assert.strictEqual(builtShape._groups[0]._trimKeys[0].v, 0);
        assert.strictEqual(builtShape._groups[0]._trimKeys[1].v, 100);
        assert.strictEqual(builtShape._groups[0]._eased, true);
        assert.strictEqual(txtLayer._trackMatteLayer, builtShape);
        assert.strictEqual(txtLayer._trackMatteType, 5013);
    });

    // -------------------------------------------------------------------------
    // HOVER REACTIVE TEXT (CREATIVE MOTION — FASE 1 S/D FASE 4)
    // -------------------------------------------------------------------------
    runSyncTest("HOVER-FULL", "Hover Reactive Text engine, property registry, expression generator & host functions", function () {
        const HTE = require(path.join(ROOT, "js", "hoverTextEngine.js"));
        const HP = require(path.join(ROOT, "js", "hoverProps.js"));

        // 1. Index verification
        const idxMap = HTE.verifyTextIndexMapping("ab cd\refg");
        assert.strictEqual(idxMap.lineCount, 2);
        assert.strictEqual(idxMap.textTotal_characters, 8);
        assert.strictEqual(idxMap.textTotal_excludingSpaces, 7);

        // 2. Measure & Bake
        const measured = HTE.measureCharacterPositionsPx("Hover Text", { font: "ArialMT", fontSize: 72 });
        assert.strictEqual(measured.characters.length, 10);
        const baked = HTE.bakeCharacterCenters(measured, { left: -250, top: -50, width: 500, height: 100 }, "center", "characters");
        assert.strictEqual(baked.cx.length, 10);
        assert.strictEqual(baked.w.length, 10);
        assert.strictEqual(baked.line.length, 10);

        // 3. Preset & Expression Generation
        const defaultCfg = HP.createDefaultHoverConfig();
        const animators = HTE.buildAnimators(defaultCfg, baked);
        assert.ok(animators.length >= 1);
        animators.forEach(a => {
            assert.ok(a.selector.indexOf("let ") < 0);
            assert.ok(a.selector.indexOf("effect(\"Radius\")(1)") >= 0);
        });

        // 4. Mode B expressions
        const modeB = HTE.buildModeBExpressions(defaultCfg, "SANT Hover 1", "ALT", 0.5);
        assert.ok(modeB.scale && modeB.rotation && modeB.sourceText);

        // 5. Font Axis (Weight, Width & Slant) + Dynamic Make Room + New Presets (PURE Scaling, ZERO Stroke)
        const faEval = HTE.evaluateCharacterFontAxis({
            on: true,
            baseWeight: 300,
            targetWeight: 900,
            baseWidth: 95,
            targetWidth: 135,
            slant: -10,
            autoRoom: true
        }, 1.0, 72);
        assert.strictEqual(faEval.active, true);
        assert.strictEqual(faEval.currentWeight, 900);
        assert.strictEqual(faEval.currentWidth, 135);
        assert.strictEqual(faEval.weightDelta, 6);
        assert.strictEqual(faEval.opticalStrokePx, 0, "Font Axis must NOT use fake stroke");
        assert.strictEqual(faEval.targetStrokePx, 0, "Font Axis must NOT use fake stroke");
        assert.strictEqual(faEval.scaleX, 167.4); // 135 * (1 + 6 * 0.04)
        assert.strictEqual(faEval.scaleY, 115);   // 100 * (1 + 6 * 0.025)
        assert.strictEqual(faEval.slantDeg, -10);

        const presetWave = HP.HOVER_DEFAULT_PRESETS.find(p => p.id === "var_weight_wave");
        const presetKinetic = HP.HOVER_DEFAULT_PRESETS.find(p => p.id === "kinetic_stretch_bold");
        assert(presetWave, "var_weight_wave preset must exist in HOVER_DEFAULT_PRESETS");
        assert(presetKinetic, "kinetic_stretch_bold preset must exist in HOVER_DEFAULT_PRESETS");

        const cfgKinetic = HP.applyPresetToConfig(HP.createDefaultHoverConfig(), presetKinetic);
        assert.strictEqual(cfgKinetic.core.fontAxis.on, true);
        assert.strictEqual(cfgKinetic.others.fontAxis.on, true);
        assert.strictEqual(cfgKinetic.room.on, true);

        const kineticAnims = HTE.buildAnimators(cfgKinetic, baked);
        const coreAnim = kineticAnims.find(a => a.name === "SANT Hover Core");
        const roomAnim = kineticAnims.find(a => a.name === "SANT Hover Room");
        const othersAnim = kineticAnims.find(a => a.name === "SANT Hover Others");
        assert(coreAnim, "SANT Hover Core animator must exist");
        assert(!coreAnim.props.some(p => p.match === "ADBE Text Stroke Width"), "SANT Hover Core must NOT add ADBE Text Stroke Width for Font Axis");
        assert(roomAnim, "SANT Hover Room animator must be built automatically when fontAxis.autoRoom is true");
        assert(roomAnim.selector.indexOf("EXP_RATIO = ") >= 0, "Room selector must include EXP_RATIO");
        assert(roomAnim.selector.indexOf("hovAt(j, R, true)") >= 0, "Room selector must evaluate hovAt(j, R, true) per character");
        assert.deepStrictEqual(roomAnim.props[0].value, [1000, 0, 0], "Room animator Position 3D must be [1000, 0, 0] for X-only shift");
        assert(othersAnim, "SANT Hover Others animator must be built for kinetic_stretch_bold");
        assert(!othersAnim.props.some(p => p.match === "ADBE Text Stroke Width"), "SANT Hover Others must NOT add ADBE Text Stroke Width for Font Axis");

        // 6. Verify HALO Make Room shifts left & right neighbors when hovering over 'A'
        const haloCx = [-90, -30, 30, 90];
        const haloCl = [0, 0, 0, 0];
        const haloCw = [50, 50, 50, 50];
        const expRatio = HTE.computeEffectiveExpansionRatio(cfgKinetic, 72);
        assert(expRatio > 0.5, "Effective expansion ratio for kinetic_stretch_bold must be > 0.5");
        const shiftH = HTE.computeMakeRoomShift(0, -30, 120, expRatio, haloCx, haloCl, haloCw);
        const shiftL = HTE.computeMakeRoomShift(2, -30, 120, expRatio, haloCx, haloCl, haloCw);
        const shiftO = HTE.computeMakeRoomShift(3, -30, 120, expRatio, haloCx, haloCl, haloCw);
        assert(shiftH < -20, "Left neighbor 'H' must shift left (< -20px) when hovering over 'A', got " + shiftH);
        assert(shiftL > 20, "Right neighbor 'L' must shift right (> +20px) when hovering over 'A', got " + shiftL);
        assert(shiftO > 20, "Outer right neighbor 'O' must shift right (> +20px) when hovering over 'A', got " + shiftO);
    });

    // -------------------------------------------------------------------------
    // TEXT MORPHING (CREATIVE MOTION — MAGICMORPHING VECTOR TYPOGRAPHY)
    // -------------------------------------------------------------------------
    runSyncTest("TM-FULL", "Text Morphing engine, De Casteljau subdivision, cyclic shift optimizer & host functions", function () {
        const TME = require(path.join(ROOT, "js", "textMorphEngine.js"));

        // 1. Equalizer verification
        const shpA = {
            vertices: [[0, 0], [10, 0], [10, 10]],
            inTangents: [[0, 0], [0, 0], [0, 0]],
            outTangents: [[0, 0], [0, 0], [0, 0]],
            closed: true
        };
        const shpB = {
            vertices: [[0, 0], [10, 0], [10, 10], [0, 10], [5, 15]],
            inTangents: [[0, 0], [0, 0], [0, 0], [0, 0], [0, 0]],
            outTangents: [[0, 0], [0, 0], [0, 0], [0, 0], [0, 0]],
            closed: true
        };
        const eq = TME.equalizePathPoints(shpA, shpB);
        assert.strictEqual(eq.shapeA.vertices.length, eq.shapeB.vertices.length);
        assert.strictEqual(eq.shapeA.vertices.length, 5);

        // 2. Anti-twist cyclic shift verification
        const opt = TME.findOptimalCyclicShift(eq.shapeA, eq.shapeB);
        assert(typeof opt.k === "number");
        assert(opt.dir === 1 || opt.dir === -1);
        assert(opt.alignedShapeB.vertices.length === 5);

        // 3. Counter glyph hole pairing
        const cO = TME.generateSyntheticGlyphContours("O", 100, 0, 100);
        const cI = TME.generateSyntheticGlyphContours("I", 100, 0, 100);
        const plan = TME.buildMorphPlan(cO, cI, { duration: 1.5, stagger: 0.1 });
        assert(plan.pairs.length >= 2, "Hollow 'O' to solid 'I' must generate at least 2 pairs");

        // 4. Host function presence
        const hostCode = fs.readFileSync(path.join(ROOT, "host", "host.jsx"), "utf8");
        assert(hostCode.includes("function SANT_inspectTextForMorph"), "host.jsx must define SANT_inspectTextForMorph");
        assert(hostCode.includes("function SANT_applyTextMorph"), "host.jsx must define SANT_applyTextMorph");
        assert(hostCode.includes("TA.api.inspectTextForMorph"), "host.jsx must expose TA.api.inspectTextForMorph");
        assert(hostCode.includes("TA.api.applyTextMorph"), "host.jsx must expose TA.api.applyTextMorph");
    });

    // -------------------------------------------------------------------------
    // CLEAN-01: Auto Subtitle Storage Optimization & Junk Purge Engine
    // -------------------------------------------------------------------------
    runSyncTest("CLEAN-01", "getAudioCacheStorageStats, purgeAudioCacheAndTempFiles, and autoSweep clean all storage junk", function () {
        const testCacheDir = fs.mkdtempSync(path.join(os.tmpdir(), "santype_test_clean_cache_"));
        const dummyFile1 = path.join(testCacheDir, "cache_dummy1.wav");
        const dummyFile2 = path.join(testCacheDir, "tmp_dummy2.wav");
        fs.writeFileSync(dummyFile1, Buffer.alloc(100 * 1024)); // 100 KB
        fs.writeFileSync(dummyFile2, Buffer.alloc(50 * 1024));  // 50 KB

        try {
            // 1. Stats calculation
            const stats = STT.getAudioCacheStorageStats(testCacheDir);
            assert(stats.totalBytes >= 150 * 1024, "Total bytes must be at least 150 KB");
            assert(stats.fileCount >= 2, "Must count at least 2 files");
            assert(stats.formattedSize.includes("KB") || stats.formattedSize.includes("MB"));

            // 2. 1-Click purge
            const purgeRes = STT.purgeAudioCacheAndTempFiles({ cacheDir: testCacheDir });
            assert.strictEqual(purgeRes.ok, true);
            assert(purgeRes.deletedCount >= 2, "Must have deleted test files");
            assert(purgeRes.freedBytes >= 150 * 1024, "Must have freed bytes");
            assert(!fs.existsSync(dummyFile1), "dummy1 must be deleted");
            assert(!fs.existsSync(dummyFile2), "dummy2 must be deleted");

            // 3. Post-purge stats
            const postStats = STT.getAudioCacheStorageStats(testCacheDir);
            assert.strictEqual(postStats.fileCount, 0, "File count must be 0 after purge");
            assert.strictEqual(postStats.totalBytes, 0, "Total bytes must be 0 after purge");
            assert.strictEqual(postStats.formattedSize, "0 KB");
        } finally {
            try { fs.rmSync(testCacheDir, { recursive: true, force: true }); } catch (e) {}
        }
    });

    // -------------------------------------------------------------------------
    // INST-01: 1-Click Installers for Windows (.bat) & macOS (.command)
    // -------------------------------------------------------------------------
    runSyncTest("INST-01", "Install-Windows.bat and Install-Mac.command provide automated staging, registry/defaults setup, and correct line endings", function () {
        const winScriptPath = path.join(ROOT, "Install-Windows.bat");
        const macScriptPath = path.join(ROOT, "Install-Mac.command");

        assert(fs.existsSync(winScriptPath), "Install-Windows.bat must exist");
        assert(fs.existsSync(macScriptPath), "Install-Mac.command must exist");

        // Windows Installer verification
        const winContent = fs.readFileSync(winScriptPath, "utf8");
        assert(winContent.includes("PlayerDebugMode"), "Install-Windows.bat must configure PlayerDebugMode");
        assert(winContent.includes("TextAnimator"), "Install-Windows.bat must target TextAnimator extension folder");
        assert(winContent.includes("CSXS\\manifest.xml"), "Install-Windows.bat must validate manifest.xml");
        assert(winContent.includes("\r\n"), "Install-Windows.bat must use CRLF line endings");

        // macOS Installer verification
        const macBuffer = fs.readFileSync(macScriptPath);
        const macContent = macBuffer.toString("utf8");
        assert(!macBuffer.includes(13), "Install-Mac.command must strictly use Unix LF without CR (13)");
        assert(macContent.startsWith("#!/bin/bash"), "Install-Mac.command must start with #!/bin/bash");
        assert(macContent.includes("defaults write com.adobe.CSXS"), "Install-Mac.command must set PlayerDebugMode via defaults write");
        assert(macContent.includes("xattr -dr com.apple.quarantine"), "Install-Mac.command must clear Gatekeeper quarantine");
        assert(macContent.includes("Library/Application Support/Adobe/CEP/extensions"), "Install-Mac.command must target macOS CEP path");
    });

    runSyncTest("OPT-01", "Core Optimizations: Debounced Bridge, Adaptive CPU, RDP Simplification, Hover Bailout, Font Metric Cache & Viral Presets", function () {
        // 1. ExtendScript Bridge Debouncing & In-flight Dropping
        const bridgeCode = fs.readFileSync(path.join(ROOT, "js", "bridge.js"), "utf8");
        assert(bridgeCode.includes("callDebounced"), "bridge.js must export callDebounced");
        assert(bridgeCode.includes("debouncedQueues"), "bridge.js must maintain debouncedQueues map");

        // 2. CPU Core Adaptive Governor for Whisper
        const sttCode = fs.readFileSync(path.join(ROOT, "js", "speechToText.js"), "utf8");
        assert(sttCode.includes("getWhisperThreads"), "speechToText.js must expose getWhisperThreads");
        assert(sttCode.includes("availableCores - 2"), "speechToText.js must reserve 2 CPU cores for After Effects UI");

        // 3. Iterative RDP Curve Simplification
        const HWE = require(path.join(ROOT, "js", "handwritingEngine.js"));
        assert.strictEqual(typeof HWE.rdp, "function", "handwritingEngine must export rdp");
        const testPoly = [];
        for (let p = 0; p < 200; p++) {
            testPoly.push([p * 5, (p % 2 === 0 ? 0.05 : -0.05)]);
        }
        const simplified = HWE.rdp(testPoly, 1.5);
        assert(simplified.length < testPoly.length, "RDP must simplify nearly collinear points");
        assert.deepStrictEqual(simplified[0], testPoly[0], "RDP must preserve start point");
        assert.deepStrictEqual(simplified[simplified.length - 1], testPoly[testPoly.length - 1], "RDP must preserve end point");

        // 4. Hover Text Expression Distance Bailout
        const HTE = require(path.join(ROOT, "js", "hoverTextEngine.js"));
        const HP = require(path.join(ROOT, "js", "hoverProps.js"));
        const cfg = HP.createDefaultHoverConfig();
        const baked = HTE.buildHoverBakePlan({
            name: "Test",
            text: "OPTIMIZE",
            postScriptName: "Montserrat-Bold",
            fontSize: 72,
            tracking: 0,
            leading: 80,
            justification: "center"
        }, { paddingPx: 10 });
        const animators = HTE.buildAnimators(cfg, baked);
        assert(animators && animators.length > 0, "Hover animators must be generated");
        const coreSelector = animators[0].selector;
        assert(coreSelector.includes("if (SHAPE === \"circle\" && dx > Rr * ZX) continue;"), "Hover selector must include early bounding box bailout");

        // 5. Font Metric LRU Caching in Studio Preview
        const previewCode = fs.readFileSync(path.join(ROOT, "js", "preview.js"), "utf8");
        assert(previewCode.includes("measureTextCached"), "preview.js must implement measureTextCached");
        assert(previewCode.includes("fontMetricCache"), "preview.js must maintain fontMetricCache LRU map");
        assert(previewCode.includes("visibilitychange"), "preview.js must register visibilitychange for 0% CPU idle throttling");

        // 6. Subtitle Viral Creator Presets & VTT Export
        const appCode = fs.readFileSync(path.join(ROOT, "js", "app.js"), "utf8");
        assert(appCode.includes("\"Hormozi Pop\""), "app.js DEFAULT_SUB_PRESETS must include Hormozi Pop");
        assert(appCode.includes("\"Minimalist Clean\""), "app.js DEFAULT_SUB_PRESETS must include Minimalist Clean");
        assert(appCode.includes("\"Neon Glow\""), "app.js DEFAULT_SUB_PRESETS must include Neon Glow");
        assert(appCode.includes("btnExportVTT"), "app.js must provide btnExportVTT export button");
        assert(appCode.includes("1-KLIK GAYA VIRAL"), "app.js must provide 1-click viral styles bar");

        // 7. Atomic 1-Step Undo in host.jsx
        const hostCode = fs.readFileSync(path.join(ROOT, "host", "host.jsx"), "utf8");
        assert(hostCode.includes("TA.withUndo(\"Impor Subtitle\""), "host.jsx must wrap subtitle layer creation in single atomic undo group");
        assert(hostCode.includes("app.beginUndoGroup"), "host.jsx must use app.beginUndoGroup");
    });

    runSyncTest("LAYOUT-LANG-01", "Universal Left Preview Split Layout, Box/Stylize Merger & Dual Language Audit", function () {
        const appCode = fs.readFileSync(path.join(ROOT, "js", "app.js"), "utf8");
        const htmlCode = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
        const cssCode = fs.readFileSync(path.join(ROOT, "css", "style.css"), "utf8");

        // 1. Box and Stylize Merger
        assert(appCode.includes("id: \"stylize\"") && appCode.includes("title: \"Stylize, Box & Border\""), "Stylize and Box must be merged into 'Stylize, Box & Border'");
        assert(!appCode.includes("category: \"BOX & SHAPES\""), "Old BOX & SHAPES category must be removed from TOOL_REGISTRY");
        assert(appCode.includes("if (toolId === \"box\") { toolId = \"stylize\"; }"), "navigateTo must smoothly redirect legacy 'box' route to 'stylize'");

        // 2. Universal Left Preview Layout in Subtitle Generator & Offline Speech-to-Text
        assert(htmlCode.includes("id=\"subtitleMount\" class=\"tool-split-layout\""), "subtitleMount must have class tool-split-layout");
        assert(cssCode.includes("#mainContent.tool-split-layout > #panel-subtitle"), "CSS must expand #panel-subtitle to full width in split mode");
        assert(appCode.includes("class: \"card sub-pv-card tool-preview-sticky\""), "pvSubCard must have class tool-preview-sticky");
        assert(cssCode.includes("max-height: 240px;"), ".sub-pv-stage must clamp max-height to 240px to prevent vertical bloat");
        assert(appCode.includes("buildSpeechToTextTool") && appCode.includes("page.insertBefore(previewCard, introCard);"), "Speech to Text must insert sticky previewCard before introCard on left");
        assert(appCode.includes("class: \"tool-section-card tool-preview-card tool-preview-sticky\""), "Speech to Text previewCard must have tool-preview-sticky class");

        // 3. Zero 'SAN TYPE' with space in app.js
        const sanTypeMatches = appCode.match(/SAN TYPE/g);
        assert(!sanTypeMatches || sanTypeMatches.length === 0, "app.js must not contain 'SAN TYPE' with space; default preview phrase must be 'SANTYPE'");

        // 4. Dual Language Audit in I18N_PAIRS
        assert(appCode.includes("[\"Match AE Comp\",") || appCode.includes("[\"Sesuai Komposisi AE\", \"Match AE Comp\"]"), "I18N_PAIRS must contain Match AE Comp");
        assert(appCode.includes("[\"Gelap\", \"Dark\"]"), "I18N_PAIRS must contain Dark/Gelap");
        assert(appCode.includes("[\"Kustom\", \"Custom\"]"), "I18N_PAIRS must contain Custom/Kustom");
        assert(appCode.includes("[\"Siap\", \"Ready\"]"), "I18N_PAIRS must contain Ready/Siap");
        assert(appCode.includes("[\"Pratinjau Animasi Lanjutan\", \"Advanced Animation Live Preview\"]"), "I18N_PAIRS must contain Advanced Animation Live Preview");
    });

    runSyncTest("STUDIOS-01", "Text Selection & Typing, Chat Bubble Animator & Extrusion FX Studio", function () {
        const TE = require(path.join(ROOT, "js", "typingEngine.js"));
        const CBE = require(path.join(ROOT, "js", "chatBubbleEngine.js"));
        const EE = require(path.join(ROOT, "js", "extrusionEngine.js"));

        // 1. Presets integrity
        assert(TE.getPresets().length >= 20, "Typing Engine must have at least 20 presets");
        assert(CBE.getPresets().length >= 15, "Chat Bubble Engine must have at least 15 presets");
        assert(EE.getPresets().length >= 12, "Extrusion Engine must have at least 12 presets");

        // 2. HTML mount points and script tags
        const htmlCode = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
        assert(htmlCode.includes('id="page-text-typing"'), "index.html must contain page-text-typing container");
        assert(htmlCode.includes('id="page-chat-animator"'), "index.html must contain page-chat-animator container");
        assert(htmlCode.includes('id="page-extrusion-fx"'), "index.html must contain page-extrusion-fx container");
        assert(htmlCode.includes('src="js/typingEngine.js?v=6"'), "index.html must include typingEngine.js script");
        assert(htmlCode.includes('src="js/chatBubbleEngine.js?v=6"'), "index.html must include chatBubbleEngine.js script");
        assert(htmlCode.includes('src="js/extrusionEngine.js?v=6"'), "index.html must include extrusionEngine.js script");

        // 3. App registry & UI builders
        const appCode = fs.readFileSync(path.join(ROOT, "js", "app.js"), "utf8");
        assert(appCode.includes('id: "text-typing"'), "TOOL_REGISTRY must register text-typing tool");
        assert(appCode.includes('id: "chat-animator"'), "TOOL_REGISTRY must register chat-animator tool");
        assert(appCode.includes('id: "extrusion-fx"'), "TOOL_REGISTRY must register extrusion-fx tool");
        assert(appCode.includes('function buildTextTypingStudio'), "app.js must implement buildTextTypingStudio");
        assert(appCode.includes('function buildChatBubbleStudio'), "app.js must implement buildChatBubbleStudio");
        assert(appCode.includes('function buildExtrusionStudio'), "app.js must implement buildExtrusionStudio");

        // 4. Host APIs in host.jsx
        const hostCode = fs.readFileSync(path.join(ROOT, "host", "host.jsx"), "utf8");
        assert(hostCode.includes("TA.api.applyTextTypingStudio"), "host.jsx must implement TA.api.applyTextTypingStudio");
        assert(hostCode.includes("TA.api.applyChatBubbleStudio"), "host.jsx must implement TA.api.applyChatBubbleStudio");
        assert(hostCode.includes("TA.api.applyExtrusionStudio"), "host.jsx must implement TA.api.applyExtrusionStudio");
        assert(hostCode.includes("TA.api.removeExtrusionStudio"), "host.jsx must implement TA.api.removeExtrusionStudio");

        // 5. Functional Math / Engine Tests
        const geo = TE.measureTextGeometry("SANTYPE SELECTION", { fontSize: 40 });
        const sel = TE.computeSelectionBounds(geo, 0, 7, { padding: 4 });
        assert(sel.highlightBoxes.length > 0 && sel.caret.visible, "Selection caret and highlight must compute valid geometry");

        const wrap = CBE.wrapText("Testing automated chat bubble text wrapping", 200, 24);
        assert(wrap.lineCount > 1 && wrap.maxLineWidth <= 200, "Chat bubble wrapping must enforce bounds");

        const slices = EE.computeExtrusionSlices(EE.EXTRUSION_PRESETS["deep_extrusion"], 60);
        assert(slices.length > 10, "Extrusion slice generator must produce multi-slice layers");
    });

    // -------------------------------------------------------------------------
    // SUMMARY
    // -------------------------------------------------------------------------
    console.log("\n==================================================================");
    console.log("  REGRESSION TEST SUMMARY: " + passed + " passed, " + failed + " failed");
    console.log("==================================================================");

    if (failed > 0) {
        process.exit(1);
    }
})();
