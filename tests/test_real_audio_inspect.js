var fs = require("fs");
var path = require("path");
var cp = require("child_process");

var ROOT_DIR = path.resolve(__dirname, "..");
var FFMPEG = path.join(ROOT_DIR, "bin", "whisper", "ffmpeg.exe");
var WHISPER = path.join(ROOT_DIR, "bin", "whisper", "whisper-cli.exe");
var BASE_MODEL = path.join(ROOT_DIR, "models", "ggml-base-q5_1.bin");
var SMALL_MODEL = path.join(ROOT_DIR, "models", "ggml-small-q5_1.bin");
var VAD_MODEL = path.join(ROOT_DIR, "models", "ggml-silero-vad.bin");

var realAudioDir = path.resolve(__dirname, "real_audio");
var files = [
    "common_voice_id_19961910.mp3",
    "common_voice_id_20954552.mp3",
    "common_voice_id_20954811.mp3",
    "common_voice_id_22918082.mp3"
];

files.forEach(function (f) {
    var mp3Path = path.join(realAudioDir, f);
    var wavPath = path.join(realAudioDir, f.replace(".mp3", ".wav"));
    cp.execFileSync(FFMPEG, [
        "-y", "-hide_banner", "-loglevel", "error",
        "-i", mp3Path,
        "-ac", "1", "-ar", "16000", "-c:a", "pcm_s16le",
        wavPath
    ]);
    console.log("Converted:", path.basename(wavPath), fs.statSync(wavPath).size, "bytes");

    // Test with small-q5_1, lang=id
    var outId = cp.execFileSync(WHISPER, [
        "-m", SMALL_MODEL,
        "-f", wavPath,
        "-l", "id",
        "--vad",
        "-vm", VAD_MODEL,
        "-nt"
    ], { encoding: "utf8" });

    // Test with small-q5_1, lang=auto
    var outAuto = cp.execFileSync(WHISPER, [
        "-m", SMALL_MODEL,
        "-f", wavPath,
        "-l", "auto",
        "--vad",
        "-vm", VAD_MODEL,
        "-nt"
    ], { encoding: "utf8" });

    console.log("--- [" + f + "] ---");
    console.log("  [small -l id  ]: " + outId.trim().replace(/\r?\n/g, " "));
    console.log("  [small -l auto]: " + outAuto.trim().replace(/\r?\n/g, " "));
});
