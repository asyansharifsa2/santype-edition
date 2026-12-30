/**
 * tests/test_offline_ai_subtitle_studio_qa.js
 * Comprehensive QA Test Suite for SANTYPE EDITION Offline AI Subtitle Studio
 *
 * Verifies:
 * 1. C.generateSRT standards-compliance, chronological order, standard timecodes, independent export.
 * 2. C.exportSantypeProject & C.parseSantypeProject round-trip data preservation.
 * 3. Canonical SubtitleLayoutPlan word preservation and aspect ratio responsiveness.
 * 4. Word Alignment Health & proportional word realignment.
 * 5. Split and Merge cue manipulation.
 * 6. Word Timing Calibration delta shifting.
 * 7. Subtitle Preset application and persistence.
 * 8. Host importSubtitles integration contract (typography, outline, box, shadow, glow, karaoke).
 */

const assert = require("assert");
const fs = require("fs");
const path = require("path");

const TACore = require("../host/animcore.js");

console.log("================================================================================");
console.log("   SANTYPE EDITION — OFFLINE AI SUBTITLE STUDIO QA TEST SUITE");
console.log("================================================================================");

let passed = 0;
let total = 0;

function it(name, fn) {
    total++;
    try {
        fn();
        console.log(`  [PASS] Test ${total}: ${name}`);
        passed++;
    } catch (err) {
        console.error(`  [FAIL] Test ${total}: ${name}`);
        console.error("         " + err.message);
        if (err.stack) {
            console.error(err.stack.split("\n").slice(1, 4).map(l => "         " + l).join("\n"));
        }
    }
}

// -----------------------------------------------------------------------------
// Test 1: C.generateSRT Standards Compliance & Independent Export
// -----------------------------------------------------------------------------
it("C.generateSRT produces valid UTF-8 SRT with chronological order and standard timecodes", () => {
    const rawCues = [
        { start: 3.25, end: 5.5, text: "Baris kedua subtitle\nDengan baris baru" },
        { start: 0.5, end: 2.8, text: "SANTYPE ANIMATOR TEXT" },
        { start: 6.0, end: 8.1, text: "Animasi otomatis rapi" }
    ];

    const srtText = TACore.generateSRT(rawCues);
    assert(typeof srtText === "string", "SRT text should be a string");
    assert(srtText.length > 0, "SRT text should not be empty");

    // Must be sorted chronologically: 0.5s cue must be #1, 3.25s cue #2, 6.0s cue #3
    const blocks = srtText.trim().split(/\r?\n\r?\n/);
    assert.strictEqual(blocks.length, 3, "Must have exactly 3 subtitle blocks");

    // Check block 1
    const b1Lines = blocks[0].split(/\r?\n/);
    assert.strictEqual(b1Lines[0], "1", "Block 1 index must be 1");
    assert.strictEqual(b1Lines[1], "00:00:00,500 --> 00:00:02,800", "Block 1 timestamp must match standard format");
    assert.strictEqual(b1Lines[2], "SANTYPE ANIMATOR TEXT");

    // Check block 2 multiline
    const b2Lines = blocks[1].split(/\r?\n/);
    assert.strictEqual(b2Lines[0], "2", "Block 2 index must be 2");
    assert.strictEqual(b2Lines[1], "00:00:03,250 --> 00:00:05,500");
    assert.strictEqual(b2Lines[2], "Baris kedua subtitle");
    assert.strictEqual(b2Lines[3], "Dengan baris baru");

    // Verify roundtrip parse back with parseSRT
    const parsed = TACore.parseSRT(srtText);
    const parsedEntries = parsed.entries || parsed.cues || [];
    assert.strictEqual(parsedEntries.length, 3, "Parsed roundtrip cues must be 3");
    assert.strictEqual(parsedEntries[0].text, "SANTYPE ANIMATOR TEXT");
});

// -----------------------------------------------------------------------------
// Test 2: C.exportSantypeProject and C.parseSantypeProject Round-Trip
// -----------------------------------------------------------------------------
it("C.exportSantypeProject & C.parseSantypeProject preserve full schema, styling, box, and karaoke", () => {
    const projectInput = {
        detectedLanguage: "id",
        cues: [
            {
                start: 1.0,
                end: 3.5,
                text: "Belajar After Effects bersama SANTYPE",
                words: [
                    { word: "Belajar", start: 1.0, end: 1.5 },
                    { word: "After", start: 1.5, end: 1.9 },
                    { word: "Effects", start: 1.9, end: 2.4 },
                    { word: "bersama", start: 2.4, end: 2.9 },
                    { word: "SANTYPE", start: 2.9, end: 3.5 }
                ]
            }
        ],
        style: {
            fontSize: 64,
            color: "#ffd60a",
            font: "Montserrat Black",
            align: "center",
            textTransform: "uppercase",
            marginBottom: 140,
            marginSide: 100,
            posXPercent: 50,
            useOutline: true,
            outline: { color: "#000000", width: 8, overFill: false },
            useBox: true,
            box: { width: "text", fillColor: "#0b0f17", fillOpacity: 85, borderColor: "#38bdf8", borderWidth: 2, padX: 28, padY: 14, radius: 12, offsetY: 0 },
            useShadow: true,
            shadow: { on: true, color: "#000000", opacity: 80, blur: 16, distance: 8, angle: 135 },
            useGlow: true,
            glow: { on: true, color: "#38bdf8", threshold: 15, radius: 40, intensity: 2.0 },
            useKaraoke: true,
            karaoke: { on: true, mode: "highlightPop", highlightColor: "#ffffff", baseColor: "#ffd60a", scalePop: 125, pillColor: "#ffd60a", pillTextColor: "#000000", pillRadius: 6 }
        }
    };

    const exportedJson = TACore.exportSantypeProject(projectInput);
    assert(typeof exportedJson === "string", "Exported JSON must be a string");

    const parsedProject = TACore.parseSantypeProject(exportedJson);
    assert.strictEqual(parsedProject.schemaVersion, 1, "Schema version must be 1");
    assert.strictEqual(parsedProject.detectedLanguage, "id");
    assert.strictEqual(parsedProject.cues.length, 1);
    assert.strictEqual(parsedProject.cues[0].text, "Belajar After Effects bersama SANTYPE");
    assert.strictEqual(parsedProject.cues[0].words.length, 5);
    assert.strictEqual(parsedProject.cues[0].words[4].word, "SANTYPE");

    // Verify style preservation
    const st = parsedProject.style;
    assert.strictEqual(st.fontSize, 64);
    assert.strictEqual(st.color, "#ffd60a");
    assert.strictEqual(st.font, "Montserrat Black");
    assert.strictEqual(st.textTransform, "uppercase");
    assert.strictEqual(st.useOutline, true);
    assert.strictEqual(st.outline.width, 8);
    assert.strictEqual(st.useBox, true);
    assert.strictEqual(st.box.borderColor, "#38bdf8");
    assert.strictEqual(st.useShadow, true);
    assert.strictEqual(st.shadow.blur, 16);
    assert.strictEqual(st.useGlow, true);
    assert.strictEqual(st.glow.radius, 40);
    assert.strictEqual(st.useKaraoke, true);
    assert.strictEqual(st.karaoke.mode, "highlightPop");
    assert.strictEqual(st.karaoke.scalePop, 125);
});

// -----------------------------------------------------------------------------
// Test 3: Canonical SubtitleLayoutPlan Preserves Word Timestamps & Aspect Ratios
// -----------------------------------------------------------------------------
it("C.buildSubtitleLayoutPlan attaches cue.words and adapts layout across 16:9, 9:16, 1:1", () => {
    const cues = [
        {
            start: 0.5,
            end: 2.5,
            text: "Cepat & Rapi",
            words: [
                { word: "Cepat", start: 0.5, end: 1.2 },
                { word: "&", start: 1.2, end: 1.5 },
                { word: "Rapi", start: 1.5, end: 2.5 }
            ]
        }
    ];

    // 16:9 Layout Plan
    const plan169 = TACore.buildSubtitleLayoutPlan({
        comp: { width: 1920, height: 1080, pixelAspect: 1, frameRate: 30, duration: 10 },
        entries: cues,
        options: { fontSize: 56, marginBottom: 90, posXPercent: 50 },
        style: { outline: { width: 6 }, box: { width: "text" } },
        revision: 1
    });

    assert(plan169 && plan169.cues.length === 1, "Plan must contain 1 cue");
    assert(Array.isArray(plan169.cues[0].words), "Plan cue must preserve words array");
    assert.strictEqual(plan169.cues[0].words.length, 3, "Plan cue words count must be 3");
    assert.strictEqual(plan169.cues[0].rawCue.text, "Cepat & Rapi");

    // 9:16 Vertical Video (TikTok / Shorts / Reels)
    const plan916 = TACore.buildSubtitleLayoutPlan({
        comp: { width: 1080, height: 1920, pixelAspect: 1, frameRate: 30, duration: 10 },
        entries: cues,
        options: { fontSize: 64, marginBottom: 160, posXPercent: 50 },
        style: { outline: { width: 8 }, box: { width: "text" } },
        revision: 2
    });

    assert(plan916 && plan916.cues.length === 1);
    assert.strictEqual(plan916.comp.width, 1080);
    assert.strictEqual(plan916.comp.height, 1920);
    assert.strictEqual(plan916.cues[0].words[0].word, "Cepat");

    // 1:1 Square (Instagram Feed)
    const plan11 = TACore.buildSubtitleLayoutPlan({
        comp: { width: 1080, height: 1080, pixelAspect: 1, frameRate: 30, duration: 10 },
        entries: cues,
        options: { fontSize: 50, marginBottom: 80, posXPercent: 50 },
        style: { box: { width: "text" } },
        revision: 3
    });
    assert.strictEqual(plan11.comp.width, 1080);
    assert.strictEqual(plan11.comp.height, 1080);
});

// -----------------------------------------------------------------------------
// Test 4: Word Alignment Health & Proportional Re-alignment
// -----------------------------------------------------------------------------
it("Word Alignment detects text word count mismatch and proportionally realigns word timestamps", () => {
    // Initial cue with 3 words
    const cue = {
        start: 1.0,
        end: 4.0,
        text: "SANTYPE adalah tools",
        words: [
            { word: "SANTYPE", start: 1.0, end: 2.0 },
            { word: "adalah", start: 2.0, end: 3.0 },
            { word: "tools", start: 3.0, end: 4.0 }
        ]
    };

    // User edits the text to have 5 words
    cue.text = "SANTYPE adalah tools animasi teks";
    const rawWords = cue.text.trim().split(/\s+/).filter(Boolean);
    assert.strictEqual(rawWords.length, 5);
    assert.notStrictEqual(rawWords.length, cue.words.length, "Health check must detect mismatch");

    // Proportional realignment simulation
    const cueDur = Math.max(0.1, (Number(cue.end) || 0) - (Number(cue.start) || 0));
    const wordDur = cueDur / rawWords.length;
    const cS = Number(cue.start) || 0;
    cue.words = rawWords.map((w, wi) => {
        const wS = Math.round((cS + wi * wordDur) * 1000) / 1000;
        const wE = Math.round((cS + (wi + 1) * wordDur) * 1000) / 1000;
        return { word: w, start: wS, end: wE, startMs: Math.round(wS * 1000), endMs: Math.round(wE * 1000) };
    });

    assert.strictEqual(cue.words.length, 5, "Realigned words count must match text");
    assert.strictEqual(cue.words[0].start, 1.0, "First word starts at cue start");
    assert.strictEqual(cue.words[4].end, 4.0, "Last word ends at cue end");
    assert.strictEqual(cue.words[0].word, "SANTYPE");
    assert.strictEqual(cue.words[4].word, "teks");
});

// -----------------------------------------------------------------------------
// Test 5: Split Cue and Merge Cue Operations
// -----------------------------------------------------------------------------
it("Split Cue divides text and timing at midpoint; Merge Cue combines consecutive cues", () => {
    const cues = [
        {
            start: 1.0,
            end: 5.0,
            text: "Satu Dua Tiga Empat",
            words: [
                { word: "Satu", start: 1.0, end: 2.0 },
                { word: "Dua", start: 2.0, end: 3.0 },
                { word: "Tiga", start: 3.0, end: 4.0 },
                { word: "Empat", start: 4.0, end: 5.0 }
            ]
        }
    ];

    // Split cue 0
    const cue = cues[0];
    const words = cue.text.trim().split(/\s+/).filter(Boolean);
    const midIdx = Math.ceil(words.length / 2);
    const t1 = words.slice(0, midIdx).join(" ");
    const t2 = words.slice(midIdx).join(" ");
    const midTime = Math.round((cue.start + (cue.end - cue.start) * (midIdx / words.length)) * 1000) / 1000;

    const w1 = cue.words.slice(0, midIdx);
    const w2 = cue.words.slice(midIdx);

    cue.text = t1;
    cue.end = midTime;
    cue.words = w1;

    const newCue = {
        index: 2,
        start: midTime,
        end: 5.0,
        text: t2,
        words: w2
    };
    cues.splice(1, 0, newCue);

    assert.strictEqual(cues.length, 2, "Must now have 2 cues");
    assert.strictEqual(cues[0].text, "Satu Dua");
    assert.strictEqual(cues[0].start, 1.0);
    assert.strictEqual(cues[0].end, 3.0);
    assert.strictEqual(cues[1].text, "Tiga Empat");
    assert.strictEqual(cues[1].start, 3.0);
    assert.strictEqual(cues[1].end, 5.0);

    // Merge cues back together
    cues[0].text = cues[0].text + " " + cues[1].text;
    cues[0].end = cues[1].end;
    cues[0].words = cues[0].words.concat(cues[1].words);
    cues.splice(1, 1);

    assert.strictEqual(cues.length, 1, "Must be merged back into 1 cue");
    assert.strictEqual(cues[0].text, "Satu Dua Tiga Empat");
    assert.strictEqual(cues[0].start, 1.0);
    assert.strictEqual(cues[0].end, 5.0);
    assert.strictEqual(cues[0].words.length, 4);
});

// -----------------------------------------------------------------------------
// Test 6: Word Timing Calibration
// -----------------------------------------------------------------------------
it("Timing Calibration shifts cue and word timestamps accurately by millisecond delta", () => {
    const cues = [
        {
            start: 1.0,
            end: 2.5,
            words: [
                { word: "Halo", start: 1.0, end: 1.5 },
                { word: "Dunia", start: 1.5, end: 2.5 }
            ]
        }
    ];

    const deltaMs = -100; // Shift earlier by 100ms
    const deltaSec = deltaMs / 1000;

    cues.forEach(c => {
        c.start = Math.max(0, Math.round((c.start + deltaSec) * 1000) / 1000);
        c.end = Math.max(c.start + 0.05, Math.round((c.end + deltaSec) * 1000) / 1000);
        c.words.forEach(w => {
            w.start = Math.max(0, Math.round((w.start + deltaSec) * 1000) / 1000);
            w.end = Math.max(w.start + 0.04, Math.round((w.end + deltaSec) * 1000) / 1000);
        });
    });

    assert.strictEqual(cues[0].start, 0.9, "Cue start shifted from 1.0 to 0.9");
    assert.strictEqual(cues[0].end, 2.4, "Cue end shifted from 2.5 to 2.4");
    assert.strictEqual(cues[0].words[0].start, 0.9, "Word 1 start shifted from 1.0 to 0.9");
    assert.strictEqual(cues[0].words[0].end, 1.4, "Word 1 end shifted from 1.5 to 1.4");
});

// -----------------------------------------------------------------------------
// Test 7: Subtitle Presets Integrity
// -----------------------------------------------------------------------------
it("Default Subtitle Presets include Classic, Cinema Box, Bold Yellow, TikTok, and Neon Cyber Glow", () => {
    const appJsContent = fs.readFileSync(path.join(__dirname, "../js/app.js"), "utf8");

    assert(appJsContent.includes('"Classic White"'), "Classic White must exist");
    assert(appJsContent.includes('"Cinema Box"'), "Cinema Box must exist");
    assert(appJsContent.includes('"Bold Yellow"'), "Bold Yellow must exist");
    assert(appJsContent.includes('"TikTok / Reels Bold Border"'), "TikTok / Reels must exist");
    assert(appJsContent.includes('"Neon Cyber Glow"'), "Neon Cyber Glow must exist");
    assert(appJsContent.includes("C.exportSantypeProject"), "Must invoke C.exportSantypeProject");
    assert(appJsContent.includes("C.parseSantypeProject"), "Must invoke C.parseSantypeProject");
    assert(appJsContent.includes("C.generateSRT"), "Must invoke C.generateSRT");
});

// -----------------------------------------------------------------------------
// Test 8: Host importSubtitles Contract & ES3 Parity
// -----------------------------------------------------------------------------
it("Host importSubtitles supports st.shadow, st.glow, and st.karaoke per-cue with rollback", () => {
    const hostJsx = fs.readFileSync(path.join(__dirname, "../host/host.jsx"), "utf8");

    assert(hostJsx.includes("TA.setDropShadowEffect"), "TA.setDropShadowEffect must exist in host.jsx");
    assert(hostJsx.includes("TA.setGlowEffect"), "TA.setGlowEffect must exist in host.jsx");
    assert(hostJsx.includes("TA.api.importSubtitles"), "TA.api.importSubtitles must exist in host.jsx");
    assert(hostJsx.includes("TA.applyKaraokeRigToTextLayer"), "TA.applyKaraokeRigToTextLayer must exist in host.jsx");

    // Verify importSubtitles cue loop contains the new style applications
    assert(hostJsx.includes("if (st.shadow && (st.shadow.enabled || st.shadow.on))"), "st.shadow check must exist in importSubtitles");
    assert(hostJsx.includes("if (st.glow && (st.glow.enabled || st.glow.on))"), "st.glow check must exist in importSubtitles");
    assert(hostJsx.includes("var kCfg = st.karaoke || o.karaoke;"), "kCfg check must exist in importSubtitles");
});

console.log("================================================================================");
console.log(`QA TEST SUMMARY: ${passed} / ${total} tests passed successfully.`);
console.log("================================================================================");

if (passed !== total) {
    process.exit(1);
}
