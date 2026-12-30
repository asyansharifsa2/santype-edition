var cp = require("child_process");
var fs = require("fs");
var path = require("path");

var ROOT_DIR = path.resolve(__dirname, "..");
var FFMPEG = path.join(ROOT_DIR, "bin", "whisper", "ffmpeg.exe");
var WHISPER = path.join(ROOT_DIR, "bin", "whisper", "whisper-cli.exe");
var BASE_MODEL = path.join(ROOT_DIR, "models", "ggml-base-q5_1.bin");
var VAD_MODEL = path.join(ROOT_DIR, "models", "ggml-silero-vad.bin");

var tmpSpeech = path.join("C:\\Users\\ADMIN\\AppData\\Local\\Temp", "vad_speech.wav");
var tmpPadded = path.join("C:\\Users\\ADMIN\\AppData\\Local\\Temp", "vad_padded.wav");
var jsonOutPrefix = path.join("C:\\Users\\ADMIN\\AppData\\Local\\Temp", "vad_result");

// 1. Synthesize speech via PowerShell
var ps1 = [
    "Add-Type -AssemblyName System.Speech;",
    "$s = New-Object System.Speech.Synthesis.SpeechSynthesizer;",
    "$s.SetOutputToWaveFile('" + tmpSpeech.replace(/\\/g, "/") + "');",
    "$s.Speak('Halo ini uji sinkronisasi kata dalam After Effects');",
    "$s.Dispose();"
].join(" ");
cp.execSync('powershell.exe -NoProfile -Command "' + ps1 + '"');

// 2. Pad with 5 seconds of silence before and 5 seconds after using ffmpeg
// silence 5s + speech + silence 5s
var filter = "[0:a]atrim=0:5[sil1]; [0:a]atrim=0:5[sil2]; [sil1][1:a][sil2]concat=n=3:v=0:a=1[out]";
cp.execFileSync(FFMPEG, [
    "-y",
    "-f", "lavfi", "-i", "anullsrc=r=16000:cl=mono",
    "-i", tmpSpeech,
    "-filter_complex", filter,
    "-map", "[out]",
    "-ar", "16000", "-ac", "1", "-c:a", "pcm_s16le",
    tmpPadded
], { stdio: "inherit" });

// 3. Run Whisper CLI with VAD and -ojf
console.log("\n--- RUNNING WHISPER WITH VAD ---");
cp.execFileSync(WHISPER, [
    "-m", BASE_MODEL,
    "-f", tmpPadded,
    "--vad",
    "-vm", VAD_MODEL,
    "-l", "id",
    "-ojf",
    "-of", jsonOutPrefix
], { stdio: "inherit" });

// 4. Read the generated JSON and inspect segment and token timestamps
var jsonPath = jsonOutPrefix + ".json";
var json = JSON.parse(fs.readFileSync(jsonPath, "utf8"));

console.log("\n=== VAD JSON OUTPUT INSPECTION ===");
var transcription = json.transcription || [];
for (var i = 0; i < transcription.length; i++) {
    var seg = transcription[i];
    console.log("Segment #" + i + ":");
    console.log("  text: " + JSON.stringify(seg.text));
    console.log("  timestamps: " + JSON.stringify(seg.timestamps));
    console.log("  offsets   : " + JSON.stringify(seg.offsets));
    if (seg.tokens && seg.tokens.length > 0) {
        console.log("  tokens (first 5 of " + seg.tokens.length + "):");
        for (var j = 0; j < Math.min(5, seg.tokens.length); j++) {
            var tok = seg.tokens[j];
            console.log("    tok[" + j + "]: " + JSON.stringify(tok.text) + 
                        " | timestamps=" + JSON.stringify(tok.timestamps) + 
                        " | offsets=" + JSON.stringify(tok.offsets) +
                        " | t0=" + tok.t0 + " t1=" + tok.t1);
        }
    }
}
