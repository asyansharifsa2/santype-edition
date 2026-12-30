var cp = require("child_process");
var path = require("path");

var ROOT_DIR = path.resolve(__dirname, "..");
var BIN_DIR = path.join(ROOT_DIR, "bin", "whisper");
var WHISPER = path.join(BIN_DIR, "whisper-cli.exe");
var BASE_MODEL = path.join(ROOT_DIR, "models", "ggml-base-q5_1.bin");
var VAD_MODEL = path.join(ROOT_DIR, "models", "ggml-silero-vad.bin");
var wavPath = path.join(ROOT_DIR, "tests", "real_audio", "common_voice_id_19961910.wav");

var res = cp.spawnSync(WHISPER, [
    "-m", BASE_MODEL,
    "-f", wavPath,
    "-l", "id",
    "--vad",
    "-vm", VAD_MODEL
], { cwd: BIN_DIR, encoding: "utf8" });

console.log("Status:", res.status);
console.log("Stdout length:", res.stdout ? res.stdout.length : 0);
console.log("Stdout:\n", res.stdout);
console.log("Stderr length:", res.stderr ? res.stderr.length : 0);
console.log("Stderr tail:\n", res.stderr ? res.stderr.slice(-500) : "");
