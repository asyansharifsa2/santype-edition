/*
  preview.js - engine preview animasi di panel + grafik kurva + timeline grup + preview box.

  Rumus TIDAK ditulis ulang di sini: setiap aturan dikompilasi dari teks expression yang sama
  yang dipasang ke After Effects (TACore.compileRule -> TACore.buildExpression).
*/
(function (global) {
    "use strict";
    const P = {};
    const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

    function cssVar(name, fallback) {
        const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
        return v || fallback;
    }

    function hexToRgb255(hex) {
        const rgb01 = TACore.hexToRgb01(hex || "#ffffff");
        return [Math.round(rgb01[0] * 255), Math.round(rgb01[1] * 255), Math.round(rgb01[2] * 255)];
    }

    function lerpColorCss(hexBase, hexStart, f) {
        const t = clamp(f, 0, 1);
        const a = hexToRgb255(hexBase);
        const b = hexToRgb255(hexStart);
        const r = Math.round(a[0] + (b[0] - a[0]) * t);
        const g = Math.round(a[1] + (b[1] - a[1]) * t);
        const bl = Math.round(a[2] + (b[2] - a[2]) * t);
        return "rgb(" + r + "," + g + "," + bl + ")";
    }

    // High-performance Font Metric Cache to eliminate synchronous layout thrashing during 60fps canvas rendering
    const fontMetricCache = new Map();
    const MAX_METRIC_CACHE = 1200;

    function measureTextCached(ctx, text) {
        if (!text) return { width: 0 };
        const font = ctx.font || "default";
        const key = font + "::" + text;
        const cached = fontMetricCache.get(key);
        if (cached) return cached;
        const m = ctx.measureText(text);
        const res = { width: m.width };
        if (fontMetricCache.size >= MAX_METRIC_CACHE) {
            const firstKey = fontMetricCache.keys().next().value;
            fontMetricCache.delete(firstKey);
        }
        fontMetricCache.set(key, res);
        return res;
    }
    P.measureTextCached = measureTextCached;

    // ------------------------------------------------------------------ model -> aturan terkompilasi
    // rules: [{...rule}] dinormalisasi; kembalikan bundel siap render
    function compile(rules, kind, text) {
        const out = [];
        const items = TACore.splitItems(text || "");
        (rules || []).forEach(function (src, index) {
            const raw = TACore.normalizeRule(src, kind);
            if (!TACore.hasEffect(raw)) { return; }
            const r = TACore.resolveRuleForText(raw, kind, items);
            const off = TACore.dirOffset(r);
            const hasMotion = TACore.hasMotionEffect(raw);
            let colorInfo = null;
            if (raw.colorAnim && raw.colorAnim.on) {
                const cr = TACore.resolveColorRule(raw, kind, items);
                colorInfo = {
                    mode: cr.target.mode,
                    fn: TACore.compileRule(cr, kind, !!raw.colorAnim.pulse),
                    ca: raw.colorAnim
                };
            }
            out.push({
                kind: kind, index: index, rule: r, rawRule: raw, mode: r.target.mode,
                hasMotion: hasMotion,
                fn: hasMotion ? TACore.compileRule(r, kind, false) : null,
                dx: off.dx, dy: off.dy,
                sc: r.scale.on ? r.scale.val / 100 : null,
                rot: r.rotation.on ? r.rotation.val : null,
                op: r.opacity.on ? r.opacity.val / 100 : null,
                blur: r.blur.on ? Math.max(0, r.blur.val) : null,
                tr: (r.tracking && r.tracking.on) ? r.tracking.val : null,
                colorInfo: colorInfo
            });
        });
        return out;
    }

    // Durasi layer otomatis: akhir intro + tahan + durasi outro
    P.autoDuration = function (model) {
        const items = TACore.splitItems(model.text);
        const cnt = { "char": items.chars.length, word: items.words.length, line: items.lines.length };
        let intro = 0, outro = 0;
        (model.intro || []).forEach(function (r) {
            const raw = TACore.normalizeRule(r, "intro");
            if (TACore.hasEffect(raw)) {
                const n = TACore.resolveRuleForText(raw, "intro", items);
                intro = Math.max(intro, TACore.span(n, "intro", cnt[n.target.mode]));
                if (raw.colorAnim && raw.colorAnim.on) {
                    const cn = TACore.resolveColorRule(raw, "intro", items);
                    intro = Math.max(intro, TACore.span(cn, "intro", cnt[cn.target.mode]));
                }
            }
        });
        (model.outro || []).forEach(function (r) {
            const raw = TACore.normalizeRule(r, "outro");
            if (TACore.hasEffect(raw)) {
                const n = TACore.resolveRuleForText(raw, "outro", items);
                outro = Math.max(outro, TACore.span(n, "outro", cnt[n.target.mode]));
            }
        });
        const hold = (intro > 0 && outro > 0) ? 0.8 : 1.2;
        return Math.max(1.5, Math.ceil((intro + hold + outro) * 10) / 10);
    };

    // ------------------------------------------------------------------ Stage (DOM)
    class Stage {
        constructor(el) {
            this.el = el;
            this.inner = document.createElement("div");
            this.inner.className = "stage-text";
            el.appendChild(this.inner);
            this.levels = { char: [], word: [], line: [] };
            this.totals = { char: 0, word: 0, line: 0 };
            this.compW = 1920; this.compH = 1080;
            this.font = "";
            this.fontSize = null;
            this.leading = null;
            this.tracking = 0;
            this.sourceRect = null;
            this.posX = null;
            this.posY = null;
            this.posXPercent = 50;
            this.posYPercent = 50;
            this.align = "center";
            this.k = 0.5;
            this.rules = [];
            this.duration = 3;
            this.text = null;
            this.baseColor = "#ffffff";
            this.lastT = 0;
            const self = this;
            if (global.ResizeObserver) {
                this.ro = new ResizeObserver(function () { self.layout(); self.render(self.lastT); });
                this.ro.observe(el);
            }
        }

        setBaseColor(hex) {
            this.baseColor = hex || "#ffffff";
            this.inner.style.color = this.baseColor;
        }

        setComp(w, h) {
            this.compW = Math.max(1, w); this.compH = Math.max(1, h);
            // Preview intro/outro mengikuti ukuran teks dilebihkan sedikit, bukan aspect-ratio comp kaku
            this.el.style.aspectRatio = "auto";
            this.el.removeAttribute("data-ratio");
            this.el.style.maxWidth = "100%";
            this.el.style.margin = "0 0 8px 0";
            this.layout();
        }

        setLayerStyle(style) {
            if (!style) { return; }
            if (typeof style.font === "string") { this.font = style.font; }
            if (typeof style.fontSize === "number" && style.fontSize > 0) { this.fontSize = style.fontSize; }
            if (typeof style.leading === "number") { this.leading = style.leading; }
            if (typeof style.tracking === "number") { this.tracking = style.tracking; }
            if (style.sourceRect) { this.sourceRect = style.sourceRect; }
            if (typeof style.posX === "number") { this.posX = style.posX; }
            if (typeof style.posY === "number") { this.posY = style.posY; }
            if (typeof style.posXPercent === "number") { this.posXPercent = style.posXPercent; }
            if (typeof style.posYPercent === "number") { this.posYPercent = style.posYPercent; }
            if (typeof style.align === "string") { this.align = style.align; }
            if (typeof style.marginBottom === "number") { this.marginBottom = style.marginBottom; }
            if (typeof style.strokeWidth === "number") { this.strokeWidth = style.strokeWidth; }
            if (typeof style.strokeColor === "string") { this.strokeColor = style.strokeColor; }
            if (typeof style.strokeOverFill === "boolean") { this.strokeOverFill = style.strokeOverFill; }
            if (style.baseColor) { this.setBaseColor(style.baseColor); }
            this.layout();
            this.render(this.lastT);
        }

        layout() {
            const w = this.el.clientWidth || 340;

            // 1. Stage membungkus teks dengan padding lega (mengikuti ukuran teks dilebihkan sedikit)
            this.el.style.boxSizing = "border-box";
            this.el.style.padding = "26px 20px";
            this.el.style.minHeight = "130px";
            this.el.style.display = "flex";
            this.el.style.flexDirection = "column";
            this.el.style.alignItems = "center";
            this.el.style.justifyContent = "center";
            this.el.style.overflow = "hidden";

            // 2. Font family mengikuti font layer comp
            if (this.font) {
                this.inner.style.fontFamily = "\"" + this.font.replace(/"/g, "") + "\", system-ui, -apple-system, sans-serif";
            } else {
                this.inner.style.fontFamily = "system-ui, -apple-system, sans-serif";
            }

            // 3. Alignment teks mengikuti comp
            const align = this.align || "center";
            this.inner.style.textAlign = align;

            // 4. Jarak huruf (Tracking) mengikuti comp
            if (typeof this.tracking === "number" && this.tracking !== 0) {
                this.inner.style.letterSpacing = (this.tracking / 1000).toFixed(3) + "em";
            } else {
                this.inner.style.letterSpacing = "normal";
            }

            // 5. Hitung ukuran font agar teks terlihat besar, jelas, dan proporsional terhadap comp
            const rawText = String(this.text || "SANTYPE\nANIMATOR TEXT");
            const lines = rawText.replace(/\r\n|\n/g, "\r").split(/\r|\u0003|\u2028|\u2029|\u0085/);
            let maxLineLen = 1;
            lines.forEach(function (ln) {
                if (ln.length > maxLineLen) { maxLineLen = ln.length; }
            });

            const availW = Math.max(140, w - 44);
            const targetW = availW * 0.88;
            const charRatio = (this.inner.style.letterSpacing && this.inner.style.letterSpacing !== "normal") ? 0.70 : 0.62;
            let fitFontSize = Math.round(targetW / (maxLineLen * charRatio));

            const compFSize = (typeof this.fontSize === "number" && this.fontSize > 0)
                ? this.fontSize
                : 64;

            // Skalakan proporsional terhadap ukuran comp layer namun tetap dalam rentang jelas [16px, 36px]
            const relativeFactor = Math.sqrt(compFSize / 64);
            let displayFontSize = Math.round(fitFontSize * relativeFactor);

            // Sesuaikan jika banyak baris agar tinggi pas
            const maxAllowedForLines = Math.floor(180 / (Math.max(1, lines.length) * 1.35));
            displayFontSize = Math.max(16, Math.min(36, Math.min(displayFontSize, maxAllowedForLines)));

            this.inner.style.fontSize = displayFontSize.toFixed(2) + "px";

            // 6. Jarak baris (Leading) mengikuti comp
            const leadingRatio = (typeof this.leading === "number" && this.leading > 0 && compFSize > 0)
                ? (this.leading / compFSize)
                : 1.25;
            this.inner.style.lineHeight = leadingRatio.toFixed(3);

            // 7. Skala k untuk transformasi animasi (posisi dx/dy, blur, stroke)
            this.k = displayFontSize / compFSize;

            // 8. Styling container teks terpusat & rapi
            this.inner.style.position = "relative";
            this.inner.style.left = "0";
            this.inner.style.top = "0";
            this.inner.style.transform = "none";
            this.inner.style.width = "100%";
            this.inner.style.maxWidth = "100%";
            this.inner.style.margin = "0 auto";
            this.inner.style.boxSizing = "border-box";
            this.inner.style.whiteSpace = "pre-wrap";
            this.inner.style.wordBreak = "break-word";
        }

        setText(text) {
            if (text === this.text) { return; }
            this.text = text;
            const inner = this.inner;
            inner.textContent = "";
            this.levels = { char: [], word: [], line: [] };
            const lines = String(text).replace(/\r\n|\n/g, "\r").split(/\r|\u0003|\u2028|\u2029|\u0085/);
            let ci = 0, wi = 0;
            const self = this;
            lines.forEach(function (ln, li) {
                const lineEl = document.createElement("div");
                lineEl.className = "pv-line";
                lineEl.style.lineHeight = "inherit";
                lineEl.style.margin = "0";
                lineEl.style.padding = "0";
                ln.split(/(\s+)/).forEach(function (part) {
                    if (part === "") { return; }
                    if (/^\s+$/.test(part)) {
                        ci += part.length;
                        lineEl.appendChild(document.createTextNode(part));
                        return;
                    }
                    wi++;
                    const wordEl = document.createElement("span");
                    wordEl.className = "pv-word";
                    for (let i = 0; i < part.length; i++) {
                        let ch = part.charAt(i), len = 1;
                        const code = part.charCodeAt(i);
                        if (code >= 0xD800 && code <= 0xDBFF && i + 1 < part.length) { ch += part.charAt(i + 1); len = 2; i++; }
                        const chEl = document.createElement("span");
                        chEl.className = "pv-char";
                        chEl.textContent = ch;
                        ci += len;
                        wordEl.appendChild(chEl);
                        self.levels.char.push({ el: chEl, idx: ci - len + 1 });
                    }
                    lineEl.appendChild(wordEl);
                    self.levels.word.push({ el: wordEl, idx: wi });
                });
                self.levels.line.push({ el: lineEl, idx: li + 1 });
                inner.appendChild(lineEl);
            });
            this.totals = { char: ci, word: wi, line: lines.length };
            this.layout();
            this.render(this.lastT);
        }

        setRules(compiled, duration) {
            this.rules = compiled;
            this.duration = duration;
        }

        render(t) {
            this.lastT = t;
            const acc = { char: [], word: [], line: [] };
            const modes = ["char", "word", "line"];
            let m, i;
            for (m = 0; m < 3; m++) {
                const lv = this.levels[modes[m]];
                for (i = 0; i < lv.length; i++) {
                    acc[modes[m]][i] = { x: 0, y: 0, s: 1, r: 0, o: 1, b: 0, tr: 0, col: null, strokeCol: null };
                }
            }
            const T = this.duration;
            for (let ri = 0; ri < this.rules.length; ri++) {
                const R = this.rules[ri];
                if (R.hasMotion && R.fn) {
                    const lv = this.levels[R.mode], total = this.totals[R.mode], A = acc[R.mode];
                    for (i = 0; i < lv.length; i++) {
                        const amount = R.fn(t, 0, T, lv[i].idx, total);
                        const f = amount / 100, a = A[i];
                        a.x += R.dx * f; a.y += R.dy * f;
                        if (R.sc !== null) { a.s *= (1 + (R.sc - 1) * f); }
                        if (R.rot !== null) { a.r += R.rot * f; }
                        if (R.op !== null) { a.o *= Math.max(0, 1 + (R.op - 1) * f); }
                        if (R.blur !== null) { a.b += R.blur * f; }
                        if (R.tr !== null) { a.tr += R.tr * f; }
                    }
                }
                if (R.colorInfo) {
                    const ci = R.colorInfo;
                    const clv = this.levels[ci.mode], ctotal = this.totals[ci.mode], CA = acc[ci.mode];
                    const ca = ci.ca;
                    const baseHex = ca.useOriginalColor ? (this.baseColor || "#ffffff") : (ca.finalColor || "#ffffff");
                    for (i = 0; i < clv.length; i++) {
                        const cAmount = ci.fn(t, 0, T, clv[i].idx, ctotal);
                        const cf = clamp(cAmount / 100, 0, 1);
                        const colStr = lerpColorCss(baseHex, ca.startColor, cf);
                        if (ca.applyTo === "fill" || ca.applyTo === "both") { CA[i].col = colStr; }
                        if (ca.applyTo === "stroke" || ca.applyTo === "both") { CA[i].strokeCol = colStr; }
                    }
                }
            }
            const k = this.k;
            for (m = 0; m < 3; m++) {
                const lv = this.levels[modes[m]], A = acc[modes[m]];
                for (i = 0; i < lv.length; i++) {
                    const a = A[i], st = lv[i].el.style;
                    st.transform = "translate(" + (a.x * k).toFixed(2) + "px," + (a.y * k).toFixed(2) + "px) rotate(" + a.r.toFixed(2) + "deg) scale(" + a.s.toFixed(4) + ")";
                    st.opacity = String(clamp(a.o, 0, 1));
                    st.filter = a.b > 0.05 ? "blur(" + (a.b * k).toFixed(2) + "px)" : "none";
                    st.letterSpacing = Math.abs(a.tr) > 0.05 ? (a.tr * k * 1.1).toFixed(2) + "px" : "";
                    st.color = a.col ? a.col : "";
                    if (a.strokeCol) {
                        st.webkitTextStroke = Math.max(1, 3 * k).toFixed(2) + "px " + a.strokeCol;
                    } else if (this.strokeWidth > 0 && this.strokeColor) {
                        st.webkitTextStroke = Math.max(0.6, this.strokeWidth * k).toFixed(2) + "px " + this.strokeColor;
                        st.paintOrder = this.strokeOverFill ? "normal" : "stroke fill";
                    } else {
                        st.webkitTextStroke = "";
                        st.paintOrder = "normal";
                    }
                }
            }
        }
    }
    P.Stage = Stage;

    // ------------------------------------------------------------------ Player (play/pause/loop/scrub)
    class Player {
        constructor(onFrame, onState) {
            this.t = 0; this.dur = 3; this.playing = false; this.loop = true;
            this.onFrame = onFrame; this.onState = onState || function () {};
            this._raf = 0; this._last = 0;
            this._tick = this._tick.bind(this);
        }
        setDuration(d) { this.dur = Math.max(0.1, d); if (this.t > this.dur) { this.t = this.dur; } }
        play() {
            if (this.playing) { return; }
            if (this.t >= this.dur - 1e-6) { this.t = 0; }
            this.playing = true; this._last = performance.now();
            this._raf = requestAnimationFrame(this._tick);
            this.onState(true);
        }
        pause() {
            if (!this.playing) { return; }
            this.playing = false; cancelAnimationFrame(this._raf);
            this.onState(false);
        }
        toggle() { this.playing ? this.pause() : this.play(); }
        seek(t) { this.t = clamp(t, 0, this.dur); this.onFrame(this.t, false); }
        _tick(now) {
            if (!this.playing) { return; }
            const dt = Math.min(0.1, (now - this._last) / 1000);
            this._last = now;
            this.t += dt;
            if (this.t >= this.dur) {
                if (this.loop) { this.t = this.t % this.dur; }
                else { this.t = this.dur; this.playing = false; this.onFrame(this.t, true); this.onState(false); return; }
            }
            this.onFrame(this.t, true);
            this._raf = requestAnimationFrame(this._tick);
        }
    }
    P.Player = Player;

    // ------------------------------------------------------------------ Kanvas
    function prepCanvas(canvas) {
        const dpr = global.SantypeUIScale ? global.SantypeUIScale.canvasDpr() : (global.devicePixelRatio || 1);
        const w = Math.max(60, canvas.clientWidth), h = Math.max(32, canvas.clientHeight);
        if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
            canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
        }
        const ctx = canvas.getContext("2d");
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, w, h);
        return { ctx: ctx, w: w, h: h };
    }

    // Kurva easing/bounce dari fungsi ease yang SAMA dengan expression. cursor = progres 0..1 (opsional)
    P.drawCurve = function (canvas, rule, kind, cursorP) {
        const c = prepCanvas(canvas), ctx = c.ctx, w = c.w, h = c.h;
        const r = TACore.normalizeRule(rule, kind);
        const ease = TACore.makeEase(r.ease, r.bounce, r.bounceFreq);
        const pad = { l: 22, r: 6, t: 8, b: 14 };
        const N = 120, ys = [];
        let lo = 0, hi = 1;
        for (let i = 0; i <= N; i++) { const y = ease(i / N); ys.push(y); lo = Math.min(lo, y); hi = Math.max(hi, y); }
        lo -= 0.05; hi += 0.05;
        const X = (p) => pad.l + p * (w - pad.l - pad.r);
        const Y = (v) => pad.t + (1 - (v - lo) / (hi - lo)) * (h - pad.t - pad.b);
        const border = cssVar("--border", "#30343a"), dim = cssVar("--text-dim", "#a6abb3"), accent = cssVar("--accent", "#7898bd");

        ctx.lineWidth = 1; ctx.strokeStyle = border; ctx.fillStyle = dim;
        ctx.font = "10px system-ui, sans-serif";
        [0, 1].forEach(function (v) {
            ctx.beginPath(); ctx.moveTo(pad.l, Math.round(Y(v)) + 0.5); ctx.lineTo(w - pad.r, Math.round(Y(v)) + 0.5); ctx.stroke();
            ctx.fillText(String(v), 4, Y(v) + 3);
        });
        ctx.fillText("0", X(0) - 2, h - 2); ctx.fillText("1", X(1) - 4, h - 2);
        ctx.strokeStyle = accent; ctx.lineWidth = 2; ctx.beginPath();
        for (let i = 0; i <= N; i++) { const x = X(i / N), y = Y(ys[i]); if (i === 0) { ctx.moveTo(x, y); } else { ctx.lineTo(x, y); } }
        ctx.stroke();
        if (cursorP !== undefined && cursorP !== null) {
            const p = clamp(cursorP, 0, 1), x = X(p), y = Y(ease(p));
            ctx.fillStyle = accent; ctx.beginPath(); ctx.arc(x, y, 3.5, 0, Math.PI * 2); ctx.fill();
        }
    };

    // Timeline grup: satu baris per grup; kepala putar = waktu saat ini.
    P.drawTimeline = function (canvas, rule, kind, count, total, t) {
        const c = prepCanvas(canvas), ctx = c.ctx, w = c.w, h = c.h;
        const r = TACore.normalizeRule(rule, kind);
        const groups = TACore.groupTimes(r, kind, count, total);
        const pad = { l: 6, r: 6, t: 6, b: 14 };
        const border = cssVar("--border", "#30343a"), dim = cssVar("--text-dim", "#a6abb3"), accent = cssVar("--accent", "#7898bd");
        const maxRows = 14, shown = Math.min(groups.length, maxRows);
        const rowH = Math.max(3, Math.min(12, (h - pad.t - pad.b) / shown - 2));
        const X = (s) => pad.l + clamp(s / total, 0, 1) * (w - pad.l - pad.r);

        ctx.strokeStyle = border; ctx.lineWidth = 1;
        ctx.strokeRect(pad.l + 0.5, pad.t - 2.5, w - pad.l - pad.r, h - pad.t - pad.b + 5);
        for (let g = 0; g < shown; g++) {
            const gr = groups[g], y = pad.t + g * (rowH + 2);
            const x0 = X(gr.start), x1 = X(gr.end);
            ctx.fillStyle = border; ctx.fillRect(x0, y, Math.max(1.5, x1 - x0), rowH);
            const prog = clamp((t - gr.start) / (gr.end - gr.start), 0, 1);
            ctx.fillStyle = accent; ctx.fillRect(x0, y, Math.max(0, (x1 - x0) * prog), rowH);
        }
        ctx.fillStyle = dim; ctx.font = "10px system-ui, sans-serif";
        ctx.fillText("0", pad.l, h - 2);
        const lab = total.toFixed(1) + " dtk" + (groups.length > shown ? "  (+" + (groups.length - shown) + " grup)" : "");
        ctx.fillText(lab, w - pad.r - ctx.measureText(lab).width, h - 2);
        const px = X(t);
        ctx.strokeStyle = "#ff5a5a"; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(px, pad.t - 4); ctx.lineTo(px, h - pad.b + 2); ctx.stroke();
    };

    // ------------------------------------------------------------------ Preview BOX
    class BoxStage {
        constructor(el) {
            this.el = el;
            this.boxEl = document.createElement("div"); this.boxEl.className = "pv-box";
            this.textEl = document.createElement("div"); this.textEl.className = "pv-boxtext";
            el.appendChild(this.boxEl); el.appendChild(this.textEl);
            this.compW = 1920; this.compH = 1080; this.box = TACore.normalizeBox({});
            this.outline = null; this.text = "";
            this.duration = 3; this.kfn = null; this.lastT = 0;
            const self = this;
            if (global.ResizeObserver) { this.ro = new ResizeObserver(function () { self.update(); }); this.ro.observe(el); }
        }
        // model: {text, comp:{w,h}, font, fontSize, posX, posY, posXPercent, posYPercent, align, box, outline|null}
        setModel(m) {
            this.compW = m.comp.w; this.compH = m.comp.h;
            this.font = m.font || "";
            this.fontSize = m.fontSize || null;
            this.posX = m.posX;
            this.posY = m.posY;
            this.posXPercent = m.posXPercent !== undefined ? m.posXPercent : 50;
            this.posYPercent = m.posYPercent !== undefined ? m.posYPercent : 50;
            this.align = m.align || "center";
            this.box = TACore.normalizeBox(m.box);
            this.outline = m.outline ? TACore.normalizeOutline(m.outline) : null;
            this.text = String(m.text).replace(/\r\n|\n|\r/g, "\n");
            this.kfn = TACore.compileBoxK(this.box.anim);
            const a = this.box.anim;
            this.duration = a.lead + a.inDur + 1.2 + a.outDur + a.lag;
            this.el.style.aspectRatio = this.compW + " / " + this.compH;
            if (this.compH > this.compW * 1.2) {
                this.el.setAttribute("data-ratio", "9:16");
                this.el.style.maxWidth = "240px";
                this.el.style.margin = "0 auto 8px auto";
            } else if (Math.abs(this.compW - this.compH) < 10) {
                this.el.setAttribute("data-ratio", "1:1");
                this.el.style.maxWidth = "280px";
                this.el.style.margin = "0 auto 8px auto";
            } else if (this.compH > this.compW) {
                this.el.setAttribute("data-ratio", "4:5");
                this.el.style.maxWidth = "260px";
                this.el.style.margin = "0 auto 8px auto";
            } else {
                this.el.setAttribute("data-ratio", "16:9");
                this.el.style.maxWidth = "";
                this.el.style.margin = "";
            }
            this.update();
        }
        update() {
            const w = this.el.clientWidth || 300;
            const h = this.el.clientHeight || (w * this.compH / this.compW);
            const k = w / this.compW;
            this.k = k;
            const t = this.textEl;
            t.textContent = this.text;

            const baseFSize = (typeof this.fontSize === "number" && this.fontSize > 0)
                ? this.fontSize
                : (this.compH * 0.085);
            t.style.fontSize = Math.max(7, baseFSize * k).toFixed(2) + "px";

            if (this.font) {
                t.style.fontFamily = "\"" + this.font.replace(/"/g, "") + "\", system-ui, -apple-system, sans-serif";
            } else {
                t.style.fontFamily = "system-ui, -apple-system, sans-serif";
            }

            const align = this.align || "center";
            t.style.textAlign = align;

            const px = (typeof this.posX === "number") ? (this.posX * k) : (w * ((this.posXPercent !== undefined ? this.posXPercent : 50) / 100));
            const py = (typeof this.posY === "number") ? (this.posY * k) : (h * ((this.posYPercent !== undefined ? this.posYPercent : 50) / 100));

            t.style.position = "absolute";
            t.style.left = px.toFixed(1) + "px";
            t.style.top = py.toFixed(1) + "px";

            let transX = "-50%";
            if (align === "left") { transX = "0%"; }
            else if (align === "right") { transX = "-100%"; }
            t.style.transform = "translate(" + transX + ", -50%)";
            t.style.maxWidth = (w * 0.96).toFixed(1) + "px";
            t.style.width = "max-content";

            if (this.outline && this.outline.width > 0) {
                t.style.webkitTextStroke = (this.outline.width * k).toFixed(2) + "px " + this.outline.color;
            } else { t.style.webkitTextStroke = "0"; }
            this.render(this.lastT);
        }
        render(time) {
            this.lastT = time;
            const b = this.box, a = b.anim, k = this.k || 0.2;
            const UIS = global.SantypeUIScale;
            const stage = UIS ? UIS.rect(this.el) : this.el.getBoundingClientRect();
            const tr = UIS ? UIS.rect(this.textEl) : this.textEl.getBoundingClientRect();
            const tw = tr.width, th = tr.height;
            const cx = (tr.left - stage.left) + tw / 2 + (b.offsetX || 0) * k, cy = (tr.top - stage.top) + th / 2 + b.offsetY * k;
            let w, left, h;
            if (b.width === "comp") { w = stage.width; left = 0; h = th + 2 * b.padY * k; }
            else if (b.width === "custom") { w = b.customW * k; left = cx - w / 2; h = b.customH * k; }
            else { w = tw + 2 * b.padX * k; left = cx - w / 2; h = th + 2 * b.padY * k; }
            const s = this.boxEl.style;
            s.left = left + "px"; s.width = w + "px"; s.height = h + "px"; s.top = (cy - h / 2) + "px";
            const rgb = TACore.hexToRgb01(b.fillColor).map((v) => Math.round(v * 255));
            s.background = "rgba(" + rgb[0] + "," + rgb[1] + "," + rgb[2] + "," + (b.fillOpacity / 100) + ")";
            s.border = b.borderWidth > 0 ? (b.borderWidth * k).toFixed(2) + "px solid " + b.borderColor : "0";
            s.boxSizing = "border-box";
            s.borderRadius = Math.min(b.radius * k, h / 2) + "px";
            const kk = this.kfn(time, a.lead, this.duration - a.lag);
            s.opacity = a.fade ? String(clamp(kk, 0, 1)) : "1";
            const sc = a.scale ? (a.scaleFrom + (100 - a.scaleFrom) * kk) / 100 : 1;
            const vx = a.slide === "left" ? -1 : (a.slide === "right" ? 1 : 0), vy = a.slide === "up" ? -1 : (a.slide === "down" ? 1 : 0);
            const o = a.slide !== "none" ? (1 - kk) * a.dist * k : 0;
            s.transform = "translate(" + (vx * o).toFixed(2) + "px," + (vy * o).toFixed(2) + "px) scale(" + sc.toFixed(4) + ")";
            s.visibility = (time < a.lead || time > this.duration - a.lag) ? "hidden" : "visible";
        }
    }
    P.BoxStage = BoxStage;

    // ------------------------------------------------------------------ Section 11: Real-Time SRT Subtitle Preview Stage (B03 Canonical LayoutPlan + Multi-Cue Stack)
    class SubtitleStage {
        constructor(el) {
            this.el = el;
            this.safeEl = document.createElement("div");
            this.safeEl.className = "sub-pv-safe";
            this.overlayLayer = document.createElement("div");
            this.overlayLayer.className = "sub-pv-overlay-stack";
            this.overlayLayer.style.cssText = "position:absolute;inset:0;pointer-events:none;overflow:hidden;";
            this.boxEl = document.createElement("div");
            this.boxEl.className = "sub-pv-box";
            this.textEl = document.createElement("div");
            this.textEl.className = "sub-pv-text";
            this.textEl.contentEditable = "true";
            this.textEl.spellcheck = false;
            this.textEl.title = "Klik di sini untuk mengedit teks subtitle secara langsung";
            this.emptyEl = document.createElement("div");
            this.emptyEl.className = "sub-pv-empty";
            el.appendChild(this.safeEl);
            el.appendChild(this.overlayLayer);
            el.appendChild(this.boxEl);
            el.appendChild(this.textEl);
            el.appendChild(this.emptyEl);

            this.compW = 1920;
            this.compH = 1080;
            this.k = 0.2;
            this.model = null;
            this.onTextChange = null;
            this.isEditing = false;
            const self = this;

            this.textEl.addEventListener("focus", function () {
                self.isEditing = true;
            });
            this.textEl.addEventListener("blur", function () {
                self.isEditing = false;
                const newTxt = self.textEl.innerText || "";
                if (typeof self.onTextChange === "function") {
                    self.onTextChange(newTxt);
                }
            });
            this.textEl.addEventListener("input", function () {
                const newTxt = self.textEl.innerText || "";
                if (typeof self.onTextChange === "function") {
                    self.onTextChange(newTxt);
                }
            });

            if (global.ResizeObserver) {
                this.ro = new ResizeObserver(function () { self.render(); });
                this.ro.observe(el);
            }
        }

        setModel(m) {
            this.model = m || {};
            this.compW = Math.max(100, (m && m.compW) ? m.compW : 1920);
            this.compH = Math.max(100, (m && m.compH) ? m.compH : 1080);
            this.el.style.aspectRatio = this.compW + " / " + this.compH;
            if (m && m.aspectLabel && m.aspectLabel !== "comp") {
                this.el.setAttribute("data-ratio", m.aspectLabel);
            } else if (this.compH > this.compW * 1.2) {
                this.el.setAttribute("data-ratio", "9:16");
                this.el.style.maxWidth = "240px";
                this.el.style.margin = "0 auto 8px auto";
            } else if (Math.abs(this.compW - this.compH) < 10) {
                this.el.setAttribute("data-ratio", "1:1");
                this.el.style.maxWidth = "280px";
                this.el.style.margin = "0 auto 8px auto";
            } else if (this.compH > this.compW) {
                this.el.setAttribute("data-ratio", "4:5");
                this.el.style.maxWidth = "260px";
                this.el.style.margin = "0 auto 8px auto";
            } else {
                this.el.setAttribute("data-ratio", "16:9");
                this.el.style.maxWidth = "";
                this.el.style.margin = "0 auto 8px auto";
            }
            this.render();
        }

        _applyCueBoxStyle(boxDom, textLeft, textTop, tw, th, b, k, stageW) {
            boxDom.style.visibility = "visible";
            const cx = textLeft + tw / 2 + (b.offsetX || 0) * k;
            const cy = textTop + th / 2 + b.offsetY * k;
            let bw, bLeft, bh;
            if (b.width === "comp") {
                bw = stageW;
                bLeft = 0;
                bh = th + 2 * b.padY * k;
            } else if (b.width === "custom") {
                bw = b.customW * k;
                bLeft = cx - bw / 2;
                bh = b.customH * k;
            } else {
                bw = tw + 2 * b.padX * k;
                bLeft = cx - bw / 2;
                bh = th + 2 * b.padY * k;
            }
            const bs = boxDom.style;
            bs.left = bLeft.toFixed(1) + "px";
            bs.top = (cy - bh / 2).toFixed(1) + "px";
            bs.width = Math.max(4, bw).toFixed(1) + "px";
            bs.height = Math.max(4, bh).toFixed(1) + "px";
            const rgb = hexToRgb255(b.fillColor);
            bs.background = "rgba(" + rgb[0] + "," + rgb[1] + "," + rgb[2] + "," + (b.fillOpacity / 100) + ")";
            bs.border = b.borderWidth > 0 ? Math.max(0.8, b.borderWidth * k).toFixed(2) + "px solid " + b.borderColor : "0";
            bs.borderRadius = Math.min(b.radius * k, bh / 2).toFixed(1) + "px";
        }

        render() {
            const m = this.model;
            if (!m) { return; }
            const stageW = this.el.clientWidth || 320;
            const stageH = this.el.clientHeight || (stageW * this.compH / this.compW);
            const k = stageW / this.compW;
            this.k = k;

            // Background mode: dark, light, grid, custom
            const bgMode = m.bgMode || "dark";
            this.el.setAttribute("data-bg", bgMode);
            if (bgMode === "custom" && m.customBgColor) {
                this.el.style.background = m.customBgColor;
            } else {
                this.el.style.background = "";
            }

            // Safe margin indicator
            const marginSide = Math.max(0, Number(m.marginSide) || 0);
            const marginBottom = Math.max(0, Number(m.marginBottom) || 0);
            const safeLeft = clamp(marginSide * k, 0, stageW * 0.45);
            const safeW = Math.max(20, stageW - 2 * safeLeft);
            this.safeEl.style.left = safeLeft.toFixed(1) + "px";
            this.safeEl.style.width = safeW.toFixed(1) + "px";
            this.safeEl.style.bottom = clamp(marginBottom * k, 0, stageH * 0.9).toFixed(1) + "px";

            this.overlayLayer.innerHTML = "";

            // Empty / inactive states
            if (m.state === "empty" || m.state === "inactive") {
                this.textEl.style.visibility = "hidden";
                this.boxEl.style.visibility = "hidden";
                this.emptyEl.style.display = "flex";
                this.emptyEl.textContent = m.emptyText || "";
                return;
            }

            this.emptyEl.style.display = "none";
            this.textEl.style.visibility = "visible";

            // Use canonical SubtitleLayoutPlan cue when available (B03)
            const planCue = m.planCue || null;
            const resolvedLines = (planCue && Array.isArray(planCue.lines) && planCue.lines.length > 0)
                ? planCue.lines
                : String(m.text === undefined || m.text === null ? "" : m.text).replace(/\r\n|\r/g, "\n").split("\n");
            const displayStr = resolvedLines.join("\n");

            if (!this.isEditing) {
                if (m.karaokeOn && m.karaoke) {
                    this.textEl.innerHTML = "";
                    const kMode = m.karaoke.mode || "highlightPop";
                    const hiColor = m.karaoke.highlightColor || "#ffd60a";
                    const baseColor = m.karaoke.baseColor || m.color || "#ffffff";
                    const scalePop = (Number(m.karaoke.scalePop) || 118) / 100;
                    const activeWIdx = typeof m.activeWordIdx === "number" ? m.activeWordIdx : -1;
                    const tokens = displayStr.split(/(\s+)/);
                    let nonWsIdx = 0;
                    for (let ti = 0; ti < tokens.length; ti++) {
                        const tok = tokens[ti];
                        if (/\s/.test(tok)) {
                            this.textEl.appendChild(document.createTextNode(tok));
                        } else {
                            const curWIdx = nonWsIdx++;
                            const span = document.createElement("span");
                            span.textContent = tok;
                            span.style.display = "inline-block";
                            span.style.transition = "transform 0.12s ease, color 0.12s ease";
                            if (kMode === "wordReveal") {
                                span.style.opacity = curWIdx <= activeWIdx ? "1" : "0";
                                span.style.color = baseColor;
                            } else if (kMode === "progressiveFill") {
                                span.style.color = curWIdx <= activeWIdx ? hiColor : baseColor;
                            } else if (kMode === "movingPillBox") {
                                if (curWIdx === activeWIdx) {
                                    span.style.background = m.karaoke.pillColor || hiColor;
                                    span.style.color = m.karaoke.pillTextColor || "#0b0f17";
                                    span.style.padding = "2px 6px";
                                    span.style.borderRadius = "6px";
                                    span.style.transform = "scale(1.05)";
                                } else {
                                    span.style.color = baseColor;
                                    span.style.padding = "2px 6px";
                                }
                            } else if (kMode === "bounce") {
                                if (curWIdx === activeWIdx) {
                                    span.style.color = hiColor;
                                    span.style.transform = "translateY(-4px)";
                                    span.style.fontWeight = "700";
                                } else {
                                    span.style.color = baseColor;
                                }
                            } else {
                                // highlightPop
                                if (curWIdx === activeWIdx) {
                                    span.style.color = hiColor;
                                    span.style.transform = "scale(" + scalePop + ")";
                                    span.style.fontWeight = "700";
                                } else {
                                    span.style.color = baseColor;
                                }
                            }
                            this.textEl.appendChild(span);
                        }
                    }
                } else {
                    this.textEl.textContent = displayStr;
                }
            }

            // Typography & alignment from resolved planCue or model
            const align = (planCue && planCue.justification) ? planCue.justification : (m.align || "center");
            this.textEl.style.textAlign = align;
            this.textEl.style.fontFamily = m.font ? ("\"" + m.font.replace(/"/g, "") + "\", system-ui, sans-serif") : "system-ui, -apple-system, sans-serif";
            this.textEl.style.color = m.color || "#ffffff";
            // Explicitly respect resolved line breaks from SubtitleLayoutPlan rather than arbitrary CSS re-wrapping
            this.textEl.style.whiteSpace = planCue ? "pre" : "pre-wrap";
            this.textEl.style.maxWidth = planCue ? "none" : safeW.toFixed(1) + "px";
            this.textEl.style.lineHeight = "1.26";

            const resolvedFontSize = (planCue && Number(planCue.fontSize) > 0)
                ? Number(planCue.fontSize)
                : (Number(m.fontSize) || 56);
            const baseFontPx = Math.max(7, resolvedFontSize * k);
            this.textEl.style.fontSize = baseFontPx.toFixed(2) + "px";

            // Outline / Stroke
            if (m.outlineOn && m.outline && m.outline.width > 0) {
                const ow = Math.max(0.6, m.outline.width * k);
                this.textEl.style.webkitTextStroke = ow.toFixed(2) + "px " + (m.outline.color || "#000000");
                this.textEl.style.paintOrder = m.outline.overFill ? "normal" : "stroke fill";
            } else {
                this.textEl.style.webkitTextStroke = "0";
                this.textEl.style.paintOrder = "normal";
            }

            // Drop Shadow & Glow
            const textShadows = [];
            if (m.shadowOn && m.shadow) {
                const s = m.shadow;
                const sAngle = (s.angle !== undefined ? s.angle : 135) * Math.PI / 180;
                const sDist = Math.max(0, (s.dist !== undefined ? s.dist : (s.distance || 5)) * k);
                const sBlur = Math.max(0, (s.blur !== undefined ? s.blur : 10) * k);
                const sx = (Math.cos(sAngle) * sDist).toFixed(1);
                const sy = (Math.sin(sAngle) * sDist).toFixed(1);
                const sCol = s.color || "#000000";
                const sOp = (s.opacity !== undefined ? s.opacity : 75) / 100;
                const sRgb = hexToRgb255(sCol);
                textShadows.push(sx + "px " + sy + "px " + sBlur.toFixed(1) + "px rgba(" + sRgb[0] + "," + sRgb[1] + "," + sRgb[2] + "," + sOp + ")");
            }
            if (m.glowOn && m.glow) {
                const g = m.glow;
                const gCol = g.color || "#00ffff";
                const gRad = Math.max(1, (g.radius || 30) * k * 0.4).toFixed(1);
                textShadows.push("0 0 " + gRad + "px " + gCol);
            }
            this.textEl.style.textShadow = textShadows.join(", ");
            if (m.textTransform) {
                this.textEl.style.textTransform = m.textTransform;
            } else {
                this.textEl.style.textTransform = "none";
            }

            // Measure text & position according to posXPercent, marginBottom, and stackIndex (for overlapping cues)
            const tr = global.SantypeUIScale ? global.SantypeUIScale.rect(this.textEl) : this.textEl.getBoundingClientRect();
            const tw = tr.width || 0;
            const th = tr.height || 0;
            const posXPercent = clamp(Number(m.posXPercent !== undefined ? m.posXPercent : 50), 5, 95);
            const anchorX = (planCue && planCue.anchor && isFinite(planCue.anchor.x))
                ? (planCue.anchor.x * k)
                : (stageW * (posXPercent / 100));
            let textLeft;
            if (align === "left") {
                textLeft = anchorX;
            } else if (align === "right") {
                textLeft = anchorX - tw;
            } else {
                textLeft = anchorX - tw / 2;
            }
            textLeft = clamp(textLeft, 4, Math.max(4, stageW - tw - 4));

            const stackIndex = (planCue && typeof planCue.stackIndex === "number") ? planCue.stackIndex : 0;
            const stackStepPx = (resolvedFontSize * 1.45 + 16) * k;
            const textTop = clamp(stageH - marginBottom * k - (stackIndex * stackStepPx) - th, 4, Math.max(4, stageH - th - 4));

            this.textEl.style.left = textLeft.toFixed(1) + "px";
            this.textEl.style.top = textTop.toFixed(1) + "px";

            // Background BOX for primary active cue
            if (m.boxOn && m.box) {
                const b = TACore.normalizeBox(m.box);
                this._applyCueBoxStyle(this.boxEl, textLeft, textTop, tw, th, b, k, stageW);
            } else {
                this.boxEl.style.visibility = "hidden";
            }

            // Render additional simultaneously active overlapping cues (B03 multi-cue stack)
            const activeCues = Array.isArray(m.activeCues) ? m.activeCues : [];
            if (activeCues.length > 1) {
                const primaryId = planCue ? planCue.id : null;
                for (let ci = 0; ci < activeCues.length; ci++) {
                    const oc = activeCues[ci];
                    if (!oc || (primaryId && oc.id === primaryId)) { continue; }
                    const oBoxEl = document.createElement("div");
                    oBoxEl.className = "sub-pv-box";
                    oBoxEl.style.opacity = "0.9";
                    const oTextEl = document.createElement("div");
                    oTextEl.className = "sub-pv-text";
                    oTextEl.style.pointerEvents = "none";
                    oTextEl.style.whiteSpace = "pre";
                    oTextEl.style.textAlign = oc.justification || align;
                    oTextEl.style.fontFamily = this.textEl.style.fontFamily;
                    oTextEl.style.color = this.textEl.style.color;
                    oTextEl.style.lineHeight = "1.26";
                    const ocFontSize = Math.max(7, (Number(oc.fontSize) || resolvedFontSize) * k);
                    oTextEl.style.fontSize = ocFontSize.toFixed(2) + "px";
                    oTextEl.style.webkitTextStroke = this.textEl.style.webkitTextStroke;
                    oTextEl.style.paintOrder = this.textEl.style.paintOrder;
                    oTextEl.textContent = Array.isArray(oc.lines) ? oc.lines.join("\n") : String(oc.finalText || "");

                    this.overlayLayer.appendChild(oBoxEl);
                    this.overlayLayer.appendChild(oTextEl);

                    const otr = global.SantypeUIScale ? global.SantypeUIScale.rect(oTextEl) : oTextEl.getBoundingClientRect();
                    const otw = otr.width || 0;
                    const oth = otr.height || 0;
                    const oAnchorX = (oc.anchor && isFinite(oc.anchor.x)) ? (oc.anchor.x * k) : anchorX;
                    let oLeft = oAnchorX - otw / 2;
                    if ((oc.justification || align) === "left") { oLeft = oAnchorX; }
                    else if ((oc.justification || align) === "right") { oLeft = oAnchorX - otw; }
                    oLeft = clamp(oLeft, 4, Math.max(4, stageW - otw - 4));

                    const oStackIdx = typeof oc.stackIndex === "number" ? oc.stackIndex : (ci + 1);
                    const oTop = clamp(stageH - marginBottom * k - (oStackIdx * stackStepPx) - oth, 4, Math.max(4, stageH - oth - 4));
                    oTextEl.style.left = oLeft.toFixed(1) + "px";
                    oTextEl.style.top = oTop.toFixed(1) + "px";

                    if (m.boxOn && m.box) {
                        const b2 = TACore.normalizeBox(m.box);
                        this._applyCueBoxStyle(oBoxEl, oLeft, oTop, otw, oth, b2, k, stageW);
                    } else {
                        oBoxEl.style.visibility = "hidden";
                    }
                }
            }
        }
    }
    P.SubtitleStage = SubtitleStage;

    // Visual timeline untuk daftar entri SRT
    P.drawSubtitleTimeline = function (canvas, entries, selectedIdx, currentTime, totalDur) {
        if (!canvas) { return; }
        const c = prepCanvas(canvas), ctx = c.ctx, w = c.w, h = c.h;
        const border = cssVar("--border", "#30343a");
        const accent = cssVar("--accent", "#7898bd");
        const pad = { l: 6, r: 6, t: 5, b: 5 };
        const innerW = Math.max(10, w - pad.l - pad.r);
        const innerH = Math.max(8, h - pad.t - pad.b);
        const dur = Math.max(0.5, Number(totalDur) || 10);
        const X = (sec) => pad.l + clamp(sec / dur, 0, 1) * innerW;

        ctx.fillStyle = cssVar("--input", "#141619");
        ctx.fillRect(pad.l, pad.t, innerW, innerH);
        ctx.strokeStyle = border;
        ctx.lineWidth = 1;
        ctx.strokeRect(pad.l + 0.5, pad.t + 0.5, innerW - 1, innerH - 1);

        const list = entries || [];
        for (let i = 0; i < list.length; i++) {
            const it = list[i];
            if (it.enabled === false) { continue; }
            const st = Number(it.effStart !== undefined ? it.effStart : it.start) || 0;
            const en = Number(it.effEnd !== undefined ? it.effEnd : it.end) || (st + 1);
            const x0 = X(st), x1 = X(en);
            const bw = Math.max(2, x1 - x0);
            const isSel = (i === selectedIdx);
            ctx.fillStyle = isSel ? accent : cssVar("--surface-2", "#22252a");
            ctx.fillRect(x0, pad.t + (isSel ? 2 : 4), bw, innerH - (isSel ? 4 : 8));
        }

        if (currentTime !== undefined && currentTime !== null && isFinite(currentTime)) {
            const px = X(currentTime);
            ctx.strokeStyle = accent;
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.moveTo(px, 2);
            ctx.lineTo(px, h - 2);
            ctx.stroke();
        }
    };

    // ------------------------------------------------------------------ Preset Data Resolver
    function getPresetData(item) {
        if (!item) { return null; }
        const PData = global.TextAnimatorPresets || {};
        const uiState = (global.TextAnimatorUI && global.TextAnimatorUI.state) || (typeof PData.getState === "function" ? PData.getState() : {});
        const cat = item.cat;
        const name = item.name;

        if (cat === "text" || cat === "apple") {
            return (uiState.presets && uiState.presets[name]) ||
                   (PData.DEFAULT_PRESETS && PData.DEFAULT_PRESETS[name]) ||
                   (global.DEFAULT_PRESETS && global.DEFAULT_PRESETS[name]) || null;
        } else if (cat === "color") {
            return (PData.COLOR_PRESETS && PData.COLOR_PRESETS[name]) ||
                   (global.COLOR_PRESETS && global.COLOR_PRESETS[name]) || null;
        } else if (cat === "colorAnim") {
            return (PData.COLOR_ANIM_PRESETS && PData.COLOR_ANIM_PRESETS[name]) ||
                   (global.COLOR_ANIM_PRESETS && global.COLOR_ANIM_PRESETS[name]) || null;
        } else if (cat === "subtitle") {
            return (uiState.subPresets && uiState.subPresets[name]) ||
                   (PData.DEFAULT_SUB_PRESETS && PData.DEFAULT_SUB_PRESETS[name]) ||
                   (global.DEFAULT_SUB_PRESETS && global.DEFAULT_SUB_PRESETS[name]) || null;
        }
        return null;
    }
    P.getPresetData = getPresetData;

    function drawRoundedRect(ctx, x, y, w, h, r) {
        const radius = Math.max(0, Math.min(r || 0, w / 2, h / 2));
        ctx.beginPath();
        ctx.moveTo(x + radius, y);
        ctx.lineTo(x + w - radius, y);
        ctx.arcTo(x + w, y, x + w, y + radius, radius);
        ctx.lineTo(x + w, y + h - radius);
        ctx.arcTo(x + w, y + h, x + w - radius, y + h, radius);
        ctx.lineTo(x + radius, y + h);
        ctx.arcTo(x, y + h, x, y + h - radius, radius);
        ctx.lineTo(x, y + radius);
        ctx.arcTo(x, y, x + radius, y, radius);
        ctx.closePath();
    }

    // ------------------------------------------------------------------ PresetStage (Mini Live Preview for Preset Browser Inspector)
    class PresetStage {
        constructor(el) {
            this.el = el;
            this.stage = new Stage(el);
            this.player = new Player((t) => {
                this.stage.render(t);
            }, () => {});
            this.player.loop = true;
            this.dur = 2.4;
            this.item = null;
        }

        setPreset(item, sampleText, kind) {
            this.item = item;
            const text = sampleText || (global.TACore && global.TACore.DEFAULT_PREVIEW_TEXT) || "SANTYPE";
            this.stage.setComp(1920, 1080);
            this.stage.setText(text);

            let rules = [];
            let baseColor = "#ffffff";
            const pData = getPresetData(item);

            if (item.cat === "text" || item.cat === "apple") {
                if (pData) {
                    const r = TACore.normalizeRule(pData, kind || "intro");
                    rules = [r];
                }
            } else if (item.cat === "color") {
                const cp = pData;
                if (cp) {
                    baseColor = cp.textColor || "#ffffff";
                    const r = TACore.defaultRule(kind || "intro");
                    r.dirs = { up: false, down: false, left: false, right: false };
                    r.dist = 0;
                    r.blur = { on: false, val: 0 };
                    r.opacity = { on: false, val: 100 };
                    rules = [r];
                }
            } else if (item.cat === "colorAnim") {
                const cap = pData;
                if (cap) {
                    const r = TACore.defaultRule(kind || "intro");
                    if (cap.motionPatch) {
                        if (cap.motionPatch.dirs) { r.dirs = Object.assign({}, cap.motionPatch.dirs); }
                        if (typeof cap.motionPatch.dist === "number") { r.dist = cap.motionPatch.dist; }
                        if (cap.motionPatch.blur) { r.blur = Object.assign({}, cap.motionPatch.blur); }
                        if (cap.motionPatch.opacity) { r.opacity = Object.assign({}, cap.motionPatch.opacity); }
                        if (typeof cap.motionPatch.dur === "number") { r.dur = cap.motionPatch.dur; }
                        if (cap.motionPatch.ease) { r.ease = cap.motionPatch.ease; }
                    }
                    r.colorAnim = TACore.normalizeColorAnim(cap.colorAnim);
                    rules = [r];
                }
            } else if (item.cat === "subtitle") {
                const sp = pData;
                if (sp && sp.color) { baseColor = sp.color; }
                const r = TACore.defaultRule("intro");
                rules = [r];
            }
            this.stage.setBaseColor(baseColor);
            const compiled = compile(rules, kind || "intro", text);
            const autoD = P.autoDuration({ text: text, intro: rules, outro: [] });
            this.dur = Math.max(1.8, Math.min(3.2, autoD));
            this.stage.setRules(compiled, this.dur);
            this.player.setDuration(this.dur);
            this.player.seek(0);
            this.player.play();
        }

        stop() {
            this.player.pause();
        }
    }
    P.PresetStage = PresetStage;

    // ------------------------------------------------------------------ PresetCardScheduler (High-Perf Grid Previews)
    class PresetCardScheduler {
        constructor() {
            this.cards = [];
            this.cardMap = new Map();
            this.rafId = 0;
            this.isRunning = false;
            this.lastNow = 0;
            this.maxAnimated = 6;
            this.io = null;
            this._setupIO();
            this._tick = this._tick.bind(this);
        }

        _setupIO() {
            if (typeof IntersectionObserver !== "undefined") {
                try {
                    this.io = new IntersectionObserver((entries) => {
                        entries.forEach((entry) => {
                            const card = this.cardMap.get(entry.target);
                            if (card) {
                                card.visible = entry.isIntersecting;
                            }
                        });
                    }, { threshold: 0.1 });
                } catch (e) {
                    this.io = null;
                }
            }
        }

        registerCard(containerEl, item, kind, sampleText, cardTriggerEl) {
            if (!containerEl || !item) { return; }

            const canvas = document.createElement("canvas");
            canvas.className = "preset-card-canvas pb-card-canvas";
            containerEl.innerHTML = "";
            containerEl.appendChild(canvas);

            const dpr = window.SantypeUIScale ? window.SantypeUIScale.canvasDpr(2) : Math.min(window.devicePixelRatio || 1, 2);
            const lw = 160;
            const lh = 90;
            canvas.width = Math.round(lw * dpr);
            canvas.height = Math.round(lh * dpr);

            const ctx = canvas.getContext("2d");
            ctx.scale(dpr, dpr);

            const text = sampleText || (global.TACore && global.TACore.DEFAULT_PREVIEW_TEXT) || "SANTYPE";
            const k = (item.tag === "Exit") ? "outro" : (kind || "intro");
            const compiledCard = this._prepareCardData(item, k, text);

            const trigger = cardTriggerEl || containerEl;

            const card = {
                el: containerEl,
                triggerEl: trigger,
                canvas: canvas,
                ctx: ctx,
                w: lw,
                h: lh,
                dpr: dpr,
                item: item,
                kind: k,
                text: text,
                compiled: compiledCard,
                dur: compiledCard.dur || 2.2,
                t: 0,
                visible: true,
                isHovered: false,
                isSelected: false
            };

            card.render = (time) => {
                this._renderCardFrame(card, time);
            };

            card.renderRest = () => {
                if (card.kind === "outro" || (card.item && card.item.tag === "Exit")) {
                    card.render(0);
                } else if (card.compiled && (card.compiled.cat === "color")) {
                    card.render(0);
                } else {
                    card.render(card.dur * 0.7);
                }
            };

            // Render initial static frame immediately (clear, settled, legible thumbnail)
            card.renderRest();

            this.cards.push(card);
            this.cardMap.set(containerEl, card);
            if (trigger !== containerEl) {
                this.cardMap.set(trigger, card);
            }

            if (this.io) {
                this.io.observe(containerEl);
            }

            // Hover interactions: rewind to 0 to play entrance immediately from start
            trigger.addEventListener("mouseenter", () => {
                card.isHovered = true;
                card.t = 0;
                this.start();
            });

            trigger.addEventListener("mouseleave", () => {
                card.isHovered = false;
                if (!card.isSelected) {
                    card.renderRest();
                }
            });

            // Click interaction: select card, highlight border, replay from 0 in smooth loop
            trigger.addEventListener("click", (e) => {
                if (e.target.closest && (e.target.closest(".preset-card-fav-btn") || e.target.closest(".preset-card-apply-btn"))) {
                    return;
                }
                this.selectCard(card);
            });
        }

        selectCard(targetCard) {
            this.cards.forEach((c) => {
                if (c !== targetCard) {
                    c.isSelected = false;
                    if (c.triggerEl) {
                        c.triggerEl.classList.remove("selected");
                    }
                    if (!c.isHovered) {
                        c.renderRest();
                    }
                }
            });

            if (targetCard) {
                targetCard.isSelected = true;
                targetCard.isHovered = true;
                targetCard.t = 0;
                if (targetCard.triggerEl) {
                    targetCard.triggerEl.classList.add("selected");
                }
                this.start();
            }
        }

        _prepareCardData(item, kind, text) {
            const pData = getPresetData(item);
            let rules = [];
            let baseColor = "#ffffff";
            let subStyle = null;
            let colorPreset = null;
            let colorAnimPreset = null;
            let dur = 2.2;
            const k = (item.tag === "Exit") ? "outro" : (kind || "intro");

            if (item.cat === "text" || item.cat === "apple") {
                if (pData) {
                    const r = TACore.normalizeRule(pData, k);
                    rules = [r];
                    const autoD = P.autoDuration(k === "outro" ? { text: text, intro: [], outro: rules } : { text: text, intro: rules, outro: [] });
                    dur = Math.max(1.6, Math.min(3.0, autoD));
                }
            } else if (item.cat === "color") {
                colorPreset = pData || { textColor: "#ffffff", accentColor: "#38bdf8", outline: {}, box: {} };
                baseColor = colorPreset.textColor || "#ffffff";
                dur = 2.0;
            } else if (item.cat === "colorAnim") {
                colorAnimPreset = pData;
                const r = TACore.defaultRule(k);
                if (colorAnimPreset && colorAnimPreset.motionPatch) {
                    Object.assign(r, colorAnimPreset.motionPatch);
                }
                if (colorAnimPreset && colorAnimPreset.colorAnim) {
                    r.colorAnim = TACore.normalizeColorAnim(colorAnimPreset.colorAnim);
                }
                rules = [r];
                dur = 2.4;
            } else if (item.cat === "subtitle") {
                subStyle = pData || {};
                dur = 2.0;
            }
            const compiledRules = rules.length ? compile(rules, k, text) : [];

            return {
                cat: item.cat,
                kind: k,
                rules: compiledRules,
                baseColor: baseColor,
                dur: dur,
                colorPreset: colorPreset,
                colorAnimPreset: colorAnimPreset,
                subStyle: subStyle,
                splitItems: TACore.splitItems(text)
            };
        }

        _renderCardFrame(card, t) {
            const ctx = card.ctx;
            const w = card.w;
            const h = card.h;
            const comp = card.compiled;
            const cat = comp.cat;

            ctx.save();
            ctx.clearRect(0, 0, w, h);

            if (cat === "subtitle") {
                // Simulated video frame background
                ctx.fillStyle = "#11141c";
                ctx.fillRect(0, 0, w, h);

                // Safe margin guide
                ctx.strokeStyle = "rgba(255, 255, 255, 0.08)";
                ctx.lineWidth = 1;
                ctx.setLineDash([3, 3]);
                ctx.strokeRect(10, 8, w - 20, h - 16);
                ctx.setLineDash([]);

                const sp = comp.subStyle || {};
                const subText = "SANTYPE SUB";
                const fontName = sp.font || "system-ui, sans-serif";
                const fSize = Math.max(9, Math.round(h * 0.16));
                ctx.font = "bold " + fSize + "px " + fontName;
                ctx.textAlign = sp.align || "center";
                ctx.textBaseline = "middle";

                const metrics = ctx.measureText(subText);
                const tw = metrics.width;
                const th = fSize * 1.2;
                const cx = sp.align === "left" ? 22 : (sp.align === "right" ? w - 22 : w / 2);
                const cy = h * 0.72;

                if (sp.useBox && sp.box) {
                    const b = sp.box;
                    const padX = 6;
                    const padY = 3;
                    const bx = (sp.align === "left" ? cx : (sp.align === "right" ? cx - tw : cx - tw / 2)) - padX;
                    const by = cy - th / 2 - padY;
                    const bw = tw + padX * 2;
                    const bh = th + padY * 2;
                    const radius = Math.min(b.radius ? b.radius * (h / 1080) * 8 : 3, bh / 2);

                    const fillHex = b.fillColor || "#000000";
                    const op = typeof b.fillOpacity === "number" ? b.fillOpacity / 100 : 0.75;
                    const rgb = hexToRgb255(fillHex);
                    ctx.fillStyle = "rgba(" + rgb[0] + "," + rgb[1] + "," + rgb[2] + "," + op + ")";
                    drawRoundedRect(ctx, bx, by, bw, bh, radius);
                    ctx.fill();

                    if (b.borderWidth > 0) {
                        ctx.strokeStyle = b.borderColor || "#ffffff";
                        ctx.lineWidth = 1;
                        ctx.stroke();
                    }
                }

                if (sp.useOutline && sp.outline && sp.outline.width > 0) {
                    ctx.strokeStyle = sp.outline.color || "#000000";
                    ctx.lineWidth = 2;
                    ctx.strokeText(subText, cx, cy);
                }
                ctx.fillStyle = sp.color || "#ffffff";
                ctx.fillText(subText, cx, cy);

            } else if (cat === "color") {
                // Color preset stage
                ctx.fillStyle = "#12151f";
                ctx.fillRect(0, 0, w, h);

                const cp = comp.colorPreset || {};
                const text = "SANTYPE";
                const fSize = Math.round(h * 0.22);
                ctx.font = "bold " + fSize + "px system-ui, sans-serif";
                ctx.textAlign = "center";
                ctx.textBaseline = "middle";

                const cx = w / 2;
                const cy = h / 2 - 4;
                const metrics = ctx.measureText(text);
                const tw = metrics.width;
                const th = fSize * 1.2;

                if (cp.boxOn && cp.box) {
                    const bx = cx - tw / 2 - 8;
                    const by = cy - th / 2 - 4;
                    const bw = tw + 16;
                    const bh = th + 8;
                    const rgb = hexToRgb255(cp.box.fillColor || "#000000");
                    ctx.fillStyle = "rgba(" + rgb[0] + "," + rgb[1] + "," + rgb[2] + ",0.8)";
                    drawRoundedRect(ctx, bx, by, bw, bh, 4);
                    ctx.fill();
                    if (cp.box.borderWidth > 0) {
                        ctx.strokeStyle = cp.box.borderColor || cp.accentColor || "#38bdf8";
                        ctx.lineWidth = 1;
                        ctx.stroke();
                    }
                }

                if (cp.outlineOn && cp.outline) {
                    ctx.strokeStyle = cp.outline.color || "#000000";
                    ctx.lineWidth = 2;
                    ctx.strokeText(text, cx, cy);
                }
                ctx.fillStyle = cp.textColor || "#ffffff";
                ctx.fillText(text, cx, cy);

                // Swatch dots
                const sws = [cp.textColor || "#ffffff", cp.accentColor || "#38bdf8"];
                if (cp.box && cp.box.fillColor) { sws.push(cp.box.fillColor); }
                const startX = w / 2 - ((sws.length - 1) * 12) / 2;
                sws.forEach((hex, idx) => {
                    ctx.fillStyle = hex;
                    ctx.beginPath();
                    ctx.arc(startX + idx * 12, h - 10, 4, 0, Math.PI * 2);
                    ctx.fill();
                    ctx.strokeStyle = "rgba(255,255,255,0.4)";
                    ctx.lineWidth = 0.8;
                    ctx.stroke();
                });

            } else {
                // Text animation / Apple / ColorAnim motion
                ctx.fillStyle = "#10131a";
                ctx.fillRect(0, 0, w, h);

                // Subtle studio guidelines
                ctx.strokeStyle = "rgba(255, 255, 255, 0.04)";
                ctx.lineWidth = 0.5;
                ctx.beginPath();
                ctx.moveTo(0, h / 2); ctx.lineTo(w, h / 2);
                ctx.moveTo(w / 2, 0); ctx.lineTo(w / 2, h);
                ctx.stroke();

                const text = card.text || "SANTYPE";
                const RList = comp.rules;
                const items = comp.splitItems;
                const chars = items.chars;
                const total = chars.length;
                const lines = items.lines && items.lines.length ? items.lines : [text];

                let fSize = Math.max(10, Math.round(h * 0.22));
                ctx.font = "bold " + fSize + "px system-ui, -apple-system, sans-serif";
                let maxLineW = 0;
                for (let li = 0; li < lines.length; li++) {
                    const lw = ctx.measureText(lines[li]).width;
                    if (lw > maxLineW) { maxLineW = lw; }
                }
                if (maxLineW > w - 24) {
                    fSize = Math.max(8, Math.floor(fSize * ((w - 24) / maxLineW)));
                    ctx.font = "bold " + fSize + "px system-ui, -apple-system, sans-serif";
                }

                ctx.textAlign = "center";
                ctx.textBaseline = "middle";

                const T = comp.dur;
                const lineH = fSize * 1.25;
                const totalH = lines.length * lineH;
                const startY = (h - totalH) / 2 + lineH / 2;

                let charGlobalIdx = 0;
                for (let li = 0; li < lines.length; li++) {
                    const lineText = lines[li];
                    const lineW = ctx.measureText(lineText).width;
                    let curX = (w - lineW) / 2;
                    const cy = startY + li * lineH;

                    for (let lci = 0; lci < lineText.length; lci++) {
                        const ch = lineText.charAt(lci);
                        const cw = ctx.measureText(ch).width;
                        const chCenterX = curX + cw / 2;
                        const i = charGlobalIdx;

                        let dx = 0, dy = 0, sc = 1, rot = 0, op = 1, blur = 0, col = comp.baseColor;

                        for (let ri = 0; ri < RList.length; ri++) {
                            const R = RList[ri];
                            if (R.hasMotion && R.fn) {
                                const amount = R.fn(t, 0, T, i + 1, total);
                                const f = amount / 100;
                                dx += (R.dx * (w / 1920) * 3.5) * f;
                                dy += (R.dy * (h / 1080) * 3.5) * f;
                                if (R.sc !== null) { sc *= (1 + (R.sc - 1) * f); }
                                if (R.rot !== null) { rot += (R.rot * f * Math.PI) / 180; }
                                if (R.op !== null) { op *= clamp(1 + (R.op - 1) * f, 0, 1); }
                                if (R.blur !== null) { blur += R.blur * f; }
                            }
                            if (R.colorInfo) {
                                const ci = R.colorInfo;
                                const cAmount = ci.fn(t, 0, T, i + 1, total);
                                const cf = clamp(cAmount / 100, 0, 1);
                                const ca = ci.ca;
                                const baseHex = ca.useOriginalColor ? comp.baseColor : (ca.finalColor || "#ffffff");
                                col = lerpColorCss(baseHex, ca.startColor, cf);
                            }
                        }

                        ctx.save();
                        ctx.translate(chCenterX + dx, cy + dy);
                        if (rot !== 0) { ctx.rotate(rot); }
                        if (sc !== 1) { ctx.scale(sc, sc); }
                        ctx.globalAlpha = clamp(op, 0, 1);
                        ctx.fillStyle = col || "#ffffff";
                        ctx.fillText(ch, 0, 0);
                        ctx.restore();

                        curX += cw;
                        charGlobalIdx++;
                    }
                }
            }

            ctx.restore();
        }

        _tick(now) {
            if (!this.isRunning) { return; }

            if (!this.lastNow) { this.lastNow = now; }
            const dt = Math.min((now - this.lastNow) / 1000, 0.1);
            this.lastNow = now;

            for (let i = 0; i < this.cards.length; i++) {
                const card = this.cards[i];
                if (card.isHovered || card.isSelected) {
                    card.t = (card.t + dt) % card.dur;
                    card.render(card.t);
                }
            }

            this.rafId = requestAnimationFrame(this._tick);
        }

        start() {
            if (this.isRunning) { return; }
            this.isRunning = true;
            this.lastNow = performance.now();
            this.rafId = requestAnimationFrame(this._tick);
        }

        stop() {
            this.isRunning = false;
            if (this.rafId) {
                cancelAnimationFrame(this.rafId);
                this.rafId = 0;
            }
        }

        clear() {
            this.stop();
            if (this.io) {
                try { this.io.disconnect(); } catch (e) {}
            }
            this.cards.forEach((c) => {
                if (c.triggerEl) {
                    c.triggerEl.classList.remove("selected");
                }
            });
            this.cards = [];
            this.cardMap.clear();
        }
    }
    P.PresetCardScheduler = PresetCardScheduler;
    P.scheduler = new PresetCardScheduler();

    P.compile = compile;

    // =========================================================================
    // ADVANCED PROCEDURAL & SPLINE PATH PREVIEW RENDERERS
    // =========================================================================

    function setupHiDPI(canvas, ctx) {
        var UIS = (typeof window !== "undefined") ? window.SantypeUIScale : null;
        var dpr = UIS ? UIS.canvasDpr() : ((typeof window !== "undefined" && window.devicePixelRatio) || 1);
        var rect = UIS ? UIS.rect(canvas) : (canvas.getBoundingClientRect ? canvas.getBoundingClientRect() : { width: 680, height: 220 });
        var w = rect.width || canvas.width || 680;
        var h = rect.height || canvas.height || 220;
        var pw = Math.round(w * dpr);
        var ph = Math.round(h * dpr);
        if (canvas.width !== pw || canvas.height !== ph) {
            canvas.width = pw;
            canvas.height = ph;
        }
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.scale(dpr, dpr);
        return { width: w, height: h };
    }

    // 1. Handwriting FX: Authentic Single-Stroke Typography Engine (Hershey, Vivus, Stroke-Font & AE Shape)
    function splitCubicBezier(p0, p1, p2, p3, u) {
        function lerp(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; }
        var p01 = lerp(p0, p1, u), p12 = lerp(p1, p2, u), p23 = lerp(p2, p3, u);
        var p012 = lerp(p01, p12, u), p123 = lerp(p12, p23, u);
        var p0123 = lerp(p012, p123, u);
        return { left: [p0, p01, p012, p0123], penTip: p0123 };
    }

    function renderHandwritingPreview(ctx, state, t, w, h) {
        var text = state.text || (global.TACore && global.TACore.DEFAULT_PREVIEW_TEXT) || "SANTYPE";
        var p = state.params || {};
        var mode = state.mode || p.mode || "signature";
        var sourceType = p.sourceType || "builtin";
        var hwMode = p.handwritingMode || (mode === "outline-draw" ? "outline-draw" : "true-stroke");
        var inkStyle = p.inkStyle || (mode === "marker" ? "marker" : (mode === "chalk" ? "chalk" : (mode === "neon-ink" || mode === "neon" ? "neon-ink" : "pen")));
        var customFont = p.customFontName || p.fontName || "Brush Script MT";
        var color = p.color || p.strokeColor || "#38bdf8";
        var strokeWidth = (p.strokeWidth !== undefined) ? Number(p.strokeWidth) : 3.0;
        var dur = Math.max(0.4, Number(state.duration || p.duration || p.speed || 2.0));
        var penLiftDelay = (p.penLiftDelay !== undefined) ? Number(p.penLiftDelay) : ((p.stagger !== undefined) ? Number(p.stagger) : 0.06);
        var direction = p.direction || "write";
        var fontKey = p.font || mode;

        var fSizeG = Math.max(20, Math.min(48, Math.round(h * 0.26)));

        var core = global.TACore;
        var plan = null;
        if (core && typeof core.buildStrokeAnimationPlan === "function") {
            plan = core.buildStrokeAnimationPlan(text, {
                sourceType: sourceType,
                handwritingMode: hwMode,
                inkStyle: inkStyle,
                font: fontKey,
                mode: mode,
                customFontName: customFont,
                svgString: p.svgString || "",
                customPaths: p.customPaths || null,
                guidedStrokes: p.guidedStrokes || null,
                overlap: (p.overlap !== undefined) ? Number(p.overlap) : 0.20,
                matteWidth: (p.matteWidth !== undefined) ? Number(p.matteWidth) : 32.0,
                fontSize: (hwMode === "guided-reveal") ? fSizeG : ((p.fontSize !== undefined) ? Number(p.fontSize) : 72.0),
                profile: p.profile || null,
                strokeWidth: strokeWidth,
                strokeColor: color,
                duration: dur,
                penLiftDelay: penLiftDelay,
                direction: direction
            });
        }

        // 0. GUIDED STROKE REVEAL MODE (Flagship authentic reveal along pen paths for custom typography)
        if (hwMode === "guided-reveal" || (plan && plan.handwritingMode === "guided-reveal")) {
            var uGuide = Math.max(0, Math.min(1, t / dur));
            var cxG = w / 2;
            var cyG = h / 2;

            // Separate Text Canvas and Matte Canvas to guarantee true matte accumulation without destroying earlier letters
            var textCanvas = null, matteCanvas = null;
            try {
                if (typeof document !== 'undefined' && document.createElement) {
                    textCanvas = document.createElement("canvas");
                    textCanvas.width = w;
                    textCanvas.height = h;
                    matteCanvas = document.createElement("canvas");
                    matteCanvas.width = w;
                    matteCanvas.height = h;
                }
            } catch (eC) {}

            var textCtx = textCanvas ? textCanvas.getContext("2d") : ctx;
            var matteCtx = matteCanvas ? matteCanvas.getContext("2d") : ctx;

            if (textCanvas) {
                // Draw custom font text onto offscreen text buffer
                textCtx.font = 'bold ' + fSizeG + 'px "' + customFont + '", "Brush Script MT", "Caveat", "Pacifico", "Dancing Script", cursive, sans-serif';
                textCtx.textAlign = "center";
                textCtx.textBaseline = "middle";

                if (inkStyle === "neon-ink" || p.glow) {
                    textCtx.shadowColor = color;
                    textCtx.shadowBlur = 18;
                }
                textCtx.fillStyle = color;
                textCtx.fillText(text, cxG, cyG);
            }

            var mWidth = Math.max(12, Number(p.matteWidth || (plan && plan.matteWidth) || 32) * (fSizeG / 72));
            matteCtx.lineWidth = mWidth;
            matteCtx.lineCap = "round";
            matteCtx.lineJoin = "round";
            matteCtx.strokeStyle = "#ffffff";
            matteCtx.globalCompositeOperation = "source-over";

            var strokesG = (plan && plan.strokes) ? plan.strokes : [];
            var activeNibPos = null;
            var textMetrics = ctx.measureText(text);
            var halfTextW = textMetrics.width / 2;

            for (var gi = 0; gi < strokesG.length; gi++) {
                var gs = strokesG[gi];
                var prog = 0;
                var isErase = (direction === "erase");

                if (!isErase) {
                    if (t <= gs.startTime) {
                        prog = 0;
                    } else if (t >= gs.endTime) {
                        prog = 1;
                    } else {
                        prog = (t - gs.startTime) / Math.max(0.0001, gs.duration);
                    }
                } else {
                    if (t <= gs.startTime) {
                        prog = 1;
                    } else if (t >= gs.endTime) {
                        prog = 0;
                    } else {
                        var uErase = (t - gs.startTime) / Math.max(0.0001, gs.duration);
                        prog = Math.max(0, 1 - uErase);
                    }
                }

                if (prog > 0 && gs.points && gs.points.length >= 2) {
                    matteCtx.beginPath();
                    var nPts = gs.points.length;
                    var p0 = gs.points[0].p;
                    matteCtx.moveTo(cxG - halfTextW + p0[0], cyG + p0[1]);

                    if (prog >= 0.9999) {
                        for (var pi = 1; pi < nPts; pi++) {
                            var prevP = gs.points[pi - 1];
                            var curP = gs.points[pi];
                            var cp1x = cxG - halfTextW + prevP.p[0] + (prevP.outTan ? prevP.outTan[0] : 0);
                            var cp1y = cyG + prevP.p[1] + (prevP.outTan ? prevP.outTan[1] : 0);
                            var cp2x = cxG - halfTextW + curP.p[0] + (curP.inTan ? curP.inTan[0] : 0);
                            var cp2y = cyG + curP.p[1] + (curP.inTan ? curP.inTan[1] : 0);
                            var endX = cxG - halfTextW + curP.p[0];
                            var endY = cyG + curP.p[1];

                            if ((!prevP.outTan || (prevP.outTan[0] === 0 && prevP.outTan[1] === 0)) &&
                                (!curP.inTan || (curP.inTan[0] === 0 && curP.inTan[1] === 0))) {
                                matteCtx.lineTo(endX, endY);
                            } else {
                                matteCtx.bezierCurveTo(cp1x, cp1y, cp2x, cp2y, endX, endY);
                            }
                            if (pi === nPts - 1 && !isErase) activeNibPos = [endX, endY];
                        }
                    } else {
                        var totalSegs = nPts - 1;
                        var exactSeg = prog * totalSegs;
                        var completedSegs = Math.floor(exactSeg);
                        var segFrac = exactSeg - completedSegs;

                        for (var pi = 1; pi <= completedSegs && pi < nPts; pi++) {
                            var prevP = gs.points[pi - 1];
                            var curP = gs.points[pi];
                            var cp1x = cxG - halfTextW + prevP.p[0] + (prevP.outTan ? prevP.outTan[0] : 0);
                            var cp1y = cyG + prevP.p[1] + (prevP.outTan ? prevP.outTan[1] : 0);
                            var cp2x = cxG - halfTextW + curP.p[0] + (curP.inTan ? curP.inTan[0] : 0);
                            var cp2y = cyG + curP.p[1] + (curP.inTan ? curP.inTan[1] : 0);
                            var endX = cxG - halfTextW + curP.p[0];
                            var endY = cyG + curP.p[1];

                            if ((!prevP.outTan || (prevP.outTan[0] === 0 && prevP.outTan[1] === 0)) &&
                                (!curP.inTan || (curP.inTan[0] === 0 && curP.inTan[1] === 0))) {
                                matteCtx.lineTo(endX, endY);
                            } else {
                                matteCtx.bezierCurveTo(cp1x, cp1y, cp2x, cp2y, endX, endY);
                            }
                            activeNibPos = [endX, endY];
                        }

                        if (completedSegs < totalSegs && segFrac > 0.001) {
                            var prevP = gs.points[completedSegs];
                            var curP = gs.points[completedSegs + 1];
                            var pA = [cxG - halfTextW + prevP.p[0], cyG + prevP.p[1]];
                            var pB = [cxG - halfTextW + curP.p[0], cyG + curP.p[1]];
                            var cp1 = [pA[0] + (prevP.outTan ? prevP.outTan[0] : 0), pA[1] + (prevP.outTan ? prevP.outTan[1] : 0)];
                            var cp2 = [pB[0] + (curP.inTan ? curP.inTan[0] : 0), pB[1] + (curP.inTan ? curP.inTan[1] : 0)];

                            if ((!prevP.outTan || (prevP.outTan[0] === 0 && prevP.outTan[1] === 0)) &&
                                (!curP.inTan || (curP.inTan[0] === 0 && curP.inTan[1] === 0))) {
                                var px = (1 - segFrac) * pA[0] + segFrac * pB[0];
                                var py = (1 - segFrac) * pA[1] + segFrac * pB[1];
                                matteCtx.lineTo(px, py);
                                activeNibPos = [px, py];
                            } else {
                                var split = splitCubicBezier(pA, cp1, cp2, pB, segFrac);
                                matteCtx.bezierCurveTo(split.left[1][0], split.left[1][1], split.left[2][0], split.left[2][1], split.left[3][0], split.left[3][1]);
                                activeNibPos = split.penTip;
                            }
                        }
                    }
                    matteCtx.stroke();
                }
            }

            if (textCanvas && matteCanvas) {
                // Alpha-mask accumulated strokes onto text
                textCtx.globalCompositeOperation = "destination-in";
                textCtx.drawImage(matteCanvas, 0, 0);
                ctx.drawImage(textCanvas, 0, 0);
            }

            // Optional: Matte coverage visualization overlay
            if (p.showMatteCoverage) {
                ctx.save();
                ctx.strokeStyle = "rgba(56, 189, 248, 0.22)";
                ctx.lineWidth = mWidth;
                ctx.lineCap = "round";
                ctx.lineJoin = "round";
                for (var cgi = 0; cgi < strokesG.length; cgi++) {
                    var cgs = strokesG[cgi];
                    if (cgs.points && cgs.points.length >= 2) {
                        ctx.beginPath();
                        ctx.moveTo(cxG - halfTextW + cgs.points[0].p[0], cyG + cgs.points[0].p[1]);
                        for (var cpi = 1; cpi < cgs.points.length; cpi++) {
                            ctx.lineTo(cxG - halfTextW + cgs.points[cpi].p[0], cyG + cgs.points[cpi].p[1]);
                        }
                        ctx.stroke();
                    }
                }
                ctx.restore();
            }

            // Optional: Guide paths overlay with numbered badges
            if (p.showGuidePaths) {
                ctx.save();
                ctx.setLineDash([4, 4]);
                ctx.strokeStyle = "rgba(251, 191, 36, 0.75)";
                ctx.lineWidth = 1.5;
                for (var gpi = 0; gpi < strokesG.length; gpi++) {
                    var gps = strokesG[gpi];
                    if (gps.points && gps.points.length >= 2) {
                        ctx.beginPath();
                        ctx.moveTo(cxG - halfTextW + gps.points[0].p[0], cyG + gps.points[0].p[1]);
                        for (var gpt = 1; gpt < gps.points.length; gpt++) {
                            ctx.lineTo(cxG - halfTextW + gps.points[gpt].p[0], cyG + gps.points[gpt].p[1]);
                        }
                        ctx.stroke();

                        if (p.showStrokeNumbers !== false) {
                            var sStart = gps.points[0].p;
                            var bx = cxG - halfTextW + sStart[0];
                            var by = cyG + sStart[1];
                            ctx.fillStyle = "#f59e0b";
                            ctx.beginPath();
                            ctx.arc(bx, by, 7, 0, Math.PI * 2);
                            ctx.fill();
                            ctx.fillStyle = "#0f172a";
                            ctx.font = "bold 9px sans-serif";
                            ctx.textAlign = "center";
                            ctx.textBaseline = "middle";
                            ctx.fillText(String(gpi + 1), bx, by);
                        }
                    }
                }
                ctx.restore();
            }

            // Pen Nib Follower
            if (activeNibPos && p.showPenTip !== false && uGuide > 0.01 && uGuide < 0.99) {
                ctx.save();
                ctx.beginPath();
                ctx.arc(activeNibPos[0], activeNibPos[1], Math.max(3.5, strokeWidth * 1.3), 0, Math.PI * 2);
                ctx.fillStyle = color;
                ctx.shadowColor = color;
                ctx.shadowBlur = 10;
                ctx.fill();

                ctx.beginPath();
                ctx.arc(activeNibPos[0], activeNibPos[1], Math.max(1.8, strokeWidth * 0.6), 0, Math.PI * 2);
                ctx.fillStyle = "#ffffff";
                ctx.fill();
                ctx.restore();
            }

            // Mode badge in canvas
            ctx.save();
            ctx.font = "10px -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";
            ctx.fillStyle = "rgba(148, 163, 184, 0.85)";
            ctx.textAlign = "center";
            ctx.fillText("Guided Stroke Reveal • " + customFont + " (Revealed Along Animated Pen Paths)", cxG, h - 12);
            ctx.restore();
            return;
        }

        // 1. OUTLINE DRAW MODE (Tracing font contours)
        if (hwMode === "outline-draw" || fontKey === "outline-draw" || (plan && plan.handwritingMode === "outline-draw")) {
            var uOutline = Math.max(0, Math.min(1, t / dur));
            if (direction === "erase") { uOutline = 1 - uOutline; }
            var fSize = Math.max(16, Math.min(38, Math.round(h * 0.22)));
            ctx.font = "bold " + fSize + "px system-ui, -apple-system, sans-serif";
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            var cx = w / 2;
            var cy = h / 2;
            var metrics = ctx.measureText(text);
            var tw = metrics.width;
            var clipW = tw * uOutline;

            ctx.save();
            ctx.beginPath();
            ctx.rect(cx - tw / 2 - 8, cy - fSize - 8, clipW + 16, (fSize + 8) * 2);
            ctx.clip();
            ctx.strokeStyle = color;
            ctx.lineWidth = strokeWidth;
            ctx.strokeText(text, cx, cy);
            ctx.restore();

            // Disclaimer & Mode badge
            ctx.save();
            ctx.font = "10px -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";
            ctx.fillStyle = "rgba(148, 163, 184, 0.75)";
            ctx.textAlign = "center";
            ctx.fillText("Outline Draw Preview • Tracing font contours with Trim Paths", cx, h - 12);
            ctx.restore();
            return;
        }

        // 2. SIMULATED WRITING MODE (For custom user TTF/OTF fonts)
        if (hwMode === "simulated" || (sourceType === "custom-font" && hwMode !== "true-stroke") || (plan && plan.handwritingMode === "simulated")) {
            var uSim = Math.max(0, Math.min(1, t / dur));
            if (direction === "erase") { uSim = 1 - uSim; }
            var fSizeSim = Math.max(18, Math.min(42, Math.round(h * 0.24)));
            ctx.font = 'bold ' + fSizeSim + 'px "' + customFont + '", "Brush Script MT", "Caveat", "Pacifico", "Dancing Script", cursive, sans-serif';
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            var cxSim = w / 2;
            var cySim = h / 2;
            var metricsSim = ctx.measureText(text);
            var twSim = metricsSim.width;
            var clipWSim = twSim * uSim;

            ctx.save();
            // Angled soft writing edge
            ctx.beginPath();
            var slantOffset = 18;
            var leftEdge = cxSim - twSim / 2 - 8;
            ctx.moveTo(leftEdge, cySim - fSizeSim - 10);
            ctx.lineTo(leftEdge + clipWSim + slantOffset, cySim - fSizeSim - 10);
            ctx.lineTo(leftEdge + clipWSim, cySim + fSizeSim + 10);
            ctx.lineTo(leftEdge, cySim + fSizeSim + 10);
            ctx.closePath();
            ctx.clip();

            if (inkStyle === "neon-ink" || p.glow) {
                ctx.shadowColor = color;
                ctx.shadowBlur = 16;
            }

            ctx.fillStyle = color;
            ctx.fillText(text, cxSim, cySim);

            if (inkStyle === "neon-ink") {
                ctx.fillStyle = "#ffffff";
                ctx.fillText(text, cxSim, cySim);
            }
            ctx.restore();

            // Gliding stylus / pen contact cursor at the advancing reveal front
            if (uSim > 0.01 && uSim < 0.99) {
                var cursorX = leftEdge + clipWSim + (slantOffset / 2);
                ctx.save();
                ctx.beginPath();
                ctx.arc(cursorX, cySim, Math.max(3.5, strokeWidth * 1.3), 0, Math.PI * 2);
                ctx.fillStyle = color;
                ctx.shadowColor = color;
                ctx.shadowBlur = 10;
                ctx.fill();

                ctx.beginPath();
                ctx.arc(cursorX, cySim, Math.max(1.8, strokeWidth * 0.6), 0, Math.PI * 2);
                ctx.fillStyle = "#ffffff";
                ctx.fill();
                ctx.restore();
            }

            // Honest simulated writing badge
            ctx.save();
            ctx.font = "10px -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";
            ctx.fillStyle = "rgba(148, 163, 184, 0.75)";
            ctx.textAlign = "center";
            ctx.fillText("Simulated Writing Preview • " + customFont + " (No Centerline Stroke Data)", cxSim, h - 12);
            ctx.restore();
            return;
        }

        // 3. TRUE STROKE PROGRESSIVE RENDERING (Single-stroke vector geometry)
        if (!plan || !plan.isTrueStroke || !plan.strokes || !plan.strokes.length) {
            return;
        }

        var sample = core.sampleStrokePlanAtTime(plan, t);
        var padX = 28;
        var targetW = Math.max(10, w - padX * 2);
        var totalW = Math.max(1, plan.totalWidth);
        var scale = Math.min(targetW / totalW, (h * 0.46) / 90);
        var scaledW = totalW * scale;
        var startX = (w - scaledW) / 2;
        var baselineY = (h / 2) + (18 * scale);

        function mapPt(pt) {
            return [startX + pt[0] * scale, baselineY + pt[1] * scale];
        }

        var sWidth = Math.max(1.5, strokeWidth * scale * 0.85);

        // Adjust stroke parameters according to Ink Style
        var isMarker = (inkStyle === "marker");
        var isChalk = (inkStyle === "chalk");
        var isNeon = (inkStyle === "neon-ink" || p.glow || mode === "neon-ink" || mode === "neon");
        var isBrush = (inkStyle === "brush");
        var isPencil = (inkStyle === "pencil");

        if (isMarker) { sWidth *= 1.45; }
        if (isPencil) { sWidth = Math.max(1.2, sWidth * 0.65); }

        ctx.save();
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        ctx.lineWidth = sWidth;

        if (isMarker) {
            ctx.strokeStyle = color;
            ctx.globalAlpha = 0.88;
        } else if (isChalk) {
            ctx.strokeStyle = "rgba(224, 242, 254, 0.88)";
        } else if (isPencil) {
            ctx.strokeStyle = "rgba(160, 174, 192, 0.95)";
        } else {
            ctx.strokeStyle = color;
        }

        if (isNeon) {
            ctx.shadowColor = color;
            ctx.shadowBlur = Math.min(22, Math.max(6, sWidth * 3.5));
        }

        var penTip = null;
        var activeWriting = false;

        // Draw individual progressive strokes
        for (var i = 0; i < plan.strokes.length; i++) {
            var stroke = plan.strokes[i];
            var sState = sample.strokeStates[i] || { progress: 0 };
            if (sState.progress <= 0) continue;

            var verts = stroke.vertices;
            var inTans = stroke.inTangents;
            var outTans = stroke.outTangents;
            if (!verts || verts.length < 2) continue;

            var segCount = verts.length - 1;
            ctx.beginPath();
            var p0Start = mapPt(verts[0]);
            ctx.moveTo(p0Start[0], p0Start[1]);

            if (sState.progress >= 1) {
                // Completed stroke
                for (var seg = 0; seg < segCount; seg++) {
                    var pA = mapPt(verts[seg]);
                    var pB = mapPt(verts[seg + 1]);
                    var cp1 = [pA[0] + outTans[seg][0] * scale, pA[1] + outTans[seg][1] * scale];
                    var cp2 = [pB[0] + inTans[seg + 1][0] * scale, pB[1] + inTans[seg + 1][1] * scale];
                    ctx.bezierCurveTo(cp1[0], cp1[1], cp2[0], cp2[1], pB[0], pB[1]);
                }
                ctx.stroke();
            } else {
                // Active stroke drawing along curve
                activeWriting = true;
                var targetSeg = sState.progress * segCount;
                var fullSegs = Math.floor(targetSeg);
                var subProgress = targetSeg - fullSegs;

                for (var seg = 0; seg < fullSegs && seg < segCount; seg++) {
                    var pA = mapPt(verts[seg]);
                    var pB = mapPt(verts[seg + 1]);
                    var cp1 = [pA[0] + outTans[seg][0] * scale, pA[1] + outTans[seg][1] * scale];
                    var cp2 = [pB[0] + inTans[seg + 1][0] * scale, pB[1] + inTans[seg + 1][1] * scale];
                    ctx.bezierCurveTo(cp1[0], cp1[1], cp2[0], cp2[1], pB[0], pB[1]);
                }

                if (fullSegs < segCount && subProgress > 0) {
                    var pA = mapPt(verts[fullSegs]);
                    var pB = mapPt(verts[fullSegs + 1]);
                    var cp1 = [pA[0] + outTans[fullSegs][0] * scale, pA[1] + outTans[fullSegs][1] * scale];
                    var cp2 = [pB[0] + inTans[fullSegs + 1][0] * scale, pB[1] + inTans[fullSegs + 1][1] * scale];

                    var split = splitCubicBezier(pA, cp1, cp2, pB, subProgress);
                    ctx.bezierCurveTo(split.left[1][0], split.left[1][1], split.left[2][0], split.left[2][1], split.left[3][0], split.left[3][1]);
                    penTip = split.penTip;
                } else if (fullSegs > 0) {
                    penTip = mapPt(verts[fullSegs]);
                } else {
                    penTip = p0Start;
                }
                ctx.stroke();
            }
        }
        ctx.restore();

        // High-intensity white core pass for Neon Ink
        if (isNeon) {
            ctx.save();
            ctx.lineCap = "round";
            ctx.lineJoin = "round";
            ctx.lineWidth = Math.max(1, sWidth * 0.38);
            ctx.strokeStyle = "#ffffff";
            for (var i = 0; i < plan.strokes.length; i++) {
                var stroke = plan.strokes[i];
                var sState = sample.strokeStates[i] || { progress: 0 };
                if (sState.progress <= 0) continue;
                var verts = stroke.vertices;
                var inTans = stroke.inTangents;
                var outTans = stroke.outTangents;
                if (!verts || verts.length < 2) continue;

                var segCount = verts.length - 1;
                ctx.beginPath();
                var p0Start = mapPt(verts[0]);
                ctx.moveTo(p0Start[0], p0Start[1]);

                if (sState.progress >= 1) {
                    for (var seg = 0; seg < segCount; seg++) {
                        var pA = mapPt(verts[seg]);
                        var pB = mapPt(verts[seg + 1]);
                        var cp1 = [pA[0] + outTans[seg][0] * scale, pA[1] + outTans[seg][1] * scale];
                        var cp2 = [pB[0] + inTans[seg + 1][0] * scale, pB[1] + inTans[seg + 1][1] * scale];
                        ctx.bezierCurveTo(cp1[0], cp1[1], cp2[0], cp2[1], pB[0], pB[1]);
                    }
                    ctx.stroke();
                } else {
                    var targetSeg = sState.progress * segCount;
                    var fullSegs = Math.floor(targetSeg);
                    var subProgress = targetSeg - fullSegs;

                    for (var seg = 0; seg < fullSegs && seg < segCount; seg++) {
                        var pA = mapPt(verts[seg]);
                        var pB = mapPt(verts[seg + 1]);
                        var cp1 = [pA[0] + outTans[seg][0] * scale, pA[1] + outTans[seg][1] * scale];
                        var cp2 = [pB[0] + inTans[seg + 1][0] * scale, pB[1] + inTans[seg + 1][1] * scale];
                        ctx.bezierCurveTo(cp1[0], cp1[1], cp2[0], cp2[1], pB[0], pB[1]);
                    }

                    if (fullSegs < segCount && subProgress > 0) {
                        var pA = mapPt(verts[fullSegs]);
                        var pB = mapPt(verts[fullSegs + 1]);
                        var cp1 = [pA[0] + outTans[fullSegs][0] * scale, pA[1] + outTans[fullSegs][1] * scale];
                        var cp2 = [pB[0] + inTans[fullSegs + 1][0] * scale, pB[1] + inTans[fullSegs + 1][1] * scale];
                        var split = splitCubicBezier(pA, cp1, cp2, pB, subProgress);
                        ctx.bezierCurveTo(split.left[1][0], split.left[1][1], split.left[2][0], split.left[2][1], split.left[3][0], split.left[3][1]);
                    }
                    ctx.stroke();
                }
            }
            ctx.restore();
        }

        // Chalk dust particles effect
        if (isChalk && t > 0.05) {
            ctx.save();
            ctx.fillStyle = "rgba(255, 255, 255, 0.4)";
            for (var ci = 0; ci < 24; ci++) {
                var rx = (Math.sin(ci * 17.3 + t * 2) * 0.48) * scaledW;
                var ry = (Math.cos(ci * 29.7) * 22) * scale;
                ctx.fillRect((w / 2) + rx, baselineY - 20 * scale + ry, 1.2, 1.2);
            }
            ctx.restore();
        }

        // Active Pen Nib / Virtual Stylus Head
        if (penTip && activeWriting && p.showPenTip !== false) {
            ctx.save();
            var nibColor = isMarker ? color : (isChalk ? "#e0f2fe" : (isPencil ? "#94a3b8" : color));
            // Outer glow halo
            ctx.beginPath();
            ctx.arc(penTip[0], penTip[1], Math.max(3.5, sWidth * 1.5), 0, Math.PI * 2);
            ctx.fillStyle = nibColor;
            ctx.shadowColor = nibColor;
            ctx.shadowBlur = 12;
            ctx.fill();

            // Inner stylus contact point
            ctx.beginPath();
            ctx.arc(penTip[0], penTip[1], Math.max(1.8, sWidth * 0.75), 0, Math.PI * 2);
            ctx.fillStyle = "#ffffff";
            ctx.shadowBlur = 0;
            ctx.fill();
            ctx.restore();
        }

        // Engine & Font Info Badge
        ctx.save();
        ctx.font = "10px -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";
        ctx.fillStyle = "rgba(148, 163, 184, 0.65)";
        ctx.textAlign = "left";
        var sourceLabel = (sourceType === "svg-import") ? "SVG Open Paths" : (sourceType === "ae-shape" ? "AE Shape Path" : plan.fontName);
        ctx.fillText("True Stroke • " + sourceLabel + " • " + inkStyle.toUpperCase() + " (" + plan.strokes.length + " strokes)", 12, h - 12);
        ctx.restore();
    }

    // 2. Text Morphing
    function renderMorphPreview(ctx, state, t, w, h) {
        var text = state.text || "SANTYPE";
        var parts = text.split(" ");
        var textA = state.textA || parts[0] || "SAN";
        var textB = state.textB || (parts[1] || (state.params && state.params.targetText) || "TYPE");
        var mode = state.mode || "scramble";
        var p = state.params || {};
        var color = p.color || "#38bdf8";
        var dur = Math.max(0.5, state.duration || p.duration || 2.0);
        var cycle = (t / dur) % 1;
        var cx = w / 2;
        var cy = h / 2;
        var fSize = Math.max(18, Math.min(42, Math.round(h * 0.24)));

        ctx.font = "bold " + fSize + "px system-ui, -apple-system, sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";

        if (mode === "flip") {
            var scX = Math.cos(cycle * Math.PI * 2);
            var activeText = scX >= 0 ? textA : textB;
            ctx.save();
            ctx.translate(cx, cy);
            ctx.scale(Math.abs(scX), 1);
            ctx.fillStyle = color;
            ctx.shadowColor = color;
            ctx.shadowBlur = 8;
            ctx.fillText(activeText, 0, 0);
            ctx.restore();
        } else if (mode === "elastic") {
            var isB = cycle >= 0.5;
            var subT = (cycle % 0.5) * 2;
            var bounce = Math.sin(subT * Math.PI * 3) * Math.exp(-subT * 4);
            var sc = 1 + bounce * 0.35;
            ctx.save();
            ctx.translate(cx, cy);
            ctx.scale(sc, sc);
            ctx.fillStyle = color;
            ctx.shadowColor = color;
            ctx.shadowBlur = 10;
            ctx.fillText(isB ? textB : textA, 0, 0);
            ctx.restore();
        } else if (mode === "particle") {
            var isTarget = cycle >= 0.5;
            var pProg = (cycle % 0.5) * 2;
            var activeWord = isTarget ? textB : textA;
            if (pProg < 0.3) {
                ctx.fillStyle = color;
                ctx.fillText(activeWord, cx, cy);
            } else {
                var scatter = Math.sin(pProg * Math.PI) * 45;
                ctx.save();
                ctx.fillStyle = color;
                ctx.globalAlpha = clamp(1 - Math.sin(pProg * Math.PI) * 0.7, 0.2, 1);
                ctx.fillText(activeWord, cx, cy);
                ctx.restore();
                ctx.fillStyle = "#ffffff";
                for (var pi = 0; pi < 30; pi++) {
                    var ang = (pi / 30) * Math.PI * 2;
                    var dist = scatter * (((pi * 13) % 10) / 10);
                    ctx.fillRect(cx + Math.cos(ang) * dist, cy + Math.sin(ang) * dist, 2.5, 2.5);
                }
            }
        } else if (mode === "typewriter") {
            var chars = (cycle < 0.5)
                ? textA.substring(0, Math.floor((1 - (cycle * 2)) * textA.length))
                : textB.substring(0, Math.floor(((cycle - 0.5) * 2) * textB.length));
            var cursor = (Math.floor(t * 4) % 2 === 0) ? "|" : "";
            ctx.fillStyle = color;
            ctx.fillText(chars + cursor, cx, cy);
        } else {
            // Scramble / Cipher default
            var maxLen = Math.max(textA.length, textB.length);
            var resStr = "";
            for (var si = 0; si < maxLen; si++) {
                if (cycle < 0.25) {
                    resStr += (textA[si] || "");
                } else if (cycle > 0.75) {
                    resStr += (textB[si] || "");
                } else {
                    var glyphs = "!<>-_\\/[]{}—=+*^?#";
                    resStr += glyphs.charAt((si * 7 + Math.floor(t * 24)) % glyphs.length);
                }
            }
            ctx.save();
            ctx.fillStyle = color;
            ctx.shadowColor = color;
            ctx.shadowBlur = 8;
            ctx.fillText(resStr, cx, cy);
            ctx.restore();
        }
    }

    // 3. 3D Text Geometry
    function renderGeometryPreview(ctx, state, t, w, h) {
        var text = state.text || "SANTYPE";
        var mode = state.mode || "cylinder";
        var p = state.params || {};
        var count = (typeof p.count === "number") ? p.count : (mode === "cube" ? 6 : 8);
        var cx = w / 2;
        var cy = h / 2;

        if (count === 0) {
            ctx.fillStyle = "rgba(148, 163, 184, 0.6)";
            ctx.font = "12px monospace";
            ctx.textAlign = "center";
            ctx.fillText("[0 instances: 3D null controller only]", cx, cy);
            return;
        }

        var speed = p.speed || 1.0;
        var rotY = (t * speed * 0.6) + (state.dragY || 0);
        var rotX = 0.25 + (state.dragX || 0);
        var radius = Math.min(w * 0.32, (p.radius || 300) * 0.45);
        var color = p.color || "#38bdf8";

        var instances = [];
        if (global.TACore && typeof global.TACore.computeGeometryInstances === "function") {
            try {
                instances = global.TACore.computeGeometryInstances({
                    mode: mode,
                    count: count,
                    radius: radius,
                    depth: p.depth || 300,
                    spacing: p.spacing || 150
                });
            } catch (eGeom) {}
        }

        if (!instances || !instances.length) {
            for (var ci = 0; ci < count; ci++) {
                var ang = (ci / count) * Math.PI * 2;
                instances.push({
                    position: [Math.sin(ang) * radius, (mode === "helix" ? (ci - count / 2) * 20 : 0), Math.cos(ang) * radius],
                    rotation: [0, (ang * 180 / Math.PI) + 90, 0]
                });
            }
        }

        var fov = 420;
        var projected = [];
        instances.forEach(function (inst, idx) {
            var pos = inst.position || [0, 0, 0];
            var x0 = pos[0];
            var y0 = pos[1];
            var z0 = pos[2];

            // 3D rotation around Y
            var cosY = Math.cos(rotY), sinY = Math.sin(rotY);
            var x1 = x0 * cosY + z0 * sinY;
            var z1 = -x0 * sinY + z0 * cosY;

            // 3D rotation around X
            var cosX = Math.cos(rotX), sinX = Math.sin(rotX);
            var y2 = y0 * cosX - z1 * sinX;
            var z2 = y0 * sinX + z1 * cosX;

            var sc = fov / (fov + z2 + 450);
            projected.push({
                sx: cx + x1 * sc,
                sy: cy + y2 * sc,
                sc: sc,
                depth: z2,
                faceName: inst.faceName || ("#" + (idx + 1)),
                alpha: clamp(0.25 + sc * 0.75, 0.15, 1.0)
            });
        });

        projected.sort(function (a, b) { return a.depth - b.depth; });

        var fSize = Math.max(10, Math.min(22, Math.round(h * 0.12)));
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";

        projected.forEach(function (pt) {
            ctx.save();
            ctx.translate(pt.sx, pt.sy);
            ctx.scale(pt.sc, pt.sc);
            ctx.globalAlpha = pt.alpha;

            var boxW = 85, boxH = 28;
            ctx.fillStyle = "rgba(15, 23, 42, 0.75)";
            ctx.strokeStyle = color;
            ctx.lineWidth = 1;
            drawRoundedRect(ctx, -boxW / 2, -boxH / 2, boxW, boxH, 4);
            ctx.fill();
            ctx.stroke();

            ctx.fillStyle = color;
            ctx.font = "bold " + fSize + "px system-ui, sans-serif";
            ctx.fillText(text, 0, 0);

            if (mode === "cube" && pt.faceName) {
                ctx.font = "8px monospace";
                ctx.fillStyle = "#ffffff";
                ctx.fillText(pt.faceName, 0, boxH / 2 - 5);
            }
            ctx.restore();
        });
    }

    // 4. Text Trail & Echo
    function renderTrailPreview(ctx, state, t, w, h) {
        var text = state.text || "SANTYPE";
        var p = state.params || {};
        var echoes = Math.min(10, Math.max(2, p.echoes || 5));
        var color = p.color || "#38bdf8";
        var cx = w / 2;
        var cy = h / 2;
        var fSize = Math.max(16, Math.min(38, Math.round(h * 0.22)));

        ctx.font = "bold " + fSize + "px system-ui, sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";

        for (var ei = echoes; ei >= 0; ei--) {
            var delayT = t - ei * 0.05;
            var offX = Math.sin(delayT * 3) * (35 + ei * 4);
            var offY = Math.cos(delayT * 2) * (18 + ei * 2);
            var alpha = ei === 0 ? 1.0 : Math.max(0.12, Math.pow(1 - ei / (echoes + 1), 1.4));

            ctx.save();
            ctx.globalAlpha = alpha;
            if (state.mode === "rgb-split" && ei > 0) {
                ctx.fillStyle = (ei % 2 === 0) ? "#ef4444" : "#06b6d4";
                ctx.fillText(text, cx + offX + (ei % 2 === 0 ? -4 : 4), cy + offY);
            } else if (state.mode === "neon-ribbon") {
                ctx.fillStyle = color;
                ctx.shadowColor = color;
                ctx.shadowBlur = 12;
                ctx.fillText(text, cx + offX, cy + offY);
            } else {
                ctx.fillStyle = ei === 0 ? "#ffffff" : color;
                ctx.fillText(text, cx + offX, cy + offY);
            }
            ctx.restore();
        }
    }

    // 5. Path Flow
    function renderPathFlowPreview(ctx, state, t, w, h) {
        var text = state.text || "SANTYPE";
        var mode = state.mode || "wave";
        var p = state.params || {};
        var color = p.color || "#38bdf8";
        var cx = w / 2;
        var cy = h / 2;
        var fSize = Math.max(14, Math.min(32, Math.round(h * 0.18)));

        ctx.font = "bold " + fSize + "px system-ui, sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";

        // Draw faint guide spline
        ctx.save();
        ctx.strokeStyle = "rgba(56, 189, 248, 0.18)";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        for (var gx = 30; gx < w - 30; gx += 10) {
            var gy = cy + (mode === "circle" ? Math.sin((gx / w) * Math.PI * 2) * 45 : Math.sin(gx * 0.03 + t * 3) * 28);
            if (gx === 30) ctx.moveTo(gx, gy); else ctx.lineTo(gx, gy);
        }
        ctx.stroke();
        ctx.restore();

        var chars = text.split("");
        var speed = (p.speed || 1.0) * 80;
        var baseOff = (t * speed) % w;

        chars.forEach(function (ch, idx) {
            var posX = (baseOff + idx * (fSize * 0.85)) % (w - 60) + 30;
            var phase = (posX * 0.03) + (t * 3);
            var posY = cy + (mode === "circle" ? Math.sin((posX / w) * Math.PI * 2) * 45 : Math.sin(phase) * 28);
            var angle = Math.cos(phase) * 0.35;

            ctx.save();
            ctx.translate(posX, posY);
            ctx.rotate(angle);
            ctx.fillStyle = color;
            ctx.shadowColor = color;
            ctx.shadowBlur = 6;
            ctx.fillText(ch, 0, 0);
            ctx.restore();
        });
    }

    // 6. Scribble FX
    function renderScribblePreview(ctx, state, t, w, h) {
        var text = state.text || "SANTYPE";
        var mode = state.mode || "underline";
        var p = state.params || {};
        var color = p.color || "#ffd60a";
        var strokeWidth = typeof p.strokeWidth === "number" ? p.strokeWidth : (typeof p.thickness === "number" ? p.thickness : 5);
        var dur = typeof p.duration === "number" ? p.duration : (typeof p.trimDuration === "number" ? p.trimDuration : (state.duration || 1.8));
        var rough = typeof p.roughJitter === "number" ? p.roughJitter : (typeof p.roughness === "number" ? p.roughness : 4);
        var cx = w / 2;
        var cy = h / 2;
        var fSize = Math.max(16, Math.min(36, Math.round(h * 0.22)));

        ctx.font = "bold " + fSize + "px system-ui, -apple-system, sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";

        ctx.fillStyle = "#ffffff";
        ctx.fillText(text, cx, cy);

        var tw = ctx.measureText(text).width;
        var u = clamp((t / dur) % 1.25, 0, 1);

        ctx.save();
        ctx.strokeStyle = color;
        ctx.lineWidth = Math.max(1, strokeWidth);
        ctx.lineCap = p.cap || "round";
        ctx.lineJoin = p.join || "round";

        if (mode === "circle" || mode === "circle-highlight" || mode === "animated-circle") {
            // Hand-drawn sketch circle encircling the text with playful overlap
            var radX = tw / 2 + 16;
            var radY = fSize * 0.88;
            var maxAng = ((p.overlapAngle || 390) * Math.PI) / 180;
            var curAng = u * maxAng;
            ctx.beginPath();
            var step = 0.08;
            for (var a = 0; a <= curAng; a += step) {
                var jitterR = Math.sin(a * 7 + t * 4) * (rough * 0.5) + Math.cos(a * 13) * (rough * 0.3);
                var px = cx + Math.cos(a) * (radX + jitterR);
                var py = cy + Math.sin(a) * (radY + jitterR);
                if (a === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
            }
            ctx.stroke();

        } else if (mode === "strike-through" || mode === "strike-scribble") {
            // Fast multi-pass zig-zag scribble crossing out word
            var passes = Math.max(1, p.passes || 3);
            var startX = cx - tw / 2 - 12;
            var endX = cx + tw / 2 + 12;
            var totalDist = (endX - startX) * passes;
            var curDist = u * totalDist;
            ctx.beginPath();
            var drawn = 0;
            ctx.moveTo(startX, cy);
            for (var pass = 0; pass < passes; pass++) {
                var pStartX = (pass % 2 === 0) ? startX : endX;
                var pEndX = (pass % 2 === 0) ? endX : startX;
                var passLen = Math.abs(pEndX - pStartX);
                var pYOffset = (pass - (passes - 1) / 2) * 5;
                for (var xStep = 0; xStep <= passLen; xStep += 6) {
                    if (drawn >= curDist) break;
                    var fract = xStep / passLen;
                    var curX = pStartX + (pEndX - pStartX) * fract;
                    var zig = Math.sin(fract * 16 + pass * 2) * (rough * 1.5);
                    var curY = cy + pYOffset + zig;
                    ctx.lineTo(curX, curY);
                    drawn += 6;
                }
            }
            ctx.stroke();

        } else if (mode === "arrow" || mode === "arrow-draw") {
            // Curved sketch arrow pointing directly at text
            var arrStartX = cx - tw / 2 - 40;
            var arrStartY = cy + fSize * 1.1;
            var arrEndX = cx - tw / 2 - 4;
            var arrEndY = cy + 4;
            var curveAmp = p.curveAmp || 30;

            ctx.beginPath();
            var maxSegments = 24;
            var curSegments = Math.floor(u * maxSegments);
            for (var s = 0; s <= curSegments; s++) {
                var st = s / maxSegments;
                var bx = (1 - st) * (1 - st) * arrStartX + 2 * (1 - st) * st * (arrStartX + 20) + st * st * arrEndX;
                var by = (1 - st) * (1 - st) * arrStartY + 2 * (1 - st) * st * (arrStartY - curveAmp) + st * st * arrEndY;
                bx += Math.sin(st * 12) * (rough * 0.3);
                by += Math.cos(st * 10) * (rough * 0.3);
                if (s === 0) ctx.moveTo(bx, by); else ctx.lineTo(bx, by);
            }
            ctx.stroke();

            // Arrow head
            if (u > 0.85) {
                var headLen = p.arrowheadSize || 14;
                var headProgress = clamp((u - 0.85) / 0.15, 0, 1);
                var ang = Math.atan2(arrEndY - (arrStartY - curveAmp * 0.6), arrEndX - (arrStartX + 20));
                ctx.beginPath();
                ctx.moveTo(arrEndX, arrEndY);
                ctx.lineTo(arrEndX - Math.cos(ang - 0.5) * headLen * headProgress, arrEndY - Math.sin(ang - 0.5) * headLen * headProgress);
                ctx.moveTo(arrEndX, arrEndY);
                ctx.lineTo(arrEndX - Math.cos(ang + 0.5) * headLen * headProgress, arrEndY - Math.sin(ang + 0.5) * headLen * headProgress);
                ctx.stroke();
            }

        } else if (mode === "highlight-box" || mode === "sketch-highlight" || mode === "frame") {
            // Sketch rectangular highlight box
            var pad = p.padding || 10;
            var bx = cx - tw / 2 - pad;
            var by = cy - fSize * 0.7 - pad / 2;
            var bw = tw + pad * 2;
            var bh = fSize * 1.4 + pad;

            if (mode === "highlight-box" || mode === "sketch-highlight") {
                var op = typeof p.opacity === "number" ? p.opacity / 100 : 0.45;
                ctx.save();
                ctx.fillStyle = color;
                ctx.globalAlpha = op * u;
                ctx.fillRect(bx, by, bw * u, bh);
                ctx.restore();
            }

            ctx.beginPath();
            ctx.strokeRect(bx, by, bw, bh);

        } else if (mode === "chalk" || mode === "rough-sketch") {
            // Rough jittery chalk lines
            var startX = cx - tw / 2 - 10;
            var curEndX = startX + (tw + 20) * u;
            var underY = cy + fSize * 0.7;
            for (var pass = 0; pass < 3; pass++) {
                ctx.beginPath();
                ctx.lineWidth = Math.max(1, strokeWidth * 0.4);
                ctx.globalAlpha = 0.5 + pass * 0.2;
                var pOff = (pass - 1) * 2;
                for (var x = startX; x <= curEndX; x += 4) {
                    var jit = (Math.sin(x * 0.4 + pass * 3) + Math.cos(x * 0.9)) * (rough * 0.6);
                    if (x === startX) ctx.moveTo(x, underY + pOff + jit);
                    else ctx.lineTo(x, underY + pOff + jit);
                }
                ctx.stroke();
            }

        } else {
            // Default: Underline / Marker Underline with live strokeWidth and wave jitter
            ctx.beginPath();
            var startX = cx - tw / 2 - 10;
            var endX = startX + (tw + 20) * u;
            var underY = cy + fSize * 0.68;
            for (var ux = startX; ux <= endX; ux += 5) {
                var waveY = underY + Math.sin((ux - startX) * 0.22) * (rough * 0.8) + Math.cos((ux - startX) * 0.08) * 1.5;
                if (ux === startX) ctx.moveTo(ux, waveY); else ctx.lineTo(ux, waveY);
            }
            ctx.stroke();
        }
        ctx.restore();
    }

    // 7. Text Disintegration
    function renderDisintegrationPreview(ctx, state, t, w, h) {
        var text = state.text || "SANTYPE";
        var mode = state.mode || "scatter";
        var p = state.params || {};
        var color = p.color || "#38bdf8";
        var cx = w / 2;
        var cy = h / 2;
        var fSize = Math.max(16, Math.min(38, Math.round(h * 0.22)));

        ctx.font = "bold " + fSize + "px system-ui, sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";

        var dur = Math.max(0.5, state.duration || 2.0);
        var u = (t / dur) % 1;
        var pCount = Math.min(60, Math.max(20, p.particleCount || 40));

        if (mode === "magnetic") {
            var intactAlpha = Math.pow(u, 2);
            ctx.save();
            ctx.globalAlpha = intactAlpha;
            ctx.fillStyle = color;
            ctx.fillText(text, cx, cy);
            ctx.restore();

            var invU = 1 - u;
            ctx.fillStyle = "#ffffff";
            for (var mi = 0; mi < pCount; mi++) {
                var seedM = (mi * 59) % 100;
                var angM = (seedM / 100) * Math.PI * 2;
                var distM = invU * (60 + seedM);
                ctx.fillRect(cx + Math.cos(angM) * distM, cy + Math.sin(angM) * distM, 2, 2);
            }
        } else {
            var baseAlpha = clamp(1 - u * 1.2, 0, 1);
            if (baseAlpha > 0.05) {
                ctx.save();
                ctx.globalAlpha = baseAlpha;
                ctx.fillStyle = color;
                ctx.fillText(text, cx, cy);
                ctx.restore();
            }

            for (var pi = 0; pi < pCount; pi++) {
                var seed = (pi * 37) % 100;
                var ang = (seed / 100) * Math.PI * 2;
                var speed = 40 + (seed % 50);
                var px = cx + Math.cos(ang) * (u * speed);
                var py = cy + Math.sin(ang) * (u * speed) + (u * u * 30);
                var pAlpha = clamp(1 - u, 0, 1);

                ctx.save();
                ctx.globalAlpha = pAlpha;
                ctx.fillStyle = (pi % 3 === 0) ? "#ffffff" : color;
                ctx.fillRect(px, py, 2.5, 2.5);
                ctx.restore();
            }
        }
    }

    // 8. Glow FX
    function renderGlowPreview(ctx, state, t, w, h) {
        var text = state.text || "SANTYPE";
        var mode = state.mode || "neon";
        var p = state.params || {};
        var color = p.color || "#38bdf8";
        var radius = Math.min(45, Math.max(8, (p.radius || 30) * 0.4));
        var cx = w / 2;
        var cy = h / 2;
        var fSize = Math.max(16, Math.min(38, Math.round(h * 0.22)));

        ctx.font = "bold " + fSize + "px system-ui, sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";

        var flicker = (p.flicker || mode === "flicker")
            ? (0.75 + 0.25 * Math.sin(t * 16) * Math.cos(t * 7))
            : 1.0;

        ctx.save();
        ctx.shadowColor = color;
        ctx.shadowBlur = radius * 2 * flicker;
        ctx.fillStyle = color;
        ctx.globalAlpha = 0.5 * flicker;
        ctx.fillText(text, cx, cy);
        ctx.restore();

        ctx.save();
        ctx.shadowColor = color;
        ctx.shadowBlur = radius * flicker;
        ctx.fillStyle = color;
        ctx.globalAlpha = 0.85 * flicker;
        ctx.fillText(text, cx, cy);
        ctx.restore();

        ctx.save();
        ctx.shadowColor = "#ffffff";
        ctx.shadowBlur = 4;
        ctx.fillStyle = "#ffffff";
        ctx.fillText(text, cx, cy);
        ctx.restore();

        if (p.sweep || mode === "sweep") {
            var tw = ctx.measureText(text).width;
            var sweepU = (t * 0.6) % 1.2;
            var sweepX = cx - tw / 2 - 20 + sweepU * (tw + 40);

            ctx.save();
            ctx.beginPath();
            ctx.rect(cx - tw / 2, cy - fSize, tw, fSize * 2);
            ctx.clip();

            var grad = ctx.createLinearGradient(sweepX - 25, cy - 20, sweepX + 25, cy + 20);
            grad.addColorStop(0, "rgba(255,255,255,0)");
            grad.addColorStop(0.5, "rgba(255,255,255,0.85)");
            grad.addColorStop(1, "rgba(255,255,255,0)");
            ctx.fillStyle = grad;
            ctx.fillRect(cx - tw / 2, cy - fSize, tw, fSize * 2);
            ctx.restore();
        }
    }

    // 9. Kinetic FX
    function renderKineticPreview(ctx, state, t, w, h) {
        var text = state.text || "SANTYPE";
        var mode = state.mode || "elastic-bounce";
        var p = state.params || {};
        var color = p.color || "#38bdf8";
        var cx = w / 2;
        var cy = h / 2;
        var fSize = Math.max(16, Math.min(38, Math.round(h * 0.22)));

        ctx.font = "bold " + fSize + "px system-ui, sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";

        var chars = text.split("");
        var totalW = ctx.measureText(text).width;
        var startX = cx - totalW / 2;
        var curX = startX;

        chars.forEach(function (ch, idx) {
            var cw = ctx.measureText(ch).width;
            var staggerT = Math.max(0, t - idx * 0.06);

            var scX = 1, scY = 1, offY = 0;
            if (mode === "scale-slam") {
                var slamT = Math.min(1, staggerT * 2.5);
                scX = scY = 1 + Math.max(0, 1 - slamT) * 2;
            } else if (mode === "wave-cascade") {
                offY = Math.sin(staggerT * 5) * 14;
            } else {
                var bounce = Math.sin(staggerT * 8) * Math.exp(-staggerT * 3);
                scX = 1 + bounce * 0.35;
                scY = 1 - bounce * 0.25;
            }

            ctx.save();
            ctx.translate(curX + cw / 2, cy + offY);
            ctx.scale(scX, scY);
            ctx.fillStyle = color;
            ctx.shadowColor = color;
            ctx.shadowBlur = 8;
            ctx.fillText(ch, 0, 0);
            ctx.restore();

            curX += cw;
        });
    }

    // 10. Texture FX
    function renderTexturePreview(ctx, state, t, w, h) {
        var text = state.text || "SANTYPE";
        var mode = state.mode || "rgb-split";
        var p = state.params || {};
        var cx = w / 2;
        var cy = h / 2;
        var fSize = Math.max(16, Math.min(38, Math.round(h * 0.22)));

        ctx.font = "bold " + fSize + "px system-ui, sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";

        if (mode === "vhs-scanlines") {
            ctx.fillStyle = "#ffffff";
            ctx.fillText(text, cx, cy);

            ctx.fillStyle = "rgba(0,0,0,0.45)";
            var scanShift = (t * 20) % 4;
            for (var sy = 0; sy < h; sy += 4) {
                ctx.fillRect(0, sy + scanShift, w, 2);
            }
        } else if (mode === "glitch-matrix") {
            var isGlitchFrame = (Math.sin(t * 14) > 0.85);
            var sliceOff = isGlitchFrame ? (Math.sin(t * 30) * 12) : 0;

            ctx.save();
            ctx.fillStyle = "#38bdf8";
            ctx.fillText(text, cx + sliceOff, cy);
            if (isGlitchFrame) {
                ctx.fillStyle = "#ef4444";
                ctx.fillText(text, cx - sliceOff * 0.8, cy + 2);
            }
            ctx.restore();
        } else {
            var shift = 4 + Math.sin(t * 4) * 3;
            ctx.save();
            ctx.globalCompositeOperation = "screen";

            ctx.fillStyle = "#ef4444";
            ctx.fillText(text, cx - shift, cy);

            ctx.fillStyle = "#06b6d4";
            ctx.fillText(text, cx + shift, cy);

            ctx.fillStyle = "#ffffff";
            ctx.fillText(text, cx, cy);
            ctx.restore();
        }
    }

    // 11. Figma-Style Progressive Blur Studio
    function renderProgressiveBlurPreview(ctx, state, t, w, h) {
        var text = state.text || "SANTYPE";
        var mode = state.mode || "horizontal";
        var p = state.params || {};
        var maxBlur = typeof p.maxBlur === "number" ? p.maxBlur : 45;
        var minBlur = typeof p.minBlur === "number" ? p.minBlur : 0;
        var sharpHold = typeof p.sharpHold === "number" ? p.sharpHold : 0.3;
        var transitionWidth = typeof p.transitionWidth === "number" ? p.transitionWidth : 0.45;
        var angle = typeof p.angle === "number" ? p.angle : 0;
        var softness = typeof p.softness === "number" ? p.softness : 1.0;
        var invert = !!p.invert;
        var dur = typeof p.duration === "number" ? p.duration : (state.duration || 2.0);
        var cx = w / 2;
        var cy = h / 2;
        var fSize = Math.max(16, Math.min(38, Math.round(h * 0.24)));

        // Studio Dark Background with Motion Graphic Backdrop
        ctx.save();
        ctx.fillStyle = "#0c0f18";
        ctx.fillRect(0, 0, w, h);

        // Studio Grid Lines
        ctx.strokeStyle = "rgba(255, 255, 255, 0.04)";
        ctx.lineWidth = 1;
        var gridSpacing = 24;
        for (var gx = 0; gx <= w; gx += gridSpacing) {
            ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, h); ctx.stroke();
        }
        for (var gy = 0; gy <= h; gy += gridSpacing) {
            ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(w, gy); ctx.stroke();
        }

        // Animated color orbs behind text to visually highlight the progressive blur
        var orbAnim = (t / dur) * Math.PI * 2;
        var orb1X = cx - w * 0.22 + Math.sin(orbAnim) * 12;
        var orb1Y = cy - 6 + Math.cos(orbAnim * 0.8) * 8;
        var orb2X = cx + w * 0.22 - Math.sin(orbAnim * 1.2) * 10;
        var orb2Y = cy + 4 - Math.cos(orbAnim) * 10;

        function drawSceneContent(targetCtx) {
            targetCtx.save();
            try {
                var cardGrad = targetCtx.createLinearGradient(cx - 100, cy - 36, cx + 100, cy + 36);
                cardGrad.addColorStop(0, "rgba(56, 189, 248, 0.15)");
                cardGrad.addColorStop(1, "rgba(168, 85, 247, 0.18)");
                targetCtx.fillStyle = cardGrad;
            } catch (eG) {
                targetCtx.fillStyle = "rgba(56, 189, 248, 0.15)";
            }
            targetCtx.beginPath();
            if (typeof targetCtx.roundRect === "function") {
                targetCtx.roundRect(cx - 110, cy - 42, 220, 84, 12);
            } else {
                targetCtx.rect(cx - 110, cy - 42, 220, 84);
            }
            targetCtx.fill();
            targetCtx.strokeStyle = "rgba(255, 255, 255, 0.12)";
            targetCtx.lineWidth = 1;
            targetCtx.stroke();

            // Background colorful orbs
            try {
                var g1 = targetCtx.createRadialGradient(orb1X, orb1Y, 4, orb1X, orb1Y, 40);
                g1.addColorStop(0, "rgba(56, 189, 248, 0.7)");
                g1.addColorStop(1, "rgba(56, 189, 248, 0)");
                targetCtx.fillStyle = g1;
                targetCtx.beginPath(); targetCtx.arc(orb1X, orb1Y, 40, 0, Math.PI * 2); targetCtx.fill();

                var g2 = targetCtx.createRadialGradient(orb2X, orb2Y, 4, orb2X, orb2Y, 46);
                g2.addColorStop(0, "rgba(244, 63, 94, 0.65)");
                g2.addColorStop(1, "rgba(244, 63, 94, 0)");
                targetCtx.fillStyle = g2;
                targetCtx.beginPath(); targetCtx.arc(orb2X, orb2Y, 46, 0, Math.PI * 2); targetCtx.fill();
            } catch (eOrbs) {}

            // Main Typography
            targetCtx.font = "bold " + fSize + "px system-ui, -apple-system, sans-serif";
            targetCtx.textAlign = "center";
            targetCtx.textBaseline = "middle";
            targetCtx.fillStyle = "#ffffff";
            targetCtx.fillText(text, cx, cy - 2);

            // Subtitle badge
            targetCtx.font = "600 " + Math.max(8, Math.round(fSize * 0.32)) + "px system-ui, sans-serif";
            targetCtx.fillStyle = "rgba(255, 255, 255, 0.65)";
            targetCtx.fillText("FIGMA-STYLE PROGRESSIVE BLUR", cx, cy + fSize * 0.75);
            targetCtx.restore();
        }

        // Draw Sharp Layer
        drawSceneContent(ctx);

        // Compute Animated or Directional Gradient Parameters
        var animT = (t / dur) % 1.0;
        var blurPx = Math.min(maxBlur, 28);

        // Create Offscreen Masked Blur Canvas if in browser DOM
        var hasDOM = typeof document !== "undefined" && typeof document.createElement === "function";
        if (hasDOM) {
            if (!renderProgressiveBlurPreview._offCanv) {
                renderProgressiveBlurPreview._offCanv = document.createElement("canvas");
                renderProgressiveBlurPreview._blurCanv = document.createElement("canvas");
            }
            var offCanv = renderProgressiveBlurPreview._offCanv;
            var blurCanv = renderProgressiveBlurPreview._blurCanv;
            if (offCanv.width !== w || offCanv.height !== h) {
                offCanv.width = w; offCanv.height = h;
                blurCanv.width = w; blurCanv.height = h;
            }

            var offCtx = offCanv.getContext("2d");
            var bCtx = blurCanv.getContext("2d");
            offCtx.clearRect(0, 0, w, h);
            bCtx.clearRect(0, 0, w, h);

            // Render blurred scene
            bCtx.save();
            if (typeof bCtx.filter !== "undefined") {
                bCtx.filter = "blur(" + blurPx + "px)";
                drawSceneContent(bCtx);
            } else {
                bCtx.shadowColor = "rgba(255, 255, 255, 0.8)";
                bCtx.shadowBlur = blurPx;
                drawSceneContent(bCtx);
            }
            bCtx.restore();

            // Render Gradient Mask onto offCanv
            offCtx.drawImage(blurCanv, 0, 0);
            offCtx.globalCompositeOperation = "destination-in";

            var grad = null;
            var isRadial = (mode === "radial-edge" || mode === "radial-center");
            var startX = 0, startY = 0, endX = w, endY = 0;

            if (mode === "horizontal") {
                startX = 0; startY = h / 2; endX = w; endY = h / 2;
            } else if (mode === "horizontal-reverse") {
                startX = w; startY = h / 2; endX = 0; endY = h / 2;
            } else if (mode === "vertical") {
                startX = cx; startY = 0; endX = cx; endY = h;
            } else if (mode === "vertical-reverse") {
                startX = cx; startY = h; endX = cx; endY = 0;
            } else if (mode === "diagonal") {
                var rad = (angle * Math.PI) / 180;
                startX = cx - Math.cos(rad) * (w * 0.5);
                startY = cy - Math.sin(rad) * (h * 0.5);
                endX = cx + Math.cos(rad) * (w * 0.5);
                endY = cy + Math.sin(rad) * (h * 0.5);
            } else if (mode === "focus-sweep") {
                var sweepCenter = animT * (w + 100) - 50;
                grad = offCtx.createLinearGradient(sweepCenter - 80, 0, sweepCenter + 80, 0);
                grad.addColorStop(0, "rgba(0, 0, 0, 1)");
                grad.addColorStop(0.35, "rgba(0, 0, 0, 0)");
                grad.addColorStop(0.65, "rgba(0, 0, 0, 0)");
                grad.addColorStop(1, "rgba(0, 0, 0, 1)");
            } else if (mode === "intro-reveal") {
                var revealX = animT * (w + 60) - 30;
                grad = offCtx.createLinearGradient(0, 0, w, 0);
                var stop1 = clamp(revealX / w, 0, 1);
                grad.addColorStop(0, "rgba(0, 0, 0, 0)");
                grad.addColorStop(stop1, "rgba(0, 0, 0, 0)");
                grad.addColorStop(Math.min(1, stop1 + 0.3), "rgba(0, 0, 0, 1)");
                grad.addColorStop(1, "rgba(0, 0, 0, 1)");
            } else if (mode === "outro-exit") {
                var exitX = animT * (w + 60) - 30;
                grad = offCtx.createLinearGradient(0, 0, w, 0);
                var stop2 = clamp(exitX / w, 0, 1);
                grad.addColorStop(0, "rgba(0, 0, 0, 1)");
                grad.addColorStop(stop2, "rgba(0, 0, 0, 1)");
                grad.addColorStop(Math.min(1, stop2 + 0.3), "rgba(0, 0, 0, 0)");
                grad.addColorStop(1, "rgba(0, 0, 0, 0)");
            } else if (mode === "blur-pulse") {
                var pulseVal = 0.5 + 0.5 * Math.sin(t * 3.5);
                grad = offCtx.createLinearGradient(0, 0, w, 0);
                grad.addColorStop(0, "rgba(0, 0, 0, 0)");
                grad.addColorStop(1, "rgba(0, 0, 0, " + (pulseVal * 0.95).toFixed(2) + ")");
            }

            if (!grad) {
                if (isRadial) {
                    var maxR = Math.min(w, h) * 0.65;
                    grad = offCtx.createRadialGradient(cx, cy, 0, cx, cy, maxR);
                    if (mode === "radial-edge" || (!invert && mode !== "radial-center")) {
                        grad.addColorStop(0, "rgba(0, 0, 0, 0)");
                        grad.addColorStop(clamp(sharpHold, 0, 0.8), "rgba(0, 0, 0, 0)");
                        grad.addColorStop(clamp(sharpHold + transitionWidth, 0.1, 1), "rgba(0, 0, 0, 1)");
                        grad.addColorStop(1, "rgba(0, 0, 0, 1)");
                    } else {
                        grad.addColorStop(0, "rgba(0, 0, 0, 1)");
                        grad.addColorStop(clamp(sharpHold, 0, 0.8), "rgba(0, 0, 0, 1)");
                        grad.addColorStop(clamp(sharpHold + transitionWidth, 0.1, 1), "rgba(0, 0, 0, 0)");
                        grad.addColorStop(1, "rgba(0, 0, 0, 0)");
                    }
                } else {
                    grad = offCtx.createLinearGradient(startX, startY, endX, endY);
                    var cSharp = invert ? "rgba(0, 0, 0, 1)" : "rgba(0, 0, 0, 0)";
                    var cBlur = invert ? "rgba(0, 0, 0, 0)" : "rgba(0, 0, 0, 1)";
                    var sHold = clamp(sharpHold, 0, 0.85);
                    var tWidth = clamp(transitionWidth, 0.1, 1 - sHold);

                    grad.addColorStop(0, cSharp);
                    grad.addColorStop(sHold, cSharp);
                    grad.addColorStop(Math.min(1, sHold + tWidth), cBlur);
                    grad.addColorStop(1, cBlur);
                }
            }

            offCtx.fillStyle = grad;
            offCtx.fillRect(0, 0, w, h);

            // Composite Masked Blur onto main canvas
            ctx.drawImage(offCanv, 0, 0);
        } else {
            // Headless / Mock Fallback
            ctx.save();
            ctx.fillStyle = "rgba(255, 255, 255, 0.4)";
            ctx.fillText(text, cx + 2, cy + 2);
            ctx.restore();
        }

        // Figma Style Visual Blur Boundary Line Indicator
        ctx.save();
        ctx.strokeStyle = "rgba(56, 189, 248, 0.28)";
        ctx.setLineDash([4, 4]);
        ctx.lineWidth = 1;
        if (mode === "horizontal" || mode === "horizontal-reverse") {
            var lineX = (mode === "horizontal") ? (w * (sharpHold + transitionWidth * 0.5)) : (w * (1 - (sharpHold + transitionWidth * 0.5)));
            ctx.beginPath(); ctx.moveTo(lineX, 8); ctx.lineTo(lineX, h - 8); ctx.stroke();
            ctx.fillStyle = "rgba(56, 189, 248, 0.7)";
            ctx.font = "600 8px system-ui, sans-serif";
            ctx.textAlign = "center";
            ctx.fillText(mode === "horizontal" ? "SHARP → BLUR" : "BLUR ← SHARP", lineX, h - 4);
        } else if (mode === "vertical" || mode === "vertical-reverse") {
            var lineY = (mode === "vertical") ? (h * (sharpHold + transitionWidth * 0.5)) : (h * (1 - (sharpHold + transitionWidth * 0.5)));
            ctx.beginPath(); ctx.moveTo(8, lineY); ctx.lineTo(w - 8, lineY); ctx.stroke();
            ctx.fillStyle = "rgba(56, 189, 248, 0.7)";
            ctx.font = "600 8px system-ui, sans-serif";
            ctx.textAlign = "left";
            ctx.fillText(mode === "vertical" ? "SHARP ↓ BLUR" : "BLUR ↑ SHARP", 10, lineY - 4);
        }
        ctx.restore();
    }

    var PreviewRendererRegistry = {
        "adv-anim": function (ctx, state, t, w, h) {
            var eff = (state.params && state.params.effect) || state.mode || "wave";
            if (eff === "glitch") {
                renderTexturePreview(ctx, Object.assign({}, state, { mode: "pixel-glitch" }), t, w, h);
            } else if (eff === "cascade3d") {
                renderGeometryPreview(ctx, Object.assign({}, state, { mode: "grid3d" }), t, w, h);
            } else if (eff === "elasticPulse") {
                renderKineticPreview(ctx, Object.assign({}, state, { mode: "elastic-bounce" }), t, w, h);
            } else if (eff === "scrambleDecoder") {
                renderMorphPreview(ctx, Object.assign({}, state, { mode: "scramble" }), t, w, h);
            } else if (eff === "typewriterCursor") {
                renderMorphPreview(ctx, Object.assign({}, state, { mode: "typewriter" }), t, w, h);
            } else {
                renderKineticPreview(ctx, Object.assign({}, state, { mode: "wave-cascade" }), t, w, h);
            }
        },
        "text-on-path": function (ctx, state, t, w, h) {
            var pType = (state.params && state.params.pathType) || state.mode || "circle";
            var targetMode = "circular-flow";
            if (pType === "arc" || pType === "wave") targetMode = "wave-follow";
            else if (pType === "spiral") targetMode = "bezier-ride";
            renderPathFlowPreview(ctx, Object.assign({}, state, { mode: targetMode }), t, w, h);
        }
    };

    // =========================================================================
    // SANTYPE PREVIEW ENGINE — MASTER CONTROLLER & UNIVERSAL COMPONENT
    // =========================================================================

    class SANTYPEPreviewEngine {
        constructor() {
            this.renderers = Object.assign({}, PreviewRendererRegistry);
            this.activePlayer = null;
            this.defaultText = (global.TACore && global.TACore.DEFAULT_PREVIEW_TEXT) || "SANTYPE";
        }

        registerRenderer(toolId, fn) {
            this.renderers[toolId] = fn;
        }

        getRenderer(toolId) {
            return this.renderers[toolId];
        }

        stopActive() {
            if (this.activePlayer) {
                try { this.activePlayer.pause(); } catch (e) {}
                this.activePlayer = null;
            }
        }

        createUniversalPreview(options) {
            var self = this;
            self.stopActive();

            var container = options.container;
            var toolId = options.toolId;
            var duration = options.duration || 2.0;
            var text = options.initialText || self.defaultText;
            var mode = options.initialMode || "default";
            var params = Object.assign({}, options.initialParams || {});

            var state = {
                toolId: toolId,
                mode: mode,
                params: params,
                text: text,
                duration: duration,
                isPlaying: true,
                loop: true,
                speed: 1.0,
                currentTime: 0.0,
                bg: "dark",
                dragX: 0,
                dragY: 0
            };

            var panel = document.createElement("div");
            panel.className = "tool-preview-panel";

            var header = document.createElement("div");
            header.className = "tool-preview-header";
            header.innerHTML = '<div class="tool-preview-title"><span class="preview-live-dot"></span> ' +
                (options.title || "Live Animation Preview") + '</div>' +
                '<div class="tool-preview-badges">' +
                '<span class="badge" style="font-size:10px;">60 FPS</span>' +
                '<span class="badge" style="font-size:10px;text-transform:uppercase;">' + toolId + '</span>' +
                '</div>';
            panel.appendChild(header);

            var viewport = document.createElement("div");
            viewport.className = "tool-preview-viewport" + (toolId === "text-geometry" ? " draggable" : "");
            viewport.setAttribute("data-bg", state.bg);

            var canvas = document.createElement("canvas");
            canvas.className = "tool-preview-canvas";
            viewport.appendChild(canvas);
            panel.appendChild(viewport);

            var isDragging = false;
            var startX = 0, startY = 0;
            var initDragX = 0, initDragY = 0;
            viewport.addEventListener("mousedown", function (e) {
                if (toolId !== "text-geometry") return;
                isDragging = true;
                startX = e.clientX;
                startY = e.clientY;
                initDragX = state.dragX;
                initDragY = state.dragY;
            });
            window.addEventListener("mousemove", function (e) {
                if (!isDragging) return;
                var dx = (e.clientX - startX) * 0.015;
                var dy = (e.clientY - startY) * 0.015;
                state.dragY = initDragY + dx;
                state.dragX = clamp(initDragX - dy, -1.2, 1.2);
                render(state.currentTime);
            });
            window.addEventListener("mouseup", function () {
                isDragging = false;
            });

            var timelineRow = document.createElement("div");
            timelineRow.className = "tool-preview-timeline-row";

            var curTimeEl = document.createElement("span");
            curTimeEl.textContent = "0.00s";

            var scrubber = document.createElement("input");
            scrubber.type = "range";
            scrubber.className = "tool-preview-scrubber";
            scrubber.min = "0";
            scrubber.max = String(duration);
            scrubber.step = "0.01";
            scrubber.value = "0";

            var totTimeEl = document.createElement("span");
            totTimeEl.textContent = duration.toFixed(2) + "s";

            timelineRow.appendChild(curTimeEl);
            timelineRow.appendChild(scrubber);
            timelineRow.appendChild(totTimeEl);
            panel.appendChild(timelineRow);

            var ctrlBar = document.createElement("div");
            ctrlBar.className = "tool-preview-controls-bar";

            var pGrp = document.createElement("div");
            pGrp.className = "tool-preview-playback-grp";

            var btnRestart = document.createElement("button");
            btnRestart.type = "button";
            btnRestart.className = "btn small ghost";
            btnRestart.title = "Restart";
            btnRestart.textContent = "⏮";

            var btnPlay = document.createElement("button");
            btnPlay.type = "button";
            btnPlay.className = "btn small primary";
            btnPlay.textContent = "⏸ Pause";

            var btnLoop = document.createElement("button");
            btnLoop.type = "button";
            btnLoop.className = "btn small ghost on";
            btnLoop.title = "Loop";
            btnLoop.textContent = "🔁";

            var speedGrp = document.createElement("div");
            speedGrp.className = "btn-group";
            [0.5, 1.0, 2.0].forEach(function (spd) {
                var b = document.createElement("button");
                b.type = "button";
                b.className = "btn small ghost" + (spd === 1.0 ? " on" : "");
                b.textContent = spd + "×";
                b.addEventListener("click", function () {
                    Array.from(speedGrp.children).forEach(function (c) { c.classList.remove("on"); });
                    b.classList.add("on");
                    state.speed = spd;
                });
                speedGrp.appendChild(b);
            });

            pGrp.appendChild(btnRestart);
            pGrp.appendChild(btnPlay);
            pGrp.appendChild(btnLoop);
            pGrp.appendChild(speedGrp);
            ctrlBar.appendChild(pGrp);

            var vGrp = document.createElement("div");
            vGrp.className = "tool-preview-view-grp";
            var bgGrp = document.createElement("div");
            bgGrp.className = "btn-group";
            ["dark", "light", "grid"].forEach(function (bg) {
                var b = document.createElement("button");
                b.type = "button";
                b.className = "btn small ghost" + (bg === "dark" ? " on" : "");
                b.textContent = bg.charAt(0).toUpperCase() + bg.slice(1);
                b.addEventListener("click", function () {
                    Array.from(bgGrp.children).forEach(function (c) { c.classList.remove("on"); });
                    b.classList.add("on");
                    state.bg = bg;
                    viewport.setAttribute("data-bg", bg);
                    render(state.currentTime);
                });
                bgGrp.appendChild(b);
            });
            vGrp.appendChild(bgGrp);
            ctrlBar.appendChild(vGrp);
            panel.appendChild(ctrlBar);

            var txtBar = document.createElement("div");
            txtBar.className = "tool-preview-text-bar";
            txtBar.innerHTML = '<span class="preview-text-label">Preview Text:</span>';

            var txtInp = document.createElement("input");
            txtInp.type = "text";
            txtInp.className = "textinput preview-text-input";
            txtInp.value = state.text;
            txtInp.placeholder = "SANTYPE";

            var btnResetTxt = document.createElement("button");
            btnResetTxt.type = "button";
            btnResetTxt.className = "btn small ghost";
            btnResetTxt.title = "Reset to 'SANTYPE'";
            btnResetTxt.textContent = "↺ Reset";

            txtBar.appendChild(txtInp);
            txtBar.appendChild(btnResetTxt);
            panel.appendChild(txtBar);

            container.appendChild(panel);

            var ctx = canvas.getContext("2d");
            var rafId = 0;
            var lastNow = performance.now();

            function render(curT) {
                var dims = setupHiDPI(canvas, ctx);
                var w = dims.width;
                var h = dims.height;

                ctx.clearRect(0, 0, w, h);

                var renderer = self.getRenderer(toolId);
                if (typeof renderer === "function") {
                    try {
                        renderer(ctx, state, curT, w, h);
                    } catch (eRend) {
                        ctx.fillStyle = "#ef4444";
                        ctx.font = "12px monospace";
                        ctx.textAlign = "center";
                        ctx.fillText("Preview Error: " + eRend.message, w / 2, h / 2);
                    }
                } else {
                    ctx.fillStyle = "rgba(148, 163, 184, 0.7)";
                    ctx.font = "bold 18px system-ui, sans-serif";
                    ctx.textAlign = "center";
                    ctx.fillText(state.text || "SANTYPE", w / 2, h / 2);
                }

                curTimeEl.textContent = curT.toFixed(2) + "s";
                scrubber.value = String(curT);
            }

            function tick(now) {
                if (!state.isPlaying) return;
                var dt = Math.min((now - lastNow) / 1000, 0.1) * state.speed;
                lastNow = now;

                state.currentTime += dt;
                if (state.currentTime >= state.duration) {
                    if (state.loop) {
                        state.currentTime = state.currentTime % state.duration;
                    } else {
                        state.currentTime = state.duration;
                        state.isPlaying = false;
                        btnPlay.textContent = "▶ Play";
                        btnPlay.classList.remove("primary");
                        btnPlay.classList.add("ghost");
                    }
                }
                render(state.currentTime);
                if (state.isPlaying) {
                    rafId = requestAnimationFrame(tick);
                }
            }

            function startPlay() {
                if (state.isPlaying) return;
                state.isPlaying = true;
                btnPlay.textContent = "⏸ Pause";
                btnPlay.classList.add("primary");
                btnPlay.classList.remove("ghost");
                lastNow = performance.now();
                rafId = requestAnimationFrame(tick);
            }

            function pausePlay() {
                state.isPlaying = false;
                btnPlay.textContent = "▶ Play";
                btnPlay.classList.remove("primary");
                btnPlay.classList.add("ghost");
                if (rafId) {
                    cancelAnimationFrame(rafId);
                    rafId = 0;
                }
            }

            btnPlay.addEventListener("click", function () {
                if (state.isPlaying) pausePlay(); else startPlay();
            });

            // Idle Throttling: Automatically pause preview when panel/document is hidden or minimized
            if (typeof document !== "undefined" && document.addEventListener) {
                document.addEventListener("visibilitychange", function () {
                    if (document.hidden && state.isPlaying) {
                        pausePlay();
                    }
                });
            }

            btnRestart.addEventListener("click", function () {
                state.currentTime = 0;
                render(0);
                startPlay();
            });

            btnLoop.addEventListener("click", function () {
                state.loop = !state.loop;
                btnLoop.classList.toggle("on", state.loop);
            });

            scrubber.addEventListener("input", function () {
                pausePlay();
                state.currentTime = parseFloat(scrubber.value);
                render(state.currentTime);
            });

            txtInp.addEventListener("input", function () {
                state.text = txtInp.value || "SANTYPE";
                render(state.currentTime);
                if (options.onParamChange) options.onParamChange(state);
            });

            btnResetTxt.addEventListener("click", function () {
                state.text = "SANTYPE";
                txtInp.value = "SANTYPE";
                render(state.currentTime);
                if (options.onParamChange) options.onParamChange(state);
            });

            render(0);
            startPlay();

            var playerHandle = {
                panel: panel,
                canvas: canvas,
                state: state,
                update: function (patch) {
                    if (!patch) return;
                    if (patch.mode !== undefined) state.mode = patch.mode;
                    if (patch.params !== undefined) {
                        state.params = Object.assign({}, state.params, patch.params);
                        if (patch.params.duration) {
                            state.duration = patch.params.duration;
                            scrubber.max = String(state.duration);
                            totTimeEl.textContent = state.duration.toFixed(2) + "s";
                        }
                    }
                    if (patch.text !== undefined) {
                        state.text = patch.text;
                        txtInp.value = patch.text;
                    }
                    if (patch.duration !== undefined) {
                        state.duration = patch.duration;
                        scrubber.max = String(state.duration);
                        totTimeEl.textContent = state.duration.toFixed(2) + "s";
                    }
                    render(state.currentTime);
                },
                play: startPlay,
                pause: pausePlay,
                seek: function (t) {
                    state.currentTime = clamp(t, 0, state.duration);
                    render(state.currentTime);
                },
                destroy: function () {
                    pausePlay();
                    if (panel.parentNode) panel.parentNode.removeChild(panel);
                },
                getText: function () { return state.text; },
                setText: function (val) {
                    state.text = val;
                    txtInp.value = val;
                    render(state.currentTime);
                }
            };

            self.activePlayer = playerHandle;
            return playerHandle;
        }
    }

    P.renderers = PreviewRendererRegistry;
    P.Engine = new SANTYPEPreviewEngine();
    P.createUniversalPreview = function (opts) {
        return P.Engine.createUniversalPreview(opts);
    };

    // ------------------------------------------------------------------ Handwriting Animation Canvas Preview (Pure Panel Canvas)
    P.renderHandwritingCanvas = function (canvas, plan, currentTime, opts) {
        if (!canvas) return;
        const options = opts || {};
        if (!canvas.width || canvas.width < 10) canvas.width = 680;
        if (!canvas.height || canvas.height < 10) canvas.height = 220;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;
        const W = canvas.width || 680;
        const H = canvas.height || 220;
        ctx.clearRect(0, 0, W, H);
        ctx.fillStyle = options.bgColor || "#0b0c0e";
        ctx.fillRect(0, 0, W, H);

        if (plan && plan.error) {
            ctx.fillStyle = "#f87171";
            ctx.font = "bold 11px monospace";
            ctx.textAlign = "left";
            ctx.textBaseline = "top";
            const errStr = "ERROR: " + String(plan.error);
            const maxChars = Math.max(40, Math.floor((W - 24) / 6.8));
            let lineIdx = 0;
            for (let i = 0; i < errStr.length && lineIdx < 8; i += maxChars) {
                ctx.fillText(errStr.slice(i, i + maxChars), 12, 14 + lineIdx * 16);
                lineIdx++;
            }
            return;
        }

        if (!plan || !plan.ok || !plan.bbox || plan.bbox.empty || !plan.strokes || plan.strokes.length === 0) {
            ctx.fillStyle = "#9aa1ac";
            ctx.font = "12px -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif";
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.fillText((plan && plan.warning) ? plan.warning : "Skeleton kosong — masukkan teks untuk pratinjau.", W / 2, H / 2);
            return;
        }

        const bb = plan.bbox;
        const pad = 24;
        const scale = Math.min((W - pad * 2) / Math.max(1, bb.width), (H - pad * 2) / Math.max(1, bb.height));
        const ox = (W - bb.width * scale) * 0.5 - bb.minX * scale;
        const oy = (H - bb.height * scale) * 0.5 - bb.minY * scale;

        const mode = options.mode || "matte"; // "matte" | "stroke"
        const showSkeleton = !!options.showSkeleton;
        const inkColor = options.inkColor || "#3b82f6";
        const useEase = options.ease !== false;
        const strokeW = (options.thicknessMode === "manual" && Number(options.manualWidth) > 0)
            ? Number(options.manualWidth)
            : (plan.autoStrokeWidth || 14);

        const hasMatteMask = (mode === "matte" && plan.bin && plan.w > 0 && plan.h > 0);

        const maskCv = document.createElement("canvas");
        maskCv.width = W;
        maskCv.height = H;
        const mctx = maskCv.getContext("2d");
        mctx.lineCap = "round";
        mctx.lineJoin = "round";
        mctx.strokeStyle = hasMatteMask ? "#ffffff" : (inkColor || "#3b82f6");
        mctx.lineWidth = Math.max(2.5, strokeW * scale);

        let penTip = null;
        const totalDur = Math.max(0.1, Number(options.totalDuration) || 2.5);
        const tNow = (currentTime == null || isNaN(Number(currentTime))) ? totalDur : Math.max(0, Number(currentTime));

        for (let sIdx = 0; sIdx < plan.strokes.length; sIdx++) {
            const st = plan.strokes[sIdx];
            if (tNow < st.start) continue;
            const dur = Math.max(0.0001, st.end - st.start);
            let prog = clamp((tNow - st.start) / dur, 0, 1);
            if (useEase && prog > 0 && prog < 1) {
                prog = prog < 0.5 ? 2 * prog * prog : 1 - Math.pow(-2 * prog + 2, 2) / 2;
            }
            const pts = st.polyline || st.vertices;
            if (!pts || pts.length < 2) continue;

            const segLens = [];
            let totalL = 0;
            for (let i = 1; i < pts.length; i++) {
                const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
                segLens.push(l);
                totalL += l;
            }
            const targetL = totalL * prog;
            let acc = 0;

            mctx.beginPath();
            mctx.moveTo(ox + pts[0][0] * scale, oy + pts[0][1] * scale);
            for (let i = 0; i < segLens.length; i++) {
                const sl = segLens[i];
                if (acc + sl <= targetL || prog >= 0.999) {
                    const px = ox + pts[i + 1][0] * scale;
                    const py = oy + pts[i + 1][1] * scale;
                    mctx.lineTo(px, py);
                    penTip = [px, py];
                    acc += sl;
                } else {
                    const rem = (targetL - acc) / Math.max(0.0001, sl);
                    const px = ox + (pts[i][0] + (pts[i + 1][0] - pts[i][0]) * rem) * scale;
                    const py = oy + (pts[i][1] + (pts[i + 1][1] - pts[i][1]) * rem) * scale;
                    mctx.lineTo(px, py);
                    penTip = [px, py];
                    break;
                }
            }
            mctx.stroke();
        }

        if (hasMatteMask) {
            const textCv = document.createElement("canvas");
            textCv.width = W;
            textCv.height = H;
            const tctx = textCv.getContext("2d");
            const step = Math.max(1, Math.floor(1 / Math.max(0.25, scale)));
            const cell = Math.ceil(scale * step + 0.65);

            // Subtle guide silhouette so glyph bounds are always visible while writing
            ctx.save();
            ctx.fillStyle = "rgba(255, 255, 255, 0.07)";
            for (let y = bb.minY; y <= bb.maxY; y += step) {
                const row = y * plan.w;
                for (let x = bb.minX; x <= bb.maxX; x += step) {
                    if (plan.bin[row + x]) {
                        ctx.fillRect(ox + x * scale, oy + y * scale, cell, cell);
                    }
                }
            }
            ctx.restore();

            tctx.fillStyle = inkColor || "#f0f2f5";
            for (let y = bb.minY; y <= bb.maxY; y += step) {
                const row = y * plan.w;
                for (let x = bb.minX; x <= bb.maxX; x += step) {
                    if (plan.bin[row + x]) {
                        tctx.fillRect(ox + x * scale, oy + y * scale, cell, cell);
                    }
                }
            }
            tctx.globalCompositeOperation = "destination-in";
            tctx.drawImage(maskCv, 0, 0);
            ctx.drawImage(textCv, 0, 0);
        } else {
            ctx.drawImage(maskCv, 0, 0);
        }

        if (showSkeleton) {
            const palette = ["#3b82f6", "#10b981", "#f59e0b", "#ec4899", "#8b5cf6", "#06b6d4", "#f97316", "#84cc16"];
            plan.strokes.forEach(function (st, idx) {
                const v = st.vertices;
                if (!v || v.length < 2) return;
                const col = palette[idx % palette.length];
                ctx.save();
                ctx.strokeStyle = col;
                ctx.lineWidth = 1.6;
                ctx.beginPath();
                ctx.moveTo(ox + v[0][0] * scale, oy + v[0][1] * scale);
                for (let i = 1; i < v.length; i++) {
                    ctx.lineTo(ox + v[i][0] * scale, oy + v[i][1] * scale);
                }
                ctx.stroke();
                const sx = ox + v[0][0] * scale;
                const sy = oy + v[0][1] * scale;
                ctx.fillStyle = col;
                ctx.beginPath();
                ctx.arc(sx, sy, 6.5, 0, Math.PI * 2);
                ctx.fill();
                ctx.fillStyle = "#08090a";
                ctx.font = "bold 8px sans-serif";
                ctx.textAlign = "center";
                ctx.textBaseline = "middle";
                ctx.fillText(String(idx + 1), sx, sy);
                ctx.restore();
            });
        }

        if (penTip && tNow > 0 && tNow < (options.totalDuration || 2.5)) {
            ctx.save();
            ctx.fillStyle = "#f59e0b";
            ctx.beginPath();
            ctx.arc(penTip[0], penTip[1], 4.5, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        }
    };

    // ------------------------------------------------------------------ Hover Reactive Text Canvas Preview (Pure Panel Canvas)
    P.renderHoverTextCanvas = function (canvas, cfg, bake, animState) {
        if (!canvas) return;
        const ctx = canvas.getContext("2d");
        const W = canvas.width || 800;
        const H = canvas.height || 260;
        const st = animState || {};
        const timeSec = Number(st.time) || 0;

        ctx.clearRect(0, 0, W, H);
        ctx.fillStyle = st.bgColor || "#0b0c0e";
        ctx.fillRect(0, 0, W, H);

        if (!bake || !bake.characters || bake.characters.length === 0) {
            ctx.fillStyle = "#9aa1ac";
            ctx.font = "13px -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif";
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.fillText("Pilih text layer atau masukkan teks untuk pratinjau Hover Reactive Text.", W / 2, H / 2);
            return;
        }

        const z = (cfg && cfg.zone) ? cfg.zone : {};
        const R = Number(z.radius) || 180;
        const softness = (Number(z.softness) || 60) / 100;
        const trailSec = (Number(z.trail) || 0.35);
        const intensity = (Number(z.intensity) || 100) / 100;
        const shape = z.shape || "circle";
        const stretchX = Number(z.stretchX) || 1;
        const curveType = z.curve || "smooth";
        const overshoot = Number(z.overshoot) || 0;

        const autoMotion = (cfg && cfg.autoMotion) ? cfg.autoMotion : { mode: "none", duration: 2.0 };
        const sr = bake.sourceRect || { left: -200, top: -40, width: 400, height: 80 };

        // Skala teks agar muat nyaman di dalam canvas dengan padding aman
        const padX = 70;
        const padY = 60;
        const maxScaleY = (cfg && cfg.core && cfg.core.scale && cfg.core.scale.on)
            ? Math.max(1.0, (Number(cfg.core.scale.y) || 100) / 100)
            : 1.0;
        const effectiveHeight = Math.max(1, sr.height * maxScaleY);
        const scaleFit = Math.min(
            (W - padX * 2) / Math.max(1, sr.width),
            (H - padY * 2) / effectiveHeight,
            0.88
        );
        const originX = W / 2;
        const originY = H / 2 - (sr.top + sr.height / 2) * scaleFit;

        // Posisi kursor/null
        const HTE_REF = global.SANT_HoverTextEngine || (typeof window !== "undefined" ? window.SANT_HoverTextEngine : null);
        const HP_REF = global.SANT_HoverProps || (typeof window !== "undefined" ? window.SANT_HoverProps : null);

        let curComp = { x: 0, y: 0 };
        if (autoMotion.mode === "sweep" || autoMotion.mode === "wiggle") {
            const autoPos = (HTE_REF && HTE_REF.simulateAutoMotion)
                ? HTE_REF.simulateAutoMotion(autoMotion.mode, autoMotion.duration, timeSec, sr, R)
                : { x: sr.left + sr.width / 2, y: sr.top + sr.height / 2 };
            curComp = autoPos;
        } else if (st.cursor && (st.cursor.active || st.cursor.isDragging)) {
            // Konversi dari piksel canvas ke ruang koordinat layer
            curComp = {
                x: (st.cursor.x - originX) / scaleFit,
                y: (st.cursor.y - originY) / scaleFit
            };
        } else {
            // Posisi diam di tengah layer
            curComp = {
                x: sr.left + sr.width / 2,
                y: sr.top + sr.height / 2
            };
        }

        const trail = st.trail || [];
        trail.unshift({ x: curComp.x, y: curComp.y, t: timeSec });
        if (trail.length > 10) trail.pop();

        // 1. Gambar Bounding Box Tipis & Titik Nol Layer
        ctx.save();
        ctx.strokeStyle = "rgba(255, 255, 255, 0.08)";
        ctx.setLineDash([4, 4]);
        ctx.strokeRect(originX + sr.left * scaleFit, originY + sr.top * scaleFit, sr.width * scaleFit, sr.height * scaleFit);
        ctx.restore();

        // 2. Evaluasi Efek Hover & Render Karakter
        const core = (cfg && cfg.core) ? cfg.core : {};
        const others = (cfg && cfg.others) ? cfg.others : {};
        const engine = HTE_REF;

        const fontSize = (bake.fontSize || 72) * scaleFit;
        const fontFamily = bake.fontFamily || "Segoe UI";
        ctx.font = `${fontSize}px "${fontFamily}", sans-serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";

        const anchorPreset = (cfg && cfg.anchor && cfg.anchor.preset) ? cfg.anchor.preset : "center";
        let anchorAyPct = -40;
        if (HP_REF && HP_REF.HOVER_ANCHOR_PRESETS && HP_REF.HOVER_ANCHOR_PRESETS[anchorPreset]) {
            anchorAyPct = HP_REF.HOVER_ANCHOR_PRESETS[anchorPreset].groupingAlign[1];
        } else if (cfg && cfg.anchor && cfg.anchor.y !== undefined) {
            anchorAyPct = Number(cfg.anchor.y);
        }
        const pivotYOffset = (anchorAyPct / 100) * (fontSize * 0.7);

        for (let i = 0; i < bake.characters.length; i++) {
            const ch = bake.characters[i];
            const inflRaw = engine
                ? engine.evaluateCharacterInfluence(ch.cx, ch.cy, trail, R, softness, trailSec, 8, shape, stretchX, curveType)
                : 0;
            const inflCore = engine ? engine.pop(inflRaw, overshoot) * intensity : inflRaw;

            // Make Room shift (termasuk autoRoom dari Font Axis Weight + Width)
            let roomShiftX = 0;
            const isRoomActive = (cfg && cfg.room && cfg.room.on) ||
                (core.fontAxis && core.fontAxis.on && core.fontAxis.autoRoom !== false);
            if (isRoomActive && engine && typeof engine.computeMakeRoomShift === "function") {
                const expRatio = (typeof engine.computeEffectiveExpansionRatio === "function")
                    ? engine.computeEffectiveExpansionRatio(cfg, bake.fontSize || 72)
                    : (((core.scale && core.scale.on) ? ((Number(core.scale.x) || 130) / 100) : 1.0) - 1.0);
                roomShiftX = engine.computeMakeRoomShift(
                    i,
                    trail,
                    R,
                    expRatio,
                    bake.cx,
                    bake.line,
                    bake.w,
                    {
                        cy: bake.cy,
                        softness: softness,
                        trailSec: trailSec,
                        shape: shape,
                        stretchX: stretchX,
                        curveType: curveType,
                        overshoot: overshoot,
                        intensity: intensity
                    }
                );
            }

            // Hitung pengaruh Others untuk karakter non-hover
            let inflOthers = 0;
            if (others && ((others.scale && others.scale.on) || (others.opacity && others.opacity.on) || (others.position && others.position.on) || (others.blur && others.blur.on) || (others.fontAxis && others.fontAxis.on))) {
                if (others.global) {
                    inflOthers = Math.max(0, 1 - inflRaw) * intensity;
                } else {
                    const rOthers = R * (Number(others.reach) || 2);
                    const dOth = engine ? engine.computeZoneDist(ch.cx, ch.cy, curComp.x, curComp.y, shape, stretchX) : 0;
                    const reachInfl = engine ? engine.influence(dOth, rOthers, softness, curveType) : 0;
                    inflOthers = Math.max(0, 1 - inflRaw) * reachInfl * intensity;
                }
            }

            // Evaluasi Font Axis (Weight wght, Width wdth, Slant slnt) — murni tanpa stroke palsu
            let currentWeight = 400;
            let currentWidth = 100;
            let axisScaleX = 1.0;
            let axisScaleY = 1.0;
            let axisSlantDeg = 0;

            if (core.fontAxis && core.fontAxis.on && engine && typeof engine.evaluateCharacterFontAxis === "function") {
                const faCore = engine.evaluateCharacterFontAxis(core.fontAxis, inflCore, bake.fontSize || 72);
                currentWeight = faCore.currentWeight;
                currentWidth = faCore.currentWidth;
                axisScaleX *= (faCore.scaleX / 100);
                axisScaleY *= (faCore.scaleY / 100);
                axisSlantDeg += faCore.slantDeg;
            }
            if (others.fontAxis && others.fontAxis.on && engine && typeof engine.evaluateCharacterFontAxis === "function") {
                const faOth = engine.evaluateCharacterFontAxis(others.fontAxis, inflOthers, bake.fontSize || 72);
                currentWeight += (faOth.currentWeight - faOth.baseWeight);
                currentWidth += (faOth.currentWidth - faOth.baseWidth);
                axisScaleX *= (faOth.scaleX / 100);
                axisScaleY *= (faOth.scaleY / 100);
                axisSlantDeg += faOth.slantDeg;
            }

            // Gabungkan transformasi Scale + Font Axis Width & Weight
            let scX = 1.0;
            let scY = 1.0;
            if (core.scale && core.scale.on) {
                const targetScX = (Number(core.scale.x) || 100) / 100;
                const targetScY = core.scale.volume ? (1.0 / targetScX) : ((Number(core.scale.y) || 100) / 100);
                scX += (targetScX - 1.0) * inflCore;
                scY += (targetScY - 1.0) * inflCore;
            }
            if (others.scale && others.scale.on) {
                const targetOthX = (Number(others.scale.x) || 92) / 100;
                const targetOthY = others.scale.volume ? (1.0 / targetOthX) : ((Number(others.scale.y) || 92) / 100);
                scX += (targetOthX - 1.0) * inflOthers;
                scY += (targetOthY - 1.0) * inflOthers;
            }
            scX *= axisScaleX;
            scY *= axisScaleY;

            // Rotasi (Core & Others)
            let rotDeg = 0;
            if (core.rotation && core.rotation.on) {
                const rVal = Number(core.rotation.value) || 0;
                if (core.rotation.dir === "away") {
                    const s = (ch.cx >= curComp.x) ? 1 : -1;
                    rotDeg += rVal * s * inflCore;
                } else if (core.rotation.dir === "toward") {
                    const s = (ch.cx >= curComp.x) ? -1 : 1;
                    rotDeg += rVal * s * inflCore;
                } else if (core.rotation.dir === "random") {
                    const pseudoRnd = Math.sin((i + 1) * 78.233) * 2 - 1;
                    rotDeg += rVal * pseudoRnd * inflCore;
                } else {
                    rotDeg += rVal * inflCore;
                }
            }
            if (others.rotation && others.rotation.on) {
                const othRVal = Number(others.rotation.value) || 0;
                rotDeg += othRVal * inflOthers;
            }

            // Skew / Lean + Font Axis Slant
            let skewDeg = axisSlantDeg;
            if (core.skew && core.skew.on) {
                const skVal = Number(core.skew.value) || 0;
                const s = (core.skew.dir === "toward") ? ((ch.cx >= curComp.x) ? -1 : 1) : ((ch.cx >= curComp.x) ? 1 : -1);
                skewDeg += (core.skew.dir === "fixed" ? skVal : (skVal * s)) * inflCore;
            }

            // Offset X/Y & Push
            let offX = roomShiftX * scaleFit;
            let offY = 0;
            if (core.position && core.position.on) {
                if (core.position.dir === "fixed") {
                    offX += (Number(core.position.x) || 0) * inflCore * scaleFit;
                    offY += (Number(core.position.y) || 0) * inflCore * scaleFit;
                } else {
                    const dx = ch.cx - curComp.x;
                    const dy = ch.cy - curComp.y;
                    const L = Math.max(Math.hypot(dx, dy), 0.001);
                    const P = (Number(core.position.dist) || 24) * (core.position.dir === "radial-toward" ? -1 : 1);
                    if (core.position.dir === "radial-away" || core.position.dir === "radial-toward") {
                        offX += (dx / L) * P * inflCore * scaleFit;
                        offY += (dy / L) * P * inflCore * scaleFit;
                    } else if (core.position.dir === "horizontal") {
                        offX += (dx >= 0 ? 1 : -1) * P * inflCore * scaleFit;
                    } else if (core.position.dir === "vertical") {
                        offY += (dy >= 0 ? 1 : -1) * P * inflCore * scaleFit;
                    }
                }
            }
            if (core.jitter && core.jitter.on) {
                const jF = Number(core.jitter.freq) || 3;
                const jA = (Number(core.jitter.amp) || 2) * scaleFit;
                offX += Math.sin(timeSec * jF * 6.2832 + (i + 1) * 2.3) * jA * inflCore;
                offY += Math.cos(timeSec * jF * 5.1 + (i + 1) * 1.7) * jA * inflCore;
            }
            if (others.position && others.position.on && others.position.dir !== "fixed") {
                const dx = ch.cx - curComp.x;
                const dy = ch.cy - curComp.y;
                const L = Math.max(Math.hypot(dx, dy), 0.001);
                const P = (Number(others.position.dist) || 30) * (others.position.dir === "radial-toward" ? -1 : 1);
                offX += (dx / L) * P * inflOthers * scaleFit;
                offY += (dy / L) * P * inflOthers * scaleFit;
            }

            // Opacity
            let alpha = 1.0;
            if (core.opacity && core.opacity.on) {
                const targetOp = (Number(core.opacity.value) || 100) / 100;
                alpha += (targetOp - 1.0) * inflCore;
            }
            if (others.opacity && others.opacity.on) {
                const targetOthOp = (Number(others.opacity.value) || 60) / 100;
                alpha += (targetOthOp - 1.0) * inflOthers;
            }
            alpha = Math.max(0, Math.min(1, alpha));

            // Thickness / Stroke Width (HANYA jika core.thickness.on diaktifkan manual oleh user)
            let strokePx = 0;
            let strokeColor = "#3B82F6";
            if (core.thickness && core.thickness.on) {
                strokePx = (Number(core.thickness.value) || 3) * inflCore * scaleFit;
                if (core.thickness.color && core.thickness.color.length >= 3) {
                    const c = core.thickness.color;
                    strokeColor = `rgb(${Math.round(c[0]*255)}, ${Math.round(c[1]*255)}, ${Math.round(c[2]*255)})`;
                }
            }

            // Fill Color
            let fillCol = "rgb(243, 244, 246)";
            if (core.fill && core.fill.on && core.fill.value && core.fill.value.length >= 3) {
                const c = core.fill.value;
                const rC = Math.round(243 + (c[0]*255 - 243) * inflCore);
                const gC = Math.round(244 + (c[1]*255 - 244) * inflCore);
                const bC = Math.round(246 + (c[2]*255 - 246) * inflCore);
                fillCol = `rgb(${rC}, ${gC}, ${bC})`;
            }

            // Titik tengah karakter di canvas
            const charDrawX = originX + ch.cx * scaleFit + offX;
            const charDrawY = originY + ch.cy * scaleFit + offY;

            if (!ch.isSpace) {
                ctx.save();
                ctx.translate(charDrawX, charDrawY + pivotYOffset);
                if (rotDeg !== 0) ctx.rotate(rotDeg * Math.PI / 180);
                if (skewDeg !== 0) ctx.transform(1, 0, Math.tan(-skewDeg * Math.PI / 180), 1, 0, 0);
                ctx.scale(scX, scY);
                ctx.translate(0, -pivotYOffset);

                ctx.globalAlpha = alpha;

                const slantStyle = Math.abs(axisSlantDeg) >= 12 ? "italic " : "";
                const cssWeight = Math.max(100, Math.min(900, Math.round(currentWeight / 100) * 100));
                ctx.font = `${slantStyle}${cssWeight} ${fontSize}px "${fontFamily}", sans-serif`;

                // Render stroke (Thickness) HANYA jika fitur Thickness aktif
                if (strokePx > 0.5) {
                    ctx.strokeStyle = strokeColor;
                    ctx.lineWidth = strokePx * 2;
                    ctx.lineJoin = "round";
                    ctx.lineCap = "round";
                    ctx.strokeText(ch.char, 0, 0);
                }

                ctx.fillStyle = fillCol;
                ctx.fillText(ch.char, 0, 0);
                ctx.restore();
            }

            // 3. Render Titik Pivot Anchor & Character Centers jika aktif
            if (st.showCenters !== false) {
                ctx.save();
                ctx.beginPath();
                ctx.arc(charDrawX, charDrawY + pivotYOffset, 3.5, 0, Math.PI * 2);
                ctx.fillStyle = ch.isSpace ? "#f59e0b" : "#3B82F6";
                ctx.fill();
                ctx.lineWidth = 1;
                ctx.strokeStyle = "#ffffff";
                ctx.stroke();
                ctx.restore();
            }
        }

        // 4. Render Guide Zone (Lingkaran / Ellipse / Band Radius & Softness)
        if (st.showGuide !== false) {
            const guideCanvasX = originX + curComp.x * scaleFit;
            const guideCanvasY = originY + curComp.y * scaleFit;
            const guideR = R * scaleFit;

            ctx.save();
            ctx.lineWidth = 1.8;
            ctx.strokeStyle = "rgba(59, 130, 246, 0.85)";

            if (shape === "band-x") {
                ctx.strokeRect(0, guideCanvasY - guideR, W, guideR * 2);
                ctx.setLineDash([4, 4]);
                ctx.strokeStyle = "rgba(59, 130, 246, 0.35)";
                const innerH = guideR * (1 - softness);
                ctx.strokeRect(0, guideCanvasY - innerH, W, innerH * 2);
            } else if (shape === "band-y") {
                const rx = guideR * stretchX;
                ctx.strokeRect(guideCanvasX - rx, 0, rx * 2, H);
                ctx.setLineDash([4, 4]);
                ctx.strokeStyle = "rgba(59, 130, 246, 0.35)";
                const innerW = rx * (1 - softness);
                ctx.strokeRect(guideCanvasX - innerW, 0, innerW * 2, H);
            } else {
                // Circle / Ellipse
                ctx.beginPath();
                ctx.ellipse(guideCanvasX, guideCanvasY, guideR * stretchX, guideR, 0, 0, Math.PI * 2);
                ctx.stroke();

                const innerR = guideR * (1 - softness);
                if (innerR > 2) {
                    ctx.beginPath();
                    ctx.setLineDash([4, 4]);
                    ctx.strokeStyle = "rgba(59, 130, 246, 0.35)";
                    ctx.ellipse(guideCanvasX, guideCanvasY, innerR * stretchX, innerR, 0, 0, Math.PI * 2);
                    ctx.stroke();
                }
            }

            // Kursor Center Dot
            ctx.beginPath();
            ctx.arc(guideCanvasX, guideCanvasY, 5, 0, Math.PI * 2);
            ctx.fillStyle = "#3B82F6";
            ctx.fill();
            ctx.lineWidth = 1.5;
            ctx.strokeStyle = "#ffffff";
            ctx.stroke();
            ctx.restore();
        }
    };

    // ------------------------------------------------------------------ Text Morphing Canvas Preview (Pure Panel Canvas 60 FPS)
    P.renderTextMorphCanvas = function (canvas, morphPlan, progress, opts) {
        if (!canvas) return;
        const options = opts || {};
        if (!canvas.width || canvas.width < 10) canvas.width = 680;
        if (!canvas.height || canvas.height < 10) canvas.height = 240;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;
        const W = canvas.width;
        const H = canvas.height;

        // Dark graphite canvas background
        ctx.clearRect(0, 0, W, H);
        ctx.fillStyle = options.bgColor || "#101112";
        ctx.fillRect(0, 0, W, H);

        // Subtle coordinate grid
        ctx.save();
        ctx.strokeStyle = "rgba(255, 255, 255, 0.04)";
        ctx.lineWidth = 1;
        const gridSize = 24;
        for (let x = 0; x < W; x += gridSize) {
            ctx.beginPath();
            ctx.moveTo(x, 0);
            ctx.lineTo(x, H);
            ctx.stroke();
        }
        for (let y = 0; y < H; y += gridSize) {
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(W, y);
            ctx.stroke();
        }
        ctx.restore();

        if (!morphPlan || !morphPlan.pairs || morphPlan.pairs.length === 0) {
            ctx.fillStyle = "#6B7280";
            ctx.font = "12px -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.fillText("Siap melakukan Text Morphing — masukkan Teks 1 dan Teks 2", W / 2, H / 2);
            return;
        }

        const TME = (typeof window !== "undefined" && window.SANT_TextMorphEngine) ||
                    (typeof globalThis !== "undefined" && globalThis.SANT_TextMorphEngine) ||
                    (typeof require === "function" ? (function () { try { return require("./textMorphEngine.js"); } catch (e) { return null; } })() : null);

        // Calculate global bounding box across all start and end shapes
        let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
        for (let i = 0; i < morphPlan.pairs.length; i++) {
            const pair = morphPlan.pairs[i];
            const sVerts = pair.startShape.vertices || [];
            const eVerts = pair.endShape.vertices || [];
            for (let v = 0; v < sVerts.length; v++) {
                if (sVerts[v][0] < minX) minX = sVerts[v][0];
                if (sVerts[v][1] < minY) minY = sVerts[v][1];
                if (sVerts[v][0] > maxX) maxX = sVerts[v][0];
                if (sVerts[v][1] > maxY) maxY = sVerts[v][1];
            }
            for (let v = 0; v < eVerts.length; v++) {
                if (eVerts[v][0] < minX) minX = eVerts[v][0];
                if (eVerts[v][1] < minY) minY = eVerts[v][1];
                if (eVerts[v][0] > maxX) maxX = eVerts[v][0];
                if (eVerts[v][1] > maxY) maxY = eVerts[v][1];
            }
        }

        if (minX === Infinity) { minX = 0; maxX = 200; minY = 0; maxY = 80; }
        const boxW = Math.max(10, maxX - minX);
        const boxH = Math.max(10, maxY - minY);
        const pad = options.padding || 32;
        const scale = Math.min((W - pad * 2) / boxW, (H - pad * 2) / boxH);
        const offsetX = (W - boxW * scale) * 0.5 - minX * scale;
        const offsetY = (H - boxH * scale) * 0.5 - minY * scale;

        const pClamped = Math.max(0, Math.min(1, typeof progress === "number" ? progress : 0));

        // Group into outers and holes for proper winding rendering
        const outers = [];
        const holes = [];

        for (let i = 0; i < morphPlan.pairs.length; i++) {
            const pair = morphPlan.pairs[i];
            const sRatio = pair.startRatio !== undefined ? pair.startRatio : 0;
            const eRatio = pair.endRatio !== undefined ? pair.endRatio : 1;
            let localT = (pClamped - sRatio) / Math.max(0.001, eRatio - sRatio);
            localT = Math.max(0, Math.min(1, localT));

            const curveName = morphPlan.curve || "smooth";
            const easedT = TME && typeof TME.applyEasingCurve === "function"
                ? TME.applyEasingCurve(localT, curveName)
                : localT;

            const interp = TME && typeof TME.interpolateShapeKeyframe === "function"
                ? TME.interpolateShapeKeyframe(pair.startShape, pair.endShape, easedT)
                : pair.startShape;

            if (pair.type === "hole") {
                holes.push(interp);
            } else {
                outers.push(interp);
            }
        }

        // Draw Outer Shells
        ctx.save();
        ctx.fillStyle = options.fillColor || "#3B82F6";
        ctx.strokeStyle = options.strokeColor || "#60A5FA";
        ctx.lineWidth = options.lineWidth || 1.5;

        for (let oi = 0; oi < outers.length; oi++) {
            const shp = outers[oi];
            const verts = shp.vertices;
            const n = verts ? verts.length : 0;
            if (n < 2) continue;

            ctx.beginPath();
            ctx.moveTo(verts[0][0] * scale + offsetX, verts[0][1] * scale + offsetY);

            for (let k = 0; k < n; k++) {
                const nextK = (k + 1) % n;
                const p0 = verts[k];
                const outT = shp.outTangents[k];
                const cp0x = (p0[0] + outT[0]) * scale + offsetX;
                const cp0y = (p0[1] + outT[1]) * scale + offsetY;

                const p1 = verts[nextK];
                const inT = shp.inTangents[nextK];
                const cp1x = (p1[0] + inT[0]) * scale + offsetX;
                const cp1y = (p1[1] + inT[1]) * scale + offsetY;

                const p1x = p1[0] * scale + offsetX;
                const p1y = p1[1] * scale + offsetY;

                ctx.bezierCurveTo(cp0x, cp0y, cp1x, cp1y, p1x, p1y);
            }
            ctx.closePath();
            ctx.fill();
            ctx.stroke();

            // Optional Vertex Debug Dots
            if (options.showVertices) {
                ctx.fillStyle = "#FBBF24";
                for (let v = 0; v < n; v++) {
                    ctx.beginPath();
                    ctx.arc(verts[v][0] * scale + offsetX, verts[v][1] * scale + offsetY, 2, 0, Math.PI * 2);
                    ctx.fill();
                }
                ctx.fillStyle = options.fillColor || "#3B82F6";
            }
        }

        // Carve Out Inner Holes cleanly with background fill + crisp inner contour stroke
        if (holes.length > 0) {
            ctx.fillStyle = options.bgColor || "#101112";
            ctx.strokeStyle = options.strokeColor || "#60A5FA";
            ctx.lineWidth = options.lineWidth || 1.5;

            for (let hi = 0; hi < holes.length; hi++) {
                const hshp = holes[hi];
                const hverts = hshp.vertices;
                const hn = hverts ? hverts.length : 0;
                if (hn < 2) continue;

                ctx.beginPath();
                ctx.moveTo(hverts[0][0] * scale + offsetX, hverts[0][1] * scale + offsetY);

                for (let k = 0; k < hn; k++) {
                    const nextK = (k + 1) % hn;
                    const p0 = hverts[k];
                    const outT = hshp.outTangents[k];
                    const cp0x = (p0[0] + outT[0]) * scale + offsetX;
                    const cp0y = (p0[1] + outT[1]) * scale + offsetY;

                    const p1 = hverts[nextK];
                    const inT = hshp.inTangents[nextK];
                    const cp1x = (p1[0] + inT[0]) * scale + offsetX;
                    const cp1y = (p1[1] + inT[1]) * scale + offsetY;

                    const p1x = p1[0] * scale + offsetX;
                    const p1y = p1[1] * scale + offsetY;

                    ctx.bezierCurveTo(cp0x, cp0y, cp1x, cp1y, p1x, p1y);
                }
                ctx.closePath();
                ctx.fill();
                ctx.stroke();
            }
        }

        ctx.restore();

        // Scrub Progress Bar Indicator at bottom of preview canvas
        ctx.fillStyle = "rgba(255, 255, 255, 0.1)";
        ctx.fillRect(0, H - 4, W, 4);
        ctx.fillStyle = "#3B82F6";
        ctx.fillRect(0, H - 4, W * pClamped, 4);
    };

    global.SANTYPEPreviewEngine = P.Engine;

    global.TAPreview = P;
})(window);
