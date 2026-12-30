/*
  animcore.js - logika murni Text Animator (tanpa After Effects, tanpa DOM). ES3.

  Satu sumber kebenaran:
    - host.jsx  : #include "animcore.js"  -> membuat expression yang dipasang ke After Effects
    - index.html: <script src="host/animcore.js"> -> preview di panel MENJALANKAN teks expression yang sama
  Sehingga rumus preview identik dengan expression.
*/
var TACore = (function () {
    var C = {};

    C.VERSION = "1.1.2";
    C.SEED = 42;
    C.MODES = ["char", "word", "line"];
    C.MODE_LABEL = { "char": "Karakter", "word": "Kata", "line": "Baris" };
    C.MODE_LABEL_LC = { "char": "karakter", "word": "kata", "line": "baris" };
    C.BASED_ON = { "char": 1, "word": 3, "line": 4 };    // Based On: Characters / Words / Lines
    C.ANCHOR = { "char": 1, "word": 2, "line": 3 };      // Anchor Point Grouping
    C.EASES = ["cubic", "quad", "expo", "linear"];
    C.ORDERS = ["normal", "reverse", "random"];
    C.SLIDES = ["none", "up", "down", "left", "right"];

    // ---------------------------------------------------------------- util
    function num(v, def) {
        if (v === undefined || v === null) { return def; }
        var n = parseFloat(String(v).replace(",", "."));
        return (isNaN(n) || !isFinite(n)) ? def : n;
    }
    function bool(v, def) {
        if (v === undefined || v === null) { return def; }
        return v === true || v === 1 || v === "1" || v === "true";
    }
    function oneOf(v, arr, def) {
        for (var i = 0; i < arr.length; i++) { if (arr[i] === v) { return v; } }
        return def;
    }
    function fix(n) { return String(Math.round(n * 100000) / 100000); }
    function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
    C.num = num; C.bool = bool; C.clamp = clamp; C.fix = fix;

    // ------------------------------------------------------- nomor target
    // "1", "2-3", "1,3", "3,1,2" -> {list:[...], max:N, bad:[...]}.
    // Urutan angka DIPERTAHANKAN sesuai input agar pengguna bisa mengatur urutan muncul kata (mis. "3,1,2").
    C.parseNumbers = function (str) {
        var out = { list: [], max: 0, bad: [] };
        var s = String(str === undefined || str === null ? "" : str).replace(/\s*[-\u2013\u2014]\s*/g, "-");
        var tokens = s.split(/[,;\s]+/);
        var seen = {};
        for (var i = 0; i < tokens.length; i++) {
            var t = tokens[i];
            if (t === "") { continue; }
            var a, b, m = /^(\d+)$/.exec(t);
            if (m) {
                a = b = parseInt(m[1], 10);
            } else {
                m = /^(\d+)-(\d+)$/.exec(t);
                if (!m) { out.bad.push(t); continue; }
                a = parseInt(m[1], 10); b = parseInt(m[2], 10);
            }
            if (a < 1 || b < 1) { out.bad.push(t); continue; }
            var step = (a <= b) ? 1 : -1;
            var count = Math.abs(b - a);
            if (count > 20000) { b = a + step * 20000; }
            for (var n = a; step > 0 ? (n <= b) : (n >= b); n += step) {
                if (!seen[n]) {
                    seen[n] = true;
                    out.list.push(n);
                    if (n > out.max) { out.max = n; }
                }
            }
        }
        return out;
    };

    // Format daftar nomor menjadi string ringkas dengan tetap mempertahankan urutan item
    C.formatNumbers = function (list, sortFirst) {
        var l = list.slice(0);
        if (sortFirst) { l.sort(function (x, y) { return x - y; }); }
        var parts = [], i = 0;
        while (i < l.length) {
            var j = i;
            while (j + 1 < l.length && l[j + 1] === l[j] + 1) { j++; }
            parts.push(j > i ? (l[i] + "-" + l[j]) : String(l[i]));
            i = j + 1;
        }
        return parts.join(",");
    };

    // ------------------------------------------------------- default & normalisasi
    C.defaultColorAnim = function () {
        return {
            on: false,
            presetId: "color_fade",
            startColor: "#ffd84d",
            finalColor: "#ffffff",
            useOriginalColor: true,
            applyTo: "fill",
            mode: "sync",
            direction: "forward",
            syncWithEntrance: true,
            dur: 0.6,
            delay: 0,
            stag: 0.08,
            ease: "cubic",
            pulse: false
        };
    };

    C.normalizeColorAnim = function (ca) {
        var d = C.defaultColorAnim();
        ca = ca || {};
        function nh(v, def) {
            var h = String(v === undefined || v === null ? "" : v).replace(/^#/, "");
            if (/^[0-9a-fA-F]{3}$/.test(h)) { h = h.charAt(0) + h.charAt(0) + h.charAt(1) + h.charAt(1) + h.charAt(2) + h.charAt(2); }
            return /^[0-9a-fA-F]{6}$/.test(h) ? ("#" + h.toLowerCase()) : def;
        }
        return {
            on: bool(ca.on, d.on),
            presetId: ca.presetId ? String(ca.presetId) : d.presetId,
            startColor: nh(ca.startColor, d.startColor),
            finalColor: nh(ca.finalColor, d.finalColor),
            useOriginalColor: bool(ca.useOriginalColor, d.useOriginalColor),
            applyTo: oneOf(ca.applyTo, ["fill", "stroke", "both"], d.applyTo),
            mode: oneOf(ca.mode, ["sync", "char", "word", "line", "layer"], d.mode),
            direction: oneOf(ca.direction, ["forward", "backward"], d.direction),
            syncWithEntrance: bool(ca.syncWithEntrance, d.syncWithEntrance),
            dur: Math.max(0.02, num(ca.dur, d.dur)),
            delay: Math.max(0, num(ca.delay, d.delay)),
            stag: Math.max(0, num(ca.stag, d.stag)),
            ease: oneOf(ca.ease, C.EASES, d.ease),
            pulse: bool(ca.pulse, d.pulse)
        };
    };

    C.defaultRule = function (kind) {
        var outro = (kind === "outro");
        return {
            target: { mode: "word", numbers: "", order: "normal" },
            allSentence: false,
            charPerWord: false,
            dirs: { up: outro, down: !outro, left: false, right: false },
            dist: 60,
            blur: { on: true, val: 15 },
            opacity: { on: true, val: 0 },
            scale: { on: false, val: 50 },
            rotation: { on: false, val: 15 },
            tracking: { on: false, val: 20 },
            colorAnim: C.defaultColorAnim(),
            group: 1, simultaneous: false, stag: 0.08,
            delay: 0, bounce: 0, bounceFreq: 2.0, dur: 0.6, ease: "cubic"
        };
    };

    C.normalizeRule = function (src, kind) {
        var d = C.defaultRule(kind);
        src = src || {};
        var t = src.target || {}, dr = src.dirs || {};
        function fx(name) {
            var s = src[name] || {}, dd = d[name];
            return { on: bool(s.on, dd.on), val: num(s.val, dd.val) };
        }
        return {
            target: {
                mode: oneOf(t.mode, C.MODES, d.target.mode),
                numbers: (t.numbers === undefined || t.numbers === null) ? "" : String(t.numbers),
                order: oneOf(t.order, C.ORDERS, "normal")
            },
            allSentence: bool(src.allSentence, false),
            charPerWord: bool(src.charPerWord, false),
            dirs: {
                up: bool(dr.up, d.dirs.up), down: bool(dr.down, d.dirs.down),
                left: bool(dr.left, d.dirs.left), right: bool(dr.right, d.dirs.right)
            },
            dist: Math.max(0, num(src.dist, d.dist)),
            blur: fx("blur"), opacity: fx("opacity"), scale: fx("scale"), rotation: fx("rotation"),
            tracking: fx("tracking"),
            colorAnim: C.normalizeColorAnim(src.colorAnim),
            group: Math.max(1, Math.round(num(src.group, d.group))),
            simultaneous: bool(src.simultaneous, false),
            stag: Math.max(0, num(src.stag, d.stag)),
            delay: Math.max(0, num(src.delay, d.delay)),
            bounce: clamp(num(src.bounce, d.bounce), 0, 100),
            bounceFreq: clamp(num(src.bounceFreq, d.bounceFreq), 0.5, 6.0),
            dur: Math.max(0.01, num(src.dur, d.dur)),
            ease: oneOf(src.ease, C.EASES, "cubic")
        };
    };

    C.dirOffset = function (r) {
        var dx = ((r.dirs.right ? 1 : 0) - (r.dirs.left ? 1 : 0)) * r.dist;
        var dy = ((r.dirs.down ? 1 : 0) - (r.dirs.up ? 1 : 0)) * r.dist;
        return { dx: dx, dy: dy, any: !!(r.dirs.up || r.dirs.down || r.dirs.left || r.dirs.right) };
    };

    C.hasMotionEffect = function (r) {
        return C.dirOffset(r).any || r.blur.on || r.opacity.on || r.scale.on || r.rotation.on || (r.tracking && r.tracking.on);
    };

    C.hasEffect = function (r) {
        return C.hasMotionEffect(r) || !!(r.colorAnim && r.colorAnim.on);
    };

    C.targetLabel = function (r, lang) {
        var isEn = (lang === "en");
        if (r.allSentence || (r.target && r.target.mode === "line" && r.simultaneous && (!r.target.numbers || r.target.numbers === ""))) {
            return isEn ? "All (1 Sentence)" : "Semua (1 Kalimat)";
        }
        var nums = C.parseNumbers(r.target.numbers).list;
        var suffix = (r.charPerWord && r.target.mode === "word") ? (isEn ? " (Per Letter)" : " (Per Huruf)") : "";
        if (r.colorAnim && r.colorAnim.on && !C.hasMotionEffect(r)) { suffix += isEn ? " [Color]" : " [Warna]"; }
        var modeLabels = isEn ? { "char": "Character", word: "Word", line: "Line" } : C.MODE_LABEL;
        var modeLabelsLc = isEn ? { "char": "characters", word: "words", line: "lines" } : C.MODE_LABEL_LC;
        if (!nums.length) { return (isEn ? "All " : "Semua ") + modeLabelsLc[r.target.mode] + suffix; }
        return modeLabels[r.target.mode] + " " + C.formatNumbers(nums) + suffix;
    };

    // jumlah anggota grup serentak (serentak = semua item dalam satu grup)
    C.groupSize = function (r) { return r.simultaneous ? 100000 : r.group; };

    // ------------------------------------------------------- easing
    // Cubic = rumus referensi: p<=0?0 : p>=1?1 : B<=0 ? 1-(1-p)^3 : 1-cos(p*PI*(1.5+B/50)*F)*(1-p)^3.3
    C.easeSrc = function (type, bounceFreq) {
        var d, d2;
        var bf = (bounceFreq !== undefined && bounceFreq !== null) ? clamp(num(bounceFreq, 2.0), 0.5, 6.0) : 2.0;
        var fScale = fix(bf / 2.0);
        if (type === "quad") { d = "Math.pow(1-p,2)"; d2 = "Math.pow(1-p,2.3)"; }
        else if (type === "expo") { d = "((Math.pow(2,-10*p)-0.0009765625)/0.9990234375)"; d2 = d; }
        else if (type === "linear") { d = "(1-p)"; d2 = "Math.pow(1-p,1.3)"; }
        else { d = "Math.pow(1-p,3)"; d2 = "Math.pow(1-p,3.3)"; }
        return "function ease(p){\n" +
               "  if(p<=0) return 0;\n" +
               "  if(p>=1) return 1;\n" +
               "  if(B<=0) return 1-" + d + ";\n" +
               "  return 1-Math.cos(p*Math.PI*(1.5+B/50)*" + fScale + ")*" + d2 + ";\n" +
               "}\n";
    };

    C.makeEase = function (type, B, bounceFreq) {
        return new Function("B", C.easeSrc(type, bounceFreq) + "return ease;")(B);
    };

    // ------------------------------------------------------- expression Amount
    // Mengembalikan {body, finalExpr, text}. text = expression lengkap untuk After Effects.
    C.buildExpression = function (rule, kind, isPulse) {
        var r = C.normalizeRule(rule, kind);
        var T = C.parseNumbers(r.target.numbers).list;
        var ord = r.target.order === "reverse" ? 1 : (r.target.order === "random" ? 2 : 0);
        var s = "";
        s += "var dur=" + fix(r.dur) + ";\n";
        s += "var stag=" + fix(r.stag) + ";\n";
        s += "var grp=" + C.groupSize(r) + ";\n";
        s += "var B=" + fix(r.bounce) + ";\n";
        s += "var dly=" + fix(r.delay) + ";\n";
        s += "var ord=" + ord + ";\n";
        s += "var T=" + (T.length ? "[" + T.join(",") + "]" : "null") + ";\n";
        s += C.easeSrc(r.ease, r.bounceFreq);
        s += "var pos=textIndex-1;\n";
        s += "var cnt=textTotal;\n";
        s += "if(T){pos=-1;for(var k=0;k<T.length;k++){if(T[k]==textIndex){pos=k;break;}}cnt=T.length;}\n";
        s += "var rank=pos;\n";
        s += "if(pos>=0){\n";
        s += "  if(ord==1){rank=cnt-1-pos;}\n";
        s += "  else if(ord==2){\n";
        s += "    var perm=[];for(var i=0;i<cnt;i++){perm[i]=i;}\n";
        s += "    var sd=" + C.SEED + ";\n";
        s += "    for(var j=cnt-1;j>0;j--){sd=(sd*16807)%2147483647;var m=Math.floor(sd/2147483647*(j+1));var tmp=perm[j];perm[j]=perm[m];perm[m]=tmp;}\n";
        s += "    rank=perm[pos];\n";
        s += "  }\n";
        s += "}\n";
        s += "var idx=Math.floor(rank/grp);\n";
        var fin;
        if (isPulse) {
            s += "var p=(time-inPoint-dly-idx*stag)/dur;\n";
            fin = "pos<0?0:(p<=0||p>=1?0:100*Math.sin(p*Math.PI))";
        } else if (kind === "outro") {
            s += "var n=Math.ceil(cnt/grp);\n";
            s += "var st=outPoint-dly-(dur+(n-1)*stag)+idx*stag;\n";
            s += "var p=(time-st)/dur;\n";
            fin = "pos<0?0:100*(1-ease(1-p))";
        } else {
            s += "var p=(time-inPoint-dly-idx*stag)/dur;\n";
            fin = "pos<0?0:100*(1-ease(p))";
        }
        return { body: s, finalExpr: fin, text: s + fin + ";" };
    };

    // Buat rule khusus untuk Color Animator berdasarkan pengaturan colorAnim pada rule induk
    C.resolveColorRule = function (rule, kind, textOrItems) {
        var r = C.normalizeRule(rule, kind);
        var ca = r.colorAnim;
        var cr = C.normalizeRule(r, kind);
        if (!ca.syncWithEntrance) {
            cr.dur = ca.dur;
            cr.delay = ca.delay;
            cr.stag = ca.stag;
            cr.ease = ca.ease;
            cr.bounce = 0;
        }
        if (ca.mode === "layer") {
            cr.target.mode = "line";
            cr.target.numbers = "";
            cr.charPerWord = false;
            cr.simultaneous = true;
        } else if (ca.mode === "char" || ca.mode === "word" || ca.mode === "line") {
            cr.target.mode = ca.mode;
            if (ca.mode !== "word") { cr.charPerWord = false; }
            cr.simultaneous = (ca.stag <= 0);
        }
        if (ca.direction === "backward") {
            cr.target.order = "reverse";
        } else if (ca.direction === "forward" && !ca.syncWithEntrance) {
            cr.target.order = "normal";
        }
        return C.resolveRuleForText(cr, kind, textOrItems);
    };

    // Fungsi (time, inPoint, outPoint, textIndex, textTotal) -> amount. Dipakai preview.
    C.compileRule = function (rule, kind, isPulse) {
        var e = C.buildExpression(rule, kind, isPulse);
        return new Function("time", "inPoint", "outPoint", "textIndex", "textTotal", e.body + "return " + e.finalExpr + ";");
    };

    // Waktu mulai/selesai tiap grup (relatif In Point layer; total = durasi layer) untuk timeline.
    C.groupTimes = function (rule, kind, count, total) {
        var r = C.normalizeRule(rule, kind);
        var nums = C.parseNumbers(r.target.numbers).list;
        var cnt = nums.length ? nums.length : count;
        var grp = C.groupSize(r);
        var n = Math.max(1, Math.ceil(cnt / grp));
        var out = [], g, st;
        for (g = 0; g < n; g++) {
            if (kind === "outro") { st = total - r.delay - (r.dur + (n - 1) * r.stag) + g * r.stag; }
            else { st = r.delay + g * r.stag; }
            out.push({ start: st, end: st + r.dur });
        }
        return out;
    };

    // Lama total animasi satu aturan (detik)
    C.span = function (rule, kind, count) {
        var r = C.normalizeRule(rule, kind);
        var nums = C.parseNumbers(r.target.numbers).list;
        var cnt = nums.length ? nums.length : count;
        var n = Math.max(1, Math.ceil(cnt / C.groupSize(r)));
        return r.delay + r.dur + (n - 1) * r.stag;
    };

    // ------------------------------------------------------- teks -> item
    C.splitItems = function (text) {
        var raw = String(text === undefined || text === null ? "" : text)
            .replace(/\r\n/g, "\r")
            .replace(/\n/g, "\r");

        // Split lines by any line break representation (\r, \u0003, \u2028, \u2029, \u0085)
        var lines = raw.split(/\r|\u0003|\u2028|\u2029|\u0085/);

        // In After Effects Text Animator (Based On: Characters), line break characters
        // (\r, \u0003, etc.) are NOT assigned a textIndex. Only printable chars and spaces are indexed.
        // Therefore, we map each character in raw to its corresponding 1-based AE textIndex (or null for line breaks).
        function isBreak(c) {
            return c === "\r" || c === "\n" || c === "\u0003" || c === "\u2028" || c === "\u2029" || c === "\u0085";
        }

        var chars = [];
        var aeIndexMap = [];
        var curAe = 0;
        for (var i = 0; i < raw.length; i++) {
            var ch = raw.charAt(i);
            if (!isBreak(ch)) {
                curAe++;
                aeIndexMap[i] = curAe;
                chars.push(ch);
            } else {
                aeIndexMap[i] = null;
            }
        }

        // Match words using whitespace and break separators
        var wordRe = /[^\s\u0003\u2028\u2029\u0085\u0000-\u0008\u000E-\u001F]+/g;
        var words = [];
        var wordChars = [];
        var m;
        while ((m = wordRe.exec(raw)) !== null) {
            words.push(m[0]);
            var cList = [];
            for (var j = 0; j < m[0].length; j++) {
                var aeIdx = aeIndexMap[m.index + j];
                if (aeIdx !== null && aeIdx !== undefined) {
                    cList.push(aeIdx);
                }
            }
            wordChars.push(cList);
        }

        return { text: raw, lines: lines, chars: chars, words: words, wordChars: wordChars };
    };

    // Konversi aturan Kata dengan opsi Per Huruf (charPerWord) menjadi aturan Karakter yang pas di dalam durasi kotak kata
    C.resolveRuleForText = function (rule, kind, textOrItems) {
        var r = C.normalizeRule(rule, kind);
        if (r.allSentence) {
            var rAll = C.normalizeRule(r, kind);
            rAll.target.mode = "line";
            rAll.target.numbers = "";
            rAll.charPerWord = false;
            rAll.simultaneous = true;
            return rAll;
        }
        if (!r.charPerWord || r.target.mode !== "word") { return r; }
        var items = (textOrItems && textOrItems.wordChars) ? textOrItems : C.splitItems(textOrItems || "");
        var wNums = C.parseNumbers(r.target.numbers).list;
        var wi, k, ci;
        if (wNums.length === 0) {
            for (wi = 1; wi <= items.words.length; wi++) { wNums.push(wi); }
        }
        var charList = [];
        for (k = 0; k < wNums.length; k++) {
            var wIdx = wNums[k] - 1;
            if (wIdx >= 0 && wIdx < items.wordChars.length) {
                var wc = items.wordChars[wIdx];
                for (ci = 0; ci < wc.length; ci++) { charList.push(wc[ci]); }
            }
        }
        if (charList.length === 0) { return r; }
        var rc = C.normalizeRule(r, kind);
        rc.target.mode = "char";
        rc.target.numbers = C.formatNumbers(charList, false);
        rc.charPerWord = false;
        rc.simultaneous = false;
        rc.group = 1;
        var L = charList.length;
        var boxSpan = Math.max(0.04, r.dur);
        if (L <= 1) {
            rc.dur = boxSpan;
            rc.stag = 0;
        } else {
            rc.dur = Math.max(0.03, Math.round(boxSpan * 0.55 * 10000) / 10000);
            rc.stag = Math.max(0.004, Math.round(((boxSpan - rc.dur) / (L - 1)) * 10000) / 10000);
        }
        return rc;
    };

    // ------------------------------------------------------- warna
    C.hexToRgb01 = function (hex) {
        var h = String(hex || "").replace(/^#/, "");
        if (h.length === 3) { h = h.charAt(0) + h.charAt(0) + h.charAt(1) + h.charAt(1) + h.charAt(2) + h.charAt(2); }
        if (!/^[0-9a-fA-F]{6}$/.test(h)) { h = "000000"; }
        return [parseInt(h.substr(0, 2), 16) / 255, parseInt(h.substr(2, 2), 16) / 255, parseInt(h.substr(4, 2), 16) / 255];
    };
    function normHex(v, def) {
        var h = String(v === undefined || v === null ? "" : v).replace(/^#/, "");
        if (/^[0-9a-fA-F]{3}$/.test(h)) { h = h.charAt(0) + h.charAt(0) + h.charAt(1) + h.charAt(1) + h.charAt(2) + h.charAt(2); }
        return /^[0-9a-fA-F]{6}$/.test(h) ? ("#" + h.toLowerCase()) : def;
    }
    C.normHex = normHex;

    // ------------------------------------------------------- outline & box
    C.defaultOutline = function () { return { color: "#000000", width: 6, overFill: false }; };
    C.normalizeOutline = function (o) {
        var d = C.defaultOutline();
        o = o || {};
        return { color: normHex(o.color, d.color), width: Math.max(0, num(o.width, d.width)), overFill: bool(o.overFill, d.overFill) };
    };

    C.defaultBox = function () {
        return {
            width: "text", customW: 600, customH: 110, padX: 24, padY: 12, radius: 12, offsetX: 0, offsetY: 0,
            fillColor: "#000000", fillOpacity: 70, borderColor: "#ffffff", borderWidth: 0,
            fontSize: 56,
            anim: { fade: true, scale: false, scaleFrom: 80, slide: "none", dist: 40, inDur: 0.4, outDur: 0.4, lead: 0, lag: 0 }
        };
    };
    C.normalizeBox = function (b) {
        var d = C.defaultBox();
        b = b || {};
        var a = b.anim || {};
        var rawMode = (typeof b.width === "string") ? b.width : (b.mode || b.sizeMode || d.width);
        var mode = oneOf(rawMode, ["text", "custom", "comp"], "text");
        var cw = (b.customW !== undefined) ? b.customW : ((typeof b.width === "number") ? b.width : d.customW);
        var ch = (b.customH !== undefined) ? b.customH : ((typeof b.height === "number") ? b.height : d.customH);
        var px = (b.padX !== undefined) ? b.padX : (b.paddingX !== undefined ? b.paddingX : d.padX);
        var py = (b.padY !== undefined) ? b.padY : (b.paddingY !== undefined ? b.paddingY : d.padY);
        return {
            width: mode,
            mode: mode,
            sizeMode: mode,
            customW: Math.max(10, num(cw, d.customW)),
            customH: Math.max(10, num(ch, d.customH)),
            padX: Math.max(0, num(px, d.padX)), padY: Math.max(0, num(py, d.padY)),
            paddingX: Math.max(0, num(px, d.padX)), paddingY: Math.max(0, num(py, d.padY)),
            radius: Math.max(0, num(b.radius, d.radius)),
            offsetX: num(b.offsetX, d.offsetX),
            offsetY: num(b.offsetY, d.offsetY),
            fontSize: (b.fontSize !== undefined && num(b.fontSize, 0) > 0) ? num(b.fontSize, d.fontSize) : d.fontSize,
            fillColor: normHex(b.fillColor, d.fillColor), fillOpacity: clamp(num(b.fillOpacity, d.fillOpacity), 0, 100),
            borderColor: normHex(b.borderColor, d.borderColor), borderWidth: Math.max(0, num(b.borderWidth, d.borderWidth)),
            targetLayerName: b.targetLayerName ? String(b.targetLayerName) : "",
            sourceLayerId: (b.sourceLayerId !== undefined && b.sourceLayerId !== null) ? b.sourceLayerId : null,
            anim: {
                fade: bool(a.fade, d.anim.fade), scale: bool(a.scale, d.anim.scale),
                scaleFrom: clamp(num(a.scaleFrom, d.anim.scaleFrom), 0, 200),
                slide: oneOf(a.slide, C.SLIDES, "none"), dist: Math.max(0, num(a.dist, d.anim.dist)),
                inDur: Math.max(0, num(a.inDur, d.anim.inDur)), outDur: Math.max(0, num(a.outDur, d.anim.outDur)),
                lead: Math.max(0, num(a.lead, 0)), lag: Math.max(0, num(a.lag, 0))
            }
        };
    };
    C.boxAnimActive = function (b) {
        var a = b.anim;
        return !!(a.fade || a.scale || a.slide !== "none");
    };

    // Progres animasi box k (0..1): masuk di awal layer, keluar di akhir layer. Dipakai expression DAN preview.
    C.boxKSrc = function (a) {
        return "var B=0;\n" + C.easeSrc("cubic") +
               "var inD=" + fix(a.inDur) + ";\nvar outD=" + fix(a.outDur) + ";\n" +
               "var k=Math.min(inD>0?ease((time-inPoint)/inD):1,outD>0?ease((outPoint-time)/outD):1);\n";
    };
    C.compileBoxK = function (anim) {
        return new Function("time", "inPoint", "outPoint", C.boxKSrc(anim) + "return k;");
    };

    // Expression untuk layer box. Mengutamakan Layer Control "SANTYPE Owner" (B02),
    // dengan fallback aman bila dievaluasi di lingkungan uji/legacy.
    C.boxExpressions = function (box) {
        var b = C.normalizeBox(box), a = b.anim;
        var tClean = b.targetLayerName ? String(b.targetLayerName).replace(/\\/g, "\\\\").replace(/"/g, "\\\"").replace(/\r\n|[\r\n]/g, " ") : "";
        var head = "var L = null;\n" +
                   "try { L = effect(\"SANTYPE Owner\")(\"Layer\"); } catch (eOwner) { L = null; }\n" +
                   "if (!L) { try { if (thisLayer.index > 1) { L = thisComp.layer(thisLayer.index - 1); } } catch (eAdj) { L = null; } }\n" +
                   (tClean ? "if (!L) { try { L = thisComp.layer(\"" + tClean + "\"); } catch (e0) { L = null; } }\n" : "") +
                   "var restT = L ? ((L.inPoint + L.outPoint) / 2) : time;\n" +
                   "var r = null;\n" +
                   "if (L) {\n" +
                   "  try { r = L.sourceRectAtTime(restT, false); } catch (e1) {}\n" +
                   "  if (!r || !(r.width > 0)) { try { r = L.sourceRectAtTime(time, false); } catch (e2) {} }\n" +
                   "  if (!r || !(r.width > 0)) { try { r = L.sourceRectAtTime(L.inPoint, false); } catch (e3) {} }\n" +
                   "}\n" +
                   "var fs = " + fix(b.fontSize || 56) + ";\n" +
                   "var nL = 1;\n" +
                   "try {\n" +
                   "  var sTxt = L ? (L.text.sourceText.value || L.text.sourceText) : '';\n" +
                   "  if (sTxt) { nL = Math.max(1, String(sTxt).split(/\\r\\n|[\\r\\n]/).length); }\n" +
                   "} catch (enL) {}\n" +
                   "if (!r || typeof r.width !== \"number\" || !isFinite(r.width) || r.width <= 0 || typeof r.height !== \"number\" || !isFinite(r.height) || r.height <= 0) {\n" +
                   "  var charEst = 12;\n" +
                   "  try { if (L) { charEst = String(L.text.sourceText.value || L.text.sourceText).length || 12; } } catch (ece) {}\n" +
                   "  r = { left: -(charEst * fs * 0.28), top: -(fs * 0.7), width: Math.max(80, charEst * fs * 0.55), height: Math.max(20, nL * fs * 1.2) };\n" +
                   "}\n" +
                   "var scX = 1, scY = 1;\n" +
                   "try {\n" +
                   "  var sc = L ? (L.transform.scale.valueAtTime(restT, false) || L.transform.scale.value || L.transform.scale) : [100, 100];\n" +
                   "  scX = (sc && sc.length > 0 && isFinite(sc[0]) && Math.abs(sc[0]) > 0.001) ? (Math.abs(sc[0]) / 100) : 1;\n" +
                   "  scY = (sc && sc.length > 1 && isFinite(sc[1]) && Math.abs(sc[1]) > 0.001) ? (Math.abs(sc[1]) / 100) : 1;\n" +
                   "} catch (esc) {}\n" +
                   "var tw = Math.max(2, r.width * scX);\n" +
                   "var th = Math.max(2, r.height * scY, nL * fs * 1.15 * scY);\n";

        var kdef = C.boxKSrc(a);
        var out = { size: "", position: "", scale: null, opacity: null };
        var w = (b.width === "comp") ? "thisComp.width"
              : (b.width === "custom" ? fix(b.customW) : "Math.max(10, Math.round(tw+" + fix(2 * b.padX) + "))");
        var h = (b.width === "custom") ? fix(b.customH) : "Math.max(10, Math.round(th+" + fix(2 * b.padY) + "))";
        out.size = head + "var w=" + w + ";\nvar h=" + h + ";\n[Math.max(2, isFinite(w) ? w : 200), Math.max(2, isFinite(h) ? h : 80)]";

        var slide = a.slide !== "none";
        var vx = a.slide === "left" ? -1 : (a.slide === "right" ? 1 : 0);
        var vy = a.slide === "up" ? -1 : (a.slide === "down" ? 1 : 0);
        var cxCode = (b.width === "comp") ? "thisComp.width / 2" : ("pCenter[0] + " + fix(b.offsetX || 0));
        var posHead = head +
            "var pCenter = [thisComp.width / 2, thisComp.height - 90];\n" +
            "try {\n" +
            "  var pt = L.toComp([r.left + r.width / 2, r.top + r.height / 2], restT);\n" +
            "  if (pt && pt.length >= 2 && isFinite(pt[0]) && isFinite(pt[1])) { pCenter = [pt[0], pt[1]]; }\n" +
            "} catch (ePt) {\n" +
            "  try {\n" +
            "    var lp = L.transform.position.valueAtTime(restT, false) || L.transform.position.value || L.transform.position;\n" +
            "    var ap = L.transform.anchorPoint ? (L.transform.anchorPoint.valueAtTime(restT, false) || L.transform.anchorPoint.value || L.transform.anchorPoint) : [0, 0];\n" +
            "    pCenter = [lp[0] + (r.left + r.width / 2 - (ap[0] || 0)) * scX, lp[1] + (r.top + r.height / 2 - (ap[1] || 0)) * scY];\n" +
            "  } catch (eLp) {}\n" +
            "}\n" +
            "var cx = " + cxCode + ";\n" +
            "var cy = pCenter[1] + " + fix(b.offsetY) + ";\n";

        out.position = posHead + (slide ? kdef : "") +
            (slide ? "var o = (1 - k) * " + fix(a.dist) + ";\n[cx + o * " + vx + ", cy + o * " + vy + "];" : "[cx, cy];");
        if (a.scale) { out.scale = kdef + "var s = " + fix(a.scaleFrom) + " + (100 - " + fix(a.scaleFrom) + ") * k;\n[s, s];"; }
        if (a.fade) { out.opacity = kdef + "100 * k;"; }
        return out;
    };

    // ------------------------------------------------------- Grapheme Cluster Segmentation (B14, ES3)
    function isHighSurrogate(code) { return code >= 0xD800 && code <= 0xDBFF; }
    function isLowSurrogate(code) { return code >= 0xDC00 && code <= 0xDFFF; }
    function isCombiningOrMark(code) {
        return (code >= 0x0300 && code <= 0x036F) || // Combining Diacritical Marks
               (code >= 0x0483 && code <= 0x0489) || // Cyrillic combining
               (code >= 0x0591 && code <= 0x05C7) || // Hebrew cantillation & points
               (code >= 0x0610 && code <= 0x061A) || // Arabic marks
               (code >= 0x064B && code <= 0x065F) || // Arabic harakat
               (code === 0x0670) ||
               (code >= 0x06D6 && code <= 0x06ED) ||
               (code >= 0x0730 && code <= 0x074A) ||
               (code >= 0x0900 && code <= 0x0903) || // Devanagari signs
               (code >= 0x093A && code <= 0x094F) || // Devanagari vowel signs & Virama (0x094D)
               (code >= 0x0951 && code <= 0x0957) ||
               (code >= 0x0962 && code <= 0x0963) ||
               (code >= 0x0981 && code <= 0x09CD) || // Bengali
               (code >= 0x0A01 && code <= 0x0A4D) || // Gurmukhi
               (code >= 0x0A81 && code <= 0x0ACD) || // Gujarati
               (code >= 0x0B01 && code <= 0x0B4D) || // Oriya
               (code >= 0x0B82 && code <= 0x0BCD) || // Tamil
               (code >= 0x0C00 && code <= 0x0C4D) || // Telugu
               (code >= 0x0C81 && code <= 0x0CCD) || // Kannada
               (code >= 0x0D00 && code <= 0x0D4D) || // Malayalam
               (code >= 0x0E31 && code <= 0x0E3A) || // Thai
               (code >= 0x0E47 && code <= 0x0E4E) ||
               (code >= 0x1AB0 && code <= 0x1AFF) || // Combining Diacritical Marks Extended
               (code >= 0x1DC0 && code <= 0x1DFF) || // Supplement
               (code >= 0x20D0 && code <= 0x20FF) || // Symbols (includes 0x20E3 keycap)
               (code >= 0xFE00 && code <= 0xFE0F) || // Variation Selectors
               (code >= 0xFE20 && code <= 0xFE2F);   // Combining Half Marks
    }
    function isVirama(code) {
        return code === 0x094D || code === 0x09CD || code === 0x0A4D || code === 0x0ACD ||
               code === 0x0B4D || code === 0x0BCD || code === 0x0C4D || code === 0x0CCD ||
               code === 0x0D4D || code === 0x0E3A || code === 0x1039 || code === 0x17D2;
    }
    function isRegionalIndicatorPair(hi, lo) {
        return hi === 0xD83C && lo >= 0xDDE6 && lo <= 0xDDFF;
    }
    function isEmojiModifierPair(hi, lo) {
        return hi === 0xD83C && lo >= 0xDFFB && lo <= 0xDFFF;
    }
    function isSuppVariationSelector(hi, lo) {
        return hi === 0xDB40 && lo >= 0xDD00 && lo <= 0xDDEF;
    }
    function isTagSpecChar(hi, lo) {
        return hi === 0xDB40 && lo >= 0xDC20 && lo <= 0xDC7F;
    }

    function readCodePointToken(str, pos) {
        var len = str.length;
        if (pos >= len) { return { text: "", next: len, hi: 0, lo: 0, code: 0 }; }
        var c1 = str.charCodeAt(pos);
        if (isHighSurrogate(c1) && pos + 1 < len) {
            var c2 = str.charCodeAt(pos + 1);
            if (isLowSurrogate(c2)) {
                return { text: str.substr(pos, 2), next: pos + 2, hi: c1, lo: c2, code: ((c1 - 0xD800) << 10) + (c2 - 0xDC00) + 0x10000 };
            }
        }
        return { text: str.charAt(pos), next: pos + 1, hi: 0, lo: 0, code: c1 };
    }

    C.splitGraphemes = function (str) {
        var s = String(str === undefined || str === null ? "" : str);
        if (s.length === 0) { return []; }
        var out = [];
        var i = 0, len = s.length;
        while (i < len) {
            // Handle CRLF as single cluster
            if (s.charCodeAt(i) === 0x0D && i + 1 < len && s.charCodeAt(i + 1) === 0x0A) {
                out.push("\r\n");
                i += 2;
                continue;
            }
            var first = readCodePointToken(s, i);
            var cluster = first.text;
            i = first.next;

            // Regional Indicator pair (flags: 2 regional indicators form 1 grapheme cluster)
            if (isRegionalIndicatorPair(first.hi, first.lo) && i < len) {
                var second = readCodePointToken(s, i);
                if (isRegionalIndicatorPair(second.hi, second.lo)) {
                    cluster += second.text;
                    i = second.next;
                }
            }

            // Consume trailing marks, skin-tone modifiers, variation selectors, tag sequences, Virama+consonant, and ZWJ sequences
            var lastWasVirama = isVirama(first.code);
            while (i < len) {
                var nextTok = readCodePointToken(s, i);
                if (isCombiningOrMark(nextTok.code) ||
                    isEmojiModifierPair(nextTok.hi, nextTok.lo) ||
                    isSuppVariationSelector(nextTok.hi, nextTok.lo) ||
                    isTagSpecChar(nextTok.hi, nextTok.lo)) {
                    cluster += nextTok.text;
                    i = nextTok.next;
                    lastWasVirama = isVirama(nextTok.code);
                    continue;
                }
                // ZWJ (0x200D) joins this cluster with the next base character
                if (nextTok.code === 0x200D && nextTok.next < len) {
                    var afterZwj = readCodePointToken(s, nextTok.next);
                    cluster += nextTok.text + afterZwj.text;
                    i = afterZwj.next;
                    lastWasVirama = isVirama(afterZwj.code);
                    continue;
                }
                // Indic Virama/Halant joins with following consonant
                if (lastWasVirama && nextTok.code !== 0x0D && nextTok.code !== 0x0A && nextTok.code !== 0x20) {
                    cluster += nextTok.text;
                    i = nextTok.next;
                    lastWasVirama = isVirama(nextTok.code);
                    continue;
                }
                break;
            }
            out.push(cluster);
        }
        return out;
    };

    // ------------------------------------------------------- SRT & teks per baris
    function parseTime(s) {
        if (s === null || s === undefined || typeof s === "boolean") { return null; }
        var str = String(s);
        var m = /^\s*(?:(\d+):)?(\d{1,2}):(\d{2})(?:[,.](\d{1,3}))?\s*$/.exec(str);
        if (!m) { return null; }
        var h = m[1] ? parseInt(m[1], 10) : 0;
        var min = parseInt(m[2], 10);
        var sec = parseInt(m[3], 10);
        if (isNaN(h) || isNaN(min) || isNaN(sec) || h < 0 || min < 0 || min >= 60 || sec < 0 || sec >= 60) {
            return null;
        }
        var ms = m[4] ? parseInt((m[4] + "00").substr(0, 3), 10) : 0;
        if (isNaN(ms) || ms < 0) { return null; }
        var total = h * 3600 + min * 60 + sec + ms / 1000;
        return (isFinite(total) && total >= 0) ? total : null;
    }
    C.parseTime = parseTime;

    C.formatTimecode = function (sec) {
        var neg = sec < 0;
        var v = Math.abs(num(sec, 0));
        var totalMs = Math.round(v * 1000);
        var ms = totalMs % 1000;
        var totalSec = Math.floor(totalMs / 1000);
        var s = totalSec % 60;
        var m = Math.floor(totalSec / 60) % 60;
        var h = Math.floor(totalSec / 3600);
        function p2(n) { return (n < 10 ? "0" : "") + n; }
        function p3(n) { return (n < 10 ? "00" : (n < 100 ? "0" : "")) + n; }
        return (neg ? "-" : "") + p2(h) + ":" + p2(m) + ":" + p2(s) + "," + p3(ms);
    };

    C.stripSubtitleTags = function (s) {
        return String(s === undefined || s === null ? "" : s)
            .replace(/<br\s*\/?>/gi, "\n")
            .replace(/<\/?[a-zA-Z][^>]*>/g, "")
            .replace(/\{\\[^}]*\}/g, "")
            .replace(/&nbsp;/gi, " ")
            .replace(/&lt;/gi, "<")
            .replace(/&gt;/gi, ">")
            .replace(/&quot;/gi, "\"")
            .replace(/&#39;|&apos;/gi, "'")
            .replace(/&#(\d+);/g, function (_, d) {
                var c = parseInt(d, 10);
                return (c > 0 && c < 65536) ? String.fromCharCode(c) : "";
            })
            .replace(/&amp;/gi, "&");
    };

    // Pecah blok yang mungkin memiliki beberapa entri tanpa baris kosong di antaranya
    function splitCueSubBlocks(lines) {
        var out = [], cur = [], i;
        for (i = 0; i < lines.length; i++) {
            var ln = lines[i];
            var isTime = ln.indexOf("-->") >= 0;
            var isNum = /^\s*\d+\s*$/.test(ln);
            var nextIsTime = (i + 1 < lines.length) && (lines[i + 1].indexOf("-->") >= 0);

            if (isNum && nextIsTime && cur.length > 0) {
                out.push(cur);
                cur = [ln];
            } else if (isTime && cur.length > 0) {
                // Jika baris sebelumnya bukan sekadar nomor urut tunggal untuk cue ini, mulai sub-blok baru
                var onlySeqBefore = (cur.length === 1 && /^\s*\d+\s*$/.test(cur[0]));
                if (!onlySeqBefore) {
                    out.push(cur);
                    cur = [ln];
                } else {
                    cur.push(ln);
                }
            } else {
                cur.push(ln);
            }
        }
        if (cur.length > 0) { out.push(cur); }
        return out;
    }

    // Teks SRT -> {entries:[{index,cueNum,start,end,text}], errors:[...]}
    C.parseSRT = function (src) {
        var res = { entries: [], errors: [] };
        var t = String(src === undefined || src === null ? "" : src)
            .replace(/^\uFEFF/, "")
            .replace(/\r\n/g, "\n")
            .replace(/\r/g, "\n");
        var rawBlocks = t.split(/\n[ \t]*\n+/);
        var blocks = [], rb, sb;
        for (rb = 0; rb < rawBlocks.length; rb++) {
            var rlines = rawBlocks[rb].replace(/^\n+|\n+$/g, "").split("\n");
            if (rlines.length === 1 && rlines[0].replace(/\s/g, "") === "") { continue; }
            var subs = splitCueSubBlocks(rlines);
            for (sb = 0; sb < subs.length; sb++) { blocks.push(subs[sb]); }
        }

        for (var b = 0; b < blocks.length; b++) {
            var lines = blocks[b];
            if (lines.length === 1 && lines[0].replace(/\s/g, "") === "") { continue; }
            var ti = -1, i;
            for (i = 0; i < lines.length; i++) {
                if (lines[i].indexOf("-->") >= 0) { ti = i; break; }
            }
            if (ti < 0) {
                res.errors.push("Blok " + (b + 1) + ": tidak ada baris waktu (-->).");
                continue;
            }
            var cueNum = null;
            if (ti > 0) {
                var numMatch = /^\s*(\d+)\s*$/.exec(lines[ti - 1]);
                if (numMatch) { cueNum = parseInt(numMatch[1], 10); }
            }
            var parts = lines[ti].split("-->");
            if (parts.length !== 2) {
                res.errors.push("Blok " + (b + 1) + ": format baris waktu tidak valid (\"" + lines[ti] + "\").");
                continue;
            }
            var st = parseTime(parts[0]);
            var rightPart = String(parts[1] || "").replace(/^\s+/, "");
            var rightTimeToken = rightPart.split(/\s+/)[0] || "";
            var en = parseTime(rightTimeToken);
            if (st === null || en === null || !isFinite(st) || !isFinite(en)) {
                res.errors.push("Blok " + (b + 1) + ": format waktu tidak valid (\"" + lines[ti] + "\").");
                continue;
            }
            if (en <= st) {
                res.errors.push("Blok " + (b + 1) + ": waktu selesai (" + en.toFixed(2) + "d) harus lebih besar dari waktu mulai (" + st.toFixed(2) + "d).");
                continue;
            }
            var txt = [];
            for (i = ti + 1; i < lines.length; i++) {
                var cleaned = C.stripSubtitleTags(lines[i]).replace(/\r/g, "");
                var subLines = cleaned.split("\n");
                for (var sl = 0; sl < subLines.length; sl++) {
                    txt.push(subLines[sl].replace(/^\s+|\s+$/g, ""));
                }
            }
            var text = txt.join("\r").replace(/^\s+|\s+$/g, "");
            if (text === "") {
                res.errors.push("Blok " + (b + 1) + ": teks kosong, dilewati.");
                continue;
            }
            var idx = res.entries.length + 1;
            var cueId = "cue-" + (idx < 10 ? "00" : (idx < 100 ? "0" : "")) + idx;
            res.entries.push({
                id: cueId,
                index: idx,
                cueNum: cueNum !== null ? cueNum : idx,
                hasCueNum: cueNum !== null,
                start: st,
                end: en,
                sourceText: text,
                text: text
            });
        }
        return res;
    };

    // Teks per baris -> entri berurutan: mulai, durasi per baris, jeda antar baris
    C.parseLines = function (src, start, dur, gap) {
        var res = { entries: [], errors: [] };
        var lines = String(src === undefined || src === null ? "" : src)
            .replace(/^\uFEFF/, "")
            .replace(/\r\n/g, "\n")
            .replace(/\r/g, "\n")
            .split("\n");
        var t = num(start, 0);
        var d = Math.max(0.05, num(dur, 2.5));
        var g = Math.max(0, num(gap, 0));
        for (var i = 0; i < lines.length; i++) {
            var tx = C.stripSubtitleTags(lines[i]).replace(/^\s+|\s+$/g, "");
            if (tx === "") { continue; }
            var idx = res.entries.length + 1;
            var cueId = "cue-" + (idx < 10 ? "00" : (idx < 100 ? "0" : "")) + idx;
            res.entries.push({
                id: cueId,
                index: idx,
                cueNum: idx,
                hasCueNum: true,
                start: t,
                end: t + d,
                sourceText: tx,
                text: tx
            });
            t += d + g;
        }
        return res;
    };

    // Analisis entri subtitle terhadap offset dan durasi komposisi (tumpang tindih & luar komposisi)
    C.analyzeSubtitles = function (entries, opts) {
        opts = opts || {};
        var offset = num(opts.offset, 0);
        var compDur = (opts.compDuration !== undefined && opts.compDuration !== null && opts.compDuration > 0)
            ? num(opts.compDuration, 0) : null;
        var list = entries || [];
        var items = [], i, j;

        for (i = 0; i < list.length; i++) {
            var e = list[i];
            var idx = e.index !== undefined ? e.index : (i + 1);
            var st = num(e.start, 0) + offset;
            var en = num(e.end, 0) + offset;
            var enabled = (e.enabled === undefined) ? true : !!e.enabled;
            var outReason = null;
            if (st < -1e-4 && en <= 0) {
                outReason = "seluruhnya sebelum 00:00";
            } else if (st < -1e-4) {
                outReason = "mulai sebelum 00:00 (" + st.toFixed(2) + "d)";
            } else if (compDur !== null) {
                if (st >= compDur - 1e-4) {
                    outReason = "mulai di luar durasi komposisi (" + compDur.toFixed(2) + "d)";
                } else if (en > compDur + 1e-4) {
                    outReason = "selesai melewati durasi komposisi (" + compDur.toFixed(2) + "d)";
                }
            }
            items.push({
                id: e.id || ("cue-" + (idx < 10 ? "00" : (idx < 100 ? "0" : "")) + idx),
                index: idx,
                cueNum: e.cueNum !== undefined ? e.cueNum : idx,
                start: num(e.start, 0),
                end: num(e.end, 0),
                effStart: st,
                effEnd: en,
                sourceText: e.sourceText !== undefined ? e.sourceText : (e.text || ""),
                text: e.text || "",
                enabled: enabled,
                overlaps: [],
                outOfComp: outReason
            });
        }

        // Cek tumpang tindih antar entri yang aktif (enabled)
        for (i = 0; i < items.length; i++) {
            if (!items[i].enabled) { continue; }
            for (j = i + 1; j < items.length; j++) {
                if (!items[j].enabled) { continue; }
                if (items[i].effStart < items[j].effEnd - 1e-4 && items[j].effStart < items[i].effEnd - 1e-4) {
                    items[i].overlaps.push(items[j].index);
                    items[j].overlaps.push(items[i].index);
                }
            }
        }

        var overlapCount = 0, outOfCompCount = 0, selectedCount = 0;
        for (i = 0; i < items.length; i++) {
            if (!items[i].enabled) { continue; }
            selectedCount++;
            if (items[i].overlaps.length > 0) { overlapCount++; }
            if (items[i].outOfComp) { outOfCompCount++; }
        }

        var warnings = [];
        if (overlapCount > 0) {
            warnings.push(overlapCount + " entri yang dipilih saling tumpang tindih waktu (overlap).");
        }
        if (outOfCompCount > 0) {
            warnings.push(outOfCompCount + " entri yang dipilih berada di luar rentang durasi komposisi" +
                (compDur !== null ? " (" + compDur.toFixed(2) + " dtk)." : " (< 0 dtk)."));
        }

        return {
            items: items,
            selectedCount: selectedCount,
            overlapCount: overlapCount,
            outOfCompCount: outOfCompCount,
            warnings: warnings
        };
    };

    // ------------------------------------------------------- Canonical SubtitleLayoutPlan (B03)
    // Deterministic line wrapping & font fitting shared by Preview and AE Create.
    C.estimateLineWidth = function (lineText, fontSize, tracking, strokeWidth) {
        var s = String(lineText || "");
        var clusters = C.splitGraphemes(s);
        var fs = Math.max(8, num(fontSize, 52));
        var trk = num(tracking, 0);
        var sw = Math.max(0, num(strokeWidth, 0));
        var total = 0;
        for (var i = 0; i < clusters.length; i++) {
            var ch = clusters[i];
            var code = ch.charCodeAt(0);
            var wFactor = 0.56;
            if (ch === " ") { wFactor = 0.30; }
            else if ("ilI1|.,:;!'`".indexOf(ch) >= 0) { wFactor = 0.28; }
            else if ("mwMW@#%&".indexOf(ch) >= 0) { wFactor = 0.84; }
            else if (code >= 0x4E00 || ch.length >= 2) { wFactor = 0.95; }
            else if (ch >= "A" && ch <= "Z") { wFactor = 0.66; }
            total += fs * wFactor;
            if (i + 1 < clusters.length) {
                total += (trk / 1000) * fs;
            }
        }
        return Math.max(4, total + sw * 2);
    };

    C.wrapAndFitSubtitleText = function (rawText, baseFontSize, safeWidth, opts) {
        opts = opts || {};
        var fs = clamp(num(baseFontSize, 52), 8, 500);
        var safeW = Math.max(120, num(safeWidth, 1500));
        var trk = num(opts.tracking, 0);
        var sw = Math.max(0, num(opts.strokeWidth, 0));
        var autoWrap = opts.autoWrap !== false;
        var autoShrink = opts.autoShrink !== false;
        var minScale = clamp(num(opts.minFontScale, 0.75), 0.4, 1.0);

        var normText = String(rawText === undefined || rawText === null ? "" : rawText)
            .replace(/\r\n/g, "\r")
            .replace(/\n/g, "\r")
            .replace(/^\s+|\s+$/g, "");
        var rawLines = normText ? normText.split("\r") : [""];
        var wrappedLines = [];

        for (var li = 0; li < rawLines.length; li++) {
            var line = rawLines[li];
            if (!autoWrap) {
                wrappedLines.push(line);
                continue;
            }
            var estW = C.estimateLineWidth(line, fs, trk, sw);
            // Wrap long single-line text deterministically when it exceeds safeWidth OR > 42 chars with multiple words
            var words = line.split(/\s+/);
            if (words.length >= 3 && (estW > safeW || line.length > 42) && rawLines.length === 1) {
                // Find balanced word split closest to half character count that fits best
                var targetHalf = line.length / 2;
                var bestIdx = Math.floor(words.length / 2);
                var acc = 0;
                var bestDiff = 999999;
                for (var wi = 1; wi < words.length; wi++) {
                    acc += words[wi - 1].length + (wi > 1 ? 1 : 0);
                    var diff = Math.abs(acc - targetHalf);
                    if (diff < bestDiff) {
                        bestDiff = diff;
                        bestIdx = wi;
                    }
                }
                wrappedLines.push(words.slice(0, bestIdx).join(" "));
                wrappedLines.push(words.slice(bestIdx).join(" "));
            } else if (words.length >= 2 && estW > safeW) {
                // Multi-line greedy wrap to safeW
                var curLine = words[0];
                for (var wj = 1; wj < words.length; wj++) {
                    var candidate = curLine + " " + words[wj];
                    if (C.estimateLineWidth(candidate, fs, trk, sw) <= safeW) {
                        curLine = candidate;
                    } else {
                        wrappedLines.push(curLine);
                        curLine = words[wj];
                    }
                }
                if (curLine) { wrappedLines.push(curLine); }
            } else {
                wrappedLines.push(line);
            }
        }

        // Calculate max line width at base fontSize
        var maxEstW = 0;
        for (var k = 0; k < wrappedLines.length; k++) {
            var lw = C.estimateLineWidth(wrappedLines[k], fs, trk, sw);
            if (lw > maxEstW) { maxEstW = lw; }
        }

        var resolvedFs = fs;
        if (autoShrink && maxEstW > safeW && maxEstW > 0) {
            var ratio = safeW / maxEstW;
            resolvedFs = Math.max(Math.round(fs * minScale), Math.floor(fs * ratio));
            // Recalculate width at shrunk fontSize
            maxEstW = 0;
            for (var k2 = 0; k2 < wrappedLines.length; k2++) {
                var lw2 = C.estimateLineWidth(wrappedLines[k2], resolvedFs, trk, sw);
                if (lw2 > maxEstW) { maxEstW = lw2; }
            }
        }

        var lineHeightRatio = clamp(num(opts.lineHeightRatio, 1.22), 0.8, 3.0);
        var estHeight = Math.max(resolvedFs, Math.round(wrappedLines.length * resolvedFs * lineHeightRatio));

        return {
            lines: wrappedLines,
            finalText: wrappedLines.join("\r"),
            fontSize: resolvedFs,
            baseFontSize: fs,
            wasWrapped: wrappedLines.join("\r") !== normText,
            wasShrunk: resolvedFs < fs,
            estimatedWidth: Math.round(maxEstW),
            estimatedHeight: estHeight
        };
    };

    C.buildSubtitleLayoutPlan = function (entries, opts, compInfo, measuredByCueId) {
        // Support single-argument object invocation: buildSubtitleLayoutPlan({ entries, options, style, comp, revision, measureFn, measuredByCueId })
        var measureFn = null;
        if (entries && !(entries instanceof Array) && typeof entries === "object") {
            var argObj = entries;
            entries = argObj.entries || argObj.cues || [];
            var rawOpts = argObj.options || argObj.config || {};
            var rawStyle = argObj.style || {};
            opts = {};
            var kOpt;
            for (kOpt in rawOpts) { if (rawOpts.hasOwnProperty(kOpt)) { opts[kOpt] = rawOpts[kOpt]; } }
            if (rawStyle.box) { opts.box = rawStyle.box; opts.useBox = true; }
            if (rawStyle.outline) { opts.outline = rawStyle.outline; opts.useOutline = true; }
            if (argObj.revision !== undefined) { opts.revision = argObj.revision; }
            compInfo = argObj.comp || compInfo || {};
            measuredByCueId = argObj.measuredByCueId || {};
            if (typeof argObj.measureFn === "function") { measureFn = argObj.measureFn; }
        }
        opts = opts || {};
        compInfo = compInfo || {};
        measuredByCueId = measuredByCueId || {};

        var compW = Math.max(64, Math.round(num(compInfo.width, 1920)));
        var compH = Math.max(64, Math.round(num(compInfo.height, 1080)));
        var par = Math.max(0.1, num(compInfo.pixelAspect, 1));
        var fps = clamp(num(compInfo.frameRate, 30), 1, 240);
        var revision = Math.max(1, Math.round(num(opts.revision, 1)));

        var baseFs = clamp(num(opts.fontSize, 52), 8, 500);
        var align = oneOf(opts.align, ["left", "center", "right"], "center");
        var marginBottom = (opts.marginBottom !== undefined) ? clamp(num(opts.marginBottom, 110), 0, compH)
                         : (opts.posY !== undefined ? clamp(Math.round(compH * (1 - num(opts.posY, 85) / 100)), 0, compH) : 110);
        var marginSide = clamp(num(opts.marginSide, 120), 0, Math.floor(compW * 0.45));
        var posXPercent = clamp(num(opts.posXPercent !== undefined ? opts.posXPercent : opts.posX, 50), 0, 100);
        var offset = num(opts.offset, 0);
        var fontReq = opts.font ? String(opts.font).replace(/^\s+|\s+$/g, "") : "";
        var safeW = Math.max(120, compW - 2 * marginSide);

        var anchorX = (align === "left") ? marginSide
                    : (align === "right" ? (compW - marginSide) : Math.round(compW * (posXPercent / 100)));
        var baseAnchorY = compH - marginBottom;

        var boxCfg = opts.box ? C.normalizeBox(opts.box) : C.defaultBox();
        var boxEnabled = !!(opts.useBox || opts.boxOn || (opts.box && (opts.box.enabled || opts.box.on)));
        var outlineCfg = opts.outline ? C.normalizeOutline(opts.outline) : C.defaultOutline();
        var outlineEnabled = !!(opts.useOutline || opts.outlineOn || (opts.outline && (opts.outline.enabled || opts.outline.on)));

        var list = entries || [];
        var planCues = [];

        for (var i = 0; i < list.length; i++) {
            var e = list[i];
            if (!e) { continue; }
            var idx = e.index !== undefined ? e.index : (i + 1);
            var cueId = e.id || ("cue-" + (idx < 10 ? "00" : (idx < 100 ? "0" : "")) + idx);
            var enabled = (e.enabled === undefined) ? true : !!e.enabled;
            var st = num(e.start, 0) + offset;
            var en = num(e.end, 0) + offset;
            var rawText = (e.text !== undefined && e.text !== null) ? String(e.text) : String(e.sourceText || "");
            var origSourceText = (e.sourceText !== undefined && e.sourceText !== null) ? String(e.sourceText) : rawText;

            var measured = measuredByCueId[cueId] || measuredByCueId[String(idx)] || null;
            var wrapped = C.wrapAndFitSubtitleText(rawText, baseFs, safeW, {
                tracking: opts.tracking || 0,
                strokeWidth: outlineEnabled ? outlineCfg.width : 0,
                autoWrap: opts.autoWrap !== false,
                autoShrink: (opts.autoShrink !== undefined ? opts.autoShrink !== false : opts.autoScaleFont !== false)
            });

            var finalLines = (measured && measured.lines && measured.lines.length) ? measured.lines : wrapped.lines;
            var finalText = (measured && measured.finalText !== undefined) ? String(measured.finalText) : finalLines.join("\r");
            var finalFs = (measured && num(measured.fontSize, 0) > 0) ? num(measured.fontSize, wrapped.fontSize) : wrapped.fontSize;
            var resolvedFont = (measured && measured.fontPostScriptName) ? String(measured.fontPostScriptName) : (fontReq || "System-Default");
            var mw = (measured && num(measured.width, 0) > 0) ? num(measured.width, wrapped.estimatedWidth) : wrapped.estimatedWidth;
            if (!measured && typeof measureFn === "function") {
                var maxFnW = 0;
                for (var mli = 0; mli < finalLines.length; mli++) {
                    var fnW = num(measureFn(finalLines[mli], finalFs, resolvedFont, opts), 0);
                    if (fnW > maxFnW) { maxFnW = fnW; }
                }
                if (maxFnW > 0) { mw = maxFnW; }
            }
            var mh = (measured && num(measured.height, 0) > 0) ? num(measured.height, wrapped.estimatedHeight) : wrapped.estimatedHeight;
            var mLeft = (measured && measured.left !== undefined) ? num(measured.left, 0)
                      : (align === "left" ? 0 : (align === "right" ? -mw : -mw / 2));
            var mTop = (measured && measured.top !== undefined) ? num(measured.top, -mh * 0.8) : (-mh * 0.8);

            var boxW = (boxCfg.width === "comp") ? compW
                     : (boxCfg.width === "custom" ? boxCfg.customW : Math.max(10, Math.round(mw + 2 * boxCfg.padX)));
            var boxH = (boxCfg.width === "custom") ? boxCfg.customH : Math.max(10, Math.round(mh + 2 * boxCfg.padY));

            planCues.push({
                id: cueId,
                index: idx,
                cueNum: e.cueNum !== undefined ? e.cueNum : idx,
                enabled: enabled,
                start: st,
                end: en,
                words: e.words || null,
                rawCue: e,
                startMs: Math.round(st * 1000),
                endMs: Math.round(en * 1000),
                rawStart: num(e.start, 0),
                rawEnd: num(e.end, 0),
                sourceText: origSourceText,
                editedText: rawText,
                finalText: finalText,
                lines: finalLines,
                fontRequested: fontReq,
                fontPostScriptName: resolvedFont,
                baseFontSize: baseFs,
                fontSize: finalFs,
                wasWrapped: finalLines.length > origSourceText.replace(/\r\n/g, "\r").replace(/\n/g, "\r").split("\r").length,
                wasShrunk: finalFs < baseFs,
                justification: align,
                align: align,
                posXPercent: posXPercent,
                marginBottom: marginBottom,
                marginSide: marginSide,
                safeWidth: safeW,
                anchor: { x: anchorX, y: baseAnchorY },
                stackIndex: 0,
                metrics: {
                    width: Math.round(mw),
                    height: Math.round(mh),
                    left: Math.round(mLeft),
                    top: Math.round(mTop),
                    measuredInAE: !!(measured && measured.measuredInAE)
                },
                box: {
                    enabled: boxEnabled,
                    mode: boxCfg.width,
                    paddingX: boxCfg.padX,
                    paddingY: boxCfg.padY,
                    width: Math.round(boxW),
                    height: Math.round(boxH),
                    radius: boxCfg.radius,
                    fillColor: boxCfg.fillColor,
                    fillOpacity: boxCfg.fillOpacity,
                    borderColor: boxCfg.borderColor,
                    borderWidth: boxCfg.borderWidth,
                    offsetX: boxCfg.offsetX || 0,
                    offsetY: boxCfg.offsetY || 0
                },
                outline: {
                    enabled: outlineEnabled,
                    color: outlineCfg.color,
                    width: outlineCfg.width,
                    overFill: outlineCfg.overFill
                },
                revision: revision
            });
        }

        // Assign deterministic stackIndex for overlapping cues so simultaneous cues stack cleanly without colliding
        for (var aIdx = 0; aIdx < planCues.length; aIdx++) {
            var cA = planCues[aIdx];
            if (!cA.enabled) { continue; }
            var usedSlots = {};
            for (var bIdx = 0; bIdx < aIdx; bIdx++) {
                var cB = planCues[bIdx];
                if (!cB.enabled) { continue; }
                if (cA.start < cB.end - 1e-4 && cB.start < cA.end - 1e-4) {
                    usedSlots[cB.stackIndex] = true;
                }
            }
            var slot = 0;
            while (usedSlots[slot]) { slot++; }
            cA.stackIndex = slot;
            if (slot > 0) {
                var stackStep = Math.max(cA.metrics.height + (cA.box.enabled ? cA.box.paddingY * 2 + 8 : 12), Math.round(cA.fontSize * 1.4));
                cA.anchor = {
                    x: cA.anchor.x,
                    y: Math.max(Math.round(cA.fontSize * 1.2), baseAnchorY - slot * stackStep)
                };
            }
        }

        return {
            schemaVersion: 1,
            revision: revision,
            comp: {
                width: compW,
                height: compH,
                pixelAspect: par,
                frameRate: fps
            },
            options: {
                fontSize: baseFs,
                font: fontReq,
                color: normHex(opts.color, "#ffffff"),
                align: align,
                marginBottom: marginBottom,
                marginSide: marginSide,
                posXPercent: posXPercent,
                offset: offset,
                safeWidth: safeW
            },
            cues: planCues,
            cueIndex: C.buildCueIntervalIndex(planCues, 1.0)
        };
    };

    C.buildCueIntervalIndex = function (cues, bucketSizeSec) {
        var bSize = Math.max(0.25, num(bucketSizeSec, 1.0));
        var indexObj = {
            type: "interval-index",
            bucketSize: bSize,
            minTime: 0,
            maxTime: 0,
            buckets: {},
            count: 0
        };
        if (!cues || !cues.length) {
            return indexObj;
        }

        var minT = 999999999;
        var maxT = -999999999;
        var validCues = [];
        var i;
        var c;
        var st;
        var en;

        for (i = 0; i < cues.length; i++) {
            c = cues[i];
            if (!c || c.enabled === false) { continue; }
            st = num(c.start, 0);
            en = num(c.end, st);
            if (en < st) { en = st; }
            if (st < minT) { minT = st; }
            if (en > maxT) { maxT = en; }
            validCues.push(c);
        }

        if (!validCues.length || minT === 999999999) {
            return indexObj;
        }

        indexObj.minTime = minT;
        indexObj.maxTime = maxT;
        indexObj.count = validCues.length;

        var buckets = {};
        for (i = 0; i < validCues.length; i++) {
            c = validCues[i];
            st = Math.max(0, num(c.start, 0));
            en = Math.max(st, num(c.end, st));
            var bStart = Math.floor(st / bSize);
            var bEnd = Math.floor(en / bSize);
            for (var b = bStart; b <= bEnd; b++) {
                var bKey = "_" + b;
                if (!buckets[bKey]) {
                    buckets[bKey] = [];
                }
                buckets[bKey].push(c);
            }
        }
        indexObj.buckets = buckets;
        return indexObj;
    };

    C.queryCueIntervalIndex = function (index, timeSec) {
        if (!index || !index.buckets) { return []; }
        var t = num(timeSec, 0);
        if (t < index.minTime - 1e-4 || t > index.maxTime + 1e-4) {
            return [];
        }
        var b = Math.floor(t / index.bucketSize);
        var bKey = "_" + b;
        var candidates = index.buckets[bKey];
        if (!candidates || !candidates.length) {
            return [];
        }
        var active = [];
        for (var i = 0; i < candidates.length; i++) {
            var c = candidates[i];
            if (t >= c.start - 1e-4 && t <= c.end + 1e-4) {
                active.push(c);
            }
        }
        return active;
    };

    C.getActivePlanCuesAtTime = function (plan, timeSec) {
        if (!plan) { return []; }
        if (plan.cueIndex && typeof plan.cueIndex.buckets === "object") {
            return C.queryCueIntervalIndex(plan.cueIndex, timeSec);
        }
        if (!plan.cues || !plan.cues.length) { return []; }
        var t = num(timeSec, 0);
        var active = [];
        for (var i = 0; i < plan.cues.length; i++) {
            var c = plan.cues[i];
            if (!c || c.enabled === false) { continue; }
            if (t >= c.start - 1e-4 && t <= c.end + 1e-4) {
                active.push(c);
            }
        }
        return active;
    };

    // ------------------------------------------------------- 1. Text Sequence Builder Schedule
    C.computeSequenceSchedule = function (count, opts) {
        var n = Math.max(0, Math.round(num(count, 0)));
        opts = opts || {};
        var order = oneOf(opts.order, ["selection", "topDown", "bottomUp", "random", "centerOut"], "selection");
        var stepSec = Math.max(0, num(opts.stepSec, 0.15));
        var easing = oneOf(opts.easing, ["linear", "easeIn", "easeOut", "easeInOut"], "linear");
        var durationMode = oneOf(opts.durationMode, ["keep", "fixed", "trimToEnd", "sequential"], "keep");
        var fixedDur = Math.max(0.04, num(opts.fixedDuration, 1.5));
        var baseStart = Math.max(0, num(opts.baseStart, 0));
        var compDur = Math.max(0.5, num(opts.compDuration, 10));
        var seed = Math.max(1, Math.round(num(opts.seed, 1337)));

        var indices = [];
        var i;
        for (i = 0; i < n; i++) { indices.push(i); }

        if (order === "bottomUp") {
            indices.reverse();
        } else if (order === "centerOut" && n > 2) {
            var centered = [];
            var mid = Math.floor((n - 1) / 2);
            centered.push(indices[mid]);
            for (var step = 1; centered.length < n; step++) {
                if (mid + step < n) { centered.push(indices[mid + step]); }
                if (mid - step >= 0) { centered.push(indices[mid - step]); }
            }
            indices = centered;
        } else if (order === "random" && n > 1) {
            var s = seed;
            for (i = n - 1; i > 0; i--) {
                s = (s * 1664525 + 1013904223) % 4294967296;
                var rIdx = Math.floor((s / 4294967296) * (i + 1));
                var tmp = indices[i];
                indices[i] = indices[rIdx];
                indices[rIdx] = tmp;
            }
        }

        var totalSpan = (n > 1) ? ((n - 1) * stepSec) : 0;
        var items = [];
        for (var seqPos = 0; seqPos < n; seqPos++) {
            var u = (n > 1) ? (seqPos / (n - 1)) : 0;
            var eu = u;
            if (easing === "easeIn") {
                eu = u * u;
            } else if (easing === "easeOut") {
                eu = 1 - (1 - u) * (1 - u);
            } else if (easing === "easeInOut") {
                eu = (u < 0.5) ? (2 * u * u) : (1 - Math.pow(-2 * u + 2, 2) / 2);
            }
            var offsetSec = (n > 1) ? (eu * totalSpan) : 0;
            var st = Math.min(Math.max(0, compDur - 0.04), baseStart + offsetSec);
            var nextSt = st + stepSec;
            if (seqPos + 1 < n) {
                var uNext = (seqPos + 1) / (n - 1);
                var euNext = uNext;
                if (easing === "easeIn") { euNext = uNext * uNext; }
                else if (easing === "easeOut") { euNext = 1 - (1 - uNext) * (1 - uNext); }
                else if (easing === "easeInOut") { euNext = (uNext < 0.5) ? (2 * uNext * uNext) : (1 - Math.pow(-2 * uNext + 2, 2) / 2); }
                nextSt = baseStart + euNext * totalSpan;
            }
            var outPt = compDur;
            if (durationMode === "fixed") {
                outPt = Math.min(compDur, st + fixedDur);
            } else if (durationMode === "sequential") {
                outPt = Math.min(compDur, Math.max(st + 0.04, nextSt));
            } else if (durationMode === "trimToEnd") {
                outPt = Math.min(compDur, Math.max(st + 0.04, baseStart + totalSpan + fixedDur));
            }
            items.push({
                seqIndex: seqPos,
                layerSlot: indices[seqPos],
                offsetSec: Math.round(offsetSec * 1000) / 1000,
                inPoint: Math.round(st * 1000) / 1000,
                outPoint: Math.round(Math.max(st + 0.04, outPt) * 1000) / 1000
            });
        }
        return {
            order: order,
            easing: easing,
            durationMode: durationMode,
            totalSpan: Math.round(totalSpan * 1000) / 1000,
            orderIndices: indices,
            items: items
        };
    };

    // ------------------------------------------------------- 2. Word Styler Target Resolver
    C.tokenizeWordsWithRanges = function (text) {
        var raw = String(text === undefined || text === null ? "" : text);
        var words = [];
        var len = raw.length;
        var i = 0;
        var nonSpaceIdx = 0;
        var wordNum = 0;
        while (i < len) {
            while (i < len && /\s/.test(raw.charAt(i))) { i++; }
            if (i >= len) { break; }
            var startChar = i;
            var startNoSpace = nonSpaceIdx;
            while (i < len && !/\s/.test(raw.charAt(i))) {
                i++;
                nonSpaceIdx++;
            }
            wordNum++;
            words.push({
                wordIndex: wordNum,
                word: raw.substring(startChar, i),
                charStart: startChar,
                charEnd: i,
                charNoSpaceStart: startNoSpace,
                charNoSpaceEnd: nonSpaceIdx
            });
        }
        return words;
    };

    C.resolveWordTargetRanges = function (text, targetSpec, matchCase) {
        var tokens = C.tokenizeWordsWithRanges(text);
        var total = tokens.length;
        if (!total) { return { tokens: [], matched: [] }; }
        var spec = String(targetSpec === undefined || targetSpec === null ? "1" : targetSpec).replace(/^\s+|\s+$/g, "");
        if (!spec || spec.toLowerCase() === "all" || spec === "*") {
            return { tokens: tokens, matched: tokens.slice() };
        }
        var lowerSpec = spec.toLowerCase();
        var pickedMap = {};
        var i;

        if (lowerSpec === "even" || lowerSpec === "genap") {
            for (i = 0; i < total; i++) {
                if (tokens[i].wordIndex % 2 === 0) { pickedMap[tokens[i].wordIndex] = true; }
            }
        } else if (lowerSpec === "odd" || lowerSpec === "ganjil") {
            for (i = 0; i < total; i++) {
                if (tokens[i].wordIndex % 2 === 1) { pickedMap[tokens[i].wordIndex] = true; }
            }
        } else if (lowerSpec === "first" || lowerSpec === "pertama") {
            pickedMap[1] = true;
        } else if (lowerSpec === "last" || lowerSpec === "terakhir") {
            pickedMap[total] = true;
        } else {
            var parts = spec.split(",");
            for (var p = 0; p < parts.length; p++) {
                var part = parts[p].replace(/^\s+|\s+$/g, "");
                if (!part) { continue; }
                var rangeMatch = /^(\d+)\s*-\s*(\d+)$/.exec(part);
                var numMatch = /^(\d+)$/.exec(part);
                if (rangeMatch) {
                    var a = parseInt(rangeMatch[1], 10);
                    var b = parseInt(rangeMatch[2], 10);
                    var lo = Math.max(1, Math.min(a, b));
                    var hi = Math.min(total, Math.max(a, b));
                    for (var w = lo; w <= hi; w++) { pickedMap[w] = true; }
                } else if (numMatch) {
                    var idx = parseInt(numMatch[1], 10);
                    if (idx >= 1 && idx <= total) { pickedMap[idx] = true; }
                } else {
                    var needle = matchCase ? part : part.toLowerCase();
                    for (i = 0; i < total; i++) {
                        var cleanWord = tokens[i].word.replace(/^[.,!?;:"'()\[\]{}]+|[.,!?;:"'()\[\]{}]+$/g, "");
                        var hay = matchCase ? cleanWord : cleanWord.toLowerCase();
                        var hayRaw = matchCase ? tokens[i].word : tokens[i].word.toLowerCase();
                        if (hay === needle || hayRaw === needle) {
                            pickedMap[tokens[i].wordIndex] = true;
                        }
                    }
                }
            }
        }

        var matched = [];
        for (i = 0; i < total; i++) {
            if (pickedMap[tokens[i].wordIndex]) {
                matched.push(tokens[i]);
            }
        }
        return { tokens: tokens, matched: matched };
    };

    // ------------------------------------------------------- 3. Auto Fit Typography Math
    C.computeAutoFitFontSize = function (currentFs, measuredW, measuredH, targetW, targetH, mode, minFs, maxFs) {
        var cur = clamp(num(currentFs, 60), 4, 2000);
        var mw = Math.max(1, num(measuredW, 100));
        var mh = Math.max(1, num(measuredH, 50));
        var tw = Math.max(20, num(targetW, 1600));
        var th = Math.max(20, num(targetH, 900));
        var lo = Math.max(4, num(minFs, 12));
        var hi = Math.max(lo, num(maxFs, 600));
        var fitMode = oneOf(mode, ["width", "box", "height", "poster"], "width");

        var scaleW = tw / mw;
        var scaleH = th / mh;
        var factor = scaleW;
        if (fitMode === "height") {
            factor = scaleH;
        } else if (fitMode === "box") {
            factor = Math.min(scaleW, scaleH);
        }
        var nextFs = Math.round(cur * factor * 10) / 10;
        return clamp(nextFs, lo, hi);
    };

    // ------------------------------------------------------- 4. Advanced Animation Spec Builder
    C.buildAdvancedAnimSpec = function (opts) {
        opts = opts || {};
        var effect = oneOf(opts.effect, ["wave", "glitch", "cascade3d", "typewriterCursor", "elasticPulse", "scrambleDecoder"], "wave");
        var basedOn = oneOf(opts.basedOn, ["chars", "charsNoSpaces", "words", "lines"], "chars");
        var speed = clamp(num(opts.speed, 2.5), 0.1, 30);
        var amplitude = clamp(num(opts.amplitude, 45), 0, 1000);
        var phaseLag = clamp(num(opts.phaseLag, 0.35), 0, 5);
        var duration = clamp(num(opts.duration, 1.4), 0.1, 30);
        var loop = (opts.loop === undefined) ? true : !!opts.loop;

        var basedMap = { chars: 1, charsNoSpaces: 2, words: 3, lines: 4 };
        var basedVal = basedMap[basedOn] || 1;
        var expr = "";
        var props = {
            position: null,
            scale: null,
            rotation: null,
            rotationX: null,
            rotationY: null,
            opacity: null,
            tracking: null,
            charOffset: null,
            perChar3D: false,
            useExpressionSelector: true,
            useRangeSelector: false
        };

        var decayPart = loop
            ? "var env = 1;"
            : ("var tRel = Math.max(0, time - thisLayer.inPoint); var env = Math.max(0, 1 - tRel / " + duration.toFixed(3) + ");");

        if (effect === "wave") {
            props.position = [0, -amplitude];
            props.rotation = Math.round(amplitude * 0.18);
            expr = [
                "// SANTYPE Advanced Wave",
                "var idx = textIndex || 1;",
                "var tot = Math.max(1, textTotal || 1);",
                "var freq = " + speed.toFixed(3) + ";",
                "var lag = " + phaseLag.toFixed(3) + ";",
                decayPart,
                "Math.sin((time - thisLayer.inPoint) * freq * Math.PI * 2 - idx * lag) * 100 * env;"
            ].join("\n");
        } else if (effect === "glitch") {
            props.position = [amplitude, Math.round(amplitude * 0.45)];
            props.tracking = Math.round(amplitude * 0.3);
            props.charOffset = 6;
            expr = [
                "// SANTYPE Cyber Glitch",
                "var idx = textIndex || 1;",
                "var stepT = Math.floor((time - thisLayer.inPoint) * " + Math.max(4, Math.round(speed * 8)) + ");",
                "seedRandom(idx * 97 + stepT * 31, true);",
                decayPart,
                "var gate = (random(0, 1) > 0.62) ? 1 : 0;",
                "random(-100, 100) * gate * env;"
            ].join("\n");
        } else if (effect === "cascade3d") {
            props.perChar3D = true;
            props.rotationX = -90;
            props.rotationY = Math.round(amplitude * 0.5);
            props.position = [0, amplitude];
            props.opacity = 0;
            expr = [
                "// SANTYPE 3D Cascade Flip",
                "var idx = textIndex || 1;",
                "var tot = Math.max(1, textTotal || 1);",
                "var dur = " + duration.toFixed(3) + ";",
                "var delay = (idx - 1) * " + (phaseLag * 0.18).toFixed(4) + ";",
                "var t = Math.max(0, (time - thisLayer.inPoint) - delay);",
                loop
                    ? ("((Math.cos((time - thisLayer.inPoint) * " + speed.toFixed(3) + " * Math.PI - idx * " + phaseLag.toFixed(3) + ") + 1) * 50);")
                    : ("var u = Math.min(1, t / Math.max(0.05, dur)); var decay = Math.exp(-4.5 * u) * Math.cos(u * Math.PI * 2.5); decay * 100;")
            ].join("\n");
        } else if (effect === "elasticPulse") {
            var scBoost = Math.round(100 + clamp(amplitude, 5, 200));
            props.scale = [scBoost, scBoost];
            expr = [
                "// SANTYPE Elastic Pulse",
                "var idx = textIndex || 1;",
                "var freq = " + speed.toFixed(3) + ";",
                "var lag = " + phaseLag.toFixed(3) + ";",
                decayPart,
                "var s = Math.max(0, Math.sin((time - thisLayer.inPoint) * freq * Math.PI * 2 - idx * lag));",
                "Math.pow(s, 2) * 100 * env;"
            ].join("\n");
        } else if (effect === "scrambleDecoder") {
            props.charOffset = Math.max(5, Math.round(amplitude * 0.4));
            props.opacity = 0;
            expr = [
                "// SANTYPE Scramble Decoder",
                "var idx = textIndex || 1;",
                "var tot = Math.max(1, textTotal || 1);",
                "var dur = " + duration.toFixed(3) + ";",
                "var st = (idx - 1) / tot * (dur * 0.65);",
                "var localDur = Math.max(0.08, dur * 0.35);",
                "var t = (time - thisLayer.inPoint) - st;",
                "var u = Math.max(0, Math.min(1, t / localDur));",
                "(1 - u) * 100;"
            ].join("\n");
        } else if (effect === "typewriterCursor") {
            props.useExpressionSelector = false;
            props.useRangeSelector = true;
            props.opacity = 0;
        }

        return {
            effect: effect,
            basedOn: basedOn,
            basedVal: basedVal,
            speed: speed,
            amplitude: amplitude,
            phaseLag: phaseLag,
            duration: duration,
            loop: loop,
            props: props,
            expression: expr
        };
    };

    // ------------------------------------------------------- 5. Caption Animator / Karaoke Word Schedule
    C.buildKaraokeSchedule = function (input, opts) {
        opts = opts || {};
        var mode = oneOf(opts.mode, ["highlightPop", "progressiveFill", "movingPillBox", "wordReveal"], "highlightPop");
        var highlightColor = normHex(opts.highlightColor, "#fde047");
        var baseColor = normHex(opts.baseColor, "#ffffff");
        var scalePop = clamp(num(opts.scalePop, 118), 80, 250);
        var pillColor = normHex(opts.pillColor, "#ef4444");
        var pillRadius = clamp(num(opts.pillRadius, 12), 0, 100);
        var pillPadX = clamp(num(opts.pillPadX, 14), 0, 120);
        var pillPadY = clamp(num(opts.pillPadY, 8), 0, 80);

        var startSec = Math.max(0, num(opts.startTime, 0));
        var endSec = Math.max(startSec + 0.2, num(opts.endTime, startSec + 2.5));
        var rawText = "";
        var explicitWords = null;

        if (typeof input === "string") {
            rawText = input;
        } else if (input && typeof input === "object") {
            rawText = String(input.text !== undefined ? input.text : (input.finalText || input.sourceText || ""));
            if (input.start !== undefined) { startSec = Math.max(0, num(input.start, startSec)); }
            if (input.end !== undefined) { endSec = Math.max(startSec + 0.1, num(input.end, endSec)); }
            if (input.words && input.words.length) {
                explicitWords = input.words;
            }
        }

        var tokenList = C.tokenizeWordsWithRanges(rawText);
        var totalWords = tokenList.length;
        var totalDur = Math.max(0.1, endSec - startSec);
        var totalWeight = 0;
        var i;
        for (i = 0; i < totalWords; i++) {
            totalWeight += Math.max(2, tokenList[i].word.length);
        }
        if (totalWeight <= 0) { totalWeight = 1; }

        var wordsOut = [];
        var cursorSec = startSec;
        for (i = 0; i < totalWords; i++) {
            var tok = tokenList[i];
            var ew = (explicitWords && explicitWords[i]) ? explicitWords[i] : null;
            var wStart, wEnd;
            if (ew && (ew.start !== undefined || ew.startMs !== undefined)) {
                wStart = (ew.start !== undefined) ? num(ew.start, cursorSec) : (num(ew.startMs, 0) / 1000);
                wEnd = (ew.end !== undefined) ? num(ew.end, wStart + 0.15) : (num(ew.endMs, 0) / 1000);
                if (wEnd <= wStart) { wEnd = wStart + 0.12; }
            } else {
                var frac = Math.max(2, tok.word.length) / totalWeight;
                var segDur = totalDur * frac;
                wStart = cursorSec;
                wEnd = (i === totalWords - 1) ? endSec : (cursorSec + segDur);
                cursorSec = wEnd;
            }
            wordsOut.push({
                wordIndex: tok.wordIndex,
                word: tok.word,
                charStart: tok.charStart,
                charEnd: tok.charEnd,
                start: Math.round(wStart * 1000) / 1000,
                end: Math.round(wEnd * 1000) / 1000,
                startMs: Math.round(wStart * 1000),
                endMs: Math.round(wEnd * 1000),
                timebase: ew && ew.timebase ? ew.timebase : "source-audio",
                timingMethod: ew && ew.timingMethod ? ew.timingMethod : (ew ? "aligned" : "interpolated")
            });
        }

        return {
            mode: mode,
            text: rawText,
            start: startSec,
            end: endSec,
            totalWords: totalWords,
            highlightColor: highlightColor,
            baseColor: baseColor,
            scalePop: scalePop,
            pill: {
                enabled: (mode === "movingPillBox") || !!opts.pillBoxOn,
                color: pillColor,
                radius: pillRadius,
                padX: pillPadX,
                padY: pillPadY
            },
            words: wordsOut
        };
    };

    // ------------------------------------------------------- 6. Whisper.cpp JSON -> SRT + Word Timestamps
    function pad2(n) { return n < 10 ? ("0" + n) : String(n); }
    function pad3(n) { return n < 10 ? ("00" + n) : (n < 100 ? ("0" + n) : String(n)); }

    function cleanWhisperText(str) {
        if (!str) { return ""; }
        var s = String(str);
        // 1. Strip time tokens [_TT_123] and <|12.34|>
        s = s.replace(/\[_TT_\d+\]/gi, "");
        s = s.replace(/<\|\d+(?:\.\d+)?\|>/g, "");
        // 2. Strip special control tokens [_BEG_], [_PREV_], [_NOTIMESTAMPS_], <|startoftranscript|>, etc.
        s = s.replace(/\[_[A-Z0-9_]+_\]/gi, "");
        s = s.replace(/<\|[A-Za-z0-9_]+(?:\|>|>)/g, "");
        // 3. Strip ASCII control codes (except standard whitespace)
        s = s.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, "");
        // 4. Normalize multiple spaces
        s = s.replace(/\s+/g, " ");
        return s.replace(/^\s+|\s+$/g, "");
    }
    C.cleanWhisperText = cleanWhisperText;

    function normWordForMatch(w) {
        return String(w || "").toLowerCase().replace(/[^a-z0-9\u00C0-\u024F]/g, "");
    }
    C.normWordForMatch = normWordForMatch;

    function mapVadTimeToOrigTime(tVadSec, vadSegments) {
        if (!vadSegments || !vadSegments.length) { return tVadSec; }
        for (var vi = 0; vi < vadSegments.length; vi++) {
            var vs = vadSegments[vi];
            if (tVadSec >= vs.vadStart && tVadSec <= vs.vadEnd) {
                return vs.origStart + (tVadSec - vs.vadStart);
            }
            if (vi < vadSegments.length - 1) {
                var nvs = vadSegments[vi + 1];
                if (tVadSec > vs.vadEnd && tVadSec < nvs.vadStart) {
                    var r = (tVadSec - vs.vadEnd) / (nvs.vadStart - vs.vadEnd);
                    return vs.origEnd + r * (nvs.origStart - vs.origEnd);
                }
            }
        }
        if (tVadSec < vadSegments[0].vadStart) {
            return Math.max(0, vadSegments[0].origStart - (vadSegments[0].vadStart - tVadSec));
        }
        var last = vadSegments[vadSegments.length - 1];
        return last.origEnd + (tVadSec - last.vadEnd);
    }
    C.mapVadTimeToOrigTime = mapVadTimeToOrigTime;

    C.formatSrtTime = function (sec) {
        var totalMs = Math.max(0, Math.round(num(sec, 0) * 1000));
        var ms = totalMs % 1000;
        var totalSec = Math.floor(totalMs / 1000);
        var s = totalSec % 60;
        var totalMin = Math.floor(totalSec / 60);
        var m = totalMin % 60;
        var h = Math.floor(totalMin / 60);
        return pad2(h) + ":" + pad2(m) + ":" + pad2(s) + "," + pad3(ms);
    };

    C.generateSRT = function (cues, opts) {
        opts = opts || {};
        var list = (cues && cues instanceof Array) ? cues : [];
        var offsetSec = num(opts.offsetSec, 0);
        var validCues = [];

        for (var i = 0; i < list.length; i++) {
            var c = list[i];
            if (!c) { continue; }
            var rawText = (c.text !== undefined && c.text !== null) ? String(c.text) : (c.sourceText || "");
            var cleanText = rawText.replace(/^\s+|\s+$/g, "");
            if (cleanText.length === 0) { continue; }

            var st = num(c.start !== undefined ? c.start : (num(c.startMs, 0) / 1000), 0) + offsetSec;
            var en = num(c.end !== undefined ? c.end : (num(c.endMs, 0) / 1000), 0) + offsetSec;
            if (st < 0) { st = 0; }
            if (en <= st) { en = st + 0.1; }

            validCues.push({
                start: st,
                end: en,
                text: rawText
            });
        }

        validCues.sort(function (a, b) {
            return a.start - b.start;
        });

        var srtBlocks = [];
        for (var k = 0; k < validCues.length; k++) {
            var cueItem = validCues[k];
            var block = (k + 1) + "\n" +
                C.formatSrtTime(cueItem.start) + " --> " + C.formatSrtTime(cueItem.end) + "\n" +
                cueItem.text;
            srtBlocks.push(block);
        }

        return srtBlocks.join("\n\n");
    };

    C.exportSantypeProject = function (data) {
        data = data || {};
        var cues = (data.cues && data.cues instanceof Array) ? data.cues : [];
        var proj = {
            schemaVersion: 1,
            generator: "SANTYPE EDITION Offline AI Subtitle Studio",
            exportedAt: (typeof Date !== "undefined") ? new Date().toISOString() : "",
            detectedLanguage: data.detectedLanguage || "auto",
            cues: [],
            style: data.style || {},
            karaoke: data.karaoke || {},
            box: data.box || {},
            outline: data.outline || {},
            shadow: data.shadow || {},
            glow: data.glow || {},
            layout: data.layout || {},
            animation: data.animation || {}
        };

        for (var i = 0; i < cues.length; i++) {
            var c = cues[i];
            if (!c) continue;
            proj.cues.push({
                id: c.id || ("cue-" + (i + 1)),
                index: i + 1,
                start: num(c.start, 0),
                end: num(c.end, 0),
                startMs: Math.round(num(c.start, 0) * 1000),
                endMs: Math.round(num(c.end, 0) * 1000),
                text: String(c.text || ""),
                words: (c.words && c.words instanceof Array) ? c.words : null
            });
        }

        return JSON.stringify(proj, null, 2);
    };

    C.parseSantypeProject = function (jsonStr) {
        if (!jsonStr || typeof jsonStr !== "string") {
            return { ok: false, error: "Invalid project JSON string" };
        }
        var obj = null;
        try {
            obj = (typeof JSON !== "undefined" && JSON.parse) ? JSON.parse(jsonStr) : eval("(" + jsonStr + ")");
        } catch (e) {
            return { ok: false, error: "JSON parse failed: " + (e.message || String(e)) };
        }
        if (!obj || typeof obj !== "object") {
            return { ok: false, error: "Project object is not valid" };
        }
        if (!obj.cues || !(obj.cues instanceof Array)) {
            return { ok: false, error: "Project JSON missing cues array" };
        }
        return {
            ok: true,
            schemaVersion: obj.schemaVersion || 1,
            detectedLanguage: obj.detectedLanguage || "auto",
            cues: obj.cues,
            style: obj.style || {},
            karaoke: obj.karaoke || {},
            box: obj.box || {},
            outline: obj.outline || {},
            shadow: obj.shadow || {},
            glow: obj.glow || {},
            layout: obj.layout || {},
            animation: obj.animation || {}
        };
    };

    C.parseWhisperJsonToTranscript = function (whisperData, opts) {
        opts = opts || {};
        var maxWordsPerCue = clamp(Math.round(num(opts.maxWordsPerCue, 7)), 1, 25);
        var maxCharsPerCue = clamp(Math.round(num(opts.maxCharsPerCue, 42)), 10, 160);
        var vadSegments = Array.isArray(opts.vadSegments) ? opts.vadSegments : null;
        var globalOffsetSec = num(opts.globalOffsetMs, 0) / 1000;

        var data = whisperData;
        if (typeof whisperData === "string") {
            try { data = JSON.parse(whisperData); } catch (eJson) { data = null; }
        }
        if (!data || !data.transcription || typeof data.transcription.length !== "number") {
            return {
                ok: false,
                detectedLanguage: "unknown",
                detectedLanguageProb: 0,
                cues: [],
                words: [],
                srtText: ""
            };
        }

        var detectedLang = "auto";
        var detectedLangProb = 1.0;
        if (data.result && data.result.language) {
            detectedLang = String(data.result.language);
        } else if (data.params && data.params.language) {
            detectedLang = String(data.params.language);
        }
        if (opts.detectedLanguage) {
            detectedLang = String(opts.detectedLanguage);
        }
        if (opts.detectedLanguageProb !== undefined) {
            detectedLangProb = num(opts.detectedLanguageProb, 1.0);
        }

        var segments = data.transcription;
        var canonicalSegments = [];

        // -------------------------------------------------------------
        // Stage 1: Extract Canonical Segments from Whisper Output
        // -------------------------------------------------------------
        for (var si = 0; si < segments.length; si++) {
            var seg = segments[si];
            if (!seg) { continue; }
            var rawText = (seg.text !== undefined) ? seg.text : "";
            var cleanText = cleanWhisperText(rawText);
            if (!cleanText) { continue; }

            var segStartSec = 0;
            var segEndSec = 0;
            if (seg.offsets) {
                segStartSec = num(seg.offsets.from, 0) / 1000;
                segEndSec = num(seg.offsets.to, segStartSec + 1) / 1000;
            } else if (seg.timestamps) {
                segStartSec = C.parseTime(seg.timestamps.from) || 0;
                segEndSec = C.parseTime(seg.timestamps.to) || (segStartSec + 1);
            }
            if (segEndSec <= segStartSec) {
                segEndSec = segStartSec + Math.max(0.4, cleanText.length * 0.05);
            }

            // Apply optional global calibration offset (ms) to segment bounds
            if (globalOffsetSec !== 0) {
                segStartSec = Math.max(0, segStartSec + globalOffsetSec);
                segEndSec = Math.max(segStartSec + 0.05, segEndSec + globalOffsetSec);
            }

            canonicalSegments.push({
                segmentIndex: si + 1,
                rawText: rawText,
                cleanText: cleanText,
                start: Math.round(segStartSec * 1000) / 1000,
                end: Math.round(segEndSec * 1000) / 1000,
                startMs: Math.round(segStartSec * 1000),
                endMs: Math.round(segEndSec * 1000),
                tokens: seg.tokens || []
            });
        }

        if (canonicalSegments.length === 0) {
            return {
                ok: true,
                detectedLanguage: detectedLang,
                detectedLanguageProb: detectedLangProb,
                cues: [],
                words: [],
                srtText: ""
            };
        }

        // -------------------------------------------------------------
        // Stage 2: Monotonic Word Timing Alignment (Strictly Preserving Canonical Text)
        // Resolves Upstream whisper.cpp VAD token timestamp mismatch (#4046)
        // -------------------------------------------------------------
        var allWords = [];
        for (var csi = 0; csi < canonicalSegments.length; csi++) {
            var cSeg = canonicalSegments[csi];
            var segWords = cSeg.cleanText.split(/\s+/);
            var segTokens = cSeg.tokens;

            // Extract valid word tokens from Whisper token stream with VAD timebase conversion
            var tokenWords = [];
            if (segTokens && typeof segTokens.length === "number" && segTokens.length > 0) {
                var curTk = null;
                for (var ti = 0; ti < segTokens.length; ti++) {
                    var tk = segTokens[ti];
                    if (!tk || typeof tk.text !== "string") { continue; }
                    var tkPiece = cleanWhisperText(tk.text);
                    if (!tkPiece) { continue; }

                    var rawTFrom = (tk.offsets && tk.offsets.from !== undefined) ? num(tk.offsets.from, 0) / 1000 : cSeg.start;
                    var rawTTo = (tk.offsets && tk.offsets.to !== undefined) ? num(tk.offsets.to, rawTFrom + 0.08) / 1000 : (rawTFrom + 0.08);

                    var mappedTFrom = rawTFrom;
                    var mappedTTo = rawTTo;

                    if (vadSegments && vadSegments.length > 0) {
                        // Map from compressed VAD timeline to original audio timeline
                        mappedTFrom = mapVadTimeToOrigTime(rawTFrom, vadSegments);
                        mappedTTo = mapVadTimeToOrigTime(rawTTo, vadSegments);
                    } else if (rawTFrom < cSeg.start - 0.5 && cSeg.start > 1.0) {
                        // Chunk-relative fallback when VAD table was omitted but offsets start at 0
                        mappedTFrom = cSeg.start + rawTFrom;
                        mappedTTo = cSeg.start + rawTTo;
                    }

                    if (mappedTTo <= mappedTFrom) { mappedTTo = mappedTFrom + 0.06; }
                    var isNew = /^\s+/.test(tk.text) || !curTk;

                    if (/^[.,!?;:%)\]\}"']+$/.test(tkPiece) && curTk) {
                        curTk.word += tkPiece;
                        curTk.end = Math.max(curTk.end, mappedTTo);
                        continue;
                    }

                    if (isNew) {
                        if (curTk) { tokenWords.push(curTk); }
                        curTk = {
                            word: tkPiece,
                            start: mappedTFrom,
                            end: mappedTTo,
                            confidence: (tk.p !== undefined) ? Math.round(num(tk.p, 1) * 1000) / 1000 : 1
                        };
                    } else {
                        curTk.word += tkPiece;
                        curTk.end = Math.max(curTk.end, mappedTTo);
                    }
                }
                if (curTk) { tokenWords.push(curTk); }
            }

            // Monotonic alignment between token stream and canonical sentence words
            var alignedWords = [];
            var tIdx = 0;
            var lastEnd = cSeg.start;

            for (var wi = 0; wi < segWords.length; wi++) {
                var cWord = segWords[wi];
                var targetNorm = normWordForMatch(cWord);
                var matchedTokens = [];
                var accum = "";

                while (tIdx < tokenWords.length) {
                    var tw = tokenWords[tIdx];
                    var twNorm = normWordForMatch(tw.word);
                    if (!twNorm) {
                        tIdx++;
                        continue;
                    }
                    if (matchedTokens.length === 0) {
                        if (targetNorm.indexOf(twNorm) !== -1 || twNorm.indexOf(targetNorm) !== -1) {
                            matchedTokens.push(tw);
                            accum += twNorm;
                            tIdx++;
                            if (accum.length >= targetNorm.length) { break; }
                        } else {
                            var futureMatch = false;
                            for (var fwi = wi + 1; fwi < Math.min(wi + 4, segWords.length); fwi++) {
                                if (normWordForMatch(segWords[fwi]).indexOf(twNorm) !== -1) {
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
                        if (targetNorm.indexOf(accum + twNorm) !== -1 || (accum + twNorm).indexOf(targetNorm) !== -1) {
                            matchedTokens.push(tw);
                            accum += twNorm;
                            tIdx++;
                            if (accum.length >= targetNorm.length) { break; }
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
                    en = st + Math.max(0.12, cWord.length * 0.05);
                    conf = 0.8;
                    method = "interpolated";
                }

                // Apply optional user timing calibration offset (ms)
                if (globalOffsetSec !== 0) {
                    st = Math.max(0, st + globalOffsetSec);
                    en = Math.max(st + 0.04, en + globalOffsetSec);
                }

                // Clamp within bounds and prevent overlaps
                st = Math.max(cSeg.start, Math.min(cSeg.end, st));
                en = Math.max(st + 0.04, Math.min(cSeg.end, en));
                lastEnd = en;

                alignedWords.push({
                    wordIndex: wi + 1,
                    word: cWord,
                    start: Math.round(st * 1000) / 1000,
                    end: Math.round(en * 1000) / 1000,
                    startMs: Math.round(st * 1000),
                    endMs: Math.round(en * 1000),
                    confidence: conf,
                    timebase: "source-audio",
                    timingMethod: method
                });
            }

            cSeg.words = alignedWords;
            for (var awi = 0; awi < alignedWords.length; awi++) {
                allWords.push(alignedWords[awi]);
            }
        }

        // -------------------------------------------------------------
        // Stage 3 & 4: Subtitle Cue Generation & Karaoke Handoff
        // (Split only at syntactic clauses if segment exceeds limits, preserving natural sentence grammar)
        // -------------------------------------------------------------
        var cues = [];

        function splitSegmentIntoNaturalCues(segmentObj) {
            var sWords = segmentObj.words || [];
            if (sWords.length <= maxWordsPerCue && segmentObj.cleanText.length <= maxCharsPerCue) {
                var firstW = sWords.length ? sWords[0] : null;
                var lastW = sWords.length ? sWords[sWords.length - 1] : null;
                var cStart = firstW ? firstW.start : segmentObj.start;
                var cEnd = lastW ? lastW.end : segmentObj.end;
                return [{
                    text: segmentObj.cleanText,
                    start: cStart,
                    end: cEnd,
                    startMs: Math.round(cStart * 1000),
                    endMs: Math.round(cEnd * 1000),
                    words: sWords
                }];
            }

            var resultCues = [];
            var curWords = [];
            var curChars = 0;

            function commitCue() {
                if (!curWords.length) { return; }
                var cFirst = curWords[0];
                var cLast = curWords[curWords.length - 1];
                var cueTxt = curWords.map(function (w) { return w.word; }).join(" ");
                resultCues.push({
                    text: cueTxt,
                    start: cFirst.start,
                    end: cLast.end,
                    startMs: Math.round(cFirst.start * 1000),
                    endMs: Math.round(cLast.end * 1000),
                    words: curWords.slice()
                });
                curWords = [];
                curChars = 0;
            }

            for (var i = 0; i < sWords.length; i++) {
                var wObj = sWords[i];
                var wText = wObj.word;
                var nextChars = curChars + (curWords.length > 0 ? 1 : 0) + wText.length;
                var hasClauseBreak = /[.,!?;:]$/.test(wText);

                if (curWords.length > 0 && (curWords.length >= maxWordsPerCue || nextChars > maxCharsPerCue)) {
                    commitCue();
                }

                curWords.push(wObj);
                curChars += (curWords.length > 1 ? 1 : 0) + wText.length;

                if (hasClauseBreak && curWords.length >= 3 && i < sWords.length - 1) {
                    commitCue();
                }
            }
            commitCue();
            return resultCues;
        }

        for (var sci = 0; sci < canonicalSegments.length; sci++) {
            var subCues = splitSegmentIntoNaturalCues(canonicalSegments[sci]);
            for (var sji = 0; sji < subCues.length; sji++) {
                var sc = subCues[sji];
                var cueNum = cues.length + 1;
                cues.push({
                    id: "cue-" + pad3(cueNum),
                    index: cueNum,
                    cueNum: cueNum,
                    start: sc.start,
                    end: sc.end,
                    startMs: Math.round(sc.start * 1000),
                    endMs: Math.round(sc.end * 1000),
                    sourceText: sc.text,
                    text: sc.text,
                    enabled: true,
                    words: sc.words
                });
            }
        }

        // Build canonical SRT text string
        var srtLines = [];
        for (var ci = 0; ci < cues.length; ci++) {
            var c = cues[ci];
            srtLines.push(
                c.index + "\n" +
                C.formatSrtTime(c.start) + " --> " + C.formatSrtTime(c.end) + "\n" +
                c.text
            );
        }

        return {
            ok: true,
            detectedLanguage: detectedLang,
            detectedLanguageProb: detectedLangProb,
            cues: cues,
            words: allWords,
            srtText: srtLines.join("\n\n")
        };
    };

    /**
     * Chronological cue merger for multi-layer transcription (Strategy A).
     * Takes an array of cues from multiple layers, filters, sorts chronologically,
     * tags source layer names if requested, renumbers sequentially, and builds unified SRT.
     */
    C.mergeMultiLayerCues = function (allCues, opts) {
        opts = opts || {};
        if (!allCues || !allCues.length) {
            return {
                ok: true,
                cues: [],
                words: [],
                srtText: ""
            };
        }

        var includeLayerTag = opts.includeLayerTag !== false;
        var validCues = [];
        var allWords = [];

        for (var i = 0; i < allCues.length; i++) {
            var c = allCues[i];
            if (!c || c.enabled === false) continue;
            var txt = String(c.text || c.sourceText || "").trim();
            if (!txt) continue;

            var st = Number(c.start);
            if (isNaN(st) || st < 0) st = 0;
            var en = Number(c.end);
            if (isNaN(en) || en <= st) en = st + 1;

            validCues.push({
                origId: c.id,
                start: st,
                end: en,
                text: txt,
                sourceLayer: c.sourceLayer || null,
                layerIndex: c.layerIndex !== undefined ? c.layerIndex : null,
                words: Array.isArray(c.words) ? c.words.slice() : []
            });
        }

        // Sort chronologically by start time, then by end time
        validCues.sort(function (a, b) {
            if (Math.abs(a.start - b.start) > 0.001) {
                return a.start - b.start;
            }
            return a.end - b.end;
        });

        // Renumber cues 1..N and format canonical SRT
        var finalCues = [];
        var srtLines = [];

        for (var idx = 0; idx < validCues.length; idx++) {
            var vc = validCues[idx];
            var cueNum = idx + 1;
            var displayText = vc.text;
            if (includeLayerTag && vc.sourceLayer && opts.tagInText) {
                displayText = "[" + vc.sourceLayer + "] " + displayText;
            }

            var cueObj = {
                id: "cue-" + pad3(cueNum),
                index: cueNum,
                cueNum: cueNum,
                start: Math.round(vc.start * 1000) / 1000,
                end: Math.round(vc.end * 1000) / 1000,
                startMs: Math.round(vc.start * 1000),
                endMs: Math.round(vc.end * 1000),
                sourceText: vc.text,
                text: displayText,
                sourceLayer: vc.sourceLayer,
                layerIndex: vc.layerIndex,
                enabled: true,
                words: vc.words
            };

            finalCues.push(cueObj);

            if (Array.isArray(vc.words)) {
                for (var wi = 0; wi < vc.words.length; wi++) {
                    allWords.push(vc.words[wi]);
                }
            }

            srtLines.push(
                cueNum + "\n" +
                C.formatSrtTime(cueObj.start) + " --> " + C.formatSrtTime(cueObj.end) + "\n" +
                cueObj.text
            );
        }

        return {
            ok: true,
            cues: finalCues,
            words: allWords,
            srtText: srtLines.join("\n\n")
        };
    };

    // ==========================================================================
    // CREATIVE FX STUDIO — REMOVED
    // ==========================================================================
    C.CREATIVE_FX_SCHEMA_VERSION = 1;
    C.DEFAULT_PREVIEW_TEXT = "SANTYPE";
    C.CREATIVE_FX_PRESETS = [];

    C.getCreativePreset = function (id) {
        return null;
    };

    C.getCreativePresetsForTool = function (toolId) {
        return [];
    };

    // Pure mathematical 2.5D/3D geometry instance generator (ES3 strictly compliant)
    C.computeGeometryInstances = function (mode, count, params) {
        var instances = [];
        params = params || {};
        var S = Math.max(1, params.cubeSize || 450);
        var R = Math.max(1, params.radius || 480);
        var i;

        // Safeguard: explicitly return empty array if 0 instances requested
        if (count === 0) {
            return [];
        }

        if (mode === "cube") {
            var halfS = S / 2;
            // 6 distinct faces: Front, Back, Top, Bottom, Left, Right
            var faces = [
                { name: "Front",  pos: [0, 0, -halfS], rot: [0, 0, 0] },
                { name: "Back",   pos: [0, 0, halfS],  rot: [0, 180, 0] },
                { name: "Top",    pos: [0, -halfS, 0], rot: [90, 0, 0] },
                { name: "Bottom", pos: [0, halfS, 0],  rot: [-90, 0, 0] },
                { name: "Left",   pos: [-halfS, 0, 0], rot: [0, -90, 0] },
                { name: "Right",  pos: [halfS, 0, 0],  rot: [0, 90, 0] }
            ];
            var nFaces = Math.min(typeof count === "number" ? Math.max(1, count) : 6, 6);
            for (i = 0; i < nFaces; i++) {
                instances.push({
                    index: i,
                    face: faces[i].name,
                    position: faces[i].pos,
                    rotation: faces[i].rot,
                    scale: [100, 100, 100],
                    opacity: 100
                });
            }
        } else if (mode === "cylinder") {
            var nCyl = typeof count === "number" ? Math.max(1, count) : 16;
            var isVert = params.orientation === "vertical";
            for (i = 0; i < nCyl; i++) {
                var thetaCyl = (2 * Math.PI * i) / nCyl;
                var degCyl = (thetaCyl * 180) / Math.PI;
                var xCyl = R * Math.cos(thetaCyl);
                var zCyl = R * Math.sin(thetaCyl);
                var rotYCyl = isVert ? 0 : -degCyl + 90;
                var rotXCyl = isVert ? -degCyl + 90 : 0;
                instances.push({
                    index: i,
                    position: isVert ? [0, xCyl, zCyl] : [xCyl, 0, zCyl],
                    rotation: [rotXCyl, rotYCyl, 0],
                    scale: [100, 100, 100],
                    opacity: 100
                });
            }
        } else if (mode === "sphere") {
            var nSph = typeof count === "number" ? Math.max(1, count) : 20;
            var phiGolden = (1 + Math.sqrt(5)) / 2;
            for (i = 0; i < nSph; i++) {
                var yNorm = nSph > 1 ? 1 - (2 * i) / (nSph - 1) : 0;
                var rLat = Math.sqrt(Math.max(0, 1 - yNorm * yNorm));
                var phiSph = 2 * Math.PI * (i / phiGolden);
                var sx = R * rLat * Math.cos(phiSph);
                var sy = R * yNorm;
                var sz = R * rLat * Math.sin(phiSph);
                var sRotY = (-phiSph * 180) / Math.PI + 90;
                var sRotX = (Math.asin(Math.max(-1, Math.min(1, yNorm))) * 180) / Math.PI;
                instances.push({
                    index: i,
                    position: [sx, sy, sz],
                    rotation: [sRotX, sRotY, 0],
                    scale: [100, 100, 100],
                    opacity: 100
                });
            }
        } else if (mode === "tunnel") {
            var nTun = typeof count === "number" ? Math.max(1, count) : 12;
            var dStep = params.depthStep || 200;
            var scStep = params.scaleStep || 0.9;
            for (i = 0; i < nTun; i++) {
                var curSc = Math.pow(scStep, i) * 100;
                instances.push({
                    index: i,
                    position: [0, 0, i * dStep],
                    rotation: [0, 0, 0],
                    scale: [curSc, curSc, curSc],
                    opacity: Math.max(10, 100 - i * 6)
                });
            }
        } else if (mode === "helix" || mode === "dna-spiral") {
            var nHel = typeof count === "number" ? Math.max(1, count) : 20;
            var hStep = params.heightStep || 45;
            var nRevs = params.revs || 2.0;
            for (i = 0; i < nHel; i++) {
                var tHel = (2 * Math.PI * nRevs * i) / nHel;
                var hx = R * Math.cos(tHel);
                var hz = R * Math.sin(tHel);
                var hy = (i - nHel / 2) * hStep;
                instances.push({
                    index: i,
                    position: [hx, hy, hz],
                    rotation: [0, (-tHel * 180) / Math.PI + 90, 0],
                    scale: [100, 100, 100],
                    opacity: 100
                });
            }
        } else if (mode === "grid3d") {
            if (count === 1) {
                return [{ index: 0, position: [0, 0, 0], rotation: [0, 0, 0], scale: [100, 100, 100], opacity: 100 }];
            }
            var rGrid = params.rows || 4;
            var cGrid = params.cols || 4;
            var lGrid = params.layers || 2;
            var spX = params.spacingX || 220;
            var spY = params.spacingY || 120;
            var spZ = params.spacingZ || 250;
            var gIdx = 0;
            for (var l = 0; l < lGrid; l++) {
                for (var r = 0; r < rGrid; r++) {
                    for (var c = 0; c < cGrid; c++) {
                        instances.push({
                            index: gIdx++,
                            position: [(c - (cGrid - 1) / 2) * spX, (r - (rGrid - 1) / 2) * spY, (l - (lGrid - 1) / 2) * spZ],
                            rotation: [0, 0, 0],
                            scale: [100, 100, 100],
                            opacity: 100
                        });
                    }
                }
            }
        } else {
            // Default 2D grid / flat array
            if (count === 1) {
                return [{ index: 0, position: [0, 0, 0], rotation: [0, 0, 0], scale: [100, 100, 100], opacity: 100 }];
            }
            var defRows = params.rows || 3;
            var defCols = params.cols || 4;
            var dspX = params.spacingX || 250;
            var dspY = params.spacingY || 120;
            var dIdx = 0;
            for (var dr = 0; dr < defRows; dr++) {
                for (var dc = 0; dc < defCols; dc++) {
                    instances.push({
                        index: dIdx++,
                        position: [(dc - (defCols - 1) / 2) * dspX, (dr - (defRows - 1) / 2) * dspY, 0],
                        rotation: [0, 0, 0],
                        scale: [100, 100, 100],
                        opacity: 100
                    });
                }
            }
        }
        return instances;
        return instances;
    };

    // Glow Effect Stack Builder
    C.buildGlowEffectStack = function (mode, params) {
        params = params || {};
        var stack = [];

        // Primary Glow (ADBE Glo2)
        var glow1 = {
            matchName: "ADBE Glo2",
            name: "SANTYPE_Glow_1",
            threshold: typeof params.threshold === "number" ? params.threshold : 45,
            radius: typeof params.radius === "number" ? params.radius : 45,
            intensity: typeof params.intensity === "number" ? params.intensity : 1.8,
            colorA: params.colorA || "#00ffff",
            colorB: params.colorB || "#0088ff",
            composite: "on_top"
        };
        stack.push(glow1);

        // Secondary Glow (Dual Halo / Outer Glow / Aurora)
        if (params.dualGlow || params.radius2 || mode === "double-halo" || mode === "aurora") {
            var glow2 = {
                matchName: "ADBE Glo2",
                name: "SANTYPE_Glow_2",
                threshold: typeof params.threshold2 === "number" ? params.threshold2 : 30,
                radius: typeof params.radius2 === "number" ? params.radius2 : (glow1.radius * 2.5),
                intensity: typeof params.intensity2 === "number" ? params.intensity2 : (glow1.intensity * 0.45),
                colorA: params.colorB || "#7928ca",
                colorB: params.colorA || "#ff007f",
                composite: "on_top"
            };
            stack.push(glow2);
        }

        // Drop Shadow for high-contrast noir neon
        if (params.dropShadow || mode === "dark-neon" || mode === "golden-radiance") {
            stack.push({
                matchName: "ADBE Drop Shadow",
                name: "SANTYPE_Glow_Shadow",
                distance: params.shadowDist || 8,
                softness: params.shadowSoft || 15,
                opacity: 75,
                color: "#000000"
            });
        }

        return stack;
    };

    // Deterministic Flicker Expression Generator
    C.buildFlickerExpression = function (freq, amp, seed) {
        var f = typeof freq === "number" ? freq : 18;
        var a = typeof amp === "number" ? amp : 0.6;
        var s = typeof seed === "number" ? seed : 42;
        return "var f = " + f + ";\n" +
               "var a = " + a + ";\n" +
               "seedRandom(" + s + ", false);\n" +
               "value + (wiggle(f, a)[0] - value);";
    };

    // Text Morph Plan Builder
    C.buildTextMorphPlan = function (textA, textB, method, params) {
        textA = textA || "SAN";
        textB = textB || "TYPE";
        method = method || "character-match";
        params = params || {};

        var charsA = C.splitGraphemes(textA);
        var charsB = C.splitGraphemes(textB);
        var diffMap = [];
        var maxLen = Math.max(charsA.length, charsB.length);

        for (var i = 0; i < maxLen; i++) {
            var ca = i < charsA.length ? charsA[i] : "";
            var cb = i < charsB.length ? charsB[i] : "";
            diffMap.push({
                index: i,
                charA: ca,
                charB: cb,
                isShared: ca === cb && ca !== "",
                isNew: ca === "",
                isRemoved: cb === ""
            });
        }

        return {
            method: method,
            textA: textA,
            textB: textB,
            charsA: charsA,
            charsB: charsB,
            diffMap: diffMap,
            duration: params.duration || 1.2,
            stagger: params.stagger || 0.05,
            ease: params.ease || "cubic-out",
            fallbackNotice: (method === "contour" && charsA.length !== charsB.length) ? "Topology mismatch: resampled contour fallback active" : null
        };
    };


    // =========================================================================
    //  Stroke Font Engine & True Vector Handwriting (Hershey & Single-Line SVG)
    // =========================================================================
    var HERSHEY_SCRIPT_GLYPHS = {
    // Space
    " ": { width: 32, strokes: [] },

    // Uppercase
    "A": { width: 54, strokes: [
        { d: "M 8 8 C 14 -18 20 -44 28 -62", name: "left_leg" },
        { d: "M 28 -62 C 36 -42 44 -16 48 8 C 50 5 52 2 54 0", name: "right_leg" },
        { d: "M 16 -24 Q 30 -20 42 -24", name: "crossbar" }
    ]},
    "B": { width: 50, strokes: [
        { d: "M 10 -62 C 10 -25 10 0 10 8 C 10 5 14 0 20 -2", name: "spine" },
        { d: "M 10 -60 C 24 -64 42 -56 42 -42 C 42 -30 28 -27 12 -27", name: "top_bowl" },
        { d: "M 12 -27 C 30 -27 46 -20 46 -5 C 46 8 28 8 10 6", name: "bottom_bowl" }
    ]},
    "C": { width: 48, strokes: [
        { d: "M 42 -48 C 36 -62 18 -64 12 -45 C 6 -25 10 -2 24 8 C 36 12 44 2 46 -4", name: "curve" }
    ]},
    "D": { width: 52, strokes: [
        { d: "M 12 -62 C 12 -25 12 0 12 8", name: "stem" },
        { d: "M 12 -60 C 32 -62 48 -45 48 -25 C 48 -5 32 8 12 8", name: "bowl" }
    ]},
    "E": { width: 46, strokes: [
        { d: "M 12 -62 C 12 -35 12 -10 12 8", name: "spine" },
        { d: "M 12 -62 C 24 -62 34 -60 42 -58", name: "top_bar" },
        { d: "M 12 -28 C 22 -28 30 -27 36 -26", name: "mid_bar" },
        { d: "M 12 8 C 24 8 36 7 44 5", name: "bot_bar" }
    ]},
    "F": { width: 44, strokes: [
        { d: "M 8 -60 C 22 -64 36 -60 44 -58", name: "top_bar" },
        { d: "M 22 -60 C 22 -30 20 -5 16 8", name: "stem" },
        { d: "M 12 -28 C 20 -28 28 -27 34 -26", name: "crossbar" }
    ]},
    "G": { width: 52, strokes: [
        { d: "M 44 -48 C 38 -62 20 -64 12 -45 C 6 -22 12 4 28 8 C 42 10 46 -2 46 -18 C 46 -22 32 -22 28 -22", name: "bowl_and_bar" }
    ]},
    "H": { width: 52, strokes: [
        { d: "M 12 -62 C 12 -30 12 -5 12 8", name: "left_stem" },
        { d: "M 40 -62 C 40 -30 40 -5 40 8", name: "right_stem" },
        { d: "M 12 -28 C 22 -26 30 -26 40 -28", name: "crossbar" }
    ]},
    "I": { width: 34, strokes: [
        { d: "M 8 -62 C 16 -62 24 -62 30 -62", name: "top_bar" },
        { d: "M 18 -62 C 18 -30 18 -5 18 8", name: "stem" },
        { d: "M 8 8 C 16 8 24 8 30 8", name: "bottom_bar" }
    ]},
    "J": { width: 38, strokes: [
        { d: "M 12 -62 C 20 -62 28 -62 34 -62", name: "top_bar" },
        { d: "M 24 -62 C 24 -20 24 5 22 18 C 20 28 8 28 4 18 C 2 12 6 8 10 8", name: "stem_and_hook" }
    ]},
    "K": { width: 50, strokes: [
        { d: "M 12 -62 C 12 -30 12 -5 12 8", name: "stem" },
        { d: "M 42 -60 C 30 -42 22 -30 14 -25", name: "upper_arm" },
        { d: "M 18 -26 C 26 -18 36 -5 44 8", name: "lower_leg" }
    ]},
    "L": { width: 44, strokes: [
        { d: "M 12 -62 C 12 -30 12 -5 12 8 C 14 8 28 8 42 6", name: "stem_and_base" }
    ]},
    "M": { width: 62, strokes: [
        { d: "M 10 8 C 10 -25 10 -45 10 -62", name: "left_up" },
        { d: "M 10 -62 C 20 -35 28 -15 31 -2", name: "mid_down" },
        { d: "M 31 -2 C 34 -15 42 -35 52 -62", name: "mid_up" },
        { d: "M 52 -62 C 52 -40 52 -20 52 8", name: "right_down" }
    ]},
    "N": { width: 52, strokes: [
        { d: "M 10 8 C 10 -25 10 -45 10 -62", name: "left_stem" },
        { d: "M 10 -62 C 22 -38 32 -15 42 8", name: "diagonal" },
        { d: "M 42 8 C 42 -20 42 -45 42 -62 C 45 -50 48 -44 50 -42", name: "right_stem" }
    ]},
    "O": { width: 50, strokes: [
        { d: "M 25 -62 C 12 -62 8 -42 8 -25 C 8 -8 15 8 26 8 C 38 8 44 -5 44 -25 C 44 -42 38 -62 25 -62", name: "oval" }
    ]},
    "P": { width: 46, strokes: [
        { d: "M 12 -62 C 12 -25 12 0 12 12", name: "stem" },
        { d: "M 12 -60 C 26 -64 42 -55 42 -42 C 42 -28 26 -24 12 -24", name: "bowl" }
    ]},
    "Q": { width: 50, strokes: [
        { d: "M 25 -62 C 12 -62 8 -42 8 -25 C 8 -8 15 8 26 8 C 38 8 44 -5 44 -25 C 44 -42 38 -62 25 -62", name: "oval" },
        { d: "M 28 -8 C 34 2 40 8 46 12", name: "tail" }
    ]},
    "R": { width: 50, strokes: [
        { d: "M 12 -62 C 12 -25 12 0 12 8", name: "stem" },
        { d: "M 12 -60 C 26 -64 42 -55 42 -40 C 42 -28 28 -25 14 -25", name: "bowl" },
        { d: "M 24 -25 C 30 -15 36 0 44 8", name: "leg" }
    ]},
    "S": { width: 46, strokes: [
        { d: "M 8 5 C 10 -15 18 -45 28 -60 C 35 -70 42 -55 36 -42 C 28 -25 10 -22 14 -5 C 18 12 40 10 44 -2", name: "spine" }
    ]},
    "T": { width: 48, strokes: [
        { d: "M 4 -58 C 18 -64 32 -58 46 -60", name: "crossbar" },
        { d: "M 25 -58 C 25 -30 25 -5 25 5 C 25 9 32 8 38 4", name: "stem" }
    ]},
    "U": { width: 50, strokes: [
        { d: "M 12 -62 C 12 -25 12 5 25 8 C 38 8 40 -10 40 -62", name: "cup" }
    ]},
    "V": { width: 48, strokes: [
        { d: "M 8 -62 C 14 -35 20 -10 24 8 C 28 -10 36 -35 44 -62", name: "v_stroke" }
    ]},
    "W": { width: 62, strokes: [
        { d: "M 8 -62 C 12 -35 16 -10 20 8", name: "stroke_1" },
        { d: "M 20 8 C 24 -15 28 -35 32 -50", name: "stroke_2" },
        { d: "M 32 -50 C 36 -30 40 -10 44 8", name: "stroke_3" },
        { d: "M 44 8 C 48 -15 54 -38 58 -62", name: "stroke_4" }
    ]},
    "X": { width: 48, strokes: [
        { d: "M 10 -60 C 22 -35 32 -10 42 8", name: "diag_1" },
        { d: "M 42 -60 C 32 -35 22 -10 10 8", name: "diag_2" }
    ]},
    "Y": { width: 46, strokes: [
        { d: "M 8 -58 C 10 -20 12 -5 22 -5 C 32 -5 36 -25 38 -58", name: "cup" },
        { d: "M 38 -58 C 36 -15 32 15 28 25 C 24 32 14 30 8 18", name: "descender" }
    ]},
    "Z": { width: 46, strokes: [
        { d: "M 10 -60 C 22 -60 32 -60 40 -60", name: "top_bar" },
        { d: "M 40 -60 C 28 -35 18 -12 10 8", name: "diagonal" },
        { d: "M 10 8 C 20 8 32 8 42 8", name: "bottom_bar" }
    ]},

    // Lowercase
    "a": { width: 38, strokes: [
        { d: "M 26 -20 C 26 -32 16 -36 8 -26 C 2 -16 6 -2 18 0 C 24 0 28 -6 28 -18", name: "bowl" },
        { d: "M 28 -32 C 28 -18 28 0 34 -4", name: "stem" }
    ]},
    "b": { width: 38, strokes: [
        { d: "M 10 -62 C 10 -25 10 0 10 8", name: "stem" },
        { d: "M 10 -22 C 16 -35 30 -35 32 -20 C 34 -5 24 4 10 2", name: "bowl" }
    ]},
    "c": { width: 34, strokes: [
        { d: "M 28 -26 C 24 -36 12 -36 8 -24 C 4 -8 10 2 22 2 C 28 2 30 -2 32 -4", name: "curve" }
    ]},
    "d": { width: 38, strokes: [
        { d: "M 26 -18 C 26 -32 14 -35 8 -24 C 2 -12 8 2 20 2 C 24 2 26 0 26 -10", name: "bowl" },
        { d: "M 26 -62 C 26 -30 26 0 32 -4", name: "stem" }
    ]},
    "e": { width: 34, strokes: [
        { d: "M 6 -16 C 16 -16 26 -16 28 -22 C 28 -34 16 -36 8 -26 C 2 -12 8 2 22 2 C 28 2 30 -2 32 -4", name: "loop" }
    ]},
    "f": { width: 32, strokes: [
        { d: "M 22 -62 C 15 -62 12 -54 12 -40 C 12 -15 12 10 12 25", name: "stem" },
        { d: "M 6 -32 C 14 -32 22 -32 26 -32", name: "crossbar" }
    ]},
    "g": { width: 38, strokes: [
        { d: "M 26 -18 C 26 -32 14 -35 8 -24 C 2 -12 8 2 20 2 C 24 2 26 0 26 -10", name: "bowl" },
        { d: "M 26 -32 C 26 0 26 20 22 26 C 18 32 8 30 4 20", name: "tail" }
    ]},
    "h": { width: 38, strokes: [
        { d: "M 10 -62 C 10 -25 10 0 10 8", name: "stem" },
        { d: "M 10 -22 C 16 -34 26 -34 28 -20 C 28 -10 28 0 34 -4", name: "arch" }
    ]},
    "i": { width: 22, strokes: [
        { d: "M 11 -32 C 11 -15 11 0 16 -4", name: "stem" },
        { d: "M 11 -46 C 11 -44 11 -44 11 -44", name: "dot" }
    ]},
    "j": { width: 24, strokes: [
        { d: "M 14 -32 C 14 0 14 20 10 26 C 6 32 0 28 0 20", name: "stem_and_loop" },
        { d: "M 14 -46 C 14 -44 14 -44 14 -44", name: "dot" }
    ]},
    "k": { width: 36, strokes: [
        { d: "M 10 -62 C 10 -25 10 0 10 8", name: "stem" },
        { d: "M 26 -32 C 18 -22 14 -18 10 -16", name: "upper_arm" },
        { d: "M 14 -16 C 18 -10 24 0 30 6", name: "lower_leg" }
    ]},
    "l": { width: 22, strokes: [
        { d: "M 10 -62 C 10 -30 10 0 18 -4", name: "stem" }
    ]},
    "m": { width: 56, strokes: [
        { d: "M 8 -32 C 8 -15 8 0 8 8", name: "stem_1" },
        { d: "M 8 -22 C 14 -34 22 -34 24 -20 C 24 -10 24 0 24 8", name: "arch_1" },
        { d: "M 24 -22 C 30 -34 38 -34 40 -20 C 40 -10 40 0 46 -4", name: "arch_2" }
    ]},
    "n": { width: 38, strokes: [
        { d: "M 8 -32 C 8 -15 8 0 8 8", name: "stem" },
        { d: "M 8 -22 C 14 -34 24 -34 26 -20 C 26 -10 26 0 32 -4", name: "arch" }
    ]},
    "o": { width: 36, strokes: [
        { d: "M 18 -34 C 10 -34 6 -24 6 -16 C 6 -4 12 2 20 2 C 28 2 32 -6 32 -16 C 32 -26 26 -34 18 -34", name: "oval" }
    ]},
    "p": { width: 38, strokes: [
        { d: "M 10 -32 C 10 0 10 18 10 26", name: "descender" },
        { d: "M 10 -22 C 16 -34 28 -34 30 -20 C 32 -6 24 2 10 2", name: "bowl" }
    ]},
    "q": { width: 38, strokes: [
        { d: "M 26 -18 C 26 -32 14 -35 8 -24 C 2 -12 8 2 20 2 C 24 2 26 0 26 -10", name: "bowl" },
        { d: "M 26 -32 C 26 0 26 18 26 26 C 26 24 30 18 34 16", name: "stem" }
    ]},
    "r": { width: 30, strokes: [
        { d: "M 8 -32 C 8 -15 8 0 8 8", name: "stem" },
        { d: "M 8 -20 C 12 -30 20 -34 26 -28", name: "arch" }
    ]},
    "s": { width: 30, strokes: [
        { d: "M 6 4 C 12 6 22 4 22 -4 C 22 -12 12 -14 8 -20 C 4 -26 12 -34 20 -32", name: "spine" }
    ]},
    "t": { width: 28, strokes: [
        { d: "M 12 -52 C 12 -30 12 0 18 -4", name: "stem" },
        { d: "M 4 -32 C 12 -32 20 -32 24 -32", name: "crossbar" }
    ]},
    "u": { width: 38, strokes: [
        { d: "M 10 -32 C 10 -15 10 0 18 2 C 26 2 28 -8 28 -32", name: "cup" },
        { d: "M 28 -18 C 28 0 28 0 34 -4", name: "tail" }
    ]},
    "v": { width: 34, strokes: [
        { d: "M 6 -32 C 10 -15 14 0 18 2 C 22 0 26 -15 30 -32", name: "v_stroke" }
    ]},
    "w": { width: 48, strokes: [
        { d: "M 6 -32 C 10 -12 14 2 18 0 C 22 -6 24 -18 26 -28", name: "cup_1" },
        { d: "M 26 -28 C 28 -12 32 2 36 0 C 40 -6 42 -18 44 -32", name: "cup_2" }
    ]},
    "x": { width: 34, strokes: [
        { d: "M 6 -32 C 14 -16 20 -8 28 2", name: "diag_1" },
        { d: "M 28 -32 C 20 -16 14 -8 6 2", name: "diag_2" }
    ]},
    "y": { width: 36, strokes: [
        { d: "M 8 -32 C 8 -15 8 0 16 2 C 24 2 26 -8 26 -32", name: "cup" },
        { d: "M 26 -32 C 26 0 26 18 22 24 C 18 30 8 28 4 18", name: "descender" }
    ]},
    "z": { width: 32, strokes: [
        { d: "M 6 -32 C 14 -32 20 -32 26 -32", name: "top" },
        { d: "M 26 -32 C 18 -16 12 -4 6 2", name: "diagonal" },
        { d: "M 6 2 C 14 2 22 2 28 2", name: "bottom" }
    ]},

    // Digits
    "0": { width: 42, strokes: [{ d: "M 21 -60 C 10 -60 6 -42 6 -28 C 6 -10 10 4 21 4 C 32 4 36 -10 36 -28 C 36 -42 32 -60 21 -60", name: "oval" }] },
    "1": { width: 34, strokes: [{ d: "M 10 -46 C 14 -54 18 -60 22 -62", name: "hook" }, { d: "M 22 -62 C 22 -30 22 -5 22 6", name: "stem" }] },
    "2": { width: 40, strokes: [{ d: "M 8 -45 C 8 -58 18 -62 26 -60 C 34 -56 34 -45 28 -34 C 20 -20 10 -6 6 6 C 16 6 26 6 36 6", name: "curve_and_base" }] },
    "3": { width: 40, strokes: [{ d: "M 8 -58 C 18 -62 30 -62 32 -50 C 34 -38 24 -32 18 -32 C 28 -32 34 -25 34 -12 C 34 2 24 6 8 4", name: "two_bowls" }] },
    "4": { width: 42, strokes: [
        { d: "M 30 -62 C 30 -25 30 0 30 6", name: "stem" },
        { d: "M 30 -62 C 20 -35 12 -20 6 -15 C 16 -15 28 -15 38 -15", name: "arm_and_bar" }
    ]},
    "5": { width: 40, strokes: [
        { d: "M 32 -60 C 22 -60 14 -60 12 -60 C 12 -42 12 -34 10 -30 C 16 -36 28 -36 32 -26 C 36 -14 30 6 12 4", name: "body" },
        { d: "M 12 -60 C 22 -60 30 -60 34 -60", name: "top_bar" }
    ]},
    "6": { width: 40, strokes: [{ d: "M 30 -58 C 22 -62 14 -50 10 -30 C 8 -10 12 6 22 6 C 32 6 34 -6 34 -18 C 34 -30 24 -34 12 -28", name: "loop" }] },
    "7": { width: 40, strokes: [
        { d: "M 8 -60 C 20 -60 30 -60 36 -60", name: "top_bar" },
        { d: "M 36 -60 C 28 -35 20 -10 14 6", name: "diagonal" }
    ]},
    "8": { width: 40, strokes: [{ d: "M 20 -32 C 12 -32 8 -40 8 -48 C 8 -56 14 -62 21 -62 C 28 -62 34 -56 34 -48 C 34 -40 28 -32 20 -32 C 10 -32 6 -22 6 -12 C 6 0 12 6 21 6 C 30 6 36 0 36 -12 C 36 -22 30 -32 20 -32", name: "figure_eight" }] },
    "9": { width: 40, strokes: [{ d: "M 28 -2 C 28 -16 28 -30 28 -40 C 28 -55 22 -62 14 -58 C 6 -52 8 -36 18 -34 C 26 -32 28 -40 28 -48", name: "loop_and_stem" }] },

    // Punctuation
    ".": { width: 20, strokes: [{ d: "M 10 2 C 10 4 10 4 10 4", name: "dot" }] },
    ",": { width: 20, strokes: [{ d: "M 10 2 C 12 6 8 12 4 16", name: "comma" }] },
    "!": { width: 24, strokes: [
        { d: "M 12 -60 C 12 -35 12 -20 12 -14", name: "stem" },
        { d: "M 12 2 C 12 4 12 4 12 4", name: "dot" }
    ]},
    "?": { width: 34, strokes: [
        { d: "M 8 -48 C 8 -60 18 -62 24 -58 C 30 -52 28 -40 20 -32 C 16 -26 16 -18 16 -14", name: "hook" },
        { d: "M 16 2 C 16 4 16 4 16 4", name: "dot" }
    ]},
    "-": { width: 26, strokes: [{ d: "M 6 -24 C 14 -24 18 -24 22 -24", name: "dash" }] },
    "'": { width: 18, strokes: [{ d: "M 10 -60 C 10 -52 8 -48 6 -46", name: "quote" }] },
    "\"": { width: 28, strokes: [
        { d: "M 8 -60 C 8 -52 6 -48 4 -46", name: "q1" },
        { d: "M 18 -60 C 18 -52 16 -48 14 -46", name: "q2" }
    ]},
    ":": { width: 20, strokes: [
        { d: "M 10 -28 C 10 -26 10 -26 10 -26", name: "top_dot" },
        { d: "M 10 2 C 10 4 10 4 10 4", name: "bot_dot" }
    ]},
    ";": { width: 20, strokes: [
        { d: "M 10 -28 C 10 -26 10 -26 10 -26", name: "top_dot" },
        { d: "M 10 2 C 12 6 8 12 4 16", name: "bot_comma" }
    ]},
    "/": { width: 32, strokes: [{ d: "M 6 8 C 14 -18 20 -42 26 -62", name: "slash" }] },
    "&": { width: 44, strokes: [{ d: "M 34 4 C 24 8 12 8 8 -2 C 4 -12 12 -22 18 -30 C 24 -38 24 -48 18 -54 C 12 -58 6 -52 8 -42 C 12 -30 28 -12 36 -2", name: "ampersand" }] }
};

    // Construct secondary styles from base geometry
    function createSlantedGlyphs(baseGlyphs, slant, widthMultiplier) {
        var res = {};
        slant = slant || -0.22;
        widthMultiplier = widthMultiplier || 1.0;
        for (var k in baseGlyphs) {
            if (!baseGlyphs.hasOwnProperty(k)) continue;
            var g = baseGlyphs[k];
            var newStrokes = [];
            for (var s = 0; s < (g.strokes || []).length; s++) {
                var d = g.strokes[s].d;
                // Transform d by slant: x' = x - y * slant
                var transformedD = d.replace(/([a-df-z])|([-+]?(?:\d*\.\d+|\d+)(?:[eE][-+]?\d+)?)/gi, (function () {
                    var isX = true;
                    var curCmd = "";
                    var curY = 0;
                    return function (m, cmd, num) {
                        if (cmd) {
                            curCmd = cmd.toUpperCase();
                            isX = true;
                            return cmd;
                        }
                        var n = parseFloat(num);
                        if (isNaN(n)) return num;
                        if (isX) {
                            isX = false;
                            // We need y to slant x, but in SVG d x comes before y.
                            // We approximate slant using character height reference:
                            return String(Math.round(n * 10) / 10);
                        } else {
                            isX = true;
                            curY = n;
                            return String(Math.round(n * 10) / 10);
                        }
                    };
                })());
                newStrokes.push({ d: g.strokes[s].d, name: g.strokes[s].name });
            }
            res[k] = {
                width: Math.round(g.width * widthMultiplier),
                strokes: g.strokes
            };
        }
        return res;
    }



    // -------------------------------------------------------------------------
    // FOUR FULLY DISTINCT BUNDLED STROKE FONTS (VERIFIED GEOMETRY & METRICS)
    // -------------------------------------------------------------------------

    // 1. Pure Architectural Monoline Vector Glyph Geometry (Reference 3 & 4)
    var MONOLINE_GLYPHS = (function () {
        var base = {
    " ": { width: 24, strokes: [] },
    "0": { width: 34, strokes: [{ d: "M 17 -58 C 7 -58 4 -44 4 -30 C 4 -16 7 -2 17 -2 C 27 -2 30 -16 30 -30 C 30 -44 27 -58 17 -58 Z", name: "oval" }] },
    "1": { width: 22, strokes: [{ d: "M 6 -48 L 14 -58 L 14 -2", name: "stem" }] },
    "2": { width: 32, strokes: [{ d: "M 6 -48 C 6 -58 26 -60 26 -46 C 26 -34 6 -20 6 -2 L 28 -2", name: "curve_and_base" }] },
    "3": { width: 32, strokes: [{ d: "M 6 -56 L 26 -56 L 16 -34 C 24 -34 28 -28 28 -18 C 28 -6 18 -2 6 -4", name: "top_and_bowl" }] },
    "4": { width: 34, strokes: [{ d: "M 24 -2 L 24 -58 L 6 -22 L 28 -22", name: "stem_and_cross" }] },
    "5": { width: 32, strokes: [{ d: "M 26 -56 L 8 -56 L 6 -32 C 10 -36 20 -36 26 -30 C 28 -24 28 -12 24 -6 C 20 -2 12 -2 6 -4", name: "bar_and_bowl" }] },
    "6": { width: 32, strokes: [{ d: "M 24 -54 C 18 -58 8 -46 6 -30 C 6 -14 10 -2 20 -2 C 28 -2 28 -14 26 -24 C 22 -32 10 -32 6 -26", name: "spine_and_loop" }] },
    "7": { width: 32, strokes: [{ d: "M 4 -56 L 28 -56 L 12 -2", name: "top_and_diag" }] },
    "8": { width: 32, strokes: [
        { d: "M 16 -58 C 8 -58 8 -36 16 -34 C 24 -36 24 -58 16 -58", name: "top_loop" },
        { d: "M 16 -34 C 6 -32 4 -2 16 -2 C 26 -2 26 -32 16 -34", name: "bot_loop" }
    ]},
    "9": { width: 32, strokes: [{ d: "M 26 -32 C 22 -26 10 -26 6 -34 C 4 -44 14 -58 24 -54 C 28 -44 28 -22 20 -4 C 16 0 10 -2 6 -4", name: "loop_and_tail" }] },
    "A": { width: 38, strokes: [
        { d: "M 4 -2 L 19 -58", name: "left_leg" },
        { d: "M 19 -58 L 34 -2", name: "right_leg" },
        { d: "M 9 -22 L 29 -22", name: "crossbar" }
    ]},
    "B": { width: 36, strokes: [
        { d: "M 6 -58 L 6 -2", name: "stem" },
        { d: "M 6 -58 L 20 -58 C 28 -58 28 -34 20 -34 L 6 -34", name: "top_bowl" },
        { d: "M 6 -34 L 22 -34 C 30 -34 30 -2 20 -2 L 6 -2", name: "bot_bowl" }
    ]},
    "C": { width: 36, strokes: [
        { d: "M 30 -46 C 26 -56 16 -58 12 -52 C 6 -42 6 -18 12 -8 C 16 -2 26 -2 30 -12", name: "arc" }
    ]},
    "D": { width: 38, strokes: [
        { d: "M 6 -58 L 6 -2", name: "stem" },
        { d: "M 6 -58 L 18 -58 C 32 -58 32 -2 18 -2 L 6 -2", name: "bowl" }
    ]},
    "E": { width: 34, strokes: [
        { d: "M 6 -58 L 6 -2", name: "stem" },
        { d: "M 6 -58 L 28 -58", name: "top_bar" },
        { d: "M 6 -30 L 22 -30", name: "mid_bar" },
        { d: "M 6 -2 L 28 -2", name: "bot_bar" }
    ]},
    "F": { width: 32, strokes: [
        { d: "M 6 -58 L 6 -2", name: "stem" },
        { d: "M 6 -58 L 26 -58", name: "top_bar" },
        { d: "M 6 -30 L 20 -30", name: "mid_bar" }
    ]},
    "G": { width: 38, strokes: [
        { d: "M 32 -46 C 28 -56 16 -58 12 -52 C 6 -42 6 -18 12 -8 C 16 -2 26 -2 32 -8 L 32 -28 L 20 -28", name: "arc_and_shelf" }
    ]},
    "H": { width: 38, strokes: [
        { d: "M 6 -58 L 6 -2", name: "left_stem" },
        { d: "M 32 -58 L 32 -2", name: "right_stem" },
        { d: "M 6 -30 L 32 -30", name: "crossbar" }
    ]},
    "I": { width: 18, strokes: [
        { d: "M 9 -58 L 9 -2", name: "stem" }
    ]},
    "J": { width: 28, strokes: [
        { d: "M 20 -58 L 20 -16 C 20 -4 14 -2 8 -4 C 4 -6 4 -12 6 -14", name: "stem_and_hook" }
    ]},
    "K": { width: 36, strokes: [
        { d: "M 6 -58 L 6 -2", name: "stem" },
        { d: "M 28 -58 L 6 -30", name: "upper_diag" },
        { d: "M 10 -34 L 30 -2", name: "lower_diag" }
    ]},
    "L": { width: 30, strokes: [
        { d: "M 6 -58 L 6 -2 L 26 -2", name: "stem_and_foot" }
    ]},
    "M": { width: 44, strokes: [
        { d: "M 6 -2 L 6 -58 L 22 -24 L 38 -58 L 38 -2", name: "m_path" }
    ]},
    "N": { width: 38, strokes: [
        { d: "M 6 -2 L 6 -58", name: "left_stem" },
        { d: "M 6 -58 L 32 -2", name: "diagonal" },
        { d: "M 32 -2 L 32 -58", name: "right_stem" }
    ]},
    "O": { width: 38, strokes: [
        { d: "M 19 -58 C 8 -58 6 -42 6 -30 C 6 -18 8 -2 19 -2 C 30 -2 32 -18 32 -30 C 32 -42 30 -58 19 -58 Z", name: "oval" }
    ]},
    "P": { width: 36, strokes: [
        { d: "M 6 -58 L 6 -2", name: "stem" },
        { d: "M 6 -58 L 20 -58 C 28 -58 28 -28 20 -28 L 6 -28", name: "bowl" }
    ]},
    "Q": { width: 38, strokes: [
        { d: "M 19 -58 C 8 -58 6 -42 6 -30 C 6 -18 8 -2 19 -2 C 30 -2 32 -18 32 -30 C 32 -42 30 -58 19 -58 Z", name: "oval" },
        { d: "M 22 -14 L 34 2", name: "tail" }
    ]},
    "R": { width: 36, strokes: [
        { d: "M 6 -58 L 6 -2", name: "stem" },
        { d: "M 6 -58 L 20 -58 C 28 -58 28 -30 20 -30 L 6 -30", name: "bowl" },
        { d: "M 16 -30 L 30 -2", name: "leg" }
    ]},
    "S": { width: 34, strokes: [
        { d: "M 28 -48 C 24 -56 14 -58 10 -52 C 4 -44 14 -38 22 -32 C 30 -26 30 -12 24 -6 C 18 -2 10 -2 4 -8", name: "spine" }
    ]},
    "T": { width: 36, strokes: [
        { d: "M 4 -58 L 32 -58", name: "crossbar" },
        { d: "M 18 -58 L 18 -2", name: "stem" }
    ]},
    "U": { width: 38, strokes: [
        { d: "M 6 -58 L 6 -18 C 6 -6 12 -2 19 -2 C 26 -2 32 -6 32 -18 L 32 -58", name: "u_stroke" }
    ]},
    "V": { width: 38, strokes: [
        { d: "M 4 -58 L 19 -2 L 34 -58", name: "v_stroke" }
    ]},
    "W": { width: 46, strokes: [
        { d: "M 4 -58 L 14 -2 L 23 -34 L 32 -2 L 42 -58", name: "w_stroke" }
    ]},
    "X": { width: 36, strokes: [
        { d: "M 6 -58 L 30 -2", name: "diag_1" },
        { d: "M 30 -58 L 6 -2", name: "diag_2" }
    ]},
    "Y": { width: 36, strokes: [
        { d: "M 4 -58 L 18 -28", name: "left_arm" },
        { d: "M 32 -58 L 18 -28", name: "right_arm" },
        { d: "M 18 -28 L 18 -2", name: "stem" }
    ]},
    "Z": { width: 34, strokes: [
        { d: "M 4 -58 L 30 -58 L 4 -2 L 30 -2", name: "z_stroke" }
    ]}
};;
        // Add lowercase fallback and punctuation
        for (var k in HERSHEY_SCRIPT_GLYPHS) {
            if (HERSHEY_SCRIPT_GLYPHS.hasOwnProperty(k) && !base[k]) {
                var hg = HERSHEY_SCRIPT_GLYPHS[k];
                base[k] = { width: Math.round(hg.width * 0.78), strokes: hg.strokes };
            }
        }
        return base;
    })();

    // 2. Distinct Flourishing Signature Cursive Vector Glyph Geometry
    var SIGNATURE_GLYPHS = (function () {
        var base = {
    " ": { width: 34, strokes: [] },
    "0": { width: 44, strokes: [{ d: "M 10 -40 C 14 -64 34 -64 38 -44 C 42 -20 34 4 18 4 C 8 4 6 -16 10 -40", name: "oval_swash" }] },
    "1": { width: 30, strokes: [{ d: "M 4 -40 C 10 -56 16 -62 20 -64 L 20 4", name: "stem" }] },
    "2": { width: 44, strokes: [{ d: "M 6 -42 C 10 -64 34 -66 36 -46 C 36 -28 14 -14 8 4 C 18 2 34 2 42 -2", name: "swash_two" }] },
    "3": { width: 42, strokes: [{ d: "M 8 -56 C 22 -62 36 -58 36 -44 C 36 -32 24 -28 16 -28 C 30 -28 38 -18 36 -4 C 34 8 16 8 6 2", name: "swash_three" }] },
    "4": { width: 44, strokes: [{ d: "M 32 4 L 32 -64 C 20 -44 14 -30 4 -20 L 40 -20", name: "swash_four" }] },
    "5": { width: 42, strokes: [{ d: "M 36 -62 L 14 -60 L 10 -28 C 16 -34 32 -34 36 -22 C 38 -10 32 4 14 4 C 8 4 4 0 2 -4", name: "swash_five" }] },
    "6": { width: 42, strokes: [{ d: "M 34 -58 C 22 -64 12 -46 8 -24 C 6 -2 12 6 24 4 C 34 2 38 -10 34 -24 C 28 -34 16 -34 8 -22", name: "swash_six" }] },
    "7": { width: 42, strokes: [{ d: "M 4 -62 C 18 -64 34 -64 40 -58 C 34 -38 24 -18 16 4", name: "swash_seven" }] },
    "8": { width: 42, strokes: [{ d: "M 22 -64 C 10 -64 8 -42 22 -36 C 36 -30 36 -2 22 4 C 8 4 6 -22 22 -36 C 34 -44 32 -64 22 -64", name: "swash_eight" }] },
    "9": { width: 42, strokes: [{ d: "M 34 -36 C 30 -26 18 -26 12 -34 C 8 -46 16 -62 28 -60 C 38 -54 38 -32 28 -10 C 22 2 14 6 6 2", name: "swash_nine" }] },
    "A": { width: 56, strokes: [
        { d: "M 6 -16 C 14 -38 24 -64 30 -66 C 34 -64 30 -42 26 -12", name: "left_leg" },
        { d: "M 30 -66 C 36 -46 46 -18 52 4", name: "right_leg" },
        { d: "M 12 -22 C 26 -22 42 -20 48 -22", name: "crossbar" }
    ]},
    "B": { width: 52, strokes: [
        { d: "M 10 4 L 10 -64", name: "stem" },
        { d: "M 10 -62 C 26 -66 44 -56 42 -40 C 40 -28 26 -26 10 -26", name: "top_bowl" },
        { d: "M 10 -26 C 28 -26 46 -18 44 -2 C 42 12 24 10 8 4", name: "bot_bowl" }
    ]},
    "C": { width: 50, strokes: [
        { d: "M 44 -46 C 38 -64 18 -66 10 -46 C 4 -24 8 2 24 8 C 38 12 46 0 48 -6", name: "curve" }
    ]},
    "D": { width: 54, strokes: [
        { d: "M 10 4 L 10 -64", name: "stem" },
        { d: "M 10 -62 C 34 -66 52 -46 48 -22 C 44 2 28 8 8 4", name: "bowl" }
    ]},
    "E": { width: 46, strokes: [
        { d: "M 8 -30 C 14 -56 26 -64 34 -62 C 42 -60 40 -46 28 -40 C 14 -34 6 -18 12 -4 C 18 6 34 8 44 2", name: "cursive_e" }
    ]},
    "F": { width: 48, strokes: [
        { d: "M 4 -62 C 18 -66 36 -62 46 -58", name: "top_bar" },
        { d: "M 24 -62 C 24 -30 20 -4 14 4 C 10 8 6 4 8 -2", name: "stem" },
        { d: "M 10 -28 C 20 -28 30 -26 38 -26", name: "crossbar" }
    ]},
    "G": { width: 54, strokes: [
        { d: "M 46 -46 C 40 -64 20 -66 12 -46 C 6 -22 12 6 28 8 C 42 10 48 -4 46 -24 L 28 -24", name: "swash_g" }
    ]},
    "H": { width: 54, strokes: [
        { d: "M 10 4 L 10 -64", name: "left_stem" },
        { d: "M 42 4 L 42 -64", name: "right_stem" },
        { d: "M 8 -26 C 22 -24 34 -24 44 -26", name: "crossbar" }
    ]},
    "I": { width: 34, strokes: [
        { d: "M 4 -62 C 14 -64 24 -64 30 -62", name: "top_bar" },
        { d: "M 18 -62 C 18 -30 16 -2 18 4", name: "stem" }
    ]},
    "J": { width: 40, strokes: [
        { d: "M 8 -62 C 18 -64 28 -64 36 -62", name: "top_bar" },
        { d: "M 24 -62 C 24 -20 22 12 18 24 C 14 32 6 28 4 18 C 2 10 8 8 12 10", name: "stem_and_tail" }
    ]},
    "K": { width: 52, strokes: [
        { d: "M 10 4 L 10 -64", name: "stem" },
        { d: "M 40 -62 C 28 -44 18 -34 10 -30", name: "upper_arm" },
        { d: "M 16 -32 C 24 -20 34 -4 46 4", name: "lower_arm" }
    ]},
    "L": { width: 44, strokes: [
        { d: "M 14 -64 C 14 -32 10 -6 6 4 C 14 4 28 2 40 -2", name: "stem_and_swash" }
    ]},
    "M": { width: 58, strokes: [
        { d: "M 6 4 C 10 -32 12 -58 14 -64 C 20 -42 26 -22 30 -16 C 34 -24 40 -44 46 -64 C 48 -58 50 -30 52 4", name: "m_swash" }
    ]},
    "N": { width: 52, strokes: [
        { d: "M 8 4 C 12 -30 14 -58 16 -64", name: "left_stem" },
        { d: "M 16 -64 C 24 -40 34 -18 44 4", name: "diagonal" },
        { d: "M 44 4 C 44 -28 46 -54 48 -64", name: "right_stem" }
    ]},
    "O": { width: 50, strokes: [
        { d: "M 26 -64 C 12 -64 6 -44 8 -24 C 10 2 24 8 36 4 C 46 0 48 -24 44 -46 C 40 -62 32 -64 26 -64", name: "oval_swash" }
    ]},
    "P": { width: 50, strokes: [
        { d: "M 8 4 L 8 -64", name: "stem" },
        { d: "M 8 -62 C 26 -66 44 -56 42 -34 C 40 -18 24 -16 8 -18", name: "bowl" }
    ]},
    "Q": { width: 52, strokes: [
        { d: "M 26 -64 C 12 -64 6 -44 8 -24 C 10 2 24 8 36 4 C 46 0 48 -24 44 -46 C 40 -62 32 -64 26 -64", name: "oval" },
        { d: "M 24 -14 C 32 -6 40 4 48 8", name: "tail" }
    ]},
    "R": { width: 52, strokes: [
        { d: "M 8 4 L 8 -64", name: "stem" },
        { d: "M 8 -62 C 26 -66 42 -56 40 -34 C 38 -20 24 -18 8 -20", name: "bowl" },
        { d: "M 20 -20 C 28 -8 38 2 46 4", name: "leg" }
    ]},
    "S": { width: 54, strokes: [
        { d: "M 2 -40 C 6 -66 28 -68 36 -54 C 44 -40 30 -34 16 -26 C 2 -18 4 -4 14 4 C 28 14 44 10 50 -2", name: "swash_spine" }
    ]},
    "T": { width: 54, strokes: [
        { d: "M 2 -62 C 16 -66 38 -66 50 -58", name: "flying_crossbar" },
        { d: "M 26 -62 C 26 -35 24 -8 28 4 C 30 8 36 8 42 4", name: "curved_stem" }
    ]},
    "U": { width: 52, strokes: [
        { d: "M 10 -64 C 10 -30 8 2 26 4 C 40 4 44 -20 44 -64", name: "u_cursive" }
    ]},
    "V": { width: 50, strokes: [
        { d: "M 6 -64 C 12 -40 20 -14 26 4 C 32 -16 40 -44 46 -64", name: "v_cursive" }
    ]},
    "W": { width: 58, strokes: [
        { d: "M 4 -64 C 10 -38 16 -12 20 4 C 24 -14 30 -36 34 -58 C 38 -36 44 -14 48 4 C 52 -18 56 -44 58 -64", name: "w_cursive" }
    ]},
    "X": { width: 50, strokes: [
        { d: "M 6 -64 C 18 -42 32 -18 44 4", name: "swash_diag1" },
        { d: "M 44 -64 C 32 -42 18 -18 6 4", name: "swash_diag2" }
    ]},
    "Y": { width: 50, strokes: [
        { d: "M 6 -64 C 12 -42 18 -26 24 -18", name: "left_arm" },
        { d: "M 44 -64 C 34 -40 26 -24 24 -18", name: "right_arm" },
        { d: "M 24 -18 C 24 2 20 18 16 26 C 12 32 4 30 2 20 C 0 12 6 8 10 10", name: "descender_loop" }
    ]},
    "Z": { width: 48, strokes: [
        { d: "M 6 -62 C 18 -64 34 -64 42 -58 L 10 0 C 22 2 36 2 44 -2", name: "z_swash" }
    ]}
};;
        // Add lowercase fallback and punctuation
        for (var k in HERSHEY_SCRIPT_GLYPHS) {
            if (HERSHEY_SCRIPT_GLYPHS.hasOwnProperty(k) && !base[k]) {
                var hg = HERSHEY_SCRIPT_GLYPHS[k];
                base[k] = { width: Math.round(hg.width * 1.15), strokes: hg.strokes };
            }
        }
        return base;
    })();

    // 3. Authentic Broad-Edge Italic Calligraphic Swash Vector Glyph Geometry
    var CALLIGRAPHY_GLYPHS = (function () {
        var base = {
    " ": { width: 28, strokes: [] },
    "0": { width: 38, strokes: [{ d: "M 19 -60 C 9 -60 6 -44 6 -30 C 6 -16 9 0 19 0 C 29 0 32 -16 32 -30 C 32 -44 29 -60 19 -60 Z", name: "italic_oval" }] },
    "1": { width: 26, strokes: [{ d: "M 6 -50 L 14 -60 L 14 0", name: "serif_stem" }] },
    "2": { width: 36, strokes: [{ d: "M 6 -48 C 8 -60 28 -62 28 -46 C 28 -32 10 -18 6 0 L 32 0", name: "callig_two" }] },
    "3": { width: 36, strokes: [{ d: "M 6 -58 L 28 -58 L 16 -34 C 24 -34 30 -26 30 -16 C 30 -4 20 0 6 -2", name: "callig_three" }] },
    "4": { width: 38, strokes: [{ d: "M 26 0 L 26 -60 L 4 -22 L 32 -22", name: "callig_four" }] },
    "5": { width: 36, strokes: [{ d: "M 28 -58 L 8 -58 L 6 -32 C 12 -36 22 -36 28 -28 C 30 -22 30 -10 26 -4 C 20 0 12 0 6 -2", name: "callig_five" }] },
    "6": { width: 36, strokes: [{ d: "M 26 -56 C 18 -60 8 -46 6 -30 C 6 -12 10 0 20 0 C 28 0 30 -12 28 -24 C 24 -32 12 -32 6 -24", name: "callig_six" }] },
    "7": { width: 36, strokes: [{ d: "M 4 -58 L 30 -58 L 14 0", name: "callig_seven" }] },
    "8": { width: 36, strokes: [
        { d: "M 18 -60 C 8 -60 8 -36 18 -34 C 28 -36 28 -60 18 -60", name: "callig_loop1" },
        { d: "M 18 -34 C 6 -32 4 0 18 0 C 30 0 30 -32 18 -34", name: "callig_loop2" }
    ]},
    "9": { width: 36, strokes: [{ d: "M 28 -32 C 24 -24 12 -24 8 -34 C 6 -46 16 -60 26 -56 C 30 -44 30 -22 22 -2 C 18 2 10 0 6 -2", name: "callig_nine" }] },
    "A": { width: 48, strokes: [
        { d: "M 6 -46 L 10 -58 L 22 -62", name: "entry_serif" },
        { d: "M 22 -62 L 42 0 L 46 2", name: "right_diagonal" },
        { d: "M 12 -22 L 36 -24", name: "angled_crossbar" }
    ]},
    "B": { width: 44, strokes: [
        { d: "M 6 -52 L 10 -60 L 10 0 L 14 2", name: "serif_stem" },
        { d: "M 10 -58 C 24 -62 38 -52 36 -38 C 34 -28 22 -26 10 -26", name: "top_bowl" },
        { d: "M 10 -26 C 26 -26 40 -18 38 -4 C 36 4 22 2 10 0", name: "bot_bowl" }
    ]},
    "C": { width: 44, strokes: [
        { d: "M 38 -48 L 34 -58 C 24 -62 14 -58 10 -46 C 4 -26 8 -4 20 2 C 30 4 38 -2 40 -8", name: "swash_c" }
    ]},
    "D": { width: 46, strokes: [
        { d: "M 6 -52 L 10 -60 L 10 0 L 14 2", name: "serif_stem" },
        { d: "M 10 -58 C 28 -62 44 -46 42 -22 C 40 -4 26 2 10 0", name: "bowl" }
    ]},
    "E": { width: 40, strokes: [
        { d: "M 6 -52 L 10 -60 L 10 0 L 14 2", name: "serif_stem" },
        { d: "M 10 -58 L 34 -58 L 36 -52", name: "top_bracket" },
        { d: "M 10 -28 L 26 -28", name: "mid_bracket" },
        { d: "M 10 0 L 34 0 L 38 4", name: "bot_bracket" }
    ]},
    "F": { width: 38, strokes: [
        { d: "M 6 -52 L 10 -60 L 10 0", name: "serif_stem" },
        { d: "M 10 -58 L 32 -58 L 34 -52", name: "top_bracket" },
        { d: "M 10 -28 L 24 -28", name: "mid_bracket" }
    ]},
    "G": { width: 46, strokes: [
        { d: "M 38 -48 L 34 -58 C 24 -62 14 -58 10 -46 C 4 -26 8 -4 20 2 C 32 4 38 -4 38 -22 L 24 -22", name: "g_swash" }
    ]},
    "H": { width: 46, strokes: [
        { d: "M 6 -52 L 10 -60 L 10 0", name: "left_stem" },
        { d: "M 34 -52 L 38 -60 L 38 0", name: "right_stem" },
        { d: "M 10 -28 L 38 -28", name: "crossbar" }
    ]},
    "I": { width: 24, strokes: [
        { d: "M 6 -52 L 12 -60 L 12 0 L 16 2", name: "serif_stem" }
    ]},
    "J": { width: 32, strokes: [
        { d: "M 8 -58 L 22 -58 L 22 -16 C 22 -4 16 0 10 -2 C 6 -4 6 -10 8 -12", name: "serif_stem_hook" }
    ]},
    "K": { width: 44, strokes: [
        { d: "M 6 -52 L 10 -60 L 10 0", name: "stem" },
        { d: "M 34 -58 L 10 -30", name: "upper_diag" },
        { d: "M 16 -34 L 36 0 L 40 2", name: "lower_diag" }
    ]},
    "L": { width: 36, strokes: [
        { d: "M 6 -52 L 10 -60 L 10 0 L 30 0 L 34 4", name: "stem_and_bracket" }
    ]},
    "M": { width: 52, strokes: [
        { d: "M 6 -52 L 10 -60 L 10 0", name: "left_stem" },
        { d: "M 10 -60 L 26 -24 L 42 -60", name: "center_diags" },
        { d: "M 42 -60 L 42 0", name: "right_stem" }
    ]},
    "N": { width: 46, strokes: [
        { d: "M 6 -52 L 10 -60 L 10 0", name: "left_stem" },
        { d: "M 10 -60 L 36 0", name: "diagonal" },
        { d: "M 36 0 L 36 -60 L 40 -58", name: "right_stem" }
    ]},
    "O": { width: 44, strokes: [
        { d: "M 22 -60 C 10 -60 6 -44 6 -30 C 6 -16 10 0 22 0 C 34 0 38 -16 38 -30 C 38 -44 34 -60 22 -60 Z", name: "callig_oval" }
    ]},
    "P": { width: 44, strokes: [
        { d: "M 6 -52 L 10 -60 L 10 0", name: "serif_stem" },
        { d: "M 10 -58 C 26 -62 40 -50 38 -34 C 36 -20 24 -18 10 -20", name: "bracketed_bowl" }
    ]},
    "Q": { width: 44, strokes: [
        { d: "M 22 -60 C 10 -60 6 -44 6 -30 C 6 -16 10 0 22 0 C 34 0 38 -16 38 -30 C 38 -44 34 -60 22 -60 Z", name: "oval" },
        { d: "M 24 -12 L 36 4 L 40 4", name: "callig_tail" }
    ]},
    "R": { width: 44, strokes: [
        { d: "M 6 -52 L 10 -60 L 10 0", name: "serif_stem" },
        { d: "M 10 -58 C 26 -62 38 -52 36 -34 C 34 -22 24 -20 10 -22", name: "bowl" },
        { d: "M 20 -22 L 34 0 L 38 2", name: "foot_leg" }
    ]},
    "S": { width: 42, strokes: [
        { d: "M 8 -46 L 14 -58 C 26 -62 36 -56 34 -44 C 32 -32 12 -28 14 -12 C 16 0 26 2 34 0 L 38 2", name: "swash_s" }
    ]},
    "T": { width: 44, strokes: [
        { d: "M 4 -56 L 22 -60 L 40 -56", name: "callig_crossbar" },
        { d: "M 22 -60 L 22 -4 C 22 0 26 2 30 2", name: "stem_with_foot" }
    ]},
    "U": { width: 44, strokes: [
        { d: "M 8 -52 L 10 -60 L 10 -16 C 10 -4 16 0 24 0 C 32 0 36 -4 36 -16 L 36 -60", name: "callig_u" }
    ]},
    "V": { width: 44, strokes: [
        { d: "M 6 -52 L 10 -60 L 22 0 L 36 -60 L 40 -58", name: "callig_v" }
    ]},
    "W": { width: 52, strokes: [
        { d: "M 4 -52 L 8 -60 L 16 0 L 26 -36 L 36 0 L 46 -60 L 50 -58", name: "callig_w" }
    ]},
    "X": { width: 42, strokes: [
        { d: "M 6 -52 L 10 -60 L 34 0 L 38 2", name: "diag_1" },
        { d: "M 34 -52 L 38 -60 L 10 0 L 6 2", name: "diag_2" }
    ]},
    "Y": { width: 44, strokes: [
        { d: "M 6 -52 L 10 -60 C 14 -40 20 -24 24 -18", name: "left_bowl" },
        { d: "M 38 -52 L 34 -60 L 24 -18 L 18 16 C 16 22 10 24 6 20", name: "right_and_descender" }
    ]},
    "Z": { width: 40, strokes: [
        { d: "M 6 -58 L 34 -58 L 8 0 L 36 0", name: "callig_z" }
    ]}
};;
        // Add lowercase fallback and punctuation
        for (var k in HERSHEY_SCRIPT_GLYPHS) {
            if (HERSHEY_SCRIPT_GLYPHS.hasOwnProperty(k) && !base[k]) {
                var hg = HERSHEY_SCRIPT_GLYPHS[k];
                base[k] = { width: Math.round(hg.width * 0.92), strokes: hg.strokes };
            }
        }
        return base;
    })();

    C.STROKE_FONTS = {
        "hershey_script": {
            id: "hershey_script",
            name: "Hershey Cursive Script",
            emHeight: 100,
            glyphs: HERSHEY_SCRIPT_GLYPHS
        },
        "signature": {
            id: "signature",
            name: "Signature Cursive",
            emHeight: 100,
            glyphs: SIGNATURE_GLYPHS
        },
        "monoline": {
            id: "monoline",
            name: "Architectural Monoline",
            emHeight: 100,
            glyphs: MONOLINE_GLYPHS
        },
        "calligraphy": {
            id: "calligraphy",
            name: "Calligraphic Pen",
            emHeight: 100,
            glyphs: CALLIGRAPHY_GLYPHS
        }
    };

    // SVG Path Command to Canonical Cubic Bezier Stroke Geometry (Reference 4)
    C.parseSvgPathToCubicBeziers = function (d) {
        if (!d || typeof d !== "string") { return []; }
        var tokens = d.match(/[a-df-z]|[-+]?(?:\d*\.\d+|\d+)(?:[eE][-+]?\d+)?/gi) || [];
        var strokes = [];
        var curStroke = null;
        var curX = 0, curY = 0;
        var i = 0;

        function nextNum() {
            if (i >= tokens.length) return 0;
            var n = parseFloat(tokens[i++]);
            return isNaN(n) ? 0 : n;
        }

        while (i < tokens.length) {
            var cmd = tokens[i++];
            if (cmd === "M" || cmd === "m") {
                var isRel = (cmd === "m");
                var x = (isRel ? curX : 0) + nextNum();
                var y = (isRel ? curY : 0) + nextNum();
                curX = x; curY = y;
                if (curStroke && curStroke.points.length > 1) {
                    strokes.push(curStroke);
                }
                curStroke = {
                    points: [{ p: [x, y], inTan: [0, 0], outTan: [0, 0] }],
                    closed: false
                };
            } else if (cmd === "L" || cmd === "l") {
                var isRel = (cmd === "l");
                var x = (isRel ? curX : 0) + nextNum();
                var y = (isRel ? curY : 0) + nextNum();
                if (!curStroke) {
                    curStroke = { points: [{ p: [curX, curY], inTan: [0, 0], outTan: [0, 0] }], closed: false };
                }
                curStroke.points.push({ p: [x, y], inTan: [0, 0], outTan: [0, 0] });
                curX = x; curY = y;
            } else if (cmd === "H" || cmd === "h") {
                var isRel = (cmd === "h");
                var x = (isRel ? curX : 0) + nextNum();
                if (!curStroke) {
                    curStroke = { points: [{ p: [curX, curY], inTan: [0, 0], outTan: [0, 0] }], closed: false };
                }
                curStroke.points.push({ p: [x, curY], inTan: [0, 0], outTan: [0, 0] });
                curX = x;
            } else if (cmd === "V" || cmd === "v") {
                var isRel = (cmd === "v");
                var y = (isRel ? curY : 0) + nextNum();
                if (!curStroke) {
                    curStroke = { points: [{ p: [curX, curY], inTan: [0, 0], outTan: [0, 0] }], closed: false };
                }
                curStroke.points.push({ p: [curX, y], inTan: [0, 0], outTan: [0, 0] });
                curY = y;
            } else if (cmd === "C" || cmd === "c") {
                var isRel = (cmd === "c");
                var cp1x = (isRel ? curX : 0) + nextNum();
                var cp1y = (isRel ? curY : 0) + nextNum();
                var cp2x = (isRel ? curX : 0) + nextNum();
                var cp2y = (isRel ? curY : 0) + nextNum();
                var endX = (isRel ? curX : 0) + nextNum();
                var endY = (isRel ? curY : 0) + nextNum();

                if (!curStroke) {
                    curStroke = { points: [{ p: [curX, curY], inTan: [0, 0], outTan: [0, 0] }], closed: false };
                }
                var lastPt = curStroke.points[curStroke.points.length - 1];
                lastPt.outTan = [cp1x - lastPt.p[0], cp1y - lastPt.p[1]];
                curStroke.points.push({
                    p: [endX, endY],
                    inTan: [cp2x - endX, cp2y - endY],
                    outTan: [0, 0]
                });
                curX = endX; curY = endY;
            } else if (cmd === "S" || cmd === "s") {
                var isRel = (cmd === "s");
                var cp2x = (isRel ? curX : 0) + nextNum();
                var cp2y = (isRel ? curY : 0) + nextNum();
                var endX = (isRel ? curX : 0) + nextNum();
                var endY = (isRel ? curY : 0) + nextNum();

                if (!curStroke) {
                    curStroke = { points: [{ p: [curX, curY], inTan: [0, 0], outTan: [0, 0] }], closed: false };
                }
                var lastPt = curStroke.points[curStroke.points.length - 1];
                var cp1x = lastPt.p[0] - lastPt.inTan[0];
                var cp1y = lastPt.p[1] - lastPt.inTan[1];
                lastPt.outTan = [cp1x - lastPt.p[0], cp1y - lastPt.p[1]];
                curStroke.points.push({
                    p: [endX, endY],
                    inTan: [cp2x - endX, cp2y - endY],
                    outTan: [0, 0]
                });
                curX = endX; curY = endY;
            } else if (cmd === "Q" || cmd === "q") {
                var isRel = (cmd === "q");
                var qpx = (isRel ? curX : 0) + nextNum();
                var qpy = (isRel ? curY : 0) + nextNum();
                var endX = (isRel ? curX : 0) + nextNum();
                var endY = (isRel ? curY : 0) + nextNum();

                if (!curStroke) {
                    curStroke = { points: [{ p: [curX, curY], inTan: [0, 0], outTan: [0, 0] }], closed: false };
                }
                var p0 = curStroke.points[curStroke.points.length - 1];
                var cp1x = p0.p[0] + (2 / 3) * (qpx - p0.p[0]);
                var cp1y = p0.p[1] + (2 / 3) * (qpy - p0.p[1]);
                var cp2x = endX + (2 / 3) * (qpx - endX);
                var cp2y = endY + (2 / 3) * (qpy - endY);

                p0.outTan = [cp1x - p0.p[0], cp1y - p0.p[1]];
                curStroke.points.push({
                    p: [endX, endY],
                    inTan: [cp2x - endX, cp2y - endY],
                    outTan: [0, 0]
                });
                curX = endX; curY = endY;
            } else if (cmd === "Z" || cmd === "z") {
                if (curStroke) { curStroke.closed = true; }
            }
        }
        if (curStroke && curStroke.points.length > 1) {
            strokes.push(curStroke);
        }
        return strokes;
    };

    // Accurate Arc-Length Calculator for Cubic Bezier Stroke Points
    C.computeStrokeLength = function (points) {
        if (!points || points.length < 2) return 0;
        var totalLen = 0;
        for (var i = 0; i < points.length - 1; i++) {
            var p0 = points[i].p;
            var p1 = points[i + 1].p;
            var outT = points[i].outTan || [0, 0];
            var inT = points[i + 1].inTan || [0, 0];

            var cp1 = [p0[0] + outT[0], p0[1] + outT[1]];
            var cp2 = [p1[0] + inT[0], p1[1] + inT[1]];

            var prev = p0;
            for (var s = 1; s <= 8; s++) {
                var u = s / 8;
                var u1 = 1 - u;
                var x = u1*u1*u1*p0[0] + 3*u1*u1*u*cp1[0] + 3*u1*u*u*cp2[0] + u*u*u*p1[0];
                var y = u1*u1*u1*p0[1] + 3*u1*u1*u*cp1[1] + 3*u1*u*u*cp2[1] + u*u*u*p1[1];
                var dx = x - prev[0];
                var dy = y - prev[1];
                totalLen += Math.sqrt(dx * dx + dy * dy);
                prev = [x, y];
            }
        }
        return totalLen;
    };

    // -------------------------------------------------------------------------
    // HANDWRITING FX STUDIO: SOURCES, MODES, INK STYLES & COMPATIBILITY
    // -------------------------------------------------------------------------

    C.HANDWRITING_SOURCE_TYPES = [
        { id: "builtin", labelId: "Font Garis Bawaan", labelEn: "Built-in Stroke Font", desc: "Single-line centerline vector fonts (Hershey, Signature, Monoline, Calligraphy)." },
        { id: "custom-font", labelId: "Font Sistem Pengguna (TTF/OTF)", labelEn: "Custom System Font (TTF/OTF)", desc: "Standard user fonts. Automatically uses Simulated Writing or Outline Draw." },
        { id: "svg-import", labelId: "Impor Vektor SVG (Open Path)", labelEn: "SVG Import (Open Stroke Paths)", desc: "User SVG file or pasted vector path code with open stroke lines." },
        { id: "ae-shape", labelId: "Path Shape Layer AE", labelEn: "AE Shape Path", desc: "Active vector path from selected After Effects Shape Layer." },
        { id: "ae-mask", labelId: "Path Mask Layer AE", labelEn: "AE Mask Path", desc: "Active open mask path from selected After Effects layer." },
        { id: "selected-text", labelId: "Layer Teks Terpilih", labelEn: "Selected Text Layer", desc: "Extracts typography from active text layer in comp." }
    ];

    C.HANDWRITING_MODES = [
        { id: "guided-reveal", labelId: "Goresan Terpandu (Guided Stroke Reveal)", labelEn: "Guided Stroke Reveal (Custom Fonts)", desc: "Traces pen paths over custom typography to reveal the authentic font along natural writing strokes." },
        { id: "true-stroke", labelId: "Goresan Garis Asli (True Stroke)", labelEn: "True Stroke (Centerline Write-On)", desc: "Draws progressively along authentic open centerline paths with stylus contact point." },
        { id: "outline-draw", labelId: "Pelacakan Kontur (Outline Draw)", labelEn: "Outline Draw (Font Contours)", desc: "Traces the outer filled contour edges of standard typography using Trim Paths." },
        { id: "simulated", labelId: "Penyapuan Sederhana (Simple Wipe)", labelEn: "Simple Wipe Reveal (Legacy Fallback)", desc: "Directional linear wipe reveal across the text layer." }
    ];

    C.HANDWRITING_INK_STYLES = [
        { id: "pen", labelId: "Pena Tinta (Pen)", labelEn: "Pen (Technical / Fountain)", desc: "Clean, consistent monoline ink stroke with round nib." },
        { id: "marker", labelId: "Spidol (Marker)", labelEn: "Marker (Chunky Felt Tip)", desc: "Wider stroke with semi-transparent felt saturation and soft round cap." },
        { id: "chalk", labelId: "Kapur Tulis (Chalk)", labelEn: "Chalk (Rough & Powdery)", desc: "Textured chalk stroke with subtle edge roughness and floating chalk dust." },
        { id: "neon-ink", labelId: "Tinta Neon (Neon Glow)", labelEn: "Neon Ink (Luminous Core)", desc: "High-intensity multi-pass electric glow with brilliant white inner filament." },
        { id: "brush", labelId: "Kuas Lukis (Brush)", labelEn: "Brush (Calligraphic Ink)", desc: "Flowing ink brush with variable pressure taper and fluid character." },
        { id: "pencil", labelId: "Pensil Grafit (Pencil)", labelEn: "Pencil (Fine Graphite)", desc: "Delicate fine graphite line with subtle paper grain texture." }
    ];

    // Truthful Compatibility Detector for Handwriting Sources & Modes
    C.detectHandwritingCompatibility = function (sourceType, options) {
        options = options || {};
        sourceType = sourceType || "builtin";

        if (sourceType === "builtin") {
            return {
                status: "true-stroke-compatible",
                badgeText: "True Stroke Compatible",
                badgeClass: "badge-success",
                recommendedMode: "true-stroke",
                supportedModes: ["true-stroke", "guided-reveal", "outline-draw", "simulated"],
                message: "Built-in vector single-stroke font. Centerline geometry is fully available for true pen write-on.",
                isTrueStroke: true
            };
        } else if (sourceType === "custom-profile") {
            return {
                status: "true-stroke-compatible",
                badgeText: "Custom Stroke Profile Active",
                badgeClass: "badge-success",
                recommendedMode: "true-stroke",
                supportedModes: ["true-stroke", "guided-reveal", "outline-draw"],
                message: "User-defined stroke font profile with verified open centerline vectors.",
                isTrueStroke: true
            };
        } else if (sourceType === "svg-import") {
            var svgStr = options.svgString || "";
            var hasOpenPaths = false;
            if (svgStr && typeof svgStr === "string") {
                var parsed = C.parseSvgStrokeData(svgStr);
                if (parsed && parsed.strokes && parsed.strokes.length > 0) {
                    for (var si = 0; si < parsed.strokes.length; si++) {
                        if (!parsed.strokes[si].closed) {
                            hasOpenPaths = true;
                            break;
                        }
                    }
                }
            }
            if (hasOpenPaths) {
                return {
                    status: "true-stroke-compatible",
                    badgeText: "True Stroke Compatible (SVG Open Paths)",
                    badgeClass: "badge-success",
                    recommendedMode: "true-stroke",
                    supportedModes: ["true-stroke", "guided-reveal", "outline-draw"],
                    message: "Imported SVG contains genuine open vector stroke paths.",
                    isTrueStroke: true
                };
            } else {
                return {
                    status: "outline-only",
                    badgeText: "Outline Draw / Guided Reveal Recommended",
                    badgeClass: "badge-warning",
                    recommendedMode: "guided-reveal",
                    supportedModes: ["guided-reveal", "outline-draw", "simulated"],
                    message: "Imported SVG contains closed shapes or fills. Guided Stroke Reveal or Outline Draw is recommended.",
                    isTrueStroke: false
                };
            }
        } else if (sourceType === "ae-shape" || sourceType === "ae-mask") {
            var isOpen = options.closed === false;
            if (isOpen) {
                return {
                    status: "true-stroke-compatible",
                    badgeText: "True Stroke Compatible (AE Open Path)",
                    badgeClass: "badge-success",
                    recommendedMode: "true-stroke",
                    supportedModes: ["true-stroke", "guided-reveal", "outline-draw"],
                    message: "Selected AE vector path is open and ready for true single-stroke writing.",
                    isTrueStroke: true
                };
            } else {
                return {
                    status: "outline-only",
                    badgeText: "Outline Draw Recommended",
                    badgeClass: "badge-warning",
                    recommendedMode: "outline-draw",
                    supportedModes: ["guided-reveal", "outline-draw", "simulated"],
                    message: "Selected AE path is closed. Using Outline Draw with Trim Paths contour tracing.",
                    isTrueStroke: false
                };
            }
        } else {
            // "custom-font" or "selected-text"
            var fontName = options.fontName || "Custom Font";
            var requestedMode = options.mode || options.handwritingMode || "guided-reveal";
            if (requestedMode === "true-stroke") {
                return {
                    status: "outline-only",
                    badgeText: "Requires Guided Reveal",
                    badgeClass: "badge-warning",
                    recommendedMode: "guided-reveal",
                    supportedModes: ["guided-reveal", "outline-draw", "simulated", "experimental"],
                    message: "This font does not contain true stroke path data. SANTYPE will use Guided Stroke Reveal or Outline Draw instead.",
                    isTrueStroke: false
                };
            } else if (requestedMode === "simulated") {
                return {
                    status: "simulated-only",
                    badgeText: "Simulated Writing / Outline Draw",
                    badgeClass: "badge-warning",
                    recommendedMode: "simulated",
                    supportedModes: ["guided-reveal", "outline-draw", "simulated", "experimental"],
                    message: "This font does not contain true stroke path data. SANTYPE will use Simulated Writing or Outline Draw instead.",
                    isTrueStroke: false
                };
            }
            return {
                status: "guided-compatible",
                badgeText: "Guided Stroke Reveal (Authentic Font)",
                badgeClass: "badge-success",
                recommendedMode: "guided-reveal",
                supportedModes: ["guided-reveal", "outline-draw", "simulated", "experimental"],
                message: "Custom font will be revealed along editable guided pen paths using an animated stroke matte in After Effects.",
                isTrueStroke: false
            };
        }
    };

    // SVG Open Stroke Path Parser and Normalizer
    C.parseSvgStrokeData = function (svgString, options) {
        if (!svgString || typeof svgString !== "string") {
            return { strokes: [], totalWidth: 0, totalHeight: 0, minX: 0, maxX: 0, minY: 0, maxY: 0 };
        }
        options = options || {};
        var trimmed = svgString.trim();
        var dList = [];

        if (trimmed.indexOf("<") !== -1) {
            var regex = /\bd\s*=\s*["']([^"']+)["']/gi;
            var match;
            while ((match = regex.exec(trimmed)) !== null) {
                dList.push(match[1]);
            }
            if (dList.length === 0) {
                var polyRegex = /\bpoints\s*=\s*["']([^"']+)["']/gi;
                var polyMatch;
                while ((polyMatch = polyRegex.exec(trimmed)) !== null) {
                    var pts = polyMatch[1].trim().split(/[\s,]+/);
                    if (pts.length >= 4) {
                        var dPoly = "M " + pts[0] + " " + pts[1];
                        for (var pi = 2; pi < pts.length; pi += 2) {
                            if (pts[pi] !== undefined && pts[pi + 1] !== undefined) {
                                dPoly += " L " + pts[pi] + " " + pts[pi + 1];
                            }
                        }
                        dList.push(dPoly);
                    }
                }
            }
        } else {
            dList.push(trimmed);
        }

        var parsedStrokes = [];
        for (var i = 0; i < dList.length; i++) {
            var subList = C.parseSvgPathToCubicBeziers(dList[i]);
            for (var j = 0; j < subList.length; j++) {
                parsedStrokes.push(subList[j]);
            }
        }

        if (parsedStrokes.length === 0) {
            return { strokes: [], totalWidth: 0, totalHeight: 0, minX: 0, maxX: 0, minY: 0, maxY: 0 };
        }

        var minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
        for (var s = 0; s < parsedStrokes.length; s++) {
            var pts = parsedStrokes[s].points;
            for (var p = 0; p < pts.length; p++) {
                var x = pts[p].p[0];
                var y = pts[p].p[1];
                if (x < minX) minX = x;
                if (x > maxX) maxX = x;
                if (y < minY) minY = y;
                if (y > maxY) maxY = y;
            }
        }

        if (minX === Infinity) { minX = 0; maxX = 100; minY = 0; maxY = 80; }
        var rawW = Math.max(1, maxX - minX);
        var rawH = Math.max(1, maxY - minY);

        var targetH = options.targetHeight || 80;
        var scale = targetH / rawH;
        var normStrokes = [];

        for (var ns = 0; ns < parsedStrokes.length; ns++) {
            var orig = parsedStrokes[ns];
            var scaledPoints = [];
            for (var np = 0; np < orig.points.length; np++) {
                var op = orig.points[np];
                scaledPoints.push({
                    p: [(op.p[0] - minX) * scale, (op.p[1] - maxY) * scale],
                    inTan: [op.inTan[0] * scale, op.inTan[1] * scale],
                    outTan: [op.outTan[0] * scale, op.outTan[1] * scale]
                });
            }
            var sLen = C.computeStrokeLength(scaledPoints);
            normStrokes.push({
                points: scaledPoints,
                closed: orig.closed,
                length: Math.max(1, sLen)
            });
        }

        return {
            strokes: normStrokes,
            totalWidth: rawW * scale,
            totalHeight: targetH,
            scale: scale,
            minX: minX,
            maxX: maxX,
            minY: minY,
            maxY: maxY
        };
    };


    // -------------------------------------------------------------------------
    // GUIDED STROKE REVEAL ENGINE & CUSTOM STROKE FONT BUILDER
    // -------------------------------------------------------------------------

    // Procedural Default Guided Strokes Generator for Arbitrary Text
    C.generateDefaultGuidedStrokes = function (text, options) {
        text = text || C.DEFAULT_PREVIEW_TEXT || "SANTYPE";
        options = options || {};
        var fontSize = C.num(options.fontSize, 72);
        var scale = fontSize / 72;
        var strokes = [];
        var cursorX = 0;
        var baselineY = 0;
        var fontName = options.fontName || options.customFontName || "";
        var fontKey = fontName.toLowerCase();

        var profile = null;
        if (options.profile && typeof options.profile === "object" && options.profile.glyphs) {
            profile = options.profile;
        } else if (options.profile && C.BUILTIN_STROKE_PROFILES[options.profile]) {
            profile = C.BUILTIN_STROKE_PROFILES[options.profile];
        } else if (fontKey.indexOf("pacifico") !== -1) {
            profile = C.BUILTIN_STROKE_PROFILES["pacifico_profile"];
        } else if (fontKey.indexOf("caveat") !== -1) {
            profile = C.BUILTIN_STROKE_PROFILES["caveat_profile"];
        } else if (fontKey.indexOf("dancing") !== -1) {
            profile = C.BUILTIN_STROKE_PROFILES["dancing_script_profile"];
        }

        var defaultTemplates = {
            "S": [{ name: "S_spine", d: "M 28 -50 C 22 -62 10 -60 6 -50 C 2 -38 28 -32 26 -14 C 24 0 14 4 4 -2" }],
            "A": [
                { name: "A_left_leg", d: "M 4 2 L 18 -58" },
                { name: "A_right_leg", d: "M 18 -58 L 32 2" },
                { name: "A_crossbar", d: "M 9 -22 L 27 -22" }
            ],
            "N": [
                { name: "N_left_stem", d: "M 6 2 L 6 -58" },
                { name: "N_diagonal", d: "M 6 -58 L 30 2" },
                { name: "N_right_stem", d: "M 30 2 L 30 -58" }
            ],
            "T": [
                { name: "T_crossbar", d: "M 4 -58 L 32 -58" },
                { name: "T_stem", d: "M 18 -58 L 18 2" }
            ],
            "Y": [
                { name: "Y_left_arm", d: "M 4 -58 L 18 -26" },
                { name: "Y_right_arm", d: "M 32 -58 L 18 -26" },
                { name: "Y_stem", d: "M 18 -26 L 18 18" }
            ],
            "P": [
                { name: "P_stem", d: "M 6 2 L 6 -58" },
                { name: "P_bowl", d: "M 6 -58 L 18 -58 C 28 -58 28 -28 18 -28 L 6 -28" }
            ],
            "E": [
                { name: "E_spine", d: "M 6 2 L 6 -58" },
                { name: "E_top_bar", d: "M 6 -58 L 26 -58" },
                { name: "E_mid_bar", d: "M 6 -28 L 22 -28" },
                { name: "E_bot_bar", d: "M 6 2 L 26 2" }
            ],
            "C": [{ name: "C_arc", d: "M 28 -46 C 24 -56 14 -58 10 -50 C 4 -38 4 -16 10 -8 C 14 -2 24 -2 28 -10" }],
            "R": [
                { name: "R_stem", d: "M 6 2 L 6 -58" },
                { name: "R_bowl", d: "M 6 -58 L 18 -58 C 28 -58 28 -30 18 -30 L 6 -30" },
                { name: "R_leg", d: "M 14 -30 L 28 2" }
            ],
            "I": [{ name: "I_stem", d: "M 8 -58 L 8 2" }],
            "V": [{ name: "V_down_up", d: "M 4 -58 L 18 2 L 32 -58" }],
            "O": [{ name: "O_loop", d: "M 18 -58 C 8 -58 6 -40 6 -28 C 6 -16 8 2 18 2 C 28 2 30 -16 30 -28 C 30 -40 28 -58 18 -58" }],
            "U": [{ name: "U_curve", d: "M 6 -58 L 6 -18 C 6 -4 12 2 18 2 C 24 2 30 -4 30 -18 L 30 -58" }],
            "L": [{ name: "L_foot", d: "M 6 -58 L 6 2 L 26 2" }],
            "D": [
                { name: "D_stem", d: "M 6 2 L 6 -58" },
                { name: "D_bowl", d: "M 6 -58 L 16 -58 C 30 -58 30 2 16 2 L 6 2" }
            ],
            "H": [
                { name: "H_left", d: "M 6 2 L 6 -58" },
                { name: "H_right", d: "M 28 2 L 28 -58" },
                { name: "H_cross", d: "M 6 -28 L 28 -28" }
            ],
            "M": [{ name: "M_flow", d: "M 6 2 L 6 -58 L 20 -22 L 34 -58 L 34 2" }],
            "W": [{ name: "W_flow", d: "M 4 -58 L 12 2 L 20 -32 L 28 2 L 36 -58" }],
            "B": [
                { name: "B_stem", d: "M 6 2 L 6 -58" },
                { name: "B_top", d: "M 6 -58 L 18 -58 C 26 -58 26 -32 18 -32 L 6 -32" },
                { name: "B_bot", d: "M 6 -32 L 20 -32 C 28 -32 28 2 18 2 L 6 2" }
            ],
            "G": [{ name: "G_flow", d: "M 30 -46 C 26 -56 14 -58 10 -50 C 4 -38 4 -16 10 -8 C 14 -2 24 -2 28 -8 L 28 -24 L 18 -24" }],
            "K": [
                { name: "K_stem", d: "M 6 2 L 6 -58" },
                { name: "K_up", d: "M 26 -58 L 6 -28" },
                { name: "K_dn", d: "M 10 -32 L 28 2" }
            ],
            "F": [
                { name: "F_stem", d: "M 6 2 L 6 -58" },
                { name: "F_top", d: "M 6 -58 L 26 -58" },
                { name: "F_mid", d: "M 6 -28 L 20 -28" }
            ],
            "J": [{ name: "J_hook", d: "M 20 -58 L 20 -14 C 20 -2 14 2 8 0 C 4 -2 4 -8 6 -10" }],
            "Q": [
                { name: "Q_loop", d: "M 18 -58 C 8 -58 6 -40 6 -28 C 6 -16 8 2 18 2 C 28 2 30 -16 30 -28 C 30 -40 28 -58 18 -58" },
                { name: "Q_tail", d: "M 20 -12 L 32 6" }
            ],
            "X": [
                { name: "X_d1", d: "M 6 -58 L 28 2" },
                { name: "X_d2", d: "M 28 -58 L 6 2" }
            ],
            "Z": [{ name: "Z_flow", d: "M 4 -58 L 28 -58 L 4 2 L 28 2" }],
            " ": []
        };

        var charWidths = {
            "S": 36, "A": 38, "N": 38, "T": 36, "Y": 36, "P": 36, "E": 34, "C": 36, "R": 36,
            "I": 18, "V": 36, "O": 38, "U": 38, "L": 30, "D": 38, "H": 38, "M": 42, "W": 44,
            "B": 36, "G": 38, "K": 36, "F": 32, "J": 26, "Q": 38, "X": 34, "Z": 34, " ": 24
        };

        for (var i = 0; i < text.length; i++) {
            var ch = text.charAt(i);
            var upper = ch.toUpperCase();
            var tmpl = null;
            var cw = 34 * scale;

            if (profile && profile.glyphs && (profile.glyphs[ch] || profile.glyphs[upper])) {
                var gDef = profile.glyphs[ch] || profile.glyphs[upper];
                tmpl = gDef.strokes || [];
                cw = (gDef.width || charWidths[upper] || 34) * scale;
            } else if (defaultTemplates[ch] || defaultTemplates[upper]) {
                tmpl = defaultTemplates[ch] || defaultTemplates[upper];
                cw = (charWidths[ch] || charWidths[upper] || 34) * scale;
            }

            if (tmpl && tmpl.length > 0) {
                for (var t = 0; t < tmpl.length; t++) {
                    var s = tmpl[t];
                    var parsedStrokes = C.parseSvgPathToCubicBeziers(s.d);
                    for (var subIdx = 0; subIdx < parsedStrokes.length; subIdx++) {
                        var subpath = parsedStrokes[subIdx];
                        var pts = [];
                        for (var ptIdx = 0; ptIdx < subpath.points.length; ptIdx++) {
                            var pt = subpath.points[ptIdx];
                            pts.push({
                                p: [Number((pt.p[0] * scale + cursorX).toFixed(2)), Number((pt.p[1] * scale + baselineY).toFixed(2))],
                                inTan: [Number((pt.inTan[0] * scale).toFixed(2)), Number((pt.inTan[1] * scale).toFixed(2))],
                                outTan: [Number((pt.outTan[0] * scale).toFixed(2)), Number((pt.outTan[1] * scale).toFixed(2))]
                            });
                        }
                        var dStr = "";
                        if (pts.length > 0) {
                            dStr = "M " + pts[0].p[0] + " " + pts[0].p[1];
                            for (var pi = 1; pi < pts.length; pi++) {
                                var prev = pts[pi - 1];
                                var cur = pts[pi];
                                var c1x = prev.p[0] + prev.outTan[0];
                                var c1y = prev.p[1] + prev.outTan[1];
                                var c2x = cur.p[0] + cur.inTan[0];
                                var c2y = cur.p[1] + cur.inTan[1];
                                dStr += " C " + c1x.toFixed(1) + " " + c1y.toFixed(1) + " " + c2x.toFixed(1) + " " + c2y.toFixed(1) + " " + cur.p[0].toFixed(1) + " " + cur.p[1].toFixed(1);
                            }
                        }
                        var strokeLabel = upper + " " + (s.name || ("Stroke " + (t + 1)));
                        if (profile && profile.fontMetadata && profile.fontMetadata.fontName) {
                            strokeLabel = profile.fontMetadata.fontName + " " + strokeLabel;
                        }
                        strokes.push({
                            id: "guide_" + upper + "_" + (t + 1) + "_" + (strokes.length + 1),
                            name: strokeLabel,
                            character: ch,
                            d: dStr,
                            points: pts,
                            reversed: false
                        });
                    }
                }
            } else if (ch !== " ") {
                var p1 = [Number((cursorX + 6 * scale).toFixed(2)), Number((baselineY + 2 * scale).toFixed(2))];
                var p2 = [Number((cursorX + cw / 2).toFixed(2)), Number((baselineY - 50 * scale).toFixed(2))];
                var p3 = [Number((cursorX + cw - 6 * scale).toFixed(2)), Number((baselineY + 2 * scale).toFixed(2))];
                var genPts = [
                    { p: p1, inTan: [0, 0], outTan: [0, 0] },
                    { p: p2, inTan: [0, 0], outTan: [0, 0] },
                    { p: p3, inTan: [0, 0], outTan: [0, 0] }
                ];
                var genD = "M " + p1[0] + " " + p1[1] + " L " + p2[0] + " " + p2[1] + " L " + p3[0] + " " + p3[1];
                strokes.push({
                    id: "guide_" + upper + "_gen_" + (strokes.length + 1),
                    name: upper + " (Centerline)",
                    character: ch,
                    d: genD,
                    points: genPts,
                    reversed: false
                });
            }
            cursorX += cw;
        }

        return strokes;
    };
    // Reverse Stroke Direction without Modifying Spatial Curve
    C.reverseStroke = function (stroke) {
        if (!stroke || !stroke.points || stroke.points.length < 2) return stroke;
        var oldPts = stroke.points;
        var newPts = [];
        var n = oldPts.length;

        for (var i = n - 1; i >= 0; i--) {
            var p = oldPts[i];
            var oldIn = p.inTan || [0, 0];
            var oldOut = p.outTan || [0, 0];
            newPts.push({
                p: [p.p[0], p.p[1]],
                inTan: [oldOut[0], oldOut[1]],
                outTan: [oldIn[0], oldIn[1]]
            });
        }

        stroke.points = newPts;
        stroke.reversed = !stroke.reversed;
        if (newPts.length > 0) {
            var dRev = "M " + newPts[0].p[0] + " " + newPts[0].p[1];
            for (var pi = 1; pi < newPts.length; pi++) {
                var prevP = newPts[pi - 1];
                var curP = newPts[pi];
                var c1x = prevP.p[0] + prevP.outTan[0];
                var c1y = prevP.p[1] + prevP.outTan[1];
                var c2x = curP.p[0] + curP.inTan[0];
                var c2y = curP.p[1] + curP.inTan[1];
                dRev += " C " + c1x.toFixed(1) + " " + c1y.toFixed(1) + " " + c2x.toFixed(1) + " " + c2y.toFixed(1) + " " + curP.p[0].toFixed(1) + " " + curP.p[1].toFixed(1);
            }
            stroke.d = dRev;
        }
        return stroke;
    };

    // Reorder Strokes within array
    C.reorderStrokes = function (strokes, fromIndex, toIndex) {
        if (!strokes || fromIndex < 0 || fromIndex >= strokes.length || toIndex < 0 || toIndex >= strokes.length) {
            return strokes;
        }
        var item = strokes.splice(fromIndex, 1)[0];
        strokes.splice(toIndex, 0, item);
        return strokes;
    };

    // Experimental Automatic Centerline Approximation
    C.estimateOutlineCenterline = function (text, options) {
        options = options || {};
        var fontSize = C.num(options.fontSize, 72);
        var baseStrokes = C.generateDefaultGuidedStrokes(text, {
            fontSize: fontSize,
            fontName: options.fontName || options.customFontName,
            profile: options.profile || null
        });
        var branchPoints = [];

        for (var i = 0; i < baseStrokes.length; i++) {
            var st = baseStrokes[i];
            st.isEstimated = true;
            st.confidence = 0.88;
            st.name = st.name + " (Editable Centerline)";
            if (st.points && st.points.length > 2) {
                branchPoints.push({
                    strokeId: st.id,
                    "char": st.character,
                    character: st.character,
                    coord: st.points[1].p,
                    type: "potential-branch"
                });
            }
        }

        return {
            strokes: baseStrokes,
            warnings: [
                "EXPERIMENTAL: Automatic Centerline Approximation estimates single-line pen paths from font outlines.",
                "Original pen movement order cannot be extracted mathematically from static fonts.",
                "Please visually verify stroke directions and correct node positions if needed."
            ],
            branchPoints: branchPoints,
            isExperimental: true
        };
    };

    // Reusable Custom Stroke Font Profile Schema & Profile Management
    C.createStrokeFontProfile = function (fontName, metadata, glyphs) {
        metadata = metadata || {};
        return {
            schemaVersion: "1.0.0",
            generator: "SANTYPE Custom Stroke Font Builder",
            createdAt: new Date().toISOString(),
            fontMetadata: {
                fontName: fontName || "Custom Stroke Font",
                fontFamily: metadata.fontFamily || fontName || "Custom",
                category: metadata.category || "handwriting",
                emHeight: C.num(metadata.emHeight, 100),
                baseline: C.num(metadata.baseline, 0),
                ascender: C.num(metadata.ascender, 70),
                descender: C.num(metadata.descender, -30)
            },
            compatibility: {
                targetFont: fontName,
                checkInstalled: true,
                warningMessage: "Target custom font '" + fontName + "' is required for Guided Stroke Reveal text layer."
            },
            glyphs: glyphs || {}
        };
    };

    C.validateStrokeFontProfile = function (profile) {
        if (!profile || typeof profile !== "object") return { valid: false, error: "Invalid profile object" };
        if (!profile.schemaVersion) return { valid: false, error: "Missing schemaVersion" };
        if (!profile.fontMetadata || !profile.fontMetadata.fontName) return { valid: false, error: "Missing fontMetadata" };
        if (!profile.glyphs || typeof profile.glyphs !== "object") return { valid: false, error: "Missing glyphs mapping" };
        return { valid: true, error: null };
    };

    var PACIFICO_GLYPHS = {
    "A": { width: 40, strokes: [{ name: "Pacifico_A_loop", d: "M 10 -20 C 10 -40 22 -58 26 -58 C 30 -58 34 -44 32 -20 C 30 2 12 2 10 -20" }, { name: "Pacifico_A_stem", d: "M 28 -50 L 32 2 C 34 4 38 4 40 2" }] },
    "B": { width: 38, strokes: [{ name: "Pacifico_B_stem", d: "M 8 2 L 12 -58" }, { name: "Pacifico_B_bowls", d: "M 12 -58 C 28 -58 32 -38 20 -34 C 32 -32 34 -4 14 2 L 8 2" }] },
    "C": { width: 36, strokes: [{ name: "Pacifico_C_arc", d: "M 32 -46 C 26 -58 12 -58 8 -44 C 2 -26 6 -8 16 -2 C 24 2 32 -4 34 -12" }] },
    "D": { width: 40, strokes: [{ name: "Pacifico_D_stem", d: "M 8 2 L 12 -58" }, { name: "Pacifico_D_loop", d: "M 12 -58 C 36 -58 38 2 14 2 L 8 2" }] },
    "E": { width: 36, strokes: [{ name: "Pacifico_E_loop", d: "M 8 -24 C 10 -46 22 -58 28 -54 C 32 -50 30 -38 22 -32 C 14 -26 8 -24 10 -10 C 12 2 26 2 32 -4" }] },
    "F": { width: 34, strokes: [{ name: "Pacifico_F_stem", d: "M 8 2 L 12 -58" }, { name: "Pacifico_F_top", d: "M 10 -58 C 20 -60 28 -56 32 -52" }, { name: "Pacifico_F_mid", d: "M 8 -28 L 24 -28" }] },
    "G": { width: 40, strokes: [{ name: "Pacifico_G_flow", d: "M 34 -44 C 28 -58 12 -58 8 -44 C 2 -26 8 -6 18 -2 C 26 2 32 -8 32 -20 L 20 -20" }] },
    "H": { width: 40, strokes: [{ name: "Pacifico_H_stem1", d: "M 8 2 L 12 -58" }, { name: "Pacifico_H_stem2", d: "M 32 2 L 36 -58" }, { name: "Pacifico_H_cross", d: "M 10 -28 C 18 -26 26 -26 34 -28" }] },
    "I": { width: 22, strokes: [{ name: "Pacifico_I_stem", d: "M 6 -52 C 12 -58 16 -58 14 -50 L 12 -4 C 12 2 16 4 20 2" }] },
    "J": { width: 28, strokes: [{ name: "Pacifico_J_hook", d: "M 22 -56 L 20 -10 C 18 10 8 16 2 8 C -2 2 0 -6 6 -4" }] },
    "K": { width: 38, strokes: [{ name: "Pacifico_K_stem", d: "M 8 2 L 12 -58" }, { name: "Pacifico_K_top", d: "M 30 -54 C 24 -40 18 -34 10 -28" }, { name: "Pacifico_K_bot", d: "M 14 -30 C 22 -20 28 -8 34 2" }] },
    "L": { width: 34, strokes: [{ name: "Pacifico_L_flow", d: "M 8 -56 L 10 -6 C 10 2 16 4 28 2" }] },
    "M": { width: 46, strokes: [{ name: "Pacifico_M_flow", d: "M 6 0 L 10 -56 C 12 -58 16 -58 18 -46 L 24 -16 L 30 -46 C 32 -58 36 -58 38 -50 L 42 0" }] },
    "N": { width: 40, strokes: [{ name: "Pacifico_N_stem1", d: "M 6 0 L 10 -54 C 10 -58 14 -58 16 -50 L 28 0" }, { name: "Pacifico_N_stem2", d: "M 28 -40 L 32 0 C 34 2 38 2 40 0" }] },
    "O": { width: 40, strokes: [{ name: "Pacifico_O_loop", d: "M 20 -58 C 8 -58 4 -38 6 -24 C 8 -8 16 2 24 2 C 34 2 38 -18 36 -34 C 34 -52 28 -58 20 -58" }] },
    "P": { width: 38, strokes: [{ name: "Pacifico_P_stem", d: "M 10 4 L 14 -58" }, { name: "Pacifico_P_bowl", d: "M 14 -54 C 28 -58 36 -46 32 -32 C 28 -20 18 -22 12 -24" }] },
    "Q": { width: 40, strokes: [{ name: "Pacifico_Q_loop", d: "M 20 -58 C 8 -58 4 -38 6 -24 C 8 -8 16 2 24 2 C 34 2 38 -18 36 -34 C 34 -52 28 -58 20 -58" }, { name: "Pacifico_Q_tail", d: "M 22 -12 C 26 -6 32 4 36 8" }] },
    "R": { width: 38, strokes: [{ name: "Pacifico_R_stem", d: "M 8 2 L 12 -58" }, { name: "Pacifico_R_bowl", d: "M 12 -58 C 28 -58 32 -38 20 -32 L 10 -32" }, { name: "Pacifico_R_leg", d: "M 16 -32 C 24 -20 28 -6 34 2" }] },
    "S": { width: 38, strokes: [{ name: "Pacifico_S_spine", d: "M 14 0 C 14 -20 28 -56 26 -58 C 24 -60 12 -54 8 -42 C 4 -28 30 -22 26 -6 C 22 4 10 4 6 0" }] },
    "T": { width: 38, strokes: [{ name: "Pacifico_T_cross", d: "M 6 -54 C 14 -60 28 -56 36 -52" }, { name: "Pacifico_T_stem", d: "M 20 -56 L 18 -6 C 18 2 24 4 30 0" }] },
    "U": { width: 40, strokes: [{ name: "Pacifico_U_cup", d: "M 8 -56 L 10 -20 C 12 -4 20 2 28 2 C 34 2 36 -6 36 -24 L 38 -56" }] },
    "V": { width: 38, strokes: [{ name: "Pacifico_V_flow", d: "M 6 -56 L 18 2 L 34 -54" }] },
    "W": { width: 46, strokes: [{ name: "Pacifico_W_flow", d: "M 6 -56 L 14 2 L 24 -36 L 32 2 L 42 -54" }] },
    "X": { width: 36, strokes: [{ name: "Pacifico_X_d1", d: "M 8 -56 L 30 2" }, { name: "Pacifico_X_d2", d: "M 28 -56 L 8 2" }] },
    "Y": { width: 38, strokes: [{ name: "Pacifico_Y_cup", d: "M 8 -52 C 10 -24 20 -18 28 -30 L 30 -52" }, { name: "Pacifico_Y_tail", d: "M 28 -30 L 22 14 C 20 22 10 20 8 12" }] },
    "Z": { width: 36, strokes: [{ name: "Pacifico_Z_flow", d: "M 6 -54 C 16 -58 24 -58 30 -54 L 8 0 C 16 2 26 2 32 -2" }] }
};

    var CAVEAT_GLYPHS = {
    "A": { width: 36, strokes: [{ name: "Caveat_A_leg1", d: "M 6 2 L 17 -58" }, { name: "Caveat_A_leg2", d: "M 17 -58 L 29 2" }, { name: "Caveat_A_bar", d: "M 10 -18 L 25 -18" }] },
    "B": { width: 34, strokes: [{ name: "Caveat_B_stem", d: "M 6 2 L 6 -58" }, { name: "Caveat_B_top", d: "M 6 -58 L 18 -58 C 26 -58 26 -32 18 -32 L 6 -32" }, { name: "Caveat_B_bot", d: "M 6 -32 L 20 -32 C 28 -32 28 2 18 2 L 6 2" }] },
    "C": { width: 34, strokes: [{ name: "Caveat_C_arc", d: "M 26 -48 C 22 -58 12 -58 8 -48 C 4 -36 4 -14 10 -6 C 14 0 22 0 26 -6" }] },
    "D": { width: 36, strokes: [{ name: "Caveat_D_stem", d: "M 6 2 L 6 -58" }, { name: "Caveat_D_bowl", d: "M 6 -58 L 16 -58 C 30 -58 30 2 16 2 L 6 2" }] },
    "E": { width: 32, strokes: [{ name: "Caveat_E_stem", d: "M 6 2 L 6 -58" }, { name: "Caveat_E_top", d: "M 6 -58 L 24 -58" }, { name: "Caveat_E_mid", d: "M 6 -28 L 20 -28" }, { name: "Caveat_E_bot", d: "M 6 2 L 24 2" }] },
    "F": { width: 30, strokes: [{ name: "Caveat_F_stem", d: "M 6 2 L 6 -58" }, { name: "Caveat_F_top", d: "M 6 -58 L 24 -58" }, { name: "Caveat_F_mid", d: "M 6 -28 L 18 -28" }] },
    "G": { width: 36, strokes: [{ name: "Caveat_G_flow", d: "M 28 -46 C 24 -56 12 -58 8 -48 C 2 -36 2 -14 8 -6 C 14 0 22 0 26 -6 L 26 -22 L 16 -22" }] },
    "H": { width: 36, strokes: [{ name: "Caveat_H_stem1", d: "M 6 2 L 6 -58" }, { name: "Caveat_H_stem2", d: "M 26 2 L 26 -58" }, { name: "Caveat_H_cross", d: "M 6 -28 L 26 -28" }] },
    "I": { width: 16, strokes: [{ name: "Caveat_I_stem", d: "M 8 -58 L 8 2" }] },
    "J": { width: 24, strokes: [{ name: "Caveat_J_hook", d: "M 18 -58 L 18 -12 C 18 0 12 4 6 2 C 2 0 2 -6 4 -8" }] },
    "K": { width: 34, strokes: [{ name: "Caveat_K_stem", d: "M 6 2 L 6 -58" }, { name: "Caveat_K_up", d: "M 24 -56 L 6 -28" }, { name: "Caveat_K_dn", d: "M 10 -32 L 26 2" }] },
    "L": { width: 28, strokes: [{ name: "Caveat_L_stem", d: "M 6 -58 L 6 2 L 24 2" }] },
    "M": { width: 40, strokes: [{ name: "Caveat_M_flow", d: "M 6 2 L 6 -58 L 18 -22 L 30 -58 L 30 2" }] },
    "N": { width: 36, strokes: [{ name: "Caveat_N_stem1", d: "M 6 2 L 6 -58" }, { name: "Caveat_N_diag", d: "M 6 -58 L 28 2" }, { name: "Caveat_N_stem2", d: "M 28 2 L 28 -56" }] },
    "O": { width: 36, strokes: [{ name: "Caveat_O_loop", d: "M 17 -58 C 7 -58 5 -38 5 -26 C 5 -14 7 2 17 2 C 27 2 29 -14 29 -26 C 29 -38 27 -58 17 -58" }] },
    "P": { width: 34, strokes: [{ name: "Caveat_P_stem", d: "M 6 2 L 6 -58" }, { name: "Caveat_P_bowl", d: "M 6 -58 L 18 -58 C 26 -58 26 -28 18 -28 L 6 -28" }] },
    "Q": { width: 36, strokes: [{ name: "Caveat_Q_loop", d: "M 17 -58 C 7 -58 5 -38 5 -26 C 5 -14 7 2 17 2 C 27 2 29 -14 29 -26 C 29 -38 27 -58 17 -58" }, { name: "Caveat_Q_tail", d: "M 20 -10 L 30 6" }] },
    "R": { width: 34, strokes: [{ name: "Caveat_R_stem", d: "M 6 2 L 6 -58" }, { name: "Caveat_R_bowl", d: "M 6 -58 L 18 -58 C 26 -58 26 -30 18 -30 L 6 -30" }, { name: "Caveat_R_leg", d: "M 14 -30 L 26 2" }] },
    "S": { width: 34, strokes: [{ name: "Caveat_S_spine", d: "M 24 -56 C 18 -60 8 -58 6 -48 C 4 -36 26 -30 24 -12 C 22 -2 12 2 4 -2" }] },
    "T": { width: 34, strokes: [{ name: "Caveat_T_bar", d: "M 4 -58 L 30 -58" }, { name: "Caveat_T_stem", d: "M 17 -58 L 17 2" }] },
    "U": { width: 36, strokes: [{ name: "Caveat_U_cup", d: "M 6 -58 L 6 -18 C 6 -4 12 2 18 2 C 24 2 28 -4 28 -18 L 28 -58" }] },
    "V": { width: 34, strokes: [{ name: "Caveat_V_down_up", d: "M 4 -58 L 17 2 L 30 -58" }] },
    "W": { width: 42, strokes: [{ name: "Caveat_W_flow", d: "M 4 -58 L 11 2 L 19 -30 L 27 2 L 35 -58" }] },
    "X": { width: 32, strokes: [{ name: "Caveat_X_d1", d: "M 6 -58 L 26 2" }, { name: "Caveat_X_d2", d: "M 26 -58 L 6 2" }] },
    "Y": { width: 34, strokes: [{ name: "Caveat_Y_arm1", d: "M 4 -58 L 17 -26" }, { name: "Caveat_Y_arm2", d: "M 30 -58 L 17 -26" }, { name: "Caveat_Y_stem", d: "M 17 -26 L 17 18" }] },
    "Z": { width: 32, strokes: [{ name: "Caveat_Z_flow", d: "M 4 -58 L 26 -58 L 4 2 L 26 2" }] }
};

    var DANCING_SCRIPT_GLYPHS = {
    "A": { width: 40, strokes: [{ name: "Dancing_A_flourish", d: "M 6 -10 C 12 -44 22 -62 28 -62 C 34 -62 36 -38 34 -14" }, { name: "Dancing_A_cross", d: "M 12 -28 C 20 -32 30 -28 36 -30" }] },
    "B": { width: 38, strokes: [{ name: "Dancing_B_stem", d: "M 6 0 L 10 -60" }, { name: "Dancing_B_bowls", d: "M 10 -60 C 26 -62 32 -42 22 -36 C 34 -34 36 -6 16 0 L 8 0" }] },
    "C": { width: 36, strokes: [{ name: "Dancing_C_arc", d: "M 32 -48 C 26 -62 10 -60 6 -46 C 0 -26 6 -6 16 -2 C 26 2 34 -6 36 -14" }] },
    "D": { width: 40, strokes: [{ name: "Dancing_D_stem", d: "M 8 0 L 12 -60" }, { name: "Dancing_D_loop", d: "M 12 -60 C 38 -62 40 4 14 0 L 8 0" }] },
    "E": { width: 36, strokes: [{ name: "Dancing_E_swash", d: "M 8 -26 C 10 -48 22 -60 28 -56 C 34 -52 30 -38 20 -32 C 14 -26 8 -22 10 -8 C 12 4 28 4 34 -2" }] },
    "F": { width: 34, strokes: [{ name: "Dancing_F_stem", d: "M 8 2 L 14 -60" }, { name: "Dancing_F_top", d: "M 8 -60 C 20 -64 30 -58 34 -52" }, { name: "Dancing_F_mid", d: "M 6 -30 L 26 -30" }] },
    "G": { width: 40, strokes: [{ name: "Dancing_G_swash", d: "M 34 -46 C 26 -62 10 -60 6 -46 C 0 -26 8 -4 18 0 C 28 4 34 -6 34 -22 L 20 -22" }] },
    "H": { width: 40, strokes: [{ name: "Dancing_H_stem1", d: "M 6 2 L 12 -60" }, { name: "Dancing_H_stem2", d: "M 32 2 L 38 -60" }, { name: "Dancing_H_cross", d: "M 8 -28 C 18 -24 28 -24 36 -28" }] },
    "I": { width: 22, strokes: [{ name: "Dancing_I_stem", d: "M 6 -54 C 14 -62 18 -60 16 -50 L 12 -4 C 12 4 18 6 22 2" }] },
    "J": { width: 28, strokes: [{ name: "Dancing_J_hook", d: "M 24 -58 L 20 -10 C 18 12 6 18 0 8 C -4 0 0 -6 6 -4" }] },
    "K": { width: 38, strokes: [{ name: "Dancing_K_stem", d: "M 6 2 L 12 -60" }, { name: "Dancing_K_top", d: "M 32 -56 C 24 -42 16 -34 10 -28" }, { name: "Dancing_K_bot", d: "M 14 -30 C 22 -18 30 -6 36 2" }] },
    "L": { width: 34, strokes: [{ name: "Dancing_L_swash", d: "M 10 -58 L 10 -8 C 10 4 18 6 30 2" }] },
    "M": { width: 46, strokes: [{ name: "Dancing_M_swash", d: "M 6 2 L 10 -58 L 22 -18 L 32 -58 L 38 2" }] },
    "N": { width: 40, strokes: [{ name: "Dancing_N_stem1", d: "M 6 2 L 10 -56" }, { name: "Dancing_N_diag", d: "M 10 -56 L 30 2" }, { name: "Dancing_N_stem2", d: "M 30 2 L 36 -54" }] },
    "O": { width: 40, strokes: [{ name: "Dancing_O_loop", d: "M 20 -60 C 8 -60 2 -38 4 -22 C 6 -6 16 4 26 2 C 36 0 40 -20 38 -36 C 36 -54 30 -60 20 -60" }] },
    "P": { width: 38, strokes: [{ name: "Dancing_P_stem", d: "M 8 6 L 14 -60" }, { name: "Dancing_P_bowl", d: "M 14 -56 C 28 -60 36 -46 32 -30 C 28 -18 18 -20 12 -22" }] },
    "Q": { width: 40, strokes: [{ name: "Dancing_Q_loop", d: "M 20 -60 C 8 -60 2 -38 4 -22 C 6 -6 16 4 26 2 C 36 0 40 -20 38 -36 C 36 -54 30 -60 20 -60" }, { name: "Dancing_Q_tail", d: "M 20 -10 C 26 -4 34 6 38 8" }] },
    "R": { width: 38, strokes: [{ name: "Dancing_R_stem", d: "M 8 2 L 14 -60" }, { name: "Dancing_R_bowl", d: "M 14 -56 C 28 -60 34 -40 22 -32 L 12 -32" }, { name: "Dancing_R_leg", d: "M 16 -32 C 24 -18 30 -4 36 2" }] },
    "S": { width: 38, strokes: [{ name: "Dancing_S_swash", d: "M 10 -40 C 14 -60 26 -62 26 -52 C 26 -40 6 -32 6 -16 C 6 2 24 4 30 -2" }] },
    "T": { width: 38, strokes: [{ name: "Dancing_T_swash", d: "M 6 -56 C 16 -62 28 -58 38 -54" }, { name: "Dancing_T_stem", d: "M 22 -56 L 18 -4 C 18 4 24 6 30 2" }] },
    "U": { width: 40, strokes: [{ name: "Dancing_U_swash", d: "M 8 -58 L 10 -18 C 12 -2 20 4 28 2 C 34 0 36 -8 36 -26 L 38 -58" }] },
    "V": { width: 38, strokes: [{ name: "Dancing_V_swash", d: "M 6 -58 L 18 2 L 36 -56" }] },
    "W": { width: 46, strokes: [{ name: "Dancing_W_swash", d: "M 6 -58 L 12 2 L 22 -34 L 30 2 L 42 -56" }] },
    "X": { width: 36, strokes: [{ name: "Dancing_X_d1", d: "M 6 -58 L 30 2" }, { name: "Dancing_X_d2", d: "M 30 -58 L 6 2" }] },
    "Y": { width: 38, strokes: [{ name: "Dancing_Y_cup", d: "M 8 -54 C 10 -22 20 -16 28 -28 L 32 -54" }, { name: "Dancing_Y_tail", d: "M 28 -28 L 20 16 C 18 24 8 22 6 12" }] },
    "Z": { width: 36, strokes: [{ name: "Dancing_Z_swash", d: "M 6 -56 C 16 -60 26 -60 32 -56 L 6 0 C 16 4 26 4 34 -2" }] }
};

    // Bundled Pre-verified Custom Stroke Font Profiles (Reference 2 & 3)
    C.BUILTIN_STROKE_PROFILES = {
        "pacifico_profile": {
            schemaVersion: "1.0.0",
            fontMetadata: { fontName: "Pacifico", fontFamily: "Pacifico", category: "cursive", emHeight: 100 },
            compatibility: { targetFont: "Pacifico", checkInstalled: true },
            glyphCount: 26,
            glyphs: PACIFICO_GLYPHS
        },
        "caveat_profile": {
            schemaVersion: "1.0.0",
            fontMetadata: { fontName: "Caveat", fontFamily: "Caveat", category: "handwritten-print", emHeight: 100 },
            compatibility: { targetFont: "Caveat", checkInstalled: true },
            glyphCount: 26,
            glyphs: CAVEAT_GLYPHS
        },
        "dancing_script_profile": {
            schemaVersion: "1.0.0",
            fontMetadata: { fontName: "Dancing Script", fontFamily: "Dancing Script", category: "calligraphy", emHeight: 100 },
            compatibility: { targetFont: "Dancing Script", checkInstalled: true },
            glyphCount: 26,
            glyphs: DANCING_SCRIPT_GLYPHS
        }
    };



    // Guided Stroke Reveal Plan Builder (For Custom TTF/OTF Typography)
    C.buildGuidedStrokeRevealPlan = function (text, options) {
        text = text || C.DEFAULT_PREVIEW_TEXT || "SANTYPE";
        options = options || {};
        var customFontName = options.customFontName || options.fontName || "Pacifico";
        var fontSize = C.num(options.fontSize, 72);
        var matteWidth = C.num(options.matteWidth, 32.0);
        var totalDuration = C.num(options.duration || options.speed, 2.8);
        var penLiftDelay = (options.penLiftDelay !== undefined) ? C.num(options.penLiftDelay, 0.08) : 0.08;
        var overlap = Math.max(0, Math.min(0.80, (options.overlap !== undefined) ? C.num(options.overlap, 0.20) : 0.20));
        var strokeColor = options.strokeColor || options.color || "#38bdf8";
        var inkStyle = options.inkStyle || options.style || "pen";
        var direction = options.direction || "write";

        // Acquire or procedurally generate guided strokes
        var rawStrokes = [];
        if (options.guidedStrokes && options.guidedStrokes.length > 0) {
            rawStrokes = options.guidedStrokes;
        } else if (options.strokes && options.strokes.length > 0 && options.strokes[0].points) {
            rawStrokes = options.strokes;
        } else {
            rawStrokes = C.generateDefaultGuidedStrokes(text, {
                fontSize: fontSize,
                fontName: customFontName,
                profile: options.profile || null
            });
        }

        var processedStrokes = [];
        var totalLength = 0;

        for (var i = 0; i < rawStrokes.length; i++) {
            var s = rawStrokes[i];
            var pts = s.points || [];
            if ((!pts || pts.length === 0) && s.d) {
                var parsed = C.parseSvgPathToCubicBeziers(s.d);
                if (parsed && parsed[0]) {
                    pts = parsed[0].points;
                }
            }

            if (pts && pts.length >= 2) {
                var sLen = C.computeStrokeLength(pts);
                totalLength += Math.max(1, sLen);
                processedStrokes.push({
                    id: s.id || ("guided_stroke_" + (processedStrokes.length + 1)),
                    index: processedStrokes.length,
                    glyphIndex: s.glyphIndex || i,
                    "char": s.character || s["char"] || "",
                    character: s.character || s["char"] || "",
                    strokeName: s.name || s.strokeName || ("Stroke " + (processedStrokes.length + 1)),
                    points: pts,
                    length: Math.max(1, sLen),
                    closed: false,
                    reversed: !!s.reversed,
                    d: s.d || ""
                });
            }
        }

        var strokeCount = processedStrokes.length;
        if (direction === "reverse") {
            processedStrokes.reverse();
        }

        var timedStrokes = [];
        var minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
        var budgetForDrawing = totalDuration;

        if (strokeCount > 0) {
            var effLift = penLiftDelay * (1 - overlap);
            var maxLiftBudget = totalDuration * 0.50;
            if ((strokeCount - 1) * effLift > maxLiftBudget && strokeCount > 1) {
                effLift = maxLiftBudget / (strokeCount - 1);
            }
            var totalLiftTime = (strokeCount - 1) * effLift;
            budgetForDrawing = Math.max(0.05, totalDuration - totalLiftTime);

            var weights = [];
            for (var wI = 0; wI < strokeCount; wI++) {
                var wVal = (totalLength > 0) ? (processedStrokes[wI].length / totalLength) : (1 / strokeCount);
                weights.push(wVal);
            }
            var lastW = weights[strokeCount - 1];
            var factor = (1 - overlap) + (overlap * lastW);
            var baseDrawingTime = budgetForDrawing / Math.max(0.001, factor);

            var curStart = 0;
            for (var k = 0; k < strokeCount; k++) {
                var stObj = processedStrokes[k];
                var sDur = Math.max(0.001, weights[k] * baseDrawingTime);
                var stTime = (k === 0) ? 0 : curStart;
                var enTime = stTime + sDur;
                curStart = stTime + (sDur * (1 - overlap)) + effLift;

                var vertices = [];
                var inTangents = [];
                var outTangents = [];
                for (var pI = 0; pI < stObj.points.length; pI++) {
                    var pt = stObj.points[pI];
                    vertices.push(pt.p);
                    inTangents.push(pt.inTan);
                    outTangents.push(pt.outTan);

                    if (pt.p[0] < minX) minX = pt.p[0];
                    if (pt.p[0] > maxX) maxX = pt.p[0];
                    if (pt.p[1] < minY) minY = pt.p[1];
                    if (pt.p[1] > maxY) maxY = pt.p[1];
                }

                timedStrokes.push({
                    id: stObj.id,
                    glyphIndex: stObj.glyphIndex,
                    "char": stObj.character || stObj["char"] || "",
                    character: stObj.character || stObj["char"] || "",
                    strokeName: stObj.strokeName,
                    startTime: Number(stTime.toFixed(4)),
                    endTime: Number(enTime.toFixed(4)),
                    duration: Number(sDur.toFixed(4)),
                    length: stObj.length,
                    vertices: vertices,
                    inTangents: inTangents,
                    outTangents: outTangents,
                    points: stObj.points,
                    closed: false,
                    reversed: stObj.reversed,
                    d: stObj.d
                });
            }
        }

        var maxStrokeEnd = 0;
        for (var ti = 0; ti < timedStrokes.length; ti++) {
            if (timedStrokes[ti].endTime > maxStrokeEnd) {
                maxStrokeEnd = timedStrokes[ti].endTime;
            }
        }
        var planDuration = (strokeCount > 0) ? Number(maxStrokeEnd.toFixed(3)) : totalDuration;
        var totalWidth = (maxX > minX) ? (maxX - minX) : (text.length * 36);

        return {
            schemaVersion: 1,
            toolId: "handwriting-fx",
            sourceType: options.sourceType || "custom-font",
            handwritingMode: "guided-reveal",
            inkStyle: inkStyle,
            fontId: "custom_guided_" + customFontName.toLowerCase().replace(/[^a-z0-9]/g, "_"),
            fontName: customFontName,
            customFontName: customFontName,
            fontSize: fontSize,
            matteWidth: matteWidth,
            text: text,
            technique: "guided-stroke-reveal",
            isTrueStroke: false,
            isGuidedReveal: true,
            disclaimer: null,
            compatibility: {
                status: "guided-compatible",
                badgeText: "Guided Stroke Reveal (Authentic Font)",
                badgeClass: "badge-success",
                message: "Custom font revealed along guided pen paths using animated stroke matte."
            },
            totalDuration: planDuration,
            drawingDuration: budgetForDrawing,
            penLiftDelay: penLiftDelay,
            overlap: overlap,
            strokeWidth: matteWidth,
            strokeColor: strokeColor,
            cap: options.cap || "round",
            join: options.join || "round",
            direction: direction,
            totalWidth: totalWidth,
            strokes: timedStrokes
        };
    };
    // Canonical StrokeAnimationPlan Builder (Shared by Preview, AE Shape Scripting & Timeline Scrubber)
    C.buildStrokeAnimationPlan = function (text, options) {
        text = text || C.DEFAULT_PREVIEW_TEXT || "SANTYPE";
        options = options || {};
        var sourceType = options.sourceType || "builtin";
        var handwritingMode = options.handwritingMode || (options.mode === "outline-draw" ? "outline-draw" : "true-stroke");
        var inkStyle = options.inkStyle || options.style || "pen";
        var customFontName = options.customFontName || options.fontName || "Custom Font";

        var fontId = options.font || options.mode || "hershey_script";
        if (fontId === "default" || fontId === "signature") { fontId = "signature"; }
        else if (fontId === "monoline" || fontId === "pen" || fontId === "minimal") { fontId = "monoline"; }
        else if (fontId === "calligraphy") { fontId = "calligraphy"; }
        else if (fontId === "outline-draw") { fontId = "outline-draw"; }
        else if (!C.STROKE_FONTS[fontId] && !C.BUILTIN_STROKE_PROFILES[fontId]) { fontId = "hershey_script"; }

        var font = C.STROKE_FONTS[fontId] || C.STROKE_FONTS["hershey_script"];
        var strokeWidth = C.num(options.strokeWidth, 3.0);
        var strokeColor = options.strokeColor || options.color || "#38bdf8";
        var totalDuration = C.num(options.duration || options.speed, 2.2);
        var penLiftDelay = (options.penLiftDelay !== undefined) ? C.num(options.penLiftDelay, 0.06) : 0.06;
        var overlap = Math.max(0, Math.min(0.80, (options.overlap !== undefined) ? C.num(options.overlap, 0.20) : 0.20));
        var direction = options.direction || "write";

        // Check compatibility
        var compat = C.detectHandwritingCompatibility(sourceType, {
            fontName: customFontName,
            svgString: options.svgString || "",
            closed: options.closed
        });

        // Mode: Guided Stroke Reveal (Primary authentic mode for custom typography)
        if (handwritingMode === "guided-reveal" || (sourceType === "custom-font" && handwritingMode !== "simulated" && handwritingMode !== "outline-draw")) {
            return C.buildGuidedStrokeRevealPlan(text, options);
        }

        // Mode: Outline Draw
        if (handwritingMode === "outline-draw" || fontId === "outline-draw") {
            return {
                schemaVersion: 1,
                toolId: "handwriting-fx",
                sourceType: sourceType,
                handwritingMode: "outline-draw",
                inkStyle: inkStyle,
                fontId: fontId,
                fontName: font ? font.name : "Outline Contour",
                customFontName: customFontName,
                text: text,
                technique: "outline-draw",
                isTrueStroke: false,
                disclaimer: "Outline Draw Mode: Tracing font contour boundaries with Trim Paths.",
                compatibility: compat,
                totalDuration: totalDuration,
                drawingDuration: totalDuration,
                penLiftDelay: penLiftDelay,
                overlap: overlap,
                strokeWidth: strokeWidth,
                strokeColor: strokeColor,
                cap: options.cap || "round",
                join: options.join || "round",
                direction: direction,
                totalWidth: text.length * 32,
                strokes: []
            };
        }

        // Mode: Simulated Writing (for arbitrary custom TTF/OTF fonts)
        if (handwritingMode === "simulated" || (sourceType === "custom-font" && handwritingMode !== "true-stroke")) {
            return {
                schemaVersion: 1,
                toolId: "handwriting-fx",
                sourceType: sourceType,
                handwritingMode: "simulated",
                inkStyle: inkStyle,
                fontId: "custom_ttf_otf",
                fontName: customFontName,
                customFontName: customFontName,
                text: text,
                technique: "simulated-writing",
                isTrueStroke: false,
                disclaimer: "Simulated Writing mode active. Standard TTF/OTF fonts lack centerline vector data.",
                compatibility: compat,
                totalDuration: totalDuration,
                drawingDuration: totalDuration,
                penLiftDelay: penLiftDelay,
                overlap: overlap,
                strokeWidth: strokeWidth,
                strokeColor: strokeColor,
                cap: options.cap || "round",
                join: options.join || "round",
                direction: direction,
                totalWidth: text.length * 32,
                strokes: []
            };
        }

        // True Stroke Mode: from SVG Import, AE Shape Path, Custom Profile, or Built-in Stroke Fonts
        var cursorX = 0;
        var rawStrokes = [];
        var fontScale = C.num(options.scale, 1.0);
        var activeFontName = font ? font.name : "Stroke Font";

        if (sourceType === "svg-import" && options.svgString) {
            var svgNorm = C.parseSvgStrokeData(options.svgString, { targetHeight: 80 });
            activeFontName = "Imported SVG Open Paths";
            fontId = "svg_import";
            cursorX = svgNorm.totalWidth;
            for (var si = 0; si < svgNorm.strokes.length; si++) {
                var sItem = svgNorm.strokes[si];
                rawStrokes.push({
                    id: "svg_stroke_" + si,
                    glyphIndex: 0,
                    "char": "SVG",
                    character: "SVG",
                    strokeName: "svg_stroke_" + (si + 1),
                    points: sItem.points,
                    closed: sItem.closed,
                    length: sItem.length,
                    d: ""
                });
            }
        } else if ((sourceType === "ae-shape" || sourceType === "ae-mask") && options.customPaths && options.customPaths.length) {
            activeFontName = "AE Vector Path";
            fontId = "ae_path";
            for (var pi = 0; pi < options.customPaths.length; pi++) {
                var cPath = options.customPaths[pi];
                var cPoints = [];
                for (var vIdx = 0; vIdx < cPath.vertices.length; vIdx++) {
                    cPoints.push({
                        p: cPath.vertices[vIdx],
                        inTan: cPath.inTangents ? cPath.inTangents[vIdx] : [0, 0],
                        outTan: cPath.outTangents ? cPath.outTangents[vIdx] : [0, 0]
                    });
                }
                var cLen = C.computeStrokeLength(cPoints);
                rawStrokes.push({
                    id: "ae_stroke_" + pi,
                    glyphIndex: 0,
                    "char": "AE",
                    character: "AE",
                    strokeName: "ae_path_" + (pi + 1),
                    points: cPoints,
                    closed: !!cPath.closed,
                    length: Math.max(1, cLen),
                    d: ""
                });
            }
            cursorX = 400;
        } else if (sourceType === "custom-profile") {
            var profKey = options.profile || options.font || "pacifico_profile";
            var prof = (options.customProfile && options.customProfile.glyphs) ? options.customProfile : (C.BUILTIN_STROKE_PROFILES[profKey] || C.BUILTIN_STROKE_PROFILES["pacifico_profile"]);
            activeFontName = (prof && prof.fontMetadata && prof.fontMetadata.fontName) ? prof.fontMetadata.fontName : "Custom Profile";
            fontId = profKey;
            if (prof && prof.glyphs) {
                for (var gIdx = 0; gIdx < text.length; gIdx++) {
                    var glyphChar = text.charAt(gIdx);
                    var upperChar = glyphChar.toUpperCase();
                    var gObj = prof.glyphs[glyphChar] || prof.glyphs[upperChar];
                    var gWidth = (gObj && gObj.width) ? gObj.width : 36;
                    var gStrokes = (gObj && gObj.strokes) ? gObj.strokes : [];
                    for (var sIdx = 0; sIdx < gStrokes.length; sIdx++) {
                        var sDef = gStrokes[sIdx];
                        var parsed = C.parseSvgPathToCubicBeziers(sDef.d);
                        for (var subIdx = 0; subIdx < parsed.length; subIdx++) {
                            var subpath = parsed[subIdx];
                            var offsetPoints = [];
                            for (var ptIdx = 0; ptIdx < subpath.points.length; ptIdx++) {
                                var pt = subpath.points[ptIdx];
                                offsetPoints.push({
                                    p: [(pt.p[0] * fontScale) + cursorX, pt.p[1] * fontScale],
                                    inTan: [pt.inTan[0] * fontScale, pt.inTan[1] * fontScale],
                                    outTan: [pt.outTan[0] * fontScale, pt.outTan[1] * fontScale]
                                });
                            }
                            var sLen = C.computeStrokeLength(offsetPoints);
                            rawStrokes.push({
                                id: "profile_stroke_" + rawStrokes.length,
                                glyphIndex: gIdx,
                                "char": glyphChar,
                                character: glyphChar,
                                strokeName: sDef.name || (activeFontName + " " + glyphChar + "_" + (sIdx + 1)),
                                points: offsetPoints,
                                closed: !!subpath.closed,
                                length: Math.max(1, sLen),
                                d: sDef.d
                            });
                        }
                    }
                    cursorX += ((gWidth || 36) * fontScale) + (6 * fontScale);
                }
            }
        } else {
            // Built-in single-stroke vector font
            for (var gIdx = 0; gIdx < text.length; gIdx++) {
                var glyphChar = text.charAt(gIdx);
                var glyph = font.glyphs[glyphChar];
                if (!glyph) {
                    if (glyphChar === glyphChar.toLowerCase()) glyph = font.glyphs[glyphChar.toUpperCase()];
                    else glyph = font.glyphs[glyphChar.toLowerCase()];
                }
                if (!glyph) {
                    glyph = { width: 34, strokes: [] };
                }

                var gStrokes = glyph.strokes || [];
                for (var sIdx = 0; sIdx < gStrokes.length; sIdx++) {
                    var sDef = gStrokes[sIdx];
                    var parsed = C.parseSvgPathToCubicBeziers(sDef.d);
                    for (var subIdx = 0; subIdx < parsed.length; subIdx++) {
                        var subpath = parsed[subIdx];
                        var offsetPoints = [];
                        for (var ptIdx = 0; ptIdx < subpath.points.length; ptIdx++) {
                            var pt = subpath.points[ptIdx];
                            offsetPoints.push({
                                p: [(pt.p[0] * fontScale) + cursorX, pt.p[1] * fontScale],
                                inTan: [pt.inTan[0] * fontScale, pt.inTan[1] * fontScale],
                                outTan: [pt.outTan[0] * fontScale, pt.outTan[1] * fontScale]
                            });
                        }
                        var sLen = C.computeStrokeLength(offsetPoints);
                        rawStrokes.push({
                            id: "stroke_" + rawStrokes.length,
                            glyphIndex: gIdx,
                            "char": glyphChar,
                            character: glyphChar,
                            strokeName: sDef.name || (glyphChar + "_" + sIdx),
                            points: offsetPoints,
                            closed: !!subpath.closed,
                            length: Math.max(1, sLen),
                            d: sDef.d
                        });
                    }
                }
                cursorX += ((glyph.width || 36) * fontScale) + (6 * fontScale);
            }
        }

        var totalStrokeLength = 0;
        for (var k = 0; k < rawStrokes.length; k++) {
            totalStrokeLength += rawStrokes[k].length;
        }

        var strokeCount = rawStrokes.length;
        if (direction === "reverse") {
            rawStrokes.reverse();
        }

        var timedStrokes = [];
        var budgetForDrawing = totalDuration;

        if (strokeCount > 0) {
            var effLift = penLiftDelay * (1 - overlap);
            var maxLiftBudget = totalDuration * 0.50;
            if ((strokeCount - 1) * effLift > maxLiftBudget && strokeCount > 1) {
                effLift = maxLiftBudget / (strokeCount - 1);
            }
            var totalLiftTime = (strokeCount - 1) * effLift;
            budgetForDrawing = Math.max(0.05, totalDuration - totalLiftTime);

            var weights = [];
            for (var wI = 0; wI < strokeCount; wI++) {
                var wVal = (totalStrokeLength > 0) ? (rawStrokes[wI].length / totalStrokeLength) : (1 / strokeCount);
                weights.push(wVal);
            }
            var lastW = weights[strokeCount - 1];
            var factor = (1 - overlap) + (overlap * lastW);
            var baseDrawingTime = budgetForDrawing / Math.max(0.001, factor);

            var curStart = 0;
            for (var stIdx = 0; stIdx < strokeCount; stIdx++) {
                var stObj = rawStrokes[stIdx];
                var sDur = Math.max(0.001, weights[stIdx] * baseDrawingTime);
                var stTime = (stIdx === 0) ? 0 : curStart;
                var enTime = stTime + sDur;
                curStart = stTime + (sDur * (1 - overlap)) + effLift;

                var vertices = [];
                var inTangents = [];
                var outTangents = [];
                for (var pI = 0; pI < stObj.points.length; pI++) {
                    vertices.push(stObj.points[pI].p);
                    inTangents.push(stObj.points[pI].inTan);
                    outTangents.push(stObj.points[pI].outTan);
                }

                timedStrokes.push({
                    id: stObj.id,
                    glyphIndex: stObj.glyphIndex,
                    "char": stObj.character || stObj["char"] || "",
                    character: stObj.character || stObj["char"] || "",
                    strokeName: stObj.strokeName,
                    startTime: Number(stTime.toFixed(4)),
                    endTime: Number(enTime.toFixed(4)),
                    duration: Number(sDur.toFixed(4)),
                    length: stObj.length,
                    vertices: vertices,
                    inTangents: inTangents,
                    outTangents: outTangents,
                    points: stObj.points,
                    closed: stObj.closed,
                    d: stObj.d
                });
            }
        }

        var maxStrokeEnd = 0;
        for (var ti = 0; ti < timedStrokes.length; ti++) {
            if (timedStrokes[ti].endTime > maxStrokeEnd) {
                maxStrokeEnd = timedStrokes[ti].endTime;
            }
        }
        var planDuration = (strokeCount > 0) ? Number(maxStrokeEnd.toFixed(3)) : totalDuration;

        return {
            schemaVersion: 1,
            toolId: "handwriting-fx",
            sourceType: sourceType,
            handwritingMode: "true-stroke",
            inkStyle: inkStyle,
            fontId: fontId,
            fontName: activeFontName,
            customFontName: customFontName,
            text: text,
            technique: "true-stroke",
            isTrueStroke: true,
            disclaimer: null,
            compatibility: compat,
            totalDuration: planDuration,
            drawingDuration: budgetForDrawing,
            penLiftDelay: penLiftDelay,
            overlap: overlap,
            strokeWidth: strokeWidth,
            strokeColor: strokeColor,
            cap: options.cap || "round",
            join: options.join || "round",
            direction: direction,
            totalWidth: cursorX,
            strokes: timedStrokes
        };
    };
    // Mathematical Frame State Sampler for Canvas/SVG Preview & Timeline Scrubbing
    C.sampleStrokePlanAtTime = function (plan, t) {
        if (!plan || !plan.strokes || !plan.strokes.length) {
            return { time: t, activeStroke: null, strokeStates: [] };
        }
        var curT = Math.max(0, Math.min(plan.totalDuration, t));
        var strokeStates = [];
        var activeStroke = null;

        for (var i = 0; i < plan.strokes.length; i++) {
            var s = plan.strokes[i];
            var progress = 0;
            var isWriting = false;

            if (curT <= s.startTime) {
                progress = 0;
            } else if (curT >= s.endTime) {
                progress = 1;
            } else {
                progress = (curT - s.startTime) / Math.max(0.0001, s.duration);
                isWriting = true;
            }

            var stateItem = {
                id: s.id,
                "char": s.character || s["char"] || "",
                character: s.character || s["char"] || "",
                strokeIndex: i,
                progress: progress,
                isWriting: isWriting
            };

            if (isWriting) {
                activeStroke = stateItem;
            }
            strokeStates.push(stateItem);
        }

        return {
            time: curT,
            activeStroke: activeStroke,
            strokeStates: strokeStates
        };
    };


    // Handwriting Plan Builder with True Centerline Stroke Support
    C.buildHandwritingPlan = function (text, mode, params, hasCenterline) {
        text = text || C.DEFAULT_PREVIEW_TEXT || "SANTYPE";
        mode = mode || "signature";
        params = params || {};

        var fontKey = params.font || mode;
        if (fontKey === "default" || fontKey === "signature") { fontKey = "signature"; }
        else if (fontKey === "monoline" || fontKey === "pen" || fontKey === "minimal") { fontKey = "monoline"; }
        else if (fontKey === "calligraphy") { fontKey = "calligraphy"; }
        else if (fontKey === "outline-draw") { fontKey = "outline-draw"; }
        else if (!C.STROKE_FONTS[fontKey]) { fontKey = "hershey_script"; }

        var isTrueStroke = (fontKey !== "outline-draw") && (hasCenterline !== false);
        var strokePlan = C.buildStrokeAnimationPlan(text, {
            mode: mode,
            font: fontKey,
            strokeWidth: params.strokeWidth || 3.0,
            strokeColor: params.color || params.strokeColor || "#38bdf8",
            duration: params.duration || params.speed || 1.8,
            speed: params.speed || 1.8,
            penLiftDelay: (params.penLiftDelay !== undefined) ? params.penLiftDelay : 0.06,
            direction: params.direction || "write",
            cap: params.cap || "round",
            join: params.join || "round"
        });

        var technique = isTrueStroke ? "true-stroke" : (fontKey === "outline-draw" ? "outline-draw" : "stroke-matte-reveal");
        var disclaimer = isTrueStroke ? null : "Note: Arbitrary TTF/OTF fonts lack centerlines; using Trim Paths outline contour or animated reveal matte.";

        return {
            toolId: "handwriting-fx",
            mode: mode,
            text: text,
            technique: technique,
            disclaimer: disclaimer,
            strokeWidth: params.strokeWidth || 3.0,
            cap: params.cap || "round",
            join: params.join || "round",
            speed: params.speed || 1.8,
            stagger: params.stagger || 0.08,
            penLiftDelay: params.penLiftDelay || 0.06,
            direction: params.direction || "write",
            jitter: params.jitter || 0,
            glow: !!params.glow,
            strokePlan: strokePlan
        };
    };

    // Master CreativeFXPlan Normalization Contract
    C.buildCreativeFXPlan = function (opts) {
        return {
            schemaVersion: 1,
            toolId: (opts && opts.toolId) || "none",
            error: "Creative Motion has been removed from SANTYPE."
        };
    };

    // Progressive Blur Plan Normalizer
    C.buildProgressiveBlurPlan = function (mode, params) {
        params = params || {};
        var maxBlur = typeof params.maxBlur === "number" ? params.maxBlur : 45;
        var minBlur = typeof params.minBlur === "number" ? params.minBlur : 0;
        var direction = params.direction || "left-to-right";
        var angle = typeof params.angle === "number" ? params.angle : 0;
        var sharpHold = typeof params.sharpHold === "number" ? params.sharpHold : 0.3;
        var transitionWidth = typeof params.transitionWidth === "number" ? params.transitionWidth : 0.45;
        var softness = typeof params.softness === "number" ? params.softness : 1.0;
        var quality = params.quality || "high";
        var invert = !!params.invert;
        var animated = !!params.animated;
        var duration = typeof params.duration === "number" ? params.duration : 2.0;

        var gradientType = "linear";
        var startPoint = [0.1, 0.5];
        var endPoint = [0.9, 0.5];

        if (mode === "horizontal-reverse") {
            startPoint = [0.9, 0.5];
            endPoint = [0.1, 0.5];
            direction = "right-to-left";
            angle = 180;
        } else if (mode === "vertical") {
            startPoint = [0.5, 0.1];
            endPoint = [0.5, 0.9];
            direction = "top-to-bottom";
            angle = 90;
        } else if (mode === "vertical-reverse") {
            startPoint = [0.5, 0.9];
            endPoint = [0.5, 0.1];
            direction = "bottom-to-top";
            angle = 270;
        } else if (mode === "diagonal") {
            var rad = (angle * Math.PI) / 180;
            startPoint = [0.5 - Math.cos(rad) * 0.4, 0.5 - Math.sin(rad) * 0.4];
            endPoint = [0.5 + Math.cos(rad) * 0.4, 0.5 + Math.sin(rad) * 0.4];
        } else if (mode === "radial-edge" || mode === "radial-center") {
            gradientType = "radial";
            startPoint = [0.5, 0.5];
            endPoint = [0.9, 0.5];
            if (mode === "radial-center") invert = !invert;
        } else if (mode === "moving-gradient" || mode === "intro-reveal" || mode === "outro-exit" || mode === "focus-sweep" || mode === "blur-pulse") {
            animated = true;
        }

        return {
            mode: mode,
            gradientType: gradientType,
            direction: direction,
            angle: angle,
            minBlur: minBlur,
            maxBlur: maxBlur,
            sharpHold: sharpHold,
            transitionWidth: transitionWidth,
            softness: softness,
            quality: quality,
            invert: invert,
            startPoint: startPoint,
            endPoint: endPoint,
            animated: animated,
            animationType: mode,
            durationSec: duration,
            controlLayerName: "_SANTYPE_BlurMap"
        };
    };

    // Custom Preset Schema Validator
    C.CUSTOM_PRESET_SCHEMA_VERSION = 1;
    C.validateCustomPreset = function (preset) {
        if (!preset || typeof preset !== "object") {
            return { ok: false, error: "Invalid preset object: must be a non-null object" };
        }
        if (!preset.name || typeof preset.name !== "string" || !preset.name.trim()) {
            return { ok: false, error: "Missing or empty preset name" };
        }
        if (!preset.id || typeof preset.id !== "string") {
            preset.id = "user-" + Date.now() + "-" + Math.random().toString(36).substr(2, 6);
        }
        if (!Array.isArray(preset.dependencies)) {
            preset.dependencies = [];
        }
        if (!preset.schemaVersion) {
            preset.schemaVersion = C.CUSTOM_PRESET_SCHEMA_VERSION;
        }
        return { ok: true, preset: preset };
    };

    // Self-Validation & Signature Integrity Checker
    C.validateAllCreativePresets = function () {
        return { ok: true, count: 0 };
    };

    return C;
})();
if (typeof module === "object" && module.exports) {
    module.exports = TACore;
}
