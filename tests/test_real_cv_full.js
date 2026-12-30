var cp = require("child_process");
var path = require("path");

var ROOT_DIR = path.resolve(__dirname, "..");
var BIN_DIR = path.join(ROOT_DIR, "bin", "whisper");
var WHISPER = path.join(BIN_DIR, "whisper-cli.exe");
var BASE_MODEL = path.join(ROOT_DIR, "models", "ggml-base-q5_1.bin");
var SMALL_MODEL = path.join(ROOT_DIR, "models", "ggml-small-q5_1.bin");
var VAD_MODEL = path.join(ROOT_DIR, "models", "ggml-silero-vad.bin");

var realAudioDir = path.join(ROOT_DIR, "tests", "real_audio");
var wavFiles = [
    "common_voice_id_19961910.wav",
    "common_voice_id_20954552.wav",
    "common_voice_id_20954811.wav",
    "common_voice_id_22918082.wav"
];

function run(modelPath, wav, lang) {
    var wavPath = path.join(realAudioDir, wav);
    var res = cp.spawnSync(WHISPER, [
        "-m", modelPath,
        "-f", wavPath,
        "-l", lang,
        "--vad",
        "-vm", VAD_MODEL
    ], { cwd: BIN_DIR, encoding: "utf8" });

    var detected = null;
    var match = /auto-detected language:\s*([a-z]{2,3})\s*\(p\s*=\s*([0-9.]+)\)/i.exec(res.stderr || "");
    if (match) {
        detected = match[1] + " (p=" + parseFloat(match[2]).toFixed(2) + ")";
    }

    var lines = (res.stdout || "").split(/\r?\n/)
        .map(function (l) { return l.replace(/^\[[0-9:.,\s-->]+\]\s*/, "").trim(); })
        .filter(function (l) { return l.length > 0; });

    return { text: lines.join(" "), detected: detected };
}

wavFiles.forEach(function (f) {
    console.log("\n=======================================================");
    console.log("Audio: " + f);
    var bId = run(BASE_MODEL, f, "id");
    var bAuto = run(BASE_MODEL, f, "auto");
    var sId = run(SMALL_MODEL, f, "id");
    var sAuto = run(SMALL_MODEL, f, "auto");

    console.log("  Base  (-l id)  : " + bId.text);
    console.log("  Base  (-l auto): [" + (bAuto.detected || "auto") + "] " + bAuto.text);
    console.log("  Small (-l id)  : " + sId.text);
    console.log("  Small (-l auto): [" + (sAuto.detected || "auto") + "] " + sAuto.text);
});
