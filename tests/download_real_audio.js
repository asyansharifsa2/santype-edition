var fs = require("fs");
var path = require("path");
var cp = require("child_process");

var destDir = path.resolve(__dirname, "real_audio");
if (!fs.existsSync(destDir)) fs.mkdirSync(destDir, { recursive: true });

var files = [
    "common_voice_id_19961910.mp3",
    "common_voice_id_20954552.mp3",
    "common_voice_id_20954811.mp3",
    "common_voice_id_22918082.mp3"
];

files.forEach(function (f) {
    var url = "https://huggingface.co/anak10thn/pocket-tts-indonesian/resolve/main/voices/" + f;
    var dest = path.join(destDir, f);
    cp.execSync('curl.exe -s -L "' + url + '" -o "' + dest + '"');
    console.log("Downloaded:", f, fs.statSync(dest).size, "bytes");
});
