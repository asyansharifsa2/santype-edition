var cp = require("child_process");
var fs = require("fs");
var path = require("path");

var ROOT_DIR = path.resolve(__dirname, "..");
var FFMPEG = path.join(ROOT_DIR, "bin", "whisper", "ffmpeg.exe");
var WHISPER = path.join(ROOT_DIR, "bin", "whisper", "whisper-cli.exe");
var BASE_MODEL = path.join(ROOT_DIR, "models", "ggml-base-q5_1.bin");
var VAD_MODEL = path.join(ROOT_DIR, "models", "ggml-silero-vad.bin");

var tmpSpeech1 = path.join("C:\\Users\\ADMIN\\AppData\\Local\\Temp", "two_seg_s1.wav");
var tmpSpeech2 = path.join("C:\\Users\\ADMIN\\AppData\\Local\\Temp", "two_seg_s2.wav");
var tmpTwoSeg = path.join("C:\\Users\\ADMIN\\AppData\\Local\\Temp", "two_seg_full.wav");
var jsonOutPrefix = path.join("C:\\Users\\ADMIN\\AppData\\Local\\Temp", "two_seg_result");

// 1. Synthesize two short speeches
var ps1 = [
    "Add-Type -AssemblyName System.Speech;",
    "$s = New-Object System.Speech.Synthesis.SpeechSynthesizer;",
    "$s.SetOutputToWaveFile('" + tmpSpeech1.replace(/\\/g, "/") + "');",
    "$s.Speak('Bagian pertama santype.');",
    "$s.SetOutputToWaveFile('" + tmpSpeech2.replace(/\\/g, "/") + "');",
    "$s.Speak('Bagian kedua setelah jeda.');",
    "$s.Dispose();"
].join(" ");
cp.execSync('powershell.exe -NoProfile -Command "' + ps1 + '"');

// 2. Concat: silence 3s + speech1 + silence 6s + speech2 + silence 3s
var filter = "[0:a]atrim=0:3[sil1]; [0:a]atrim=0:6[sil2]; [0:a]atrim=0:3[sil3]; [sil1][1:a][sil2][2:a][sil3]concat=n=5:v=0:a=1[out]";
cp.execFileSync(FFMPEG, [
    "-y",
    "-f", "lavfi", "-i", "anullsrc=r=16000:cl=mono",
    "-i", tmpSpeech1,
    "-i", tmpSpeech2,
    "-filter_complex", filter,
    "-map", "[out]",
    "-ar", "16000", "-ac", "1", "-c:a", "pcm_s16le",
    tmpTwoSeg
], { stdio: "inherit" });

// 3. Run Whisper CLI with VAD
console.log("\n--- RUNNING WHISPER WITH VAD ON MULTI-SEGMENT AUDIO ---");
cp.execFileSync(WHISPER, [
    "-m", BASE_MODEL,
    "-f", tmpTwoSeg,
    "--vad",
    "-vm", VAD_MODEL,
    "-l", "id",
    "-ojf",
    "-of", jsonOutPrefix
], { stdio: "inherit" });

var json = JSON.parse(fs.readFileSync(jsonOutPrefix + ".json", "utf8"));
console.log("\n=== MULTI-SEGMENT VAD JSON INSPECTION ===");
for (var i = 0; i < json.transcription.length; i++) {
    var seg = json.transcription[i];
    console.log("\nSegment #" + i + ":");
    console.log("  text: " + JSON.stringify(seg.text));
    console.log("  timestamps: " + JSON.stringify(seg.timestamps));
    console.log("  offsets   : " + JSON.stringify(seg.offsets));
    if (seg.tokens && seg.tokens.length > 0) {
        console.log("  tokens count: " + seg.tokens.length);
        console.log("  first 2 tokens: " + JSON.stringify(seg.tokens.slice(0, 2)));
        console.log("  last 2 tokens : " + JSON.stringify(seg.tokens.slice(-2)));
    }
}
