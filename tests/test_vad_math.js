var text = `
whisper_vad: vad_segment_info: orig_start: 3.07, orig_end: 4.73, vad_start: 0.00, vad_end: 1.66
whisper_vad: vad_segment_info: orig_start: 11.52, orig_end: 13.28, vad_start: 1.86, vad_end: 3.62
`;

var vadRegex = /whisper_vad:\s*vad_segment_info:\s*orig_start:\s*([0-9.]+),\s*orig_end:\s*([0-9.]+),\s*vad_start:\s*([0-9.]+),\s*vad_end:\s*([0-9.]+)/g;
var match;
var vadSegments = [];
while ((match = vadRegex.exec(text)) !== null) {
    vadSegments.push({
        origStart: parseFloat(match[1]),
        origEnd: parseFloat(match[2]),
        vadStart: parseFloat(match[3]),
        vadEnd: parseFloat(match[4])
    });
}
console.log("Parsed VAD segments:", vadSegments);

function mapVadTimeToOrigTime(tVadSec, vadSegments) {
    if (!vadSegments || vadSegments.length === 0) return tVadSec;
    // Find matching segment
    for (var i = 0; i < vadSegments.length; i++) {
        var seg = vadSegments[i];
        if (tVadSec >= seg.vadStart && tVadSec <= seg.vadEnd) {
            return seg.origStart + (tVadSec - seg.vadStart);
        }
        if (i < vadSegments.length - 1) {
            var nextSeg = vadSegments[i + 1];
            if (tVadSec > seg.vadEnd && tVadSec < nextSeg.vadStart) {
                // In between segments (silence gap in VAD audio)
                var ratio = (tVadSec - seg.vadEnd) / (nextSeg.vadStart - seg.vadEnd);
                return seg.origEnd + ratio * (nextSeg.origStart - seg.origEnd);
            }
        }
    }
    // Before first segment
    if (tVadSec < vadSegments[0].vadStart) {
        return Math.max(0, vadSegments[0].origStart - (vadSegments[0].vadStart - tVadSec));
    }
    // After last segment
    var last = vadSegments[vadSegments.length - 1];
    return last.origEnd + (tVadSec - last.vadEnd);
}

console.log("Map 0.07s (in seg 0):", mapVadTimeToOrigTime(0.07, vadSegments));
console.log("Map 3.27s (in seg 1):", mapVadTimeToOrigTime(3.27, vadSegments));
