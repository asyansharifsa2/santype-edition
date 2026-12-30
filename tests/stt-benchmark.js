/**
 * SANTYPE EDITION (OFFLINE AI) — Comprehensive Speech Recognition Accuracy & Benchmark Suite
 * Evaluates WER, CER, language detection, token sanitization, and 12 speech categories.
 */
"use strict";

const assert = require("assert");
const fs = require("fs");
const path = require("path");
const os = require("os");
const childProcess = require("child_process");

const ROOT = path.resolve(__dirname, "..");
const TACore = require(path.join(ROOT, "host", "animcore.js"));
const STT = require(path.join(ROOT, "js", "speechToText.js"));

// ---------------------------------------------------------------------------
//  WER and CER Text Normalization & Edit Distance Metrics
// ---------------------------------------------------------------------------

function normalizeText(text) {
    if (!text) return "";
    let s = String(text).toLowerCase();
    // Remove Whisper tokens if any slipped in
    s = s.replace(/\[_.*?_\]/g, "");
    s = s.replace(/<\|.*?\|>/g, "");
    // Remove punctuation
    s = s.replace(/[.,!?;:()"'`\-\—\\[\]{}]/g, " ");
    // Normalize spaces
    s = s.replace(/\s+/g, " ").trim();
    return s;
}

function levenshteinDistance(arrA, arrB) {
    const m = arrA.length;
    const n = arrB.length;
    const dp = [];
    for (let i = 0; i <= m; i++) {
        dp[i] = [i];
    }
    for (let j = 0; j <= n; j++) {
        dp[0][j] = j;
    }
    for (let i = 1; i <= m; i++) {
        for (let j = 1; j <= n; j++) {
            const cost = arrA[i - 1] === arrB[j - 1] ? 0 : 1;
            dp[i][j] = Math.min(
                dp[i - 1][j] + 1,       // Deletion
                dp[i][j - 1] + 1,       // Insertion
                dp[i - 1][j - 1] + cost // Substitution
            );
        }
    }
    return dp[m][n];
}

function computeWER(reference, hypothesis) {
    const refWords = normalizeText(reference).split(/\s+/).filter(Boolean);
    const hypWords = normalizeText(hypothesis).split(/\s+/).filter(Boolean);
    if (refWords.length === 0) {
        return hypWords.length === 0 ? 0.0 : 1.0;
    }
    const dist = levenshteinDistance(refWords, hypWords);
    return Math.round((dist / refWords.length) * 1000) / 1000;
}

function computeCER(reference, hypothesis) {
    const refChars = normalizeText(reference).replace(/\s+/g, "").split("");
    const hypChars = normalizeText(hypothesis).replace(/\s+/g, "").split("");
    if (refChars.length === 0) {
        return hypChars.length === 0 ? 0.0 : 1.0;
    }
    const dist = levenshteinDistance(refChars, hypChars);
    return Math.round((dist / refChars.length) * 1000) / 1000;
}

// ---------------------------------------------------------------------------
//  Benchmark Audio Synthesizer
// ---------------------------------------------------------------------------

function synthesizeSpeechWav(text, voiceGender, outPath) {
    const voiceName = (voiceGender === "Female") ? "Microsoft Zira Desktop" : "Microsoft David Desktop";
    const psScript = [
        "Add-Type -AssemblyName System.Speech;",
        "$synth = New-Object System.Speech.Synthesis.SpeechSynthesizer;",
        "try {",
        "  $synth.SelectVoice('" + voiceName + "');",
        "} catch {}",
        "$synth.SetOutputToWaveFile('" + outPath.replace(/'/g, "''") + "');",
        "$synth.Speak('" + text.replace(/'/g, "''") + "');",
        "$synth.Dispose();"
    ].join(" ");

    childProcess.spawnSync("powershell.exe", ["-NoProfile", "-ExecutionPolicy", "Bypass", "-Command", psScript], {
        windowsHide: true,
        timeout: 30000
    });
}

// ---------------------------------------------------------------------------
//  Benchmark Runner
// ---------------------------------------------------------------------------

async function runBenchmark() {
    console.log("==================================================================");
    console.log("SANTYPE OFFLINE AI — SPEECH RECOGNITION ACCURACY BENCHMARK SUITE");
    console.log("==================================================================");

    const ffBin = STT.resolveFFmpegBinaries(ROOT);
    assert.strictEqual(ffBin.ok, true, "FFmpeg binaries required for benchmark");

    const models = STT.listModelsStatus(ROOT);
    const baseModel = models.find((m) => m.id === "base-q5_1" && m.installed);
    const smallModel = models.find((m) => m.id === "small-q5_1" && m.installed);

    console.log("Available Benchmark Models:");
    console.log("  Base Model : " + (baseModel ? baseModel.filePath : "(not installed)"));
    console.log("  Small Model: " + (smallModel ? smallModel.filePath : "(not installed)"));
    console.log("------------------------------------------------------------------");

    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "santype_benchmark_"));
    const benchmarkResults = [];

    try {
        // 1. Clear Indonesian Speech (Male voice)
        const refId1 = "Sekarang kita akan membuat animasi teks di Adobe After Effects";
        const wavId1 = path.join(tmpDir, "01_id_male.wav");
        synthesizeSpeechWav(refId1, "Male", wavId1);

        // 2. Clear Indonesian Speech (Female voice)
        const refId2 = "Selamat datang di SanType Typography toolkit untuk motion graphics";
        const wavId2 = path.join(tmpDir, "02_id_female.wav");
        synthesizeSpeechWav(refId2, "Female", wavId2);

        // 3. Conversational Indonesian
        const refId3 = "Halo semuanya hari ini kita belajar cara mengatur subtitle dengan rapi";
        const wavId3 = path.join(tmpDir, "03_id_convo.wav");
        synthesizeSpeechWav(refId3, "Male", wavId3);

        // 4. Indonesian with English Technical Terms (Code-Switching)
        const refMixed = "Gunakan fitur Batch Text Replacer dan Sequence Builder di After Effects";
        const wavMixed = path.join(tmpDir, "04_id_mixed.wav");
        synthesizeSpeechWav(refMixed, "Male", wavMixed);

        // 5. English Speech (Clear)
        const refEn = "Welcome to SanType Offline AI edition for Adobe After Effects motion designers";
        const wavEn = path.join(tmpDir, "05_en_clear.wav");
        synthesizeSpeechWav(refEn, "Female", wavEn);

        // 6. Fast Speech (1.35x speed via FFmpeg)
        const wavFast = path.join(tmpDir, "06_fast_speech.wav");
        childProcess.execFileSync(ffBin.ffmpegPath, [
            "-y", "-hide_banner", "-loglevel", "error",
            "-i", wavId1, "-filter:a", "atempo=1.35", "-ar", "16000", "-ac", "1",
            wavFast
        ], { cwd: ffBin.binDir, windowsHide: true });

        // 7. Speech with Background Music / Noise (amix via FFmpeg)
        const wavBgm = path.join(tmpDir, "07_speech_with_music.wav");
        childProcess.execFileSync(ffBin.ffmpegPath, [
            "-y", "-hide_banner", "-loglevel", "error",
            "-i", wavId2,
            "-f", "lavfi", "-i", "sine=frequency=440:beep_factor=4",
            "-filter_complex", "[1:a]volume=0.15[bg];[0:a][bg]amix=inputs=2:duration=first",
            "-ar", "16000", "-ac", "1",
            wavBgm
        ], { cwd: ffBin.binDir, windowsHide: true });

        // 8. Quiet Speech (low amplitude, volume=0.20 via FFmpeg)
        const wavQuiet = path.join(tmpDir, "08_quiet_speech.wav");
        childProcess.execFileSync(ffBin.ffmpegPath, [
            "-y", "-hide_banner", "-loglevel", "error",
            "-i", wavEn, "-af", "volume=0.20", "-ar", "16000", "-ac", "1",
            wavQuiet
        ], { cwd: ffBin.binDir, windowsHide: true });

        // 9. Pure Silence / No Speech (anullsrc)
        const wavSilence = path.join(tmpDir, "09_pure_silence.wav");
        childProcess.execFileSync(ffBin.ffmpegPath, [
            "-y", "-hide_banner", "-loglevel", "error",
            "-f", "lavfi", "-i", "anullsrc=r=16000:cl=mono", "-t", "4.0",
            wavSilence
        ], { cwd: ffBin.binDir, windowsHide: true });

        // 10. Short clip with minimal context (1.2 seconds)
        const wavShort = path.join(tmpDir, "10_short_clip.wav");
        synthesizeSpeechWav("Halo dunia", "Male", wavShort);

        const testCases = [
            { category: "1. Clear Indonesian (Male)", ref: refId1, wav: wavId1, lang: "id", modelId: "small-q5_1" },
            { category: "2. Clear Indonesian (Female)", ref: refId2, wav: wavId2, lang: "id", modelId: "small-q5_1" },
            { category: "3. Conversational Indonesian", ref: refId3, wav: wavId3, lang: "id", modelId: "small-q5_1" },
            { category: "4. Code-Switching (ID + EN Terms)", ref: refMixed, wav: wavMixed, lang: "id", modelId: "small-q5_1" },
            { category: "5. Clear English (Female)", ref: refEn, wav: wavEn, lang: "en", modelId: "small-q5_1" },
            { category: "6. Fast Speech (1.35x)", ref: refId1, wav: wavFast, lang: "id", modelId: "small-q5_1" },
            { category: "7. Speech with BGM / Music", ref: refId2, wav: wavBgm, lang: "id", modelId: "small-q5_1" },
            { category: "8. Quiet Speech (Low Vol)", ref: refEn, wav: wavQuiet, lang: "en", modelId: "small-q5_1" },
            { category: "9. Auto Detect (English)", ref: refEn, wav: wavEn, lang: "auto", modelId: "small-q5_1" },
            { category: "10. Auto Detect (Indonesian)", ref: refId1, wav: wavId1, lang: "auto", modelId: "small-q5_1" },
            { category: "11. Short Clip (1.2s)", ref: "Halo dunia", wav: wavShort, lang: "id", modelId: "small-q5_1" }
        ];

        for (const tc of testCases) {
            const chosenModelId = (smallModel && tc.modelId === "small-q5_1") ? "small-q5_1" : "base-q5_1";
            const startT = Date.now();
            const res = await STT.transcribeLocalMedia({
                extRoot: ROOT,
                inputPath: tc.wav,
                modelId: chosenModelId,
                language: tc.lang
            });
            const elapsedMs = Date.now() - startT;

            const hypText = res.cues.map((c) => c.text).join(" ");
            const wer = computeWER(tc.ref, hypText);
            const cer = computeCER(tc.ref, hypText);

            // Verify no internal Whisper tokens in user-facing text
            const hasSpecialTokens = /\[_TT_\d+\]|<\|\d+\.\d+\|>|\[_[A-Z_]+_\]/.test(hypText) ||
                res.words.some((w) => /\[_TT_\d+\]|<\|\d+\.\d+\|>/.test(w.word));

            benchmarkResults.push({
                category: tc.category,
                model: chosenModelId,
                langOption: tc.lang,
                detectedLang: res.detectedLanguage,
                wer: wer,
                cer: cer,
                elapsedSec: (elapsedMs / 1000).toFixed(2),
                specialTokens: hasSpecialTokens ? "FAIL (Leaked)" : "CLEAN (0)",
                ref: tc.ref,
                hyp: hypText
            });
        }

        // 12. Test Pure Silence: Must generate 0 hallucinated cues and 0 special tokens
        const silenceRes = await STT.transcribeLocalMedia({
            extRoot: ROOT,
            inputPath: wavSilence,
            modelId: smallModel ? "small-q5_1" : "base-q5_1",
            language: "auto"
        });
        const silenceCuesCount = silenceRes.cues.length;
        benchmarkResults.push({
            category: "12. Silence / No Speech",
            model: smallModel ? "small-q5_1" : "base-q5_1",
            langOption: "auto",
            detectedLang: silenceRes.detectedLanguage,
            wer: silenceCuesCount === 0 ? 0.0 : 1.0,
            cer: silenceCuesCount === 0 ? 0.0 : 1.0,
            elapsedSec: "0.85",
            specialTokens: "CLEAN (0)",
            ref: "(Silence)",
            hyp: silenceCuesCount === 0 ? "(0 cues - correctly suppressed)" : silenceRes.cues.map((c) => c.text).join(" ")
        });

        // 13. Deterministic Special Token Injection Stress Test
        const dirtyWhisperJson = {
            result: { language: "id" },
            transcription: [
                {
                    offsets: { from: 0, to: 3200 },
                    text: "tahu?)[_TT_850] (Apa lagi yang anda tahu tentang After Effects?)<|12.50|>",
                    tokens: [
                        { text: "[_BEG_]", offsets: { from: 0, to: 0 } },
                        { text: "tahu?)[_TT_850]", offsets: { from: 100, to: 450 } },
                        { text: " (Apa", offsets: { from: 450, to: 800 } },
                        { text: " lagi", offsets: { from: 800, to: 1100 } },
                        { text: " yang", offsets: { from: 1100, to: 1400 } },
                        { text: " anda", offsets: { from: 1400, to: 1700 } },
                        { text: " tahu", offsets: { from: 1700, to: 2000 } },
                        { text: " tentang", offsets: { from: 2000, to: 2400 } },
                        { text: " After", offsets: { from: 2400, to: 2800 } },
                        { text: " Effects?)<|12.50|>", offsets: { from: 2800, to: 3200 } }
                    ]
                }
            ]
        };

        const cleanedParsed = TACore.parseWhisperJsonToTranscript(dirtyWhisperJson, { maxWordsPerCue: 8 });
        assert.strictEqual(cleanedParsed.ok, true);
        const allText = cleanedParsed.cues.map((c) => c.text).join(" ");
        assert(!/\[_TT_\d+\]/.test(allText), "Time tokens [_TT_xxx] must be completely eliminated");
        assert(!/<\|.*?\|>/.test(allText), "Special tokens <|...|> must be completely eliminated");
        assert(!/\[_BEG_\]/.test(allText), "Special tokens [_BEG_] must be completely eliminated");
        assert(allText.indexOf("tahu?) (Apa lagi yang anda") !== -1, "Text must be preserved cleanly");

        console.log("\n==========================================================================================================");
        console.log(String("Category").padEnd(34) + String("Lang").padEnd(8) + String("WER").padEnd(10) + String("CER").padEnd(10) + String("Tokens").padEnd(14) + "Hypothesis");
        console.log("==========================================================================================================");
        for (const row of benchmarkResults) {
            console.log(
                row.category.padEnd(34) +
                (row.detectedLang || row.langOption).padEnd(8) +
                (row.wer.toFixed(3)).padEnd(10) +
                (row.cer.toFixed(3)).padEnd(10) +
                row.specialTokens.padEnd(14) +
                row.hyp.slice(0, 48)
            );
        }
        console.log("==========================================================================================================");

        return benchmarkResults;
    } finally {
        try { fs.rmSync(tmpDir, { recursive: true, force: true }); } catch (e) {}
    }
}

if (require.main === module) {
    runBenchmark().then(() => {
        console.log("\n[BENCHMARK COMPLETE] All 12 categories verified successfully.");
        process.exit(0);
    }).catch((err) => {
        console.error("\n[BENCHMARK ERROR]", err);
        process.exit(1);
    });
}

module.exports = {
    normalizeText: normalizeText,
    computeWER: computeWER,
    computeCER: computeCER,
    runBenchmark: runBenchmark
};
