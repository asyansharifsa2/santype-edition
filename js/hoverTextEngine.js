/**
 * SANTYPE EDITION — Hover Reactive Text Engine (CEP / Browser JS)
 *
 * Full Pipeline (Fase 1 s/d Fase 4):
 *  - Verifikasi & pemetaan indeks After Effects (`verifyTextIndexMapping`).
 *  - Pengukuran lebar prefix & kerning (`measureCharacterPositionsPx`).
 *  - Konversi ke ruang koordinat layer teks (`bakeCharacterCenters`, memuat `cx[]`, `cy[]`, `w[]`, `line[]`).
 *  - Generator Expression After Effects (Mode A Animator 1 Layer & Mode B Per-Character Layers).
 *  - Paritas matematika murni untuk preview canvas & pengujian Node.js.
 *  - Simulasi Auto Motion (`sweep`, `wiggle`).
 */
(function (root) {
    "use strict";

    var POSTSCRIPT_TO_FAMILY = {
        "arialmt": "Arial",
        "arial-boldmt": "Arial",
        "arial-italicmt": "Arial",
        "helvetica": "Helvetica",
        "helveticaneue": "Helvetica Neue",
        "timesnewromanpsmt": "Times New Roman",
        "timesnewromanps-boldmt": "Times New Roman",
        "georgia": "Georgia",
        "verdana": "Verdana",
        "trebuchetms": "Trebuchet MS",
        "tahoma": "Tahoma",
        "impact": "Impact",
        "couriernewpsmt": "Courier New",
        "consolas": "Consolas",
        "segoeui": "Segoe UI",
        "segoeui-bold": "Segoe UI",
        "segoesc": "Segoe Script",
        "segoeprint": "Segoe Print",
        "comicsansms": "Comic Sans MS",
        "lucihandwriting-italic": "Lucida Handwriting",
        "lucidahandwriting-italic": "Lucida Handwriting",
        "brushscriptmt": "Brush Script MT",
        "scriptmtbold": "Script MT Bold",
        "edwardianscriptitc": "Edwardian Script ITC",
        "mistral": "Mistral",
        "pacifico-regular": "Pacifico",
        "dancingscript-regular": "Dancing Script",
        "greatvibes-regular": "Great Vibes",
        "caveat-regular": "Caveat",
        "satisfy-regular": "Satisfy",
        "sacramento-regular": "Sacramento",
        "allura-regular": "Allura",
        "kaushanscript-regular": "Kaushan Script",
        "yellowtail-regular": "Yellowtail",
        "courgette-regular": "Courgette",
        "cookie-regular": "Cookie",
        "alexbrush-regular": "Alex Brush",
        "pinyonscript-regular": "Pinyon Script",
        "rochester-regular": "Rochester",
        "parisienne-regular": "Parisienne",
        "marckscript-regular": "Marck Script",
        "damion": "Damion",
        "grandhotel-regular": "Grand Hotel",
        "amaticsc-regular": "Amatic SC",
        "indieflower": "Indie Flower",
        "shadowsintoLight": "Shadows Into Light",
        "permanentmarker-regular": "Permanent Marker",
        "patrickhand-regular": "Patrick Hand",
        "kalam-regular": "Kalam",
        "architectsdaughter-regular": "Architects Daughter",
        "handlee-regular": "Handlee",
        "neucha": "Neucha",
        "montserrat-regular": "Montserrat",
        "montserrat-bold": "Montserrat",
        "poppins-regular": "Poppins",
        "poppins-bold": "Poppins",
        "inter-regular": "Inter",
        "roboto-regular": "Roboto",
        "opensans-regular": "Open Sans"
    };

    function resolveFontFamily(postScriptName, fontFamilyHint) {
        if (root.SANT_HandwritingEngine && typeof root.SANT_HandwritingEngine.resolveFontFamily === "function") {
            return root.SANT_HandwritingEngine.resolveFontFamily(postScriptName, fontFamilyHint);
        }
        var rawHint = String(fontFamilyHint || "").trim();
        if (rawHint) {
            return { family: rawHint, postScript: String(postScriptName || rawHint), matched: true };
        }
        var ps = String(postScriptName || "Arial").trim();
        var key = ps.toLowerCase().replace(/\s+/g, "");
        if (POSTSCRIPT_TO_FAMILY[key]) {
            return { family: POSTSCRIPT_TO_FAMILY[key], postScript: ps, matched: true };
        }
        var stripped = ps
            .replace(/[-_](Regular|Bold|Italic|BoldItalic|Light|Medium|SemiBold|Black|ExtraBold|Thin|Roman|PSMT|MT|PS|Std|Pro|LT)$/i, "")
            .replace(/[-_](Regular|Bold|Italic|BoldItalic|Light|Medium|SemiBold|Black|ExtraBold|Thin|Roman|PSMT|MT|PS|Std|Pro|LT)$/i, "")
            .replace(/([a-z])([A-Z])/g, "$1 $2")
            .replace(/[-_]+/g, " ")
            .trim();
        return {
            family: stripped || "Arial",
            postScript: ps,
            matched: Boolean(stripped)
        };
    }

    function checkFontAvailable(family) {
        if (root.SANT_HandwritingEngine && typeof root.SANT_HandwritingEngine.checkFontAvailable === "function") {
            return root.SANT_HandwritingEngine.checkFontAvailable(family);
        }
        if (typeof document === "undefined") return true;
        var clean = String(family || "").trim();
        if (!clean) return false;
        var generic = ["sans-serif", "serif", "monospace", "cursive", "fantasy", "arial", "times new roman", "courier new"];
        if (generic.indexOf(clean.toLowerCase()) >= 0) return true;
        try {
            var c = document.createElement("canvas");
            var ctx = c.getContext("2d");
            var sample = "mmmmmmmmmmlliWW1234567890";
            ctx.font = "72px monospace";
            var wMono = ctx.measureText(sample).width;
            ctx.font = "72px sans-serif";
            var wSans = ctx.measureText(sample).width;
            ctx.font = "72px serif";
            var wSerif = ctx.measureText(sample).width;

            ctx.font = '72px "' + clean.replace(/"/g, "") + '", monospace';
            var wTestMono = ctx.measureText(sample).width;
            ctx.font = '72px "' + clean.replace(/"/g, "") + '", sans-serif';
            var wTestSans = ctx.measureText(sample).width;
            ctx.font = '72px "' + clean.replace(/"/g, "") + '", serif';
            var wTestSerif = ctx.measureText(sample).width;

            return (wTestMono !== wMono) || (wTestSans !== wSans) || (wTestSerif !== wSerif);
        } catch (e) {
            return true;
        }
    }

    function normalizeTextBreaks(rawText) {
        return String(rawText === undefined || rawText === null ? "" : rawText)
            .replace(/\r\n/g, "\r")
            .replace(/\n/g, "\r")
            .replace(/[\u0003\u2028\u2029\u0085]/g, "\r");
    }

    function isWhitespaceChar(ch) {
        return ch === " " || ch === "\t" || ch === "\u00A0";
    }

    function verifyTextIndexMapping(rawText) {
        var norm = normalizeTextBreaks(rawText);
        var entries = [];
        var idxChars = 0;
        var idxNoSpaces = 0;
        var lineIdx = 0;
        var colIdx = 0;

        for (var i = 0; i < norm.length; i++) {
            var ch = norm.charAt(i);
            if (ch === "\r") {
                entries.push({
                    rawIndex: i,
                    char: "\\r",
                    isLineBreak: true,
                    isSpace: false,
                    lineIndex: lineIdx,
                    colIndex: colIdx,
                    textIndex_characters: null,
                    textIndex_excludingSpaces: null
                });
                lineIdx++;
                colIdx = 0;
                continue;
            }
            var space = isWhitespaceChar(ch);
            idxChars++;
            if (!space) {
                idxNoSpaces++;
            }
            entries.push({
                rawIndex: i,
                char: ch,
                isLineBreak: false,
                isSpace: space,
                lineIndex: lineIdx,
                colIndex: colIdx,
                textIndex_characters: idxChars,
                textIndex_excludingSpaces: space ? null : idxNoSpaces
            });
            colIdx++;
        }

        return {
            normalizedText: norm,
            lineCount: lineIdx + 1,
            textTotal_characters: idxChars,
            textTotal_excludingSpaces: idxNoSpaces,
            entries: entries
        };
    }

    function createTextMeasurer(family, fontSize, fontStyle) {
        var size = Math.max(8, Number(fontSize) || 72);
        var styleStr = String(fontStyle || "");
        var isBold = /bold|black|heavy/i.test(styleStr);
        var isItalic = /italic|oblique/i.test(styleStr);
        var fontPrefix = (isItalic ? "italic " : "") + (isBold ? "bold " : "");
        var cleanFam = String(family || "Arial").replace(/"/g, "");

        if (typeof document !== "undefined") {
            try {
                var c = document.createElement("canvas");
                var ctx = c.getContext("2d");
                if (ctx) {
                    ctx.font = fontPrefix + size + 'px "' + cleanFam + '", sans-serif';
                    return function (str) {
                        if (!str) return 0;
                        return ctx.measureText(str).width;
                    };
                }
            } catch (e) {}
        }

        var narrow = "ijlI1!|.,:;'`";
        var wide = "mwMW@%&QOGD";
        return function (str) {
            if (!str) return 0;
            var total = 0;
            for (var i = 0; i < str.length; i++) {
                var ch = str.charAt(i);
                var w = size * 0.56;
                if (ch === " ") w = size * 0.30;
                else if (narrow.indexOf(ch) >= 0) w = size * 0.28;
                else if (wide.indexOf(ch) >= 0) w = size * 0.82;
                else if (ch >= "A" && ch <= "Z") w = size * 0.66;
                if (i > 0) {
                    var pair = str.charAt(i - 1) + ch;
                    if (pair === "AV" || pair === "VA" || pair === "To" || pair === "Ta" || pair === "Wa" || pair === "Yo") {
                        w -= size * 0.05;
                    }
                }
                total += w;
            }
            return total;
        };
    }

    function measureCharacterPositionsPx(rawText, opts) {
        opts = opts || {};
        var norm = normalizeTextBreaks(rawText);
        var lines = norm.split("\r");
        var fontInfo = resolveFontFamily(opts.font || "ArialMT", opts.fontFamily || "");
        var fontAvailable = checkFontAvailable(fontInfo.family);
        var fontSize = Math.max(8, Number(opts.fontSize) || 72);
        var tracking = Number(opts.tracking) || 0;
        var trackingPx = (tracking / 1000) * fontSize;

        var measureWidth = createTextMeasurer(fontInfo.family, fontSize, opts.fontStyle);

        var lineWidthsPx = [];
        var maxLineWidthPx = 0;
        var characters = [];
        var aeIndexChars = 0;
        var aeIndexNoSpaces = 0;

        for (var lineIdx = 0; lineIdx < lines.length; lineIdx++) {
            var lineStr = lines[lineIdx];
            var n = lineStr.length;
            var prefixWidths = new Array(n + 1);
            prefixWidths[0] = 0;

            for (var i = 1; i <= n; i++) {
                var rawW = measureWidth(lineStr.slice(0, i));
                var trkOffset = i * trackingPx;
                prefixWidths[i] = Math.max(prefixWidths[i - 1], rawW + trkOffset);
            }

            var lineW = n > 0 ? prefixWidths[n] : 0;
            lineWidthsPx.push(lineW);
            if (lineW > maxLineWidthPx) {
                maxLineWidthPx = lineW;
            }

            for (var col = 0; col < n; col++) {
                var ch = lineStr.charAt(col);
                var space = isWhitespaceChar(ch);
                aeIndexChars++;
                if (!space) {
                    aeIndexNoSpaces++;
                }
                var x0 = prefixWidths[col];
                var x1 = prefixWidths[col + 1];
                var cxPx = (x0 + x1) / 2;

                characters.push({
                    char: ch,
                    ch: ch,
                    line: lineIdx,
                    col: col,
                    isSpace: space,
                    aeIndex_characters: aeIndexChars,
                    aeIndex_excludingSpaces: space ? null : aeIndexNoSpaces,
                    x0Px: x0,
                    x1Px: x1,
                    widthPx: x1 - x0,
                    cxPx: cxPx,
                    lineWidthPx: lineW
                });
            }
        }

        return {
            normalizedText: norm,
            lines: lines,
            lineCount: lines.length,
            fontFamily: fontInfo.family,
            postScriptFont: fontInfo.postScript,
            fontAvailable: fontAvailable,
            fontSize: fontSize,
            tracking: tracking,
            lineWidthsPx: lineWidthsPx,
            maxLineWidthPx: maxLineWidthPx,
            textTotal_characters: aeIndexChars,
            textTotal_excludingSpaces: aeIndexNoSpaces,
            characters: characters
        };
    }

    function normalizeJustification(just) {
        var s = String(just === undefined || just === null ? "left" : just).toLowerCase();
        if (s.indexOf("center") >= 0 || s === "3" || s === "7413") return "center";
        if (s.indexOf("right") >= 0 || s === "2" || s === "7414") return "right";
        return "left";
    }

    function bakeCharacterCenters(measureResult, sourceRect, justification, basedOnMode) {
        if (!measureResult || !measureResult.characters) {
            throw new Error("measureResult tidak valid untuk bakeCharacterCenters");
        }
        var r = sourceRect || { left: 0, top: 0, width: measureResult.maxLineWidthPx || 100, height: measureResult.fontSize || 72 };
        var rLeft = Number(r.left) || 0;
        var rTop = Number(r.top) || 0;
        var rWidth = Math.max(0.001, Number(r.width) || measureResult.maxLineWidthPx || 1);
        var rHeight = Math.max(0.001, Number(r.height) || measureResult.fontSize || 1);

        var maxLineW = Number(measureResult.maxLineWidthPx) || 0;
        var s = maxLineW > 0 ? (rWidth / maxLineW) : 1;
        var align = normalizeJustification(justification);
        var numLines = Math.max(1, Number(measureResult.lineCount) || 1);
        var excludeSpaces = (basedOnMode === "characters_excluding_spaces" || basedOnMode === 2);

        var cx = [];
        var cy = [];
        var w = [];
        var line = [];
        var bakedChars = [];

        for (var i = 0; i < measureResult.characters.length; i++) {
            var chObj = measureResult.characters[i];
            var lineW = Number(chObj.lineWidthPx) || 0;
            var cxPx = Number(chObj.cxPx) || 0;

            var xVal;
            if (align === "center") {
                xVal = rLeft + (rWidth - lineW * s) / 2 + cxPx * s;
            } else if (align === "right") {
                xVal = rLeft + rWidth - lineW * s + cxPx * s;
            } else {
                xVal = rLeft + cxPx * s;
            }

            var yVal = rTop + (chObj.line + 0.5) * (rHeight / numLines);
            var rx = Math.round(xVal * 100) / 100;
            var ry = Math.round(yVal * 100) / 100;
            var rw = Math.round((chObj.widthPx * s) * 100) / 100;

            var item = {
                ch: chObj.char,
                char: chObj.char,
                line: chObj.line,
                col: chObj.col,
                isSpace: chObj.isSpace,
                aeIndex_characters: chObj.aeIndex_characters,
                aeIndex_excludingSpaces: chObj.aeIndex_excludingSpaces,
                cxPx: Math.round(cxPx * 100) / 100,
                lineWidthPx: Math.round(lineW * 100) / 100,
                cx: rx,
                cy: ry,
                widthLayer: rw,
                heightLayer: Math.round((rHeight / numLines) * 100) / 100
            };
            bakedChars.push(item);

            if (excludeSpaces) {
                if (!chObj.isSpace) {
                    cx.push(rx);
                    cy.push(ry);
                    w.push(rw);
                    line.push(chObj.line);
                }
            } else {
                cx.push(rx);
                cy.push(ry);
                w.push(rw);
                line.push(chObj.line);
            }
        }

        if (basedOnMode === "words") {
            var wordCx = [], wordCy = [], wordW = [], wordLine = [];
            var curWord = null;
            for (var wi = 0; wi < bakedChars.length; wi++) {
                var bc = bakedChars[wi];
                var isWs = !!bc.isWhitespace || bc.char === "\n" || bc.char === "\r" || bc.char === " " || bc.char === "\t";
                if (isWs) {
                    if (curWord) {
                        wordCx.push(Math.round(((curWord.minX + curWord.maxX) * 0.5) * 100) / 100);
                        wordCy.push(Math.round((curWord.sumY / curWord.cnt) * 100) / 100);
                        wordW.push(Math.round((curWord.maxX - curWord.minX) * 100) / 100);
                        wordLine.push(curWord.line);
                        curWord = null;
                    }
                } else {
                    var halfW = (Number(bc.wLayer) || 0) * 0.5;
                    var xL = bc.cxLayer - halfW;
                    var xR = bc.cxLayer + halfW;
                    if (!curWord || curWord.line !== bc.line) {
                        if (curWord) {
                            wordCx.push(Math.round(((curWord.minX + curWord.maxX) * 0.5) * 100) / 100);
                            wordCy.push(Math.round((curWord.sumY / curWord.cnt) * 100) / 100);
                            wordW.push(Math.round((curWord.maxX - curWord.minX) * 100) / 100);
                            wordLine.push(curWord.line);
                        }
                        curWord = { minX: xL, maxX: xR, sumY: bc.cyLayer, cnt: 1, line: bc.line };
                    } else {
                        if (xL < curWord.minX) curWord.minX = xL;
                        if (xR > curWord.maxX) curWord.maxX = xR;
                        curWord.sumY += bc.cyLayer;
                        curWord.cnt++;
                    }
                }
            }
            if (curWord) {
                wordCx.push(Math.round(((curWord.minX + curWord.maxX) * 0.5) * 100) / 100);
                wordCy.push(Math.round((curWord.sumY / curWord.cnt) * 100) / 100);
                wordW.push(Math.round((curWord.maxX - curWord.minX) * 100) / 100);
                wordLine.push(curWord.line);
            }
            cx = wordCx;
            cy = wordCy;
            w = wordW;
            line = wordLine;
        }

        return {
            cx: cx,
            cy: cy,
            w: w,
            line: line,
            scaleFactor: Math.round(s * 10000) / 10000,
            justification: align,
            basedOnMode: basedOnMode === "words" ? "words" : (excludeSpaces ? "characters_excluding_spaces" : "characters"),
            basedOnEnumValue: basedOnMode === "words" ? 3 : (excludeSpaces ? 2 : 1),
            lineCount: numLines,
            sourceRect: {
                left: Math.round(rLeft * 100) / 100,
                top: Math.round(rTop * 100) / 100,
                width: Math.round(rWidth * 100) / 100,
                height: Math.round(rHeight * 100) / 100
            },
            fontFamily: measureResult.fontFamily,
            postScriptFont: measureResult.postScriptFont,
            fontAvailable: measureResult.fontAvailable,
            fontSize: measureResult.fontSize,
            tracking: measureResult.tracking,
            maxLineWidthPx: Math.round(maxLineW * 100) / 100,
            lineWidthsPx: measureResult.lineWidthsPx.map(function (lw) { return Math.round(lw * 100) / 100; }),
            characters: bakedChars
        };
    }

    function buildHoverBakePlan(layerInfo, options) {
        layerInfo = layerInfo || {};
        options = options || {};
        var measured = measureCharacterPositionsPx(layerInfo.text || "", {
            font: layerInfo.font || "ArialMT",
            fontFamily: layerInfo.fontFamily || "",
            fontStyle: layerInfo.fontStyle || "",
            fontSize: layerInfo.fontSize || 72,
            tracking: layerInfo.tracking || 0
        });
        var rect = layerInfo.sourceRect || {
            left: 0,
            top: -measured.fontSize * 0.8,
            width: measured.maxLineWidthPx || 200,
            height: measured.fontSize * measured.lineCount * 1.2
        };
        var basedOnMode = options.basedOnMode || layerInfo.basedOnMode || "characters";
        var baked = bakeCharacterCenters(measured, rect, layerInfo.justification || "left", basedOnMode);
        baked.layerName = layerInfo.layerName || "Text Layer";
        baked.layerIndex = layerInfo.layerIndex || 1;
        baked.text = measured.normalizedText;
        baked.warnings = [];

        if (!measured.fontAvailable) {
            baked.warnings.push(
                'Font "' + measured.postScriptFont + '" tidak ditemukan di canvas CEP; menggunakan fallback "' +
                measured.fontFamily + '". Gunakan "Show Character Centers" untuk memverifikasi akurasi.'
            );
        }
        if (baked.cx.length > 80) {
            baked.warnings.push(
                "Teks memiliki " + baked.cx.length + " karakter (>80). Sample Trail akan dikurangi otomatis agar performa tetap ringan."
            );
        }
        if (options.room && options.room.on && baked.cx.length > 60) {
            baked.warnings.push(
                "Make Room aktif pada teks >60 karakter; evaluasi horizontal kumulatif O(n^2) dapat memperlambat preview di After Effects."
            );
        }
        return baked;
    }

    // =========================================================================
    // PARITAS MATEMATIKA MURNI (Preview Canvas & Expression Generator Parity)
    // =========================================================================

    var CURVES = {
        linear: "return x;",
        smooth: "return x * x * (3 - 2 * x);",
        cosine: "return 0.5 - 0.5 * Math.cos(Math.PI * x);",
        sharp: "return x * x * x;"
    };

    function sampleCount(n) {
        return n > 150 ? 2 : (n > 80 ? 4 : 8);
    }

    function computeCurve(x, curveType) {
        var cl = Math.max(0, Math.min(1, Number(x) || 0));
        if (curveType === "linear") return cl;
        if (curveType === "cosine") return 0.5 - 0.5 * Math.cos(Math.PI * cl);
        if (curveType === "sharp") return cl * cl * cl;
        return cl * cl * (3 - 2 * cl); // smooth
    }

    function pop(x, overshoot) {
        var os = Number(overshoot) || 0;
        if (!os) return x;
        var c1 = 1.70158 * os;
        var c3 = c1 + 1;
        return x <= 0 ? 0 : (x >= 1 ? 1 : 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2));
    }

    function computeZoneDist(charX, charY, cursorX, cursorY, shape, stretchX) {
        var dx = charX - cursorX;
        var dy = charY - cursorY;
        var sx = Math.max(0.01, Number(stretchX) || 1);
        if (shape === "band-x") {
            dx = 0;
        } else if (shape === "band-y") {
            dy = 0;
            dx /= sx;
        } else {
            dx /= sx;
        }
        return Math.sqrt(dx * dx + dy * dy);
    }

    function influence(d, R, softness, curveType) {
        var radius = Math.max(0.001, Number(R) || 180);
        var soft = Math.max(0, Math.min(1, Number(softness) || 0));
        var inner = radius * (1 - soft);
        if (d <= inner) return 1;
        if (d >= radius) return 0;
        var denom = radius - inner;
        if (denom <= 0.00001) return d <= radius ? 1 : 0;
        var x = 1 - (d - inner) / denom;
        return computeCurve(x, curveType || "smooth");
    }

    function evaluateCharacterInfluence(charX, charY, cursorOrTrail, R, softness01, trailSec, maxSamples, shape, stretchX, curveType) {
        var N = (trailSec > 0) ? (typeof maxSamples === "number" ? maxSamples : 8) : 0;
        var zShape = shape || "circle";
        var zStretch = stretchX || 1;
        if (!Array.isArray(cursorOrTrail)) {
            var pt = cursorOrTrail || { x: -9999, y: -9999 };
            var d0 = computeZoneDist(charX, charY, pt.x, pt.y, zShape, zStretch);
            return influence(d0, R, softness01, curveType);
        }
        if (cursorOrTrail.length === 0) return 0;
        var best = 0;
        var samples = Math.min(N, cursorOrTrail.length - 1);
        for (var k = 0; k <= samples; k++) {
            var samplePt = cursorOrTrail[k];
            if (!samplePt) continue;
            var d = computeZoneDist(charX, charY, samplePt.x, samplePt.y, zShape, zStretch);
            var decay = 1 - (N > 0 ? (k / N) : 0);
            var v = influence(d, R, softness01, curveType) * decay;
            if (v > best) best = v;
        }
        return best;
    }

    function evaluateCharacterFontAxis(fontAxisCfg, infl, fontSize) {
        var fa = fontAxisCfg || {};
        var baseWeight = Math.max(100, Math.min(900, Number(fa.baseWeight !== undefined ? fa.baseWeight : 400)));
        var targetWeight = Math.max(100, Math.min(900, Number(fa.targetWeight !== undefined ? fa.targetWeight : 800)));
        var baseWidth = Math.max(50, Math.min(200, Number(fa.baseWidth !== undefined ? fa.baseWidth : 100)));
        var targetWidth = Math.max(50, Math.min(200, Number(fa.targetWidth !== undefined ? fa.targetWidth : 135)));
        var slant = Number(fa.slant) || 0;
        var t = Math.max(0, Number(infl) || 0);

        if (!fa.on) {
            return {
                active: false,
                baseWeight: baseWeight,
                targetWeight: targetWeight,
                currentWeight: baseWeight,
                baseWidth: baseWidth,
                targetWidth: targetWidth,
                currentWidth: baseWidth,
                weightDelta: 0,
                fullWeightDelta: 0,
                opticalStrokePx: 0,
                targetStrokePx: 0,
                scaleX: 100,
                scaleY: 100,
                targetScaleX: 100,
                targetScaleY: 100,
                trackingOffset: 0,
                targetTracking: 0,
                totalExpansionRatio: 0,
                slantDeg: 0,
                targetSlantDeg: 0
            };
        }

        var currentWeight = baseWeight + (targetWeight - baseWeight) * t;
        var currentWidth = baseWidth + (targetWidth - baseWidth) * t;
        var weightDelta = (currentWeight - baseWeight) / 100;
        var fullWeightDelta = (targetWeight - baseWeight) / 100;

        // Pure Width (wdth) & Weight (wght) optical scaling (ZERO stroke outline)
        var weightScaleX = 1 + weightDelta * 0.04;
        var weightScaleY = 1 + weightDelta * 0.025;
        var fullWeightScaleX = 1 + fullWeightDelta * 0.04;
        var fullWeightScaleY = 1 + fullWeightDelta * 0.025;

        var scaleX = currentWidth * weightScaleX;
        var scaleY = 100 * weightScaleY;
        var targetScaleX = targetWidth * fullWeightScaleX;
        var targetScaleY = 100 * fullWeightScaleY;

        var trackingOffset = Math.round((weightDelta * 1.5 + (currentWidth - baseWidth) * 0.08) * 100) / 100;
        var targetTracking = Math.round((fullWeightDelta * 1.5 + (targetWidth - baseWidth) * 0.08) * 100) / 100;
        var totalExpansionRatio = Math.round(((targetScaleX / 100) - 1) * 10000) / 10000;

        // Optical Slant
        var slantDeg = slant * t;

        return {
            active: true,
            baseWeight: baseWeight,
            targetWeight: targetWeight,
            currentWeight: currentWeight,
            baseWidth: baseWidth,
            targetWidth: targetWidth,
            currentWidth: currentWidth,
            weightDelta: weightDelta,
            fullWeightDelta: fullWeightDelta,
            opticalStrokePx: 0,
            targetStrokePx: 0,
            scaleX: Math.round(scaleX * 100) / 100,
            scaleY: Math.round(scaleY * 100) / 100,
            targetScaleX: Math.round(targetScaleX * 100) / 100,
            targetScaleY: Math.round(targetScaleY * 100) / 100,
            trackingOffset: trackingOffset,
            targetTracking: targetTracking,
            totalExpansionRatio: totalExpansionRatio,
            slantDeg: Math.round(slantDeg * 100) / 100,
            targetSlantDeg: slant
        };
    }

    function computeEffectiveExpansionRatio(cfg, fontSize) {
        var c = (cfg && cfg.core) ? cfg.core : {};
        var fSize = Math.max(8, Number(fontSize) || 72);
        var scX = (c.scale && c.scale.on) ? (Number(c.scale.x) || 100) : 100;
        var widthAxisX = 100;

        if (c.fontAxis && c.fontAxis.on) {
            var fa = evaluateCharacterFontAxis(c.fontAxis, 1.0, fSize);
            widthAxisX = fa.targetScaleX;
        }

        var totalExpansionRatio = ((widthAxisX / 100) * (scX / 100)) - 1.0;
        return Math.round(totalExpansionRatio * 10000) / 10000;
    }

    function computeMakeRoomShift(charIdx, cursorOrTrail, R, totalExpansionRatio, cx, cl, cw, opts) {
        if (!cx || !cw || charIdx < 0 || charIdx >= cx.length) return 0;
        var expRatio = Number(totalExpansionRatio) || 0;
        if (Math.abs(expRatio) < 0.0001) return 0;

        var isTrailArray = Array.isArray(cursorOrTrail);
        var cursorX = isTrailArray
            ? ((cursorOrTrail.length > 0 && cursorOrTrail[0]) ? Number(cursorOrTrail[0].x) || 0 : 0)
            : (Number(cursorOrTrail) || 0);
        var cyArr = (opts && opts.cy) ? opts.cy : null;
        var softness = (opts && opts.softness !== undefined) ? Number(opts.softness) : 0.5;
        var trailSec = (opts && opts.trailSec !== undefined) ? Number(opts.trailSec) : 0;
        var shape = (opts && opts.shape) || "circle";
        var stretchX = (opts && opts.stretchX) || 1;
        var curveType = (opts && opts.curveType) || "smooth";
        var overshoot = (opts && opts.overshoot) || 0;
        var intensity = (opts && opts.intensity !== undefined) ? Number(opts.intensity) : 1;

        var lineIdx = cl ? cl[charIdx] : 0;
        var shift = 0;

        for (var j = 0; j < cx.length; j++) {
            var jLine = cl ? cl[j] : 0;
            if (jLine !== lineIdx) continue;

            var inflJ = 0;
            if (isTrailArray && cyArr) {
                var rawInfl = evaluateCharacterInfluence(
                    cx[j],
                    cyArr[j] || 0,
                    cursorOrTrail,
                    R,
                    softness,
                    trailSec,
                    8,
                    shape,
                    stretchX,
                    curveType
                );
                inflJ = pop(rawInfl, overshoot);
            } else {
                var dj = Math.abs(cx[j] - cursorX);
                inflJ = pop(influence(dj, R, softness, curveType), overshoot);
            }

            var dWj = (Number(cw[j]) || 0) * expRatio * inflJ;
            if (j < charIdx) {
                shift += dWj;
            } else if (j > charIdx) {
                shift -= dWj;
            } else {
                var dirSign = Math.max(-1, Math.min(1, (cx[charIdx] - cursorX) / Math.max(Number(cw[charIdx]) || 1, 1)));
                shift += dirSign * 0.5 * dWj;
            }
        }

        return shift * intensity;
    }

    // =========================================================================
    // GENERATOR EXPRESSION AFTER EFFECTS (Mode A: Animator & Expression Selector)
    // =========================================================================

    function buildPreamble(cfg, bake) {
        var z = cfg.zone || {};
        var shape = z.shape || "circle";
        var stretchX = Number(z.stretchX) || 1;
        var curveType = z.curve || "smooth";
        var overshoot = Number(z.overshoot) || 0;
        var ns = sampleCount(bake.cx.length);
        var curveBody = CURVES[curveType] || CURVES.smooth;

        return [
            'var ctrl = thisComp.layer(' + JSON.stringify(cfg.nulName || "SANT Hover 1") + ');',
            'var R = ctrl.effect("Radius")(1), F = ctrl.effect("Softness")(1) / 100;',
            'var TR = ctrl.effect("Trail")(1), K = ctrl.effect("Intensity")(1) / 100;',
            'var cx = ' + JSON.stringify(bake.cx) + ', cy = ' + JSON.stringify(bake.cy) + ';',
            'var cl = ' + JSON.stringify(bake.line) + ', cw = ' + JSON.stringify(bake.w) + ';',
            'var i = textIndex - 1;',
            'var SHAPE = ' + JSON.stringify(shape) + ', ZX = ' + stretchX + ', NS = ' + ns + ';',
            'function cur(t) { return fromComp(ctrl.toComp(ctrl.anchorPoint, t), t); }',
            'function dist(j, c) { var dx = cx[j] - c[0], dy = cy[j] - c[1];',
            '  if (SHAPE === "band-x") dx = 0; else if (SHAPE === "band-y") { dy = 0; dx /= ZX; } else dx /= ZX;',
            '  return Math.sqrt(dx * dx + dy * dy); }',
            'function curve(x) { ' + curveBody + ' }',
            'function infl(d, Rr) { var inner = Rr * (1 - F); if (d <= inner) return 1; if (d >= Rr) return 0;',
            '  return curve(1 - (d - inner) / Math.max(Rr - inner, 0.0001)); }',
            'function hovAt(j, Rr, trail) { var N = (trail && TR > 0.001) ? NS : 0, best = 0;',
            '  for (var k = 0; k <= N; k++) { var tt = (k === 0) ? time : (time - TR * k / N);',
            '    var c = cur(tt); var dx = Math.abs(cx[j] - c[0]); if (SHAPE === "circle" && dx > Rr * ZX) continue;',
            '    var v = infl(dist(j, c), Rr) * (1 - (N ? k / N : 0)); if (v > best) best = v; }',
            '  return best; }',
            'function hov(Rr, trail) { return hovAt(i, Rr, trail); }',
            'function pop(x) { var os = ' + overshoot + '; if (!os) return x; var c1 = 1.70158 * os, c3 = c1 + 1;',
            '  return x <= 0 ? 0 : (x >= 1 ? 1 : 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2)); }'
        ].join("\n");
    }

    function buildSelectors(cfg, bake) {
        var pre = buildPreamble(cfg, bake);
        var othersReach = Number(cfg.others && cfg.others.reach) || 2;
        var othersGlobal = Boolean(cfg.others && cfg.others.global);

        return {
            core: pre + "\npop(hov(R, true)) * K * 100;",
            coreDir: pre + "\nvar c = cur(time);\nvar s = (cx[i] >= c[0]) ? 1 : -1;\ns * pop(hov(R, true)) * K * 100;",
            coreRandom: pre + "\nseedRandom(textIndex, true);\nvar rnd = random(-1, 1);\nrnd * pop(hov(R, true)) * K * 100;",
            coreVec: function (pDir, pDist, hasJitter, jFreq, jAmp) {
                var pSign = (pDir === "radial-toward") ? -1 : 1;
                var distVal = (Number(pDist) || 24) * pSign;
                var lines = [
                    pre,
                    'var c = cur(time), dx = cx[i] - c[0], dy = cy[i] - c[1];',
                    'var L = Math.max(Math.sqrt(dx * dx + dy * dy), 0.001);',
                    'var P = ' + distVal + ';',
                    'var vx = 0, vy = 0;'
                ];
                if (pDir === "radial-away" || pDir === "radial-toward") {
                    lines.push('vx = (dx / L) * P; vy = (dy / L) * P;');
                } else if (pDir === "horizontal") {
                    lines.push('vx = (dx >= 0 ? 1 : -1) * P;');
                } else if (pDir === "vertical") {
                    lines.push('vy = (dy >= 0 ? 1 : -1) * P;');
                }
                if (hasJitter) {
                    var jF = Number(jFreq) || 3;
                    var jA = Number(jAmp) || 2;
                    lines.push(
                        'var jF = ' + jF + ', jA = ' + jA + ';',
                        'vx += Math.sin(time * jF * 6.2832 + textIndex * 2.3) * jA;',
                        'vy += Math.cos(time * jF * 5.1 + textIndex * 1.7) * jA;'
                    );
                }
                lines.push(
                    'var inf = pop(hov(R, true)) * K;',
                    '[vx * inf, vy * inf, 0];'
                );
                return lines.join("\n");
            },
            room: function () {
                var fSize = (bake && bake.fontSize) ? Number(bake.fontSize) : 72;
                var expRatio = computeEffectiveExpansionRatio(cfg, fSize);
                return [
                    pre,
                    'var EXP_RATIO = ' + expRatio + ';',
                    'var c = cur(time), shift = 0;',
                    'for (var j = 0; j < cx.length; j++) {',
                    '  if (cl[j] !== cl[i]) continue;',
                    '  var dWj = cw[j] * EXP_RATIO * pop(hovAt(j, R, true));',
                    '  if (j < i) shift += dWj;',
                    '  else if (j > i) shift -= dWj;',
                    '  else {',
                    '    var dirSign = Math.max(-1, Math.min(1, (cx[i] - c[0]) / Math.max(cw[i], 1)));',
                    '    shift += dirSign * 0.5 * dWj;',
                    '  }',
                    '}',
                    'var outX = (shift * K) / 10;',
                    '[outX, 0, 0];'
                ].join("\n");
            },
            others: othersGlobal
                ? pre + "\n(1 - hov(R, true)) * K * 100;"
                : pre + "\n(1 - hov(R, true)) * hov(R * " + othersReach + ", false) * K * 100;",
            othersDir: function () {
                var selBase = othersGlobal
                    ? "(1 - hov(R, true)) * K * 100;"
                    : "(1 - hov(R, true)) * hov(R * " + othersReach + ", false) * K * 100;";
                return pre + "\nvar c = cur(time);\nvar s = (cx[i] >= c[0]) ? 1 : -1;\ns * " + selBase;
            },
            othersVec: function (pDir, pDist) {
                var pSign = (pDir === "radial-toward") ? -1 : 1;
                var distVal = (Number(pDist) || 30) * pSign;
                var selBase = othersGlobal
                    ? "(1 - hov(R, true)) * K;"
                    : "(1 - hov(R, true)) * hov(R * " + othersReach + ", false) * K;";
                var lines = [
                    pre,
                    'var c = cur(time), dx = cx[i] - c[0], dy = cy[i] - c[1];',
                    'var L = Math.max(Math.sqrt(dx * dx + dy * dy), 0.001);',
                    'var P = ' + distVal + ';',
                    'var vx = 0, vy = 0;'
                ];
                if (pDir === "radial-away" || pDir === "radial-toward") {
                    lines.push('vx = (dx / L) * P; vy = (dy / L) * P;');
                } else if (pDir === "horizontal") {
                    lines.push('vx = (dx >= 0 ? 1 : -1) * P;');
                } else if (pDir === "vertical") {
                    lines.push('vy = (dy >= 0 ? 1 : -1) * P;');
                }
                lines.push(
                    'var inf = ' + selBase,
                    '[vx * inf, vy * inf, 0];'
                );
                return lines.join("\n");
            }
        };
    }

    function buildAnimators(cfg, bake) {
        var selectors = buildSelectors(cfg, bake);
        var animators = [];
        var core = cfg.core || {};
        var others = cfg.others || {};
        var fSize = (bake && bake.fontSize) ? Number(bake.fontSize) : 72;

        var faCore = (core.fontAxis && core.fontAxis.on)
            ? evaluateCharacterFontAxis(core.fontAxis, 1.0, fSize)
            : null;
        var faOthers = (others.fontAxis && others.fontAxis.on)
            ? evaluateCharacterFontAxis(others.fontAxis, 1.0, fSize)
            : null;

        // 1. SANT Hover Core (Pure Width/Weight Scale + Unsigned properties, ZERO fake stroke)
        var coreProps = [];
        var hasScaleCore = (core.scale && core.scale.on) || (faCore && faCore.active);
        if (hasScaleCore) {
            var baseScX = (core.scale && core.scale.on) ? (Number(core.scale.x) || 100) : 100;
            var baseScY = (core.scale && core.scale.on)
                ? (core.scale.volume ? (10000 / baseScX) : (Number(core.scale.y) || 100))
                : 100;
            var axisScX = (faCore && faCore.active) ? (faCore.targetScaleX / 100) : 1;
            var axisScY = (faCore && faCore.active) ? (faCore.targetScaleY / 100) : 1;
            var finalScX = Math.round(baseScX * axisScX * 100) / 100;
            var finalScY = Math.round(baseScY * axisScY * 100) / 100;
            coreProps.push({ match: "ADBE Text Scale 3D", value: [finalScX, finalScY, 100] });
        }

        // Only add Stroke Width if user explicitly turned on Thickness (NEVER for Font Axis!)
        var hasThicknessCore = !!(core.thickness && core.thickness.on);
        if (hasThicknessCore) {
            var thVal = Math.max(0.2, Math.round((Number(core.thickness.value) || 3) * 100) / 100);
            coreProps.push({ match: "ADBE Text Stroke Width", value: thVal });
            coreProps.push({ match: "ADBE Text Line Join", value: 2 });
            if (core.thickness.color && core.thickness.color.length >= 3) {
                coreProps.push({ match: "ADBE Text Stroke Color", value: core.thickness.color });
            }
        }
        if (core.opacity && core.opacity.on) {
            coreProps.push({ match: "ADBE Text Opacity", value: Number(core.opacity.value) || 100 });
        }
        if (core.fill && core.fill.on && core.fill.value && core.fill.value.length >= 3) {
            coreProps.push({ match: "ADBE Text Fill Color", value: core.fill.value });
        }
        if (core.blur && core.blur.on) {
            var bVal = Math.max(0, Number(core.blur.value) || 0);
            coreProps.push({ match: "ADBE Text Blur", value: [bVal, bVal] });
        }
        if (core.position && core.position.on && core.position.dir === "fixed" && (!core.jitter || !core.jitter.on)) {
            var pxX = Number(core.position.x) || 0;
            var pxY = Number(core.position.y) || 0;
            if (pxX !== 0 || pxY !== 0) {
                coreProps.push({ match: "ADBE Text Position 3D", value: [pxX, pxY, 0] });
            }
        }
        if (core.rotation && core.rotation.on && core.rotation.dir === "fixed") {
            var rVal = Number(core.rotation.value) || 0;
            if (rVal !== 0) {
                coreProps.push({ match: "ADBE Text Rotation", value: rVal });
            }
        }

        var fixedSkewVal = (core.skew && core.skew.on && core.skew.dir === "fixed") ? (Number(core.skew.value) || 0) : 0;
        var axisSlantVal = (faCore && faCore.active) ? (Number(faCore.targetSlantDeg) || 0) : 0;
        if (fixedSkewVal !== 0 || axisSlantVal !== 0) {
            coreProps.push({ match: "ADBE Text Skew", value: fixedSkewVal + axisSlantVal });
        }

        if (coreProps.length > 0) {
            animators.push({
                name: "SANT Hover Core",
                selector: selectors.core,
                props: coreProps
            });
        }

        // 2. SANT Hover Core Dir (Direction-signed rotation / skew: away / toward)
        var coreDirProps = [];
        var hasRotDir = core.rotation && core.rotation.on && (core.rotation.dir === "away" || core.rotation.dir === "toward");
        var hasSkewDir = core.skew && core.skew.on && (core.skew.dir === "away" || core.skew.dir === "toward");

        if (hasRotDir) {
            var rotSign = (core.rotation.dir === "toward") ? -1 : 1;
            coreDirProps.push({ match: "ADBE Text Rotation", value: (Number(core.rotation.value) || 8) * rotSign });
        }
        if (hasSkewDir) {
            var skewSign = (core.skew.dir === "toward") ? -1 : 1;
            coreDirProps.push({ match: "ADBE Text Skew", value: (Number(core.skew.value) || 10) * skewSign });
        }
        if (coreDirProps.length > 0) {
            animators.push({
                name: "SANT Hover Core Dir",
                selector: selectors.coreDir,
                props: coreDirProps
            });
        }

        // 3. SANT Hover Core Random (Random rotation)
        if (core.rotation && core.rotation.on && core.rotation.dir === "random") {
            animators.push({
                name: "SANT Hover Core Random",
                selector: selectors.coreRandom,
                props: [{ match: "ADBE Text Rotation", value: Math.abs(Number(core.rotation.value) || 10) }]
            });
        }

        // 4. SANT Hover Core Vec (Directional Push + Jitter)
        var hasPosVec = core.position && core.position.on && core.position.dir !== "fixed";
        var hasJitter = core.jitter && core.jitter.on;
        if (hasPosVec || hasJitter) {
            var pDir = hasPosVec ? core.position.dir : "fixed";
            var pDist = hasPosVec ? core.position.dist : 0;
            var jFreq = hasJitter ? core.jitter.freq : 0;
            var jAmp = hasJitter ? core.jitter.amp : 0;
            animators.push({
                name: "SANT Hover Core Vec",
                selector: selectors.coreVec(pDir, pDist, hasJitter, jFreq, jAmp),
                props: [{ match: "ADBE Text Position 3D", value: [100, 100, 0] }]
            });
        }

        // 5. SANT Hover Room (Make Room - Dock magnify & Dynamic Font Axis autoRoom)
        var shouldMakeRoom = (cfg.room && cfg.room.on) || (faCore && faCore.active && core.fontAxis.autoRoom !== false);
        if (shouldMakeRoom) {
            animators.push({
                name: "SANT Hover Room",
                selector: selectors.room(),
                props: [{ match: "ADBE Text Position 3D", value: [1000, 0, 0] }]
            });
        }

        // 6. SANT Hover Others (Unsigned properties + Font Axis for non-hovered characters, ZERO stroke)
        var othersProps = [];
        var hasScaleOthers = (others.scale && others.scale.on) || (faOthers && faOthers.active);
        if (hasScaleOthers) {
            var othBaseScX = (others.scale && others.scale.on) ? (Number(others.scale.x) || 92) : 100;
            var othBaseScY = (others.scale && others.scale.on)
                ? (others.scale.volume ? (10000 / othBaseScX) : (Number(others.scale.y) || 92))
                : 100;
            var othAxisScX = (faOthers && faOthers.active) ? (faOthers.targetScaleX / 100) : 1;
            var othAxisScY = (faOthers && faOthers.active) ? (faOthers.targetScaleY / 100) : 1;
            othersProps.push({
                match: "ADBE Text Scale 3D",
                value: [Math.round(othBaseScX * othAxisScX * 100) / 100, Math.round(othBaseScY * othAxisScY * 100) / 100, 100]
            });
        }
        if (others.opacity && others.opacity.on) {
            othersProps.push({ match: "ADBE Text Opacity", value: Number(others.opacity.value) || 60 });
        }
        if (others.blur && others.blur.on) {
            var othBlur = Math.max(0, Number(others.blur.value) || 2);
            othersProps.push({ match: "ADBE Text Blur", value: [othBlur, othBlur] });
        }
        if (others.fill && others.fill.on && others.fill.value && others.fill.value.length >= 3) {
            othersProps.push({ match: "ADBE Text Fill Color", value: others.fill.value });
        }
        if (others.rotation && others.rotation.on && others.rotation.dir === "fixed") {
            var othRot = Number(others.rotation.value) || 0;
            if (othRot !== 0) othersProps.push({ match: "ADBE Text Rotation", value: othRot });
        }
        var othFixedSkew = (others.skew && others.skew.on && others.skew.dir === "fixed") ? (Number(others.skew.value) || 0) : 0;
        var othAxisSlant = (faOthers && faOthers.active) ? (Number(faOthers.targetSlantDeg) || 0) : 0;
        if (othFixedSkew !== 0 || othAxisSlant !== 0) {
            othersProps.push({ match: "ADBE Text Skew", value: othFixedSkew + othAxisSlant });
        }
        if (othersProps.length > 0) {
            animators.push({
                name: "SANT Hover Others",
                selector: selectors.others,
                props: othersProps
            });
        }

        // 7. SANT Hover Others Dir (Directional rotation / skew for others)
        var othRotDir = others.rotation && others.rotation.on && (others.rotation.dir === "away" || others.rotation.dir === "toward");
        var othSkewDir = others.skew && others.skew.on && (others.skew.dir === "away" || others.skew.dir === "toward");
        if (othRotDir || othSkewDir) {
            var othDirProps = [];
            if (othRotDir) {
                var oRotSign = (others.rotation.dir === "toward") ? -1 : 1;
                othDirProps.push({ match: "ADBE Text Rotation", value: (Number(others.rotation.value) || 0) * oRotSign });
            }
            if (othSkewDir) {
                var oSkewSign = (others.skew.dir === "toward") ? -1 : 1;
                othDirProps.push({ match: "ADBE Text Skew", value: (Number(others.skew.value) || 0) * oSkewSign });
            }
            animators.push({
                name: "SANT Hover Others Dir",
                selector: selectors.othersDir(),
                props: othDirProps
            });
        }

        // 8. SANT Hover Others Vec (Directional push for others)
        if (others.position && others.position.on && others.position.dir !== "fixed") {
            animators.push({
                name: "SANT Hover Others Vec",
                selector: selectors.othersVec(others.position.dir, others.position.dist),
                props: [{ match: "ADBE Text Position 3D", value: [100, 100, 0] }]
            });
        }

        return animators;
    }

    // =========================================================================
    // GENERATOR EXPRESSION (Mode B: Per-Character Layers)
    // =========================================================================

    function buildModeBExpressions(cfg, nullName, altCharOrFont, hysteresisThreshold, fontSize) {
        var nul = String(nullName || "SANT Hover 1");
        var hyst = Number(hysteresisThreshold) || 0.5;
        var z = cfg.zone || {};
        var shape = z.shape || "circle";
        var stretchX = Number(z.stretchX) || 1;
        var curveBody = CURVES[z.curve || "smooth"] || CURVES.smooth;
        var os = Number(z.overshoot) || 0;
        var fSize = Math.max(8, Number(fontSize) || 72);

        var core = (cfg && cfg.core) ? cfg.core : {};
        var fa = (core.fontAxis && core.fontAxis.on) ? evaluateCharacterFontAxis(core.fontAxis, 1.0, fSize) : null;
        var baseScX = (core.scale && core.scale.on) ? (Number(core.scale.x) || 130) : 100;
        var baseScY = (core.scale && core.scale.on)
            ? (core.scale.volume ? (10000 / baseScX) : (Number(core.scale.y) || 130))
            : 100;
        var targetScX = Math.round((baseScX * (fa ? (fa.targetScaleX / 100) : 1)) * 100) / 100;
        var targetScY = Math.round((baseScY * (fa ? (fa.targetScaleY / 100) : 1)) * 100) / 100;

        var head = [
            'var ctrl = thisComp.layer(' + JSON.stringify(nul) + ');',
            'var R = ctrl.effect("Radius")(1), F = ctrl.effect("Softness")(1) / 100;',
            'var TR = ctrl.effect("Trail")(1), K = ctrl.effect("Intensity")(1) / 100;',
            'var me = toComp(anchorPoint);',
            'var cp = ctrl.toComp(ctrl.anchorPoint);',
            'var dx = me[0] - cp[0], dy = me[1] - cp[1];',
            (shape === "band-x" ? "dx = 0;" : (shape === "band-y" ? "dy = 0; dx /= " + stretchX + ";" : "dx /= " + stretchX + ";")),
            'var d = Math.sqrt(dx * dx + dy * dy);',
            'var inner = R * (1 - F);',
            'function curve(x) { ' + curveBody + ' }',
            'var t = (d <= inner) ? 1 : ((d >= R) ? 0 : curve(1 - (d - inner) / Math.max(R - inner, 0.0001)));',
            (os ? 'var c1 = 1.70158 * ' + os + ', c3 = c1 + 1; t = (t <= 0 || t >= 1) ? t : 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);' : ''),
            'var infl = t * K;'
        ].join("\n");

        var sourceTextLines = [
            head,
            'var alt = ' + JSON.stringify(altCharOrFont || "") + ';'
        ];
        if (fa && fa.active) {
            sourceTextLines.push(
                'var wght = ' + fa.baseWeight + ' + (' + (fa.targetWeight - fa.baseWeight) + ') * infl;',
                'var wdth = ' + fa.baseWidth + ' + (' + (fa.targetWidth - fa.baseWidth) + ') * infl;',
                'var slnt = ' + (Number(fa.targetSlantDeg) || 0) + ' * infl;',
                'var outVal = (infl > ' + hyst + ' && alt !== "" && alt !== "ALT") ? alt : value;',
                'try {',
                '  if (typeof style !== "undefined" && style) {',
                '    var st = style;',
                '    if (typeof st.setFauxBold === "function" && wght >= 650) st = st.setFauxBold(true);',
                '    if (typeof st.setFauxItalic === "function" && Math.abs(slnt) >= 8) st = st.setFauxItalic(true);',
                '    outVal = st;',
                '  }',
                '} catch (e) {}',
                'outVal;'
            );
        } else {
            sourceTextLines.push('(infl > ' + hyst + ' && alt !== "" && alt !== "ALT") ? alt : value;');
        }

        var shouldMakeRoomB = Boolean((cfg && cfg.room && cfg.room.on) || (fa && fa.active && core.fontAxis.autoRoom !== false));
        var expRatioB = computeEffectiveExpansionRatio(cfg, fSize);
        var roomAmpB = shouldMakeRoomB ? Math.round(fSize * 0.85 * expRatioB * 100) / 100 : 0;

        var posExprLines = [
            head,
            'var rawDx = me[0] - cp[0], rawDy = me[1] - cp[1];',
            'var lineMask = Math.max(0, 1 - Math.abs(rawDy) / Math.max(R, 40));',
            'var reachX = Math.min(1, Math.abs(rawDx) / Math.max(R * 0.4, 18));',
            'var roomShiftX = (rawDx >= 0 ? 1 : -1) * (' + roomAmpB + ') * reachX * lineMask * K;'
        ];
        if (core.position && core.position.dir === "radial-away") {
            posExprLines.push(
                'var L = Math.max(d, 0.001), P = ' + (Number(core.position.dist) || 24) + ';',
                '[value[0] + roomShiftX + (dx / L) * P * infl, value[1] + (dy / L) * P * infl, value[2] || 0];'
            );
        } else {
            var posXFixed = (core.position && core.position.on) ? (Number(core.position.x) || 0) : 0;
            var posYFixed = (core.position && core.position.on) ? (Number(core.position.y) || -20) : 0;
            posExprLines.push(
                '[value[0] + roomShiftX + (' + posXFixed + ') * infl, value[1] + (' + posYFixed + ') * infl, value[2] || 0];'
            );
        }

        var out = {
            scale: head + '\n' +
                'var sx = ' + (targetScX - 100) + ';\n' +
                'var sy = ' + (targetScY - 100) + ';\n' +
                '[value[0] + sx * infl, value[1] + sy * infl];',
            rotation: head + '\n' +
                'var rotVal = ' + ((Number(core.rotation && core.rotation.value) || 0) + (fa && fa.active ? (Number(fa.targetSlantDeg) || 0) * -0.35 : 0)) + ';\n' +
                (core.rotation && core.rotation.dir === "away"
                    ? 'var s = (me[0] >= cp[0]) ? 1 : -1; value + rotVal * s * infl;'
                    : (core.rotation && core.rotation.dir === "toward"
                        ? 'var s = (me[0] >= cp[0]) ? -1 : 1; value + rotVal * s * infl;'
                        : 'value + rotVal * infl;')),
            position: posExprLines.join("\n"),
            opacity: head + '\n' +
                'var opT = ' + (Number(core.opacity && core.opacity.value) || 100) + ';\n' +
                'value + (opT - value) * infl;',
            sourceText: sourceTextLines.join("\n")
        };

        return out;
    }

    // =========================================================================
    // SIMULATOR AUTO MOTION (Sweep & Wiggle)
    // =========================================================================

    function simulateAutoMotion(mode, duration, timeSec, rectBounds, radius) {
        var b = rectBounds || { left: -200, top: -50, width: 400, height: 100 };
        var R = Math.max(10, Number(radius) || 160);
        var dur = Math.max(0.2, Number(duration) || 2.0);
        var t = Number(timeSec) || 0;
        var cy = b.top + b.height / 2;

        if (mode === "sweep") {
            var cycle = (t / dur) % 2;
            var p = cycle <= 1 ? cycle : (2 - cycle);
            var easeP = p * p * (3 - 2 * p); // Smooth ease
            var x0 = b.left - R;
            var x1 = b.left + b.width + R;
            return {
                x: x0 + (x1 - x0) * easeP,
                y: cy
            };
        } else if (mode === "wiggle") {
            var wx = Math.sin(t * 2.2) * (b.width * 0.45) + (b.left + b.width / 2);
            var wy = Math.cos(t * 1.8) * (b.height * 0.35) + cy;
            return { x: wx, y: wy };
        }
        return { x: b.left + b.width / 2, y: cy };
    }

    var SANT_HoverTextEngine = {
        resolveFontFamily: resolveFontFamily,
        checkFontAvailable: checkFontAvailable,
        normalizeTextBreaks: normalizeTextBreaks,
        verifyTextIndexMapping: verifyTextIndexMapping,
        measureCharacterPositionsPx: measureCharacterPositionsPx,
        normalizeJustification: normalizeJustification,
        bakeCharacterCenters: bakeCharacterCenters,
        buildHoverBakePlan: buildHoverBakePlan,
        sampleCount: sampleCount,
        computeCurve: computeCurve,
        pop: pop,
        computeZoneDist: computeZoneDist,
        influence: influence,
        evaluateCharacterInfluence: evaluateCharacterInfluence,
        evaluateCharacterFontAxis: evaluateCharacterFontAxis,
        computeEffectiveExpansionRatio: computeEffectiveExpansionRatio,
        computeMakeRoomShift: computeMakeRoomShift,
        buildPreamble: buildPreamble,
        buildSelectors: buildSelectors,
        buildAnimators: buildAnimators,
        buildModeBExpressions: buildModeBExpressions,
        simulateAutoMotion: simulateAutoMotion
    };

    root.SANT_HoverTextEngine = SANT_HoverTextEngine;
    if (typeof window !== "undefined" && window) window.SANT_HoverTextEngine = SANT_HoverTextEngine;
    if (typeof self !== "undefined" && self) self.SANT_HoverTextEngine = SANT_HoverTextEngine;
    if (typeof globalThis !== "undefined" && globalThis) globalThis.SANT_HoverTextEngine = SANT_HoverTextEngine;
    if (typeof module !== "undefined" && module.exports) {
        module.exports = SANT_HoverTextEngine;
    }
})(typeof window !== "undefined" ? window : globalThis);
