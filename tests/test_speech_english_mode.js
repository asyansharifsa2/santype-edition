const fs = require("fs");
const path = require("path");
const cp = require("child_process");
const assert = require("assert");

const ROOT = path.resolve(__dirname, "..");
const BIN_DIR = path.join(ROOT, "bin", "whisper");
const WHISPER = path.join(BIN_DIR, "whisper-cli.exe");
const BASE_MODEL = path.join(ROOT, "models", "ggml-base-q5_1.bin");
const SAMPLE_WAV = path.join(ROOT, "tests", "sample_speech.wav");
const tmpPrefix = path.join(process.env.TEMP, "santype_en_mode_test");

console.log("TESTING ENGLISH SPEECH RECOGNITION (-l en and -l auto):");

// Test 1: Explicit English mode (-l en)
const resEn = cp.spawnSync(WHISPER, [
    "-m", BASE_MODEL,
    "-f", SAMPLE_WAV,
    "-l", "en",
    "-ojf",
    "-osrt",
    "-of", tmpPrefix + "_en"
], { cwd: BIN_DIR, encoding: "utf8" });

assert.strictEqual(resEn.status, 0, "Whisper -l en must exit 0");
const jsonEn = JSON.parse(fs.readFileSync(tmpPrefix + "_en.json", "utf8"));
const textEn = (jsonEn.transcription || []).map(s => s.text).join(" ").trim();
console.log("[PASS] -l en transcription output:", textEn);
assert(textEn.length > 5, "Transcript must not be empty");

// Test 2: Auto Detect mode (-l auto)
const resAuto = cp.spawnSync(WHISPER, [
    "-m", BASE_MODEL,
    "-f", SAMPLE_WAV,
    "-l", "auto",
    "-ojf",
    "-of", tmpPrefix + "_auto"
], { cwd: BIN_DIR, encoding: "utf8" });

assert.strictEqual(resAuto.status, 0, "Whisper -l auto must exit 0");
const stderrAuto = resAuto.stderr || "";
const detectedEn = stderrAuto.includes("auto-detected language: en");
console.log("[PASS] -l auto detection detected English:", detectedEn);
assert(detectedEn, "Sample English speech must be detected as 'en'");

console.log("ENGLISH SPEECH QA: All tests passed!");
