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
                    var futureMatch = false;
                    for (var fwi = wi + 1; fwi < Math.min(wi + 4, segWords.length); fwi++) {
                        if (normWordForMatch(segWords[fwi]).startsWith(tkNorm)) {
                            futureMatch = true;
                            break;
                        }
                    }
                    if (futureMatch) {
                        break;
                    } else {
                        tIdx++;
                    }
                }
            } else {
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
            st = lastEnd;
            en = st + Math.max(0.12, w.length * 0.05);
            conf = 0.8;
            method = "interpolated";
        }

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

// Test case 2: Word "di" omitted in tokens
var segWords2 = ["Selamat", "datang", "di", "After", "Effects"];
var tokenWords2 = [
    { word: "Selamat", start: 0.5, end: 0.9, confidence: 0.99 },
    { word: "datang", start: 0.95, end: 1.4, confidence: 0.98 },
    // "di" is omitted by whisper tokenizer
    { word: "After", start: 1.6, end: 2.0, confidence: 0.99 },
    { word: "Effects", start: 2.05, end: 2.6, confidence: 0.99 }
];

var res2 = alignTokensToWords(segWords2, tokenWords2, 0.4, 2.7);
console.log("\nTest Case 2 (Missing word in tokens):");
res2.forEach(function (w) {
    console.log("  " + w.word.padEnd(12) + " -> " + w.startMs + "ms - " + w.endMs + "ms (" + w.timingMethod + ")");
});
