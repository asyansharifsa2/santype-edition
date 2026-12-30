const fs = require("fs");
const path = require("path");
const root = path.resolve(__dirname, "..");

const targets = [
  "renderQueue",
  "renderCompSpanToTempWav",
  "renderSelectedAudioLayersToTempWav",
  "renderLayerAudioOnlyFallback",
  "extractCompAudioToWav",
  "inspectSelectedAudioLayers",
  "transcribeMultiLayerMedia",
  "transcribeLocalMedia",
  "extractAudioToWav",
  "sourceMode",
  "ffmpeg"
];

function searchFile(relPath) {
  const p = path.join(root, relPath);
  if (!fs.existsSync(p)) return;
  const content = fs.readFileSync(p, "utf8");
  const lines = content.split("\n");
  const results = [];
  lines.forEach((l, idx) => {
    targets.forEach(t => {
      if (l.includes(t)) {
        results.push({ line: idx + 1, target: t, text: l.trim().slice(0, 140) });
      }
    });
  });
  console.log("=== " + relPath + " (" + results.length + " hits) ===");
  results.forEach(h => console.log("  L" + h.line + " [" + h.target + "]: " + h.text));
}

["host/host.jsx", "host/animcore.js", "js/app.js", "js/speechToText.js", "js/bridge.js", "index.html"].forEach(searchFile);
