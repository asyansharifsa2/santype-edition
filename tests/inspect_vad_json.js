var fs = require("fs");
var json = JSON.parse(fs.readFileSync("C:\\Users\\ADMIN\\AppData\\Local\\Temp\\vad_result.json", "utf8"));
console.log("Root keys:", Object.keys(json));
var seg = json.transcription[0];
console.log("Segment keys:", Object.keys(seg));
console.log("Segment:", JSON.stringify({
    timestamps: seg.timestamps,
    offsets: seg.offsets,
    text: seg.text
}, null, 2));
if (seg.tokens && seg.tokens.length) {
    console.log("First 3 tokens:", JSON.stringify(seg.tokens.slice(0, 3), null, 2));
    console.log("Last 3 tokens:", JSON.stringify(seg.tokens.slice(-3), null, 2));
}
