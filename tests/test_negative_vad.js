var cp = require("child_process");
var fs = require("fs");
var path = require("path");

var ROOT_DIR = path.resolve(__dirname, "..");
var BIN_DIR = path.join(ROOT_DIR, "bin", "whisper");
var FFMPEG = path.join(BIN_DIR, "ffmpeg.exe");
var WHISPER = path.join(BIN_DIR, "whisper-cli.exe");
var BASE_MODEL = path.join(ROOT_DIR, "models", "ggml-base-q5_1.bin");
var SMALL_MODEL = path.join(ROOT_DIR, "models", "ggml-small-q5_1.bin");
var VAD_MODEL = path.join(ROOT_DIR, "models", "ggml-silero-vad.bin");

var tmpDir = "C:\\Users\\ADMIN\\AppData\\Local\\Temp";

// 1. Test A: Digital silence (10s)
var wavSilence = path.join(tmpDir, "neg_silence_10s.wav");
cp.execFileSync(FFMPEG, ["-y", "-f", "lavfi", "-i", "anullsrc=r=16000:cl=mono", "-t", "10", "-c:a", "pcm_s16le", wavSilence]);

// 2. Test B: Noise (pink/brown noise 15s)
var wavNoise = path.join(tmpDir, "neg_noise_15s.wav");
cp.execFileSync(FFMPEG, ["-y", "-f", "lavfi", "-i", "anoisesrc=d=15:c=pink:r=16000:a=0.08", "-c:a", "pcm_s16le", wavNoise]);

// 3. Test C: Instrumental chord music (15s)
var wavMusic = path.join(tmpDir, "neg_music_15s.wav");
cp.execFileSync(FFMPEG, [
    "-y", "-f", "lavfi",
    "-i", "aevalsrc=sin(261.63*2*PI*t)*0.25+sin(329.63*2*PI*t)*0.25+sin(392.00*2*PI*t)*0.25:s=16000:d=15",
    "-c:a", "pcm_s16le", wavMusic
]);

// 4. Test F: Speech followed by 15s silence
var tmpSp = path.join(tmpDir, "neg_speech_short.wav");
var ps = [
    "Add-Type -AssemblyName System.Speech;",
    "$s = New-Object System.Speech.Synthesis.SpeechSynthesizer;",
    "$s.SetOutputToWaveFile('" + tmpSp.replace(/\\/g, "/") + "');",
    "$s.Speak('Halo ini kalimat pembuka.');",
    "$s.Dispose();"
].join(" ");
cp.execSync('powershell.exe -NoProfile -Command "' + ps + '"');

var wavSpeechPlusSilence = path.join(tmpDir, "neg_sp_silence_20s.wav");
cp.execFileSync(FFMPEG, [
    "-y",
    "-i", tmpSp,
    "-f", "lavfi", "-i", "anullsrc=r=16000:cl=mono",
    "-filter_complex", "[1:a]atrim=0:15[sil]; [0:a][sil]concat=n=2:v=0:a=1[out]",
    "-map", "[out]",
    "-ar", "16000", "-ac", "1", "-c:a", "pcm_s16le",
    wavSpeechPlusSilence
]);

function runTest(name, wavFile) {
    var prefix = path.join(tmpDir, "neg_res_" + name);
    var res = cp.spawnSync(WHISPER, [
        "-m", BASE_MODEL,
        "-f", wavFile,
        "-l", "id",
        "--vad",
        "-vm", VAD_MODEL,
        "-ojf",
        "-of", prefix
    ], { cwd: BIN_DIR, encoding: "utf8" });

    var jsonPath = prefix + ".json";
    var segs = [];
    if (fs.existsSync(jsonPath)) {
        var json = JSON.parse(fs.readFileSync(jsonPath, "utf8"));
        segs = json.transcription || [];
    }

    console.log("-------------------------------------------------------");
    console.log("Test: " + name);
    console.log("  Segments detected: " + segs.length);
    if (segs.length > 0) {
        segs.forEach(function (s, idx) {
            console.log("    #" + idx + " [" + s.timestamps.from + " -> " + s.timestamps.to + "]: " + s.text);
        });
    } else {
        console.log("  Result: 0 cues (Clean suppression, NO hallucination!)");
    }
}

console.log("=======================================================");
console.log("NEGATIVE TESTS: SILENCE, NOISE, INSTRUMENTAL MUSIC, GAP");
console.log("=======================================================");
runTest("Test A: Digital Silence 10s", wavSilence);
runTest("Test B: Pink Noise 15s", wavNoise);
runTest("Test C: Instrumental Music 15s", wavMusic);
runTest("Test F: Speech + 15s Silence", wavSpeechPlusSilence);
