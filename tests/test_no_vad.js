var cp = require("child_process");
var fs = require("fs");
var path = require("path");

var ROOT_DIR = path.resolve(__dirname, "..");
var WHISPER = path.join(ROOT_DIR, "bin", "whisper", "whisper-cli.exe");
var BASE_MODEL = path.join(ROOT_DIR, "models", "ggml-base-q5_1.bin");
var VAD_MODEL = path.join(ROOT_DIR, "models", "ggml-silero-vad.bin");

var tmpWav = path.join("C:\\Users\\ADMIN\\AppData\\Local\\Temp", "vad_padded.wav");
var noVadPrefix = path.join("C:\\Users\\ADMIN\\AppData\\Local\\Temp", "no_vad_result");

console.log("\n--- RUNNING WHISPER WITHOUT VAD ---");
cp.execFileSync(WHISPER, [
    "-m", BASE_MODEL,
    "-f", tmpWav,
    "-l", "id",
    "-ojf",
    "-of", noVadPrefix
], { stdio: "inherit" });

var json = JSON.parse(fs.readFileSync(noVadPrefix + ".json", "utf8"));
console.log("\n=== NO-VAD JSON INSPECTION ===");
for (var i = 0; i < json.transcription.length; i++) {
    var seg = json.transcription[i];
    console.log("Segment #" + i + ": offsets=" + JSON.stringify(seg.offsets) + " text=" + JSON.stringify(seg.text));
    if (seg.tokens && seg.tokens.length > 0) {
        for (var j = 0; j < Math.min(5, seg.tokens.length); j++) {
            var tok = seg.tokens[j];
            console.log("  tok[" + j + "]: " + JSON.stringify(tok.text) + " offsets=" + JSON.stringify(tok.offsets));
        }
    }
}
