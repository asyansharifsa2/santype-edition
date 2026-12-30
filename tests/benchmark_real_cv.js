var fs = require("fs");
var path = require("path");
var cp = require("child_process");

var ROOT_DIR = path.resolve(__dirname, "..");
var BIN_DIR = path.join(ROOT_DIR, "bin", "whisper");
var WHISPER = path.join(BIN_DIR, "whisper-cli.exe");
var BASE_MODEL = path.join(ROOT_DIR, "models", "ggml-base-q5_1.bin");
var SMALL_MODEL = path.join(ROOT_DIR, "models", "ggml-small-q5_1.bin");
var VAD_MODEL = path.join(ROOT_DIR, "models", "ggml-silero-vad.bin");

var realAudioDir = path.resolve(__dirname, "real_audio");
var wavFiles = [
    "common_voice_id_19961910.wav",
    "common_voice_id_20954552.wav",
    "common_voice_id_20954811.wav",
    "common_voice_id_22918082.wav"
];

function runWhisper(modelPath, wavPath, lang, vad) {
    var args = [
        "-m", modelPath,
        "-f", wavPath,
        "-l", lang,
        "-nt"
    ];
    if (vad) {
        args.push("--vad", "-vm", VAD_MODEL);
    }
    var res = cp.spawnSync(WHISPER, args, {
        cwd: BIN_DIR,
        encoding: "utf8"
    });
    // Extract detected language if auto
    var detected = null;
    var match = /auto-detected language:\s*([a-z]{2,3})\s*\(p\s*=\s*([0-9.]+)\)/i.exec(res.stderr || "");
    if (match) {
        detected = match[1] + " (" + Math.round(parseFloat(match[2]) * 100) + "%)";
    }
    // Clean text lines
    var lines = (res.stdout || "").split(/\r?\n/)
        .map(function (l) { return l.trim(); })
        .filter(function (l) { return l.length > 0 && !l.startsWith("whisper_"); });
    return {
        text: lines.join(" "),
        detected: detected,
        error: res.error || (res.status !== 0 ? ("Exit code " + res.status) : null)
    };
}

console.log("==========================================================================================");
console.log("REAL INDONESIAN COMMON VOICE A/B BENCHMARK (BASE vs SMALL, -l id vs -l auto, VAD enabled)");
console.log("==========================================================================================");

wavFiles.forEach(function (wav) {
    var wavPath = path.join(realAudioDir, wav);
    console.log("\nFile: " + wav);

    var baseId = runWhisper(BASE_MODEL, wavPath, "id", true);
    var baseAuto = runWhisper(BASE_MODEL, wavPath, "auto", true);
    var smallId = runWhisper(SMALL_MODEL, wavPath, "id", true);
    var smallAuto = runWhisper(SMALL_MODEL, wavPath, "auto", true);

    console.log("  [Base  -l id  ]           : " + baseId.text);
    console.log("  [Base  -l auto] (det: " + (baseAuto.detected || "n/a") + "): " + baseAuto.text);
    console.log("  [Small -l id  ]           : " + smallId.text);
    console.log("  [Small -l auto] (det: " + (smallAuto.detected || "n/a") + "): " + smallAuto.text);
});
