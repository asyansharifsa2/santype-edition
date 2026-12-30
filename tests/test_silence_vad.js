var cp = require("child_process");
var fs = require("fs");
var path = require("path");

var ROOT_DIR = path.resolve(__dirname, "..");
var FFMPEG = path.join(ROOT_DIR, "bin", "whisper", "ffmpeg.exe");
var WHISPER = path.join(ROOT_DIR, "bin", "whisper", "whisper-cli.exe");
var BASE_MODEL = path.join(ROOT_DIR, "models", "ggml-base-q5_1.bin");
var VAD_MODEL = path.join(ROOT_DIR, "models", "ggml-silero-vad.bin");

var tmpSilence = path.join("C:\\Users\\ADMIN\\AppData\\Local\\Temp", "pure_silence_10s.wav");
var jsonOutPrefix = path.join("C:\\Users\\ADMIN\\AppData\\Local\\Temp", "silence_result");

// Create 10 seconds of pure silence
cp.execFileSync(FFMPEG, [
    "-y",
    "-f", "lavfi", "-i", "anullsrc=r=16000:cl=mono",
    "-t", "10",
    "-ar", "16000", "-ac", "1", "-c:a", "pcm_s16le",
    tmpSilence
], { stdio: "inherit" });

console.log("\n--- RUNNING WHISPER WITH VAD ON 10s SILENCE ---");
try {
    var out = cp.execFileSync(WHISPER, [
        "-m", BASE_MODEL,
        "-f", tmpSilence,
        "--vad",
        "-vm", VAD_MODEL,
        "-l", "id",
        "-ojf",
        "-of", jsonOutPrefix
    ], { encoding: "utf8" });
    console.log("Stdout:", out);
} catch (e) {
    console.log("Error or exit code:", e.status);
    console.log("Stderr:", e.stderr);
}

var jsonPath = jsonOutPrefix + ".json";
if (fs.existsSync(jsonPath)) {
    var json = JSON.parse(fs.readFileSync(jsonPath, "utf8"));
    console.log("Transcription segments count:", json.transcription ? json.transcription.length : 0);
    console.log("Transcription:", JSON.stringify(json.transcription));
} else {
    console.log("No JSON file produced!");
}
