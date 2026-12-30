function normWordForMatch(w) {
    return String(w || "").toLowerCase().replace(/[^a-z0-9\u00C0-\u024F]/g, "");
}

function alignTokensToWords(segWords, tokenWords, segStart, segEnd) {
    var aligned = [];
    var tIdx = 0;
    var lastEnd = segStart;

    for (var wi = 0; wi < segWords.length; wi++) {
        var w = segWords[wi];
        var targetNorm = normWordForMatch(w);
        var matchedTokens = [];

        // Match one or more tokens that make up this word
        var accum = "";
        while (tIdx < tokenWords.length) {
            var tk = tokenWords[tIdx];
            var tkNorm = normWordForMatch(tk.word);
            if (!tkNorm) {
                tIdx++;
                continue;
            }
            if (matchedTokens.length === 0) {
                if (targetNorm.startsWith(tkNorm) || tkNorm.startsWith(targetNorm) || targetNorm.indexOf(tkNorm) !== -1) {
                    matchedTokens.push(tk);
                    accum += tkNorm;
                    tIdx++;
                    if (accum.length >= targetNorm.length) {
                        break;
                    }
                } else {
                    // Does this token match a future word?
                    var futureMatch = false;
                    for (var fwi = wi + 1; fwi < Math.min(wi + 4, segWords.length); fwi++) {
                        if (normWordForMatch(segWords[fwi]).startsWith(tkNorm)) {
                            futureMatch = true;
                            break;
                        }
                    }
                    if (futureMatch) {
                        // Skip assigning to current word
                        break;
                    } else {
                        // Unmatched noise token, advance
                        tIdx++;
                    }
                }
            } else {
                // Already matched at least one token, check if this token continues the word
                if (targetNorm.startsWith(accum + tkNorm) || (accum + tkNorm).startsWith(targetNorm)) {
                    matchedTokens.push(tk);
                    accum += tkNorm;
                    tIdx++;
                    if (accum.length >= targetNorm.length) {
                        break;
                    }
                } else {
                    break;
                }
            }
        }

        var st, en, conf, method;
        if (matchedTokens.length > 0) {
            st = matchedTokens[0].start;
            en = matchedTokens[matchedTokens.length - 1].end;
            conf = matchedTokens[0].confidence || 1;
            method = "aligned";
        } else {
            // Local interpolation: word duration based on character length
            st = lastEnd;
            en = st + Math.max(0.12, w.length * 0.05);
            conf = 0.8;
            method = "interpolated";
        }

        // Clamp within segment bounds
        st = Math.max(segStart, Math.min(segEnd, st));
        en = Math.max(st + 0.04, Math.min(segEnd, en));
        lastEnd = en;

        aligned.push({
            wordIndex: wi + 1,
            word: w,
            start: Math.round(st * 1000) / 1000,
            end: Math.round(en * 1000) / 1000,
            startMs: Math.round(st * 1000),
            endMs: Math.round(en * 1000),
            confidence: conf,
            timebase: "source-audio",
            timingMethod: method
        });
    }

    return aligned;
}

// Test case 1: Subwords "pekerja" + "an"
var segWords = ["Kamu", "harus", "memiliki", "pekerjaan", "yang", "baik."];
var tokenWords = [
    { word: "Kamu", start: 1.0, end: 1.35, confidence: 0.99 },
    { word: "harus", start: 1.38, end: 1.68, confidence: 0.98 },
    { word: "memiliki", start: 1.70, end: 2.15, confidence: 0.97 },
    { word: "pekerja", start: 2.18, end: 2.50, confidence: 0.95 },
    { word: "an", start: 2.51, end: 2.72, confidence: 0.96 },
    { word: "yang", start: 2.75, end: 2.98, confidence: 0.99 },
    { word: "baik.", start: 3.00, end: 3.40, confidence: 0.99 }
];

var res = alignTokensToWords(segWords, tokenWords, 0.9, 3.5);
console.log("Aligned words:");
res.forEach(function (w) {
    console.log("  " + w.word.padEnd(12) + " -> " + w.startMs + "ms - " + w.endMs + "ms (" + w.timingMethod + ")");
});
