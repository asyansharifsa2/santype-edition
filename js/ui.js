/*
  ui.js - komponen UI kecil (vanilla JS): number field, slider, toggle, segmented, pad arah, chip, dll.
  Semua kontrol bisa dipakai dengan mouse DAN keyboard. Input angka: validasi, scroll roda, panah atas/bawah
  (Shift = x10, Alt = x0,1) dan drag pada label (scrub).
*/
(function (global) {
    "use strict";
    const K = {};

    // -------------------------------------------------------------- Clean Monochrome SVG Icons & Tooltip Helper
    const ICON_PATHS = {
        pen: '<path d="M12 19l7-7 3 3-7 7-3-3z"/><path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z"/><path d="M2 2l7.5 7.5"/><circle cx="11" cy="11" r="2"/>',
        edit: '<path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>',
        spark: '<path d="M12 3l1.9 5.8a2 2 0 0 0 1.3 1.3L21 12l-5.8 1.9a2 2 0 0 0-1.3 1.3L12 21l-1.9-5.8a2 2 0 0 0-1.3-1.3L3 12l5.8-1.9a2 2 0 0 0 1.3-1.3L12 3z"/>',
        bolt: '<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>',
        refresh: '<polyline points="23 4 23 10 17 10"/><polyline points="1 20 1 14 7 14"/><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/>',
        download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>',
        save: '<path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/>',
        search: '<circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>',
        trash: '<polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>',
        morph: '<polyline points="16 3 21 3 21 8"/><line x1="4" y1="20" x2="21" y2="3"/><polyline points="21 16 21 21 16 21"/><line x1="15" y1="15" x2="21" y2="21"/><line x1="4" y1="4" x2="9" y2="9"/>',
        magnet: '<path d="M6 15v-6a6 6 0 1 1 12 0v6"/><path d="M6 15h4v4H6z"/><path d="M14 15h4v4h-4z"/>',
        target: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',
        settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>',
        chart: '<polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>',
        film: '<rect x="2" y="2" width="20" height="20" rx="2.18" ry="2.18"/><line x1="7" y1="2" x2="7" y2="22"/><line x1="17" y1="2" x2="17" y2="22"/><line x1="2" y1="12" x2="22" y2="12"/>',
        box: '<path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/>',
        palette: '<circle cx="13.5" cy="6.5" r=".5"/><circle cx="17.5" cy="10.5" r=".5"/><circle cx="8.5" cy="7.5" r=".5"/><circle cx="6.5" cy="12.5" r=".5"/><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.93 0 1.65-.75 1.65-1.69 0-.43-.18-.83-.44-1.12-.29-.29-.44-.65-.44-1.13a1.64 1.64 0 0 1 1.67-1.67h1.99c3.05 0 5.55-2.5 5.55-5.55C21.97 5.95 17.46 2 12 2z"/>',
        mic: '<path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" y1="19" x2="12" y2="23"/><line x1="8" y1="23" x2="16" y2="23"/>',
        layers: '<polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/>',
        bezier: '<circle cx="5" cy="19" r="2"/><circle cx="19" cy="5" r="2"/><path d="M5 17C5 9 11 5 17 5"/>',
        info: '<circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/>',
        warn: '<path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>',
        clean: '<path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M19 6l-1 14H6L5 6"/>',
        rocket: '<path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z"/><path d="M12 15l-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z"/>',
        check: '<polyline points="20 6 9 17 4 12"/>',
        close: '<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>',
        clock: '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
        volume: '<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/>',
        folder: '<path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/>',
        copy: '<rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
        stop: '<rect x="5" y="5" width="14" height="14" rx="2"/>',
        plus: '<line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>',
        scissors: '<circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><line x1="20" y1="4" x2="8.12" y2="15.88"/><line x1="14.47" y1="14.48" x2="20" y2="20"/><line x1="8.12" y1="8.12" x2="12" y2="12"/>',
        link: '<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>',
        signal: '<path d="M5 12.55a11 11 0 0 1 14.08 0"/><path d="M1.42 9a16 16 0 0 1 21.16 0"/><path d="M8.53 16.11a6 6 0 0 1 6.95 0"/><line x1="12" y1="20" x2="12.01" y2="20"/>',
        skipBack: '<polygon points="19 20 9 12 19 4 19 20"/><line x1="5" y1="19" x2="5" y2="5"/>',
        skipFwd: '<polygon points="5 4 15 12 5 20 5 4"/><line x1="19" y1="5" x2="19" y2="19"/>'
    };

    const EMOJI_TO_ICON = [
        ["✍️", "pen"], ["✍", "pen"], ["✒️", "pen"], ["✒", "pen"], ["📝", "edit"],
        ["✨", "spark"], ["⚡", "bolt"], ["🔥", "bolt"], ["💎", "spark"],
        ["🔄", "refresh"], ["📥", "download"], ["💾", "save"], ["🔍", "search"],
        ["🗑️", "trash"], ["🗑", "trash"], ["🧹", "clean"],
        ["🔀", "morph"], ["🧲", "magnet"], ["🎯", "target"],
        ["⚙️", "settings"], ["⚙", "settings"], ["📈", "chart"], ["🎬", "film"],
        ["📦", "box"], ["🎨", "palette"], ["🎙️", "mic"], ["🎙", "mic"], ["🎤", "mic"],
        ["🥞", "layers"], ["📐", "bezier"], ["🚀", "rocket"], ["📡", "target"],
        ["⚠️", "warn"], ["⚠", "warn"], ["ℹ️", "info"], ["ℹ", "info"], ["💡", "info"],
        ["✅", "check"], ["❌", "close"], ["⏳", "clock"], ["🔊", "volume"]
    ];

    const OS_EMOJI_REGEX = /(?:✍️|✍|✒️|✒|📝|✨|⚡|🔥|💎|🔄|📥|💾|🔍|🗑️|🗑|🧹|🔀|🧲|🎯|⚙️|⚙|📈|🎬|📦|🎨|🎙️|🎙|🎤|🥞|📐|🚀|📡|⚠️|⚠|ℹ️|ℹ|💡|✅|❌|⏳|🔊|🔤|🏛️|🏛)\uFE0F?\s*/g;

    K.stripEmojis = function (str) {
        if (typeof str !== "string" || !str) return str;
        OS_EMOJI_REGEX.lastIndex = 0;
        if (!OS_EMOJI_REGEX.test(str)) { OS_EMOJI_REGEX.lastIndex = 0; return str; }
        OS_EMOJI_REGEX.lastIndex = 0;
        return str.replace(OS_EMOJI_REGEX, "").trim();
    };

    K.extractLeadingEmoji = function (str) {
        if (typeof str !== "string" || !str) return { icon: null, text: str };
        const trimmed = str.trimStart();
        for (let i = 0; i < EMOJI_TO_ICON.length; i++) {
            const em = EMOJI_TO_ICON[i][0];
            if (trimmed.indexOf(em) === 0) {
                const rest = trimmed.slice(em.length).replace(/^\uFE0F?\s*/, "");
                return { icon: EMOJI_TO_ICON[i][1], text: K.stripEmojis(rest) };
            }
        }
        return { icon: null, text: K.stripEmojis(str) };
    };

    K.icon = function (name, size) {
        const sz = size || 13;
        const paths = ICON_PATHS[name] || ICON_PATHS.spark;
        const span = document.createElement("span");
        span.className = "ui-svg-icon";
        span.setAttribute("aria-hidden", "true");
        span.innerHTML = '<svg width="' + sz + '" height="' + sz + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + paths + '</svg>';
        return span;
    };

    K.infoTip = function (text) {
        if (!text) return null;
        const cleanTip = K.stripEmojis(String(text));
        if (!cleanTip) return null;
        const tip = document.createElement("span");
        tip.className = "info-tip";
        tip.setAttribute("data-tip", cleanTip);
        tip.setAttribute("tabindex", "0");
        tip.setAttribute("role", "note");
        tip.setAttribute("aria-label", cleanTip);
        tip.textContent = "?";
        return tip;
    };

    K.advDrawer = function (title, children, open) {
        const cleanTitle = K.stripEmojis(title || "Advanced Settings");
        const sum = el("summary", { class: "adv-drawer-sum" },
            K.icon("settings", 12),
            el("span", { class: "adv-drawer-title", text: cleanTitle })
        );
        const body = el("div", { class: "adv-drawer-body" });
        if (Array.isArray(children)) {
            children.forEach(function (c) { append(body, c); });
        } else {
            append(body, children);
        }
        const det = el("details", { class: "adv-drawer" }, sum, body);
        if (open) det.open = true;
        return det;
    };

    // -------------------------------------------------------------- DOM helper
    function el(tag, props) {
        const e = document.createElement(tag);
        const p = props || {};
        const tagLower = String(tag || "").toLowerCase();
        for (const k in p) {
            const v = p[k];
            if (v === undefined || v === null || v === false) { continue; }
            if (k === "class") { e.className = v; }
            else if (k === "text") {
                if (typeof v === "string") {
                    if (tagLower === "option") {
                        e.textContent = K.stripEmojis(v);
                    } else {
                        const ex = K.extractLeadingEmoji(v);
                        if (ex.icon) {
                            e.appendChild(K.icon(ex.icon, 13));
                            if (ex.text) e.appendChild(document.createTextNode(ex.text));
                        } else {
                            e.textContent = ex.text;
                        }
                    }
                } else {
                    e.textContent = v;
                }
            }
            else if (k === "on") { for (const ev in v) { e.addEventListener(ev, v[ev]); } }
            else if (k === "dataset") { Object.assign(e.dataset, v); }
            else if (k === "value" || k === "checked" || k === "disabled" || k === "hidden") { e[k] = v; }
            else { e.setAttribute(k, v === true ? "" : v); }
        }
        for (let i = 2; i < arguments.length; i++) {
            append(e, arguments[i]);
        }
        return e;
    }
    function append(parent, c) {
        if (c === undefined || c === null || c === false) { return; }
        if (Array.isArray(c)) { c.forEach(function (x) { append(parent, x); }); return; }
        if (c && c.nodeType) { parent.appendChild(c); return; }
        if (c && c.el && c.el.nodeType) { parent.appendChild(c.el); return; }
        parent.appendChild(typeof c === "string" ? document.createTextNode(c) : c);
    }
    K.el = el;
    K.clear = function (node) { while (node.firstChild) { node.removeChild(node.firstChild); } return node; };

    let uid = 0;
    K.uid = function (prefix) { uid++; return (prefix || "id") + "-" + uid; };

    const round = (v, dec) => { const p = Math.pow(10, dec || 0); return Math.round(v * p) / p; };

    // -------------------------------------------------------------- number field
    // o: {value,min,max,step,dec,unit,label,hardMin,hardMax,width,onChange(v)}
    K.numberField = function (o) {
        const dec = o.dec || 0;
        const step = o.step || 1;
        const hardMin = (o.hardMin === undefined) ? -Infinity : o.hardMin;
        const hardMax = (o.hardMax === undefined) ? Infinity : o.hardMax;
        const input = el("input", {
            type: "text", inputmode: "decimal", class: "num", autocomplete: "off", spellcheck: "false",
            "aria-label": o.label || ""
        });
        if (o.width) { input.style.width = o.width + "px"; }
        const wrap = el("span", { class: "numfield" }, input, o.unit ? el("span", { class: "unit", text: o.unit }) : null);
        let value = 0;

        const fmt = (v) => (dec > 0 ? v.toFixed(dec) : String(Math.round(v)));
        const fit = (v) => round(Math.min(hardMax, Math.max(hardMin, v)), dec);

        function set(v, silent) {
            value = fit(v);
            input.value = fmt(value);
            input.classList.remove("invalid");
            if (!silent && o.onChange) { o.onChange(value); }
        }
        function commit() {
            const n = parseFloat(String(input.value).replace(",", "."));
            if (!isFinite(n)) {
                input.classList.add("invalid");
                setTimeout(function () { input.classList.remove("invalid"); input.value = fmt(value); }, 500);
                return;
            }
            const nv = fit(n);
            if (nv !== value) { set(nv); } else { input.value = fmt(value); input.classList.remove("invalid"); }
        }
        function nudge(dir, ev) {
            commit();
            const mult = ev.shiftKey ? 10 : (ev.altKey ? 0.1 : 1);
            set(value + dir * step * mult);
        }
        input.addEventListener("change", commit);
        input.addEventListener("focus", function () { input.select(); });
        input.addEventListener("keydown", function (e) {
            if (e.key === "Enter") { commit(); input.select(); }
            else if (e.key === "ArrowUp") { e.preventDefault(); nudge(1, e); }
            else if (e.key === "ArrowDown") { e.preventDefault(); nudge(-1, e); }
            else if (e.key === "Escape") { input.value = fmt(value); input.blur(); }
        });
        input.addEventListener("wheel", function (e) {
            if (document.activeElement !== input) { return; }
            e.preventDefault();
            nudge(e.deltaY < 0 ? 1 : -1, e);
        }, { passive: false });

        // drag horizontal pada elemen (mis. label) untuk mengubah nilai
        function scrub(handle) {
            handle.classList.add("scrub");
            let startX = 0, startV = 0, active = false;
            handle.addEventListener("pointerdown", function (e) {
                if (e.button !== 0) { return; }
                active = true; startX = e.clientX; startV = value;
                handle.setPointerCapture(e.pointerId);
                document.body.classList.add("scrubbing");
            });
            handle.addEventListener("pointermove", function (e) {
                if (!active) { return; }
                const mult = e.shiftKey ? 10 : (e.altKey ? 0.1 : 1);
                set(startV + Math.round((e.clientX - startX) / 3) * step * mult);
            });
            const end = function () { active = false; document.body.classList.remove("scrubbing"); };
            handle.addEventListener("pointerup", end);
            handle.addEventListener("pointercancel", end);
        }

        // drag horizontal langsung pada input angka (gaya After Effects)
        input.classList.add("scrub-num");
        let isScrubbingInput = false;
        let inputStartX = 0;
        let inputStartVal = 0;
        let inputMoved = false;

        input.addEventListener("pointerdown", function (e) {
            if (e.button !== 0) return;
            if (document.activeElement === input) return;
            isScrubbingInput = true;
            inputMoved = false;
            inputStartX = e.clientX;
            inputStartVal = value;
            input.setPointerCapture(e.pointerId);
        });

        input.addEventListener("pointermove", function (e) {
            if (!isScrubbingInput) return;
            const dist = Math.abs(e.clientX - inputStartX);
            if (dist > 2) {
                inputMoved = true;
                document.body.classList.add("scrubbing");
                const mult = e.shiftKey ? 10 : (e.altKey ? 0.1 : 1);
                set(inputStartVal + Math.round((e.clientX - inputStartX) / 3) * step * mult);
            }
        });

        const endInputScrub = function (e) {
            if (!isScrubbingInput) return;
            isScrubbingInput = false;
            document.body.classList.remove("scrubbing");
            try { input.releasePointerCapture(e.pointerId); } catch (_) {}
            if (!inputMoved) {
                input.focus();
                input.select();
            }
        };
        input.addEventListener("pointerup", endInputScrub);
        input.addEventListener("pointercancel", endInputScrub);

        if (o.unit) {
            const unitEl = wrap.querySelector(".unit");
            if (unitEl) { scrub(unitEl); }
        }

        set(o.value === undefined ? 0 : o.value, true);
        return {
            el: wrap, input: input, get: function () { return value; }, set: set, scrub: scrub,
            setDisabled: function (d) { input.disabled = !!d; wrap.classList.toggle("disabled", !!d); }
        };
    };

    // -------------------------------------------------------------- baris slider + angka
    // o: {label,tip,min,max,step,dec,value,unit,hardMin,hardMax,onChange} atau (label,min,max,val,step,unit,onChange)
    K.sliderRow = function (o, min, max, val, step, unit, onChange) {
        if (typeof o === "string") {
            o = { label: o, min: min, max: max, value: val, step: step, unit: unit, onChange: onChange };
        }
        o = o || {};
        const id = K.uid("sl");
        const range = el("input", {
            type: "range", class: "range", id: id, min: o.min, max: o.max, step: o.step || 1, "aria-label": o.label
        });
        function paint() {
            const lo = Number(o.min), hi = Number(o.max);
            const pct = Math.max(0, Math.min(100, (Number(range.value) - lo) / Math.max(1e-6, hi - lo) * 100));
            range.style.setProperty("--pct", pct + "%");
        }
        const nf = K.numberField({
            value: o.value, step: o.step, dec: o.dec, unit: o.unit, label: o.label,
            hardMin: o.hardMin, hardMax: o.hardMax,
            onChange: function (v) {
                range.value = Math.max(o.min, Math.min(o.max, v)); paint();
                if (o.onChange) { o.onChange(v); }
            }
        });
        range.addEventListener("input", function () { nf.set(parseFloat(range.value)); });
        const label = el("label", { class: "row-label", for: id, title: o.tip || "", text: o.label }, o.tip ? K.infoTip(o.tip) : null);
        nf.scrub(label);
        const row = el("div", { class: "row-slider" }, label, range, nf.el);
        range.value = Math.max(o.min, Math.min(o.max, nf.get())); paint();
        return {
            el: row, get: nf.get,
            set: function (v, silent) { nf.set(v, true); range.value = Math.max(o.min, Math.min(o.max, nf.get())); paint(); if (!silent && o.onChange) { o.onChange(nf.get()); } }
        };
    };
    K.slider = K.sliderRow;

    // -------------------------------------------------------------- baris toggle + slider + angka
    // o: {label,tip,on,value,unit,min,max,step,dec,hardMin,hardMax,onChange(on,val)}
    K.toggleRow = function (o) {
        const id = K.uid("tg");
        const chk = el("input", { type: "checkbox", class: "switch", id: id, "aria-label": o.label });
        const sMin = (o.min !== undefined) ? Number(o.min) : (o.hardMin !== undefined ? Math.max(-360, Number(o.hardMin)) : 0);
        const sMax = (o.max !== undefined) ? Number(o.max) : (o.hardMax !== undefined ? Math.min(300, Number(o.hardMax)) : 100);
        const range = el("input", {
            type: "range", class: "range", min: sMin, max: sMax, step: o.step || 1,
            "aria-label": o.label + " slider"
        });
        function paintRange() {
            const pct = Math.max(0, Math.min(100, (Number(range.value) - sMin) / Math.max(1e-6, sMax - sMin) * 100));
            range.style.setProperty("--pct", pct + "%");
        }
        const nf = K.numberField({
            value: o.value, step: o.step, dec: o.dec, unit: o.unit, label: o.label + " (nilai)",
            hardMin: o.hardMin, hardMax: o.hardMax,
            onChange: function (v) {
                range.value = Math.max(sMin, Math.min(sMax, v));
                paintRange();
                emit();
            }
        });
        range.addEventListener("input", function () {
            if (!chk.checked) {
                chk.checked = true;
                syncDisabled();
            }
            nf.set(parseFloat(range.value));
        });
        function syncDisabled() {
            const off = !chk.checked;
            nf.setDisabled(off);
            range.disabled = off;
            row.classList.toggle("is-off", off);
        }
        function emit() { if (o.onChange) { o.onChange(chk.checked, nf.get()); } }
        chk.addEventListener("change", function () { syncDisabled(); emit(); });
        const label = el("label", { class: "row-label", for: id, title: o.tip || "", text: o.label }, o.tip ? K.infoTip(o.tip) : null);
        nf.scrub(label);
        const row = el("div", { class: "row-toggle" }, chk, label, range, nf.el);
        chk.checked = !!o.on;
        range.value = Math.max(sMin, Math.min(sMax, nf.get()));
        paintRange();
        syncDisabled();
        return {
            el: row,
            get: function () { return { on: chk.checked, val: nf.get() }; },
            set: function (on, val) {
                chk.checked = !!on;
                nf.set(val, true);
                range.value = Math.max(sMin, Math.min(sMax, nf.get()));
                paintRange();
                syncDisabled();
            }
        };
    };

    // -------------------------------------------------------------- checkbox (switch + label)
    // o: {label,tip,checked,onChange} atau (label,checked,onChange)
    K.check = function (o, checkedArg, onChangeArg) {
        if (typeof o === "string") {
            o = { label: o, checked: checkedArg, onChange: onChangeArg };
        }
        o = o || {};
        const id = K.uid("ck");
        const chk = el("input", { type: "checkbox", class: "switch", id: id });
        chk.checked = !!o.checked;
        chk.addEventListener("change", function () { if (o.onChange) { o.onChange(chk.checked); } });
        const label = el("label", { for: id, title: o.tip || "", text: o.label }, o.tip ? K.infoTip(o.tip) : null);
        return {
            el: el("div", { class: "check" }, chk, label),
            get: function () { return chk.checked; },
            set: function (v) { chk.checked = !!v; },
            input: chk
        };
    };
    K.checkbox = K.check;
    K.toggle = K.check;

    // -------------------------------------------------------------- segmented (radio group)
    // o: {options:[{value,label,title}],value,label,onChange(v)} atau (optionsArray,value,onChange)
    K.segmented = function (o, valueArg, onChangeArg) {
        if (Array.isArray(o)) {
            o = { options: o, value: valueArg, onChange: onChangeArg };
        }
        o = o || {};
        const wrap = el("div", { class: "seg", role: "radiogroup", "aria-label": o.label || "" });
        const btns = [];
        let value = o.value;
        const opts = (o.options || []).map(function (opt) {
            return {
                value: (opt.value !== undefined) ? opt.value : opt.id,
                label: (opt.label !== undefined) ? opt.label : (opt.text || opt.value),
                title: opt.title || ""
            };
        });
        opts.forEach(function (opt, i) {
            const b = el("button", {
                type: "button", role: "radio", class: "seg-btn", title: opt.title || "", text: opt.label,
                on: {
                    click: function () { set(opt.value); },
                    keydown: function (e) {
                        let n = -1;
                        if (e.key === "ArrowRight" || e.key === "ArrowDown") { n = (i + 1) % btns.length; }
                        else if (e.key === "ArrowLeft" || e.key === "ArrowUp") { n = (i - 1 + btns.length) % btns.length; }
                        if (n >= 0) { e.preventDefault(); btns[n].focus(); set(opts[n].value); }
                    }
                }
            });
            btns.push(b); wrap.appendChild(b);
        });
        function paint() {
            btns.forEach(function (b, i) {
                const on = opts[i].value === value;
                b.setAttribute("aria-checked", on ? "true" : "false");
                b.tabIndex = on ? 0 : -1;
                b.classList.toggle("on", on);
            });
        }
        function set(v, silent) {
            value = v; paint();
            if (!silent && o.onChange) { o.onChange(v); }
        }
        paint();
        return { el: wrap, get: function () { return value; }, set: set };
    };

    // -------------------------------------------------------------- pad arah (4 toggle, boleh diagonal)
    // o: {value:{up,down,left,right}, onChange(dirs), mode:"intro"|"outro"}
    K.dirPad = function (o) {
        const dirs = { up: false, down: false, left: false, right: false };
        const defs = [
            [null], ["up", "\u2191", "Atas"], [null],
            ["left", "\u2190", "Kiri"], ["center"], ["right", "\u2192", "Kanan"],
            [null], ["down", "\u2193", "Bawah"], [null]
        ];
        const grid = el("div", { class: "dirpad", role: "group", "aria-label": "Arah" });
        const btns = {};
        let center = null;
        defs.forEach(function (d) {
            if (d[0] === null) { grid.appendChild(el("span", { class: "dirpad-gap" })); return; }
            if (d[0] === "center") { center = el("span", { class: "dirpad-center", "aria-hidden": "true" }); grid.appendChild(center); return; }
            const b = el("button", {
                type: "button", class: "dirpad-btn", text: d[1], title: d[2] + " (klik dua arah untuk diagonal)", "aria-pressed": "false",
                "aria-label": d[2],
                on: { click: function () { dirs[d[0]] = !dirs[d[0]]; paint(); if (o.onChange) { o.onChange(Object.assign({}, dirs)); } } }
            });
            btns[d[0]] = b; grid.appendChild(b);
        });
        const ARROW = { "-1,-1": "\u2196", "0,-1": "\u2191", "1,-1": "\u2197", "-1,0": "\u2190", "0,0": "\u2022", "1,0": "\u2192", "-1,1": "\u2199", "0,1": "\u2193", "1,1": "\u2198" };
        function paint() {
            for (const k in btns) { btns[k].setAttribute("aria-pressed", dirs[k] ? "true" : "false"); btns[k].classList.toggle("on", dirs[k]); }
            const x = (dirs.right ? 1 : 0) - (dirs.left ? 1 : 0), y = (dirs.down ? 1 : 0) - (dirs.up ? 1 : 0);
            center.textContent = ARROW[x + "," + y];
        }
        function set(v) { for (const k in dirs) { dirs[k] = !!(v && v[k]); } paint(); }
        set(o.value);
        return { el: grid, get: function () { return Object.assign({}, dirs); }, set: set };
    };

    // -------------------------------------------------------------- chip
    K.chip = function (o) {
        const b = el("button", {
            type: "button", class: "chip" + (o.class ? " " + o.class : ""), title: o.title || "",
            "aria-pressed": o.pressed ? "true" : "false",
            on: { click: o.onClick || null }
        });
        if (o.sub !== undefined) { b.appendChild(el("sub", { text: String(o.sub) })); }
        b.appendChild(document.createTextNode(o.text));
        return b;
    };

    // -------------------------------------------------------------- select
    // o: {options:[{value,label}],value,label,onChange(v)} atau (optionsArray,value,onChange)
    K.select = function (o, valueArg, onChangeArg) {
        if (Array.isArray(o)) {
            o = { options: o, value: valueArg, onChange: onChangeArg };
        }
        o = o || {};
        const s = el("select", { class: "select textinput", "aria-label": o.label || "" });
        function fill(options, val) {
            K.clear(s);
            (options || []).forEach(function (opt) {
                const optVal = (opt.value !== undefined) ? opt.value : opt.id;
                const optTxt = (opt.label !== undefined) ? opt.label : (opt.text || optVal);
                s.appendChild(el("option", { value: optVal, text: optTxt }));
            });
            if (val !== undefined) { s.value = val; }
        }
        fill(o.options, o.value);
        s.addEventListener("change", function () { if (o.onChange) { o.onChange(s.value); } });
        return { el: s, get: function () { return s.value; }, set: function (v) { s.value = v; }, fill: fill };
    };

    // -------------------------------------------------------------- warna
    K.colorField = function (o) {
        o = o || {};
        const color = el("input", {
            type: "color", class: "color",
            "aria-label": o.label || "Warna",
            title: o.title || "Pilih warna atau tempel kode warna (Ctrl+V)"
        });
        const hex = el("input", {
            type: "text", class: "num hex textinput",
            maxlength: "24", spellcheck: "false",
            placeholder: "#ffffff",
            "aria-label": (o.label || "Warna") + " (hex / rgb)",
            title: "Tempel atau ketik kode warna hex (misal #38bdf8, 38bdf8) atau RGB rgb(56,189,248)"
        });
        let value = "#000000";

        function norm(v) {
            if (!v) return null;
            let s = String(v).trim().replace(/^['";\s]+|['";\s]+$/g, "");
            if (!s) return null;

            // Check rgb(r, g, b) or rgba(r, g, b, a) or comma-separated "r, g, b"
            const rgbMatch = s.match(/^rgba?\s*\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i) ||
                             s.match(/^(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})/);
            if (rgbMatch) {
                const r = Math.min(255, Math.max(0, parseInt(rgbMatch[1], 10)));
                const g = Math.min(255, Math.max(0, parseInt(rgbMatch[2], 10)));
                const b = Math.min(255, Math.max(0, parseInt(rgbMatch[3], 10)));
                const toHex = function (c) { return ("0" + c.toString(16)).slice(-2); };
                return "#" + toHex(r) + toHex(g) + toHex(b);
            }

            s = s.replace(/^0x/i, "");
            s = s.replace(/^#+/, "");
            if (/^[0-9a-fA-F]{3}$/.test(s)) {
                s = s[0] + s[0] + s[1] + s[1] + s[2] + s[2];
            } else if (/^[0-9a-fA-F]{4}$/.test(s)) {
                s = s[0] + s[0] + s[1] + s[1] + s[2] + s[2];
            } else if (/^[0-9a-fA-F]{8}$/.test(s)) {
                s = s.substring(0, 6);
            }

            if (/^[0-9a-fA-F]{6}$/.test(s)) {
                return "#" + s.toLowerCase();
            }
            return null;
        }

        function set(v, silent) {
            const n = norm(v);
            if (!n) {
                hex.classList.add("invalid");
                setTimeout(function () {
                    hex.classList.remove("invalid");
                    hex.value = value;
                }, 500);
                return;
            }
            value = n;
            color.value = n;
            hex.value = n;
            hex.classList.remove("invalid");
            if (!silent && o.onChange) { o.onChange(n); }
        }

        color.addEventListener("input", function () {
            set(color.value);
        });

        // Allow pasting directly onto the color box / container
        function handlePastedText(text) {
            if (!text) return;
            const n = norm(text);
            if (n) {
                set(n);
            }
        }

        color.addEventListener("paste", function (e) {
            e.preventDefault();
            const text = (e.clipboardData || window.clipboardData) ? (e.clipboardData || window.clipboardData).getData("text") : "";
            handlePastedText(text);
        });

        color.addEventListener("keydown", function (e) {
            if ((e.ctrlKey || e.metaKey) && (e.key === "v" || e.key === "V")) {
                if (navigator.clipboard && navigator.clipboard.readText) {
                    navigator.clipboard.readText().then(function (text) {
                        handlePastedText(text);
                    }).catch(function () {});
                }
            }
        });

        hex.addEventListener("input", function () {
            const n = norm(hex.value);
            if (n) {
                value = n;
                color.value = n;
                hex.classList.remove("invalid");
                if (o.onChange) { o.onChange(n); }
            }
        });

        hex.addEventListener("paste", function (e) {
            const clipText = (e.clipboardData || window.clipboardData) ? (e.clipboardData || window.clipboardData).getData("text") : "";
            if (clipText) {
                const n = norm(clipText);
                if (n) {
                    e.preventDefault();
                    set(n);
                    return;
                }
            }
            setTimeout(function () {
                const n = norm(hex.value);
                if (n) {
                    set(n);
                }
            }, 10);
        });

        hex.addEventListener("change", function () {
            const n = norm(hex.value);
            if (n) {
                set(n);
            } else {
                hex.classList.add("invalid");
                setTimeout(function () {
                    hex.classList.remove("invalid");
                    hex.value = value;
                }, 500);
            }
        });

        hex.addEventListener("focus", function () {
            hex.select();
        });

        set(o.value || "#000000", true);

        const wrap = el("span", {
            class: "colorfield" + (o.class ? (" " + o.class) : ""),
            style: o.style || "display:inline-flex;align-items:center;gap:4px;"
        }, color, hex);

        wrap.addEventListener("paste", function (e) {
            if (e.target === hex) return; // handled by hex listener
            const text = (e.clipboardData || window.clipboardData) ? (e.clipboardData || window.clipboardData).getData("text") : "";
            handlePastedText(text);
        });

        return {
            el: wrap,
            input: color,
            hexInput: hex,
            get: function () { return value; },
            set: set
        };
    };

    // -------------------------------------------------------------- baris form & kartu
    K.field = function (label, control, tip) {
        return el("div", { class: "frow" },
            el("span", { class: "row-label", title: tip || "", text: label }, tip ? K.infoTip(tip) : null),
            el("div", { class: "frow-ctl" }, control)
        );
    };

    // collapsible: <details>; selain itu <section>
    K.card = function (title, body, o) {
        const opt = o || {};
        let node;
        if (opt.collapsible) {
            node = el("details", { class: "card section" + (opt.class ? " " + opt.class : "") },
                el("summary", null,
                    el("span", { class: "card-title", text: title }, opt.tip ? K.infoTip(opt.tip) : null),
                    opt.hint ? el("span", { class: "card-hint", text: opt.hint }) : null
                ),
                el("div", { class: "card-body" }, body));
            if (opt.open) { node.open = true; }
        } else {
            node = el("section", { class: "card section" + (opt.class ? " " + opt.class : "") },
                el("h3", { class: "card-title", text: title }, opt.tip ? K.infoTip(opt.tip) : null),
                el("div", { class: "card-body" }, body));
        }
        return node;
    };

    K.btn = function (text, o) {
        const opt = o || {};
        const btnEl = el("button", {
            type: "button",
            class: "btn" + (opt.class ? " " + opt.class : "") + (opt.primary ? " primary" : "") + (opt.ghost ? " ghost" : "") + (opt.small ? " small" : "") + (opt.danger ? " danger" : ""),
            title: opt.title || "",
            on: { click: opt.onClick || null }
        });
        const ex = K.extractLeadingEmoji(String(text || ""));
        const iconName = opt.icon || ex.icon;
        if (iconName) {
            btnEl.appendChild(K.icon(iconName, 13));
        }
        if (ex.text) {
            btnEl.appendChild(document.createTextNode(ex.text));
        }
        return btnEl;
    };

    // K.iconBtn(iconName, label, opts) — tombol ringkas dengan ikon SVG monokrom 13px
    K.iconBtn = function (iconName, text, o) {
        const opt = Object.assign({}, o || {});
        opt.icon = iconName;
        const b = K.btn(text, opt);
        if (!K.stripEmojis(String(text || ""))) { b.classList.add("icon-only"); }
        return b;
    };

    // K.previewCollapseBtn(previewCard, onToggle) — tombol chevron lipat kanvas pratinjau
    K.previewCollapseBtn = function (cardEl, onToggle) {
        const btn = el("button", {
            type: "button",
            class: "btn small icon-only ghost btn-collapse-preview",
            title: "Lipat / Perluas Kanvas Pratinjau",
            "aria-label": "Toggle Preview Collapse"
        });
        btn.innerHTML = '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 12 15 18 9"/></svg>';
        btn.addEventListener("click", function (e) {
            e.stopPropagation();
            const isCol = cardEl.classList.toggle("preview-collapsed");
            btn.classList.toggle("collapsed", isCol);
            btn.title = isCol ? "Perluas Kanvas Pratinjau" : "Lipat Kanvas Pratinjau";
            if (onToggle) { onToggle(isCol); }
        });
        return btn;
    };

    // -------------------------------------------------------------- UI Scale Engine (Zoom tanpa merusak layout)
    // - Skala diterapkan via transform: scale() pada .app-shell yang berukuran (viewport / zoom),
    //   sehingga jendela panel After Effects TIDAK pernah berubah, hanya isi panel yang membesar/mengecil.
    // - Semua media query (px) ditulis ulang agar dievaluasi terhadap lebar EFEKTIF (jendela / zoom).
    // - Mode 2 kolom (preview kiri sticky) ditentukan oleh lebar nyata area kerja (#workspaceBody),
    //   bukan lebar jendela, jadi otomatis menyesuaikan sidebar, zoom, dan ukuran dock.
    const UIScale = (function () {
        const MIN_Z = 0.75, MAX_Z = 1.35;
        let zoom = 1;
        try {
            const saved = parseFloat(global.localStorage.getItem("santype_ui_zoom"));
            if (!isNaN(saved) && saved >= MIN_Z && saved <= MAX_Z) { zoom = Math.round(saved * 100) / 100; }
        } catch (_) {}
        global.__SANT_UI_ZOOM = zoom;

        const mediaRecords = [];
        let mediaCollected = false;

        function nodeRequire() {
            if (global.cep_node && typeof global.cep_node.require === "function") { return global.cep_node.require; }
            if (typeof global.require === "function") { return global.require; }
            return null;
        }

        // Fallback bila cssRules dari <link> file:// tidak bisa dibaca: salin isi CSS ke <style> inline.
        function inlineLinkSheet(link) {
            try {
                const req = nodeRequire();
                if (!req) { return null; }
                const fs = req("fs");
                const url = String(link.href || "").split("?")[0].split("#")[0];
                let p = decodeURIComponent(url.replace(/^file:\/\//, ""));
                if (/^\/[A-Za-z]:/.test(p)) { p = p.slice(1); }
                const style = document.createElement("style");
                style.setAttribute("data-inlined-from", url);
                style.textContent = fs.readFileSync(p, "utf8");
                link.parentNode.insertBefore(style, link.nextSibling);
                link.parentNode.removeChild(link);
                return style.sheet;
            } catch (_) { return null; }
        }

        function collectFromRules(rules) {
            if (!rules) { return; }
            for (let i = 0; i < rules.length; i++) {
                const r = rules[i];
                if (r && r.type === 4 && r.media) {
                    const txt = r.media.mediaText;
                    if (/\d(?:\.\d+)?px/.test(txt)) { mediaRecords.push({ media: r.media, original: txt }); }
                    collectFromRules(r.cssRules);
                }
            }
        }

        function collectMedia() {
            if (mediaCollected) { return; }
            mediaCollected = true;
            Array.prototype.slice.call(document.styleSheets).forEach(function (sheet) {
                let rules = null;
                try { rules = sheet.cssRules; } catch (_) { rules = null; }
                if (!rules && sheet.ownerNode && sheet.ownerNode.tagName === "LINK") {
                    const inl = inlineLinkSheet(sheet.ownerNode);
                    if (inl) { try { rules = inl.cssRules; } catch (_) { rules = null; } }
                }
                collectFromRules(rules);
            });
        }

        function applyMedia() {
            collectMedia();
            mediaRecords.forEach(function (rec) {
                const next = zoom === 1 ? rec.original : rec.original.replace(/(\d+(?:\.\d+)?)px/g, function (_, n) {
                    return (Math.round(parseFloat(n) * zoom * 100) / 100) + "px";
                });
                try { if (rec.media.mediaText !== next) { rec.media.mediaText = next; } } catch (_) {}
            });
        }

        // Effective container width/height in layout pixels (accounts for UI zoom & sidebar).
        function updateSplit() {
            const body = document.getElementById("workspaceBody");
            const shell = document.getElementById("appShell");
            const root = document.documentElement;
            const panelW = shell ? shell.clientWidth : (global.innerWidth / (zoom || 1));
            const bp = panelW < 540 ? "narrow" : (panelW < 760 ? "medium" : "expanded");
            if (root.getAttribute("data-bp") !== bp) {
                root.setAttribute("data-bp", bp);
            }
            if (!body) { return; }
            const w = body.clientWidth, h = body.clientHeight;
            // Trigger 2-column Preview-Left / Tools-Right split at expanded workspace width (>= 660px)
            // or wide-short docked panels (>= 540px && h <= 460px).
            const split = w >= 660 || (w >= 540 && h > 0 && h <= 460);
            const val = split ? "1" : "0";
            if (root.getAttribute("data-split") !== val) {
                root.setAttribute("data-split", val);
            }
        }

        // Apply saved split ratio (--split-left, default 55%) and bind optional drag divider
        function applySplitRatio(pct) {
            const clamped = Math.max(35, Math.min(68, Number(pct) || 55));
            document.documentElement.style.setProperty("--split-left", clamped.toFixed(1) + "%");
            document.documentElement.style.setProperty("--split-right", (100 - clamped).toFixed(1) + "%");
            try { global.localStorage.setItem("santype_split_ratio", String(clamped)); } catch (_) {}
            return clamped;
        }

        try {
            const savedRatio = global.localStorage.getItem("santype_split_ratio");
            if (savedRatio) { applySplitRatio(parseFloat(savedRatio)); }
            else { applySplitRatio(55); }
        } catch (_) { applySplitRatio(55); }

        let resizeQueued = false;
        function notifyResize() {
            // Picu ulang render canvas/preview yang mendengarkan event resize.
            setTimeout(function () {
                resizeQueued = true;
                try { global.dispatchEvent(new Event("resize")); } catch (_) {}
                resizeQueued = false;
            }, 30);
        }

        function set(z) {
            const nz = Math.max(MIN_Z, Math.min(MAX_Z, Math.round((Number(z) || 1) * 100) / 100));
            const changed = nz !== zoom;
            zoom = nz;
            global.__SANT_UI_ZOOM = zoom;
            const root = document.documentElement;
            root.style.setProperty("--app-zoom", String(zoom));
            root.setAttribute("data-ui-zoom", zoom === 1 ? "1" : "scaled");
            if (document.body && document.body.style.zoom) { document.body.style.zoom = ""; }
            applyMedia();
            updateSplit();
            try { global.localStorage.setItem("santype_ui_zoom", String(zoom)); } catch (_) {}
            if (changed) { notifyResize(); }
            return zoom;
        }

        function get() { return zoom; }

        // Rect elemen dalam piksel LAYOUT (bukan piksel visual yang sudah ter-scale).
        function rect(el) {
            const r = el.getBoundingClientRect();
            const z = zoom || 1;
            if (z === 1) { return r; }
            return { left: r.left / z, top: r.top / z, right: r.right / z, bottom: r.bottom / z, width: r.width / z, height: r.height / z, x: r.left / z, y: r.top / z };
        }

        // Rasio piksel canvas yang tetap tajam saat panel di-zoom.
        function canvasDpr(cap) {
            const base = global.devicePixelRatio || 1;
            const d = base * (zoom || 1);
            return cap ? Math.min(d, cap * (zoom || 1)) : d;
        }

        function attachSplitResizer(container) {
            if (!container || container.querySelector(".split-resizer")) { return; }
            const handle = document.createElement("div");
            handle.className = "split-resizer";
            handle.setAttribute("role", "separator");
            handle.setAttribute("aria-orientation", "vertical");
            handle.setAttribute("title", "Drag to resize Preview / Tools split (Double-click to reset 55/45)");
            let dragging = false;
            handle.addEventListener("mousedown", function (e) {
                if (e.button !== 0) { return; }
                e.preventDefault();
                dragging = true;
                handle.classList.add("dragging");
                document.body.classList.add("is-resizing-split");
            });
            handle.addEventListener("dblclick", function () {
                applySplitRatio(55);
                notifyResize();
            });
            global.addEventListener("mousemove", function (e) {
                if (!dragging) { return; }
                const r = rect(container);
                if (!r || r.width <= 0) { return; }
                const pct = ((e.clientX / (zoom || 1)) - r.left) / r.width * 100;
                applySplitRatio(pct);
            });
            global.addEventListener("mouseup", function () {
                if (!dragging) { return; }
                dragging = false;
                handle.classList.remove("dragging");
                document.body.classList.remove("is-resizing-split");
                notifyResize();
            });
            container.appendChild(handle);
        }

        function init() {
            set(zoom);
            global.addEventListener("resize", function () { if (!resizeQueued) { updateSplit(); } });
            const body = document.getElementById("workspaceBody");
            const shell = document.getElementById("appShell");
            if (typeof global.ResizeObserver === "function") {
                try {
                    const ro = new global.ResizeObserver(function () { updateSplit(); });
                    if (body) { ro.observe(body); }
                    if (shell && shell !== body) { ro.observe(shell); }
                } catch (_) {}
            }
            if (typeof global.requestAnimationFrame === "function") { global.requestAnimationFrame(updateSplit); }
            const mainSplit = document.getElementById("mainContent");
            if (mainSplit) { attachSplitResizer(mainSplit); }
        }

        if (document.readyState === "loading") { document.addEventListener("DOMContentLoaded", init); }
        else { init(); }

        // Attach Preview Zoom & Background Stage Toolbar to a studio preview card
        K.attachPreviewStageTools = function (pvCard, canvasWrap, canvas) {
            if (!pvCard || !canvasWrap || !canvas || pvCard.querySelector(".pv-stage-toolbar")) { return; }
            canvasWrap.classList.add("pv-viewport-wrap");
            canvasWrap.setAttribute("data-bg", "dark");

            const bar = document.createElement("div");
            bar.className = "pv-stage-toolbar";

            const zoomGrp = document.createElement("div");
            zoomGrp.className = "pv-zoom-group";
            const modes = [
                { id: "fit", label: "Fit" },
                { id: "0.5", label: "50%" },
                { id: "1", label: "100%" },
                { id: "1.5", label: "150%" }
            ];
            let currentZoom = "fit";
            function applyZoom(m) {
                currentZoom = m;
                Array.from(zoomGrp.children).forEach(function (b) {
                    b.classList.toggle("active", b.dataset.zm === m);
                });
                if (m === "fit") {
                    canvas.style.width = "100%";
                    canvas.style.maxWidth = "100%";
                    canvas.style.transform = "";
                } else {
                    const scale = parseFloat(m) || 1;
                    canvas.style.width = Math.round(scale * 100) + "%";
                    canvas.style.maxWidth = "none";
                }
            }
            modes.forEach(function (m) {
                const b = document.createElement("button");
                b.type = "button";
                b.className = "btn small ghost" + (m.id === "fit" ? " active" : "");
                b.dataset.zm = m.id;
                b.textContent = m.label;
                b.title = "Preview Zoom: " + m.label;
                b.addEventListener("click", function () { applyZoom(m.id); });
                zoomGrp.appendChild(b);
            });

            const bgGrp = document.createElement("div");
            bgGrp.className = "pv-zoom-group";
            [
                { id: "dark", label: "Dark" },
                { id: "light", label: "Light" },
                { id: "grid", label: "Grid" }
            ].forEach(function (bg) {
                const b = document.createElement("button");
                b.type = "button";
                b.className = "btn small ghost" + (bg.id === "dark" ? " active" : "");
                b.dataset.bg = bg.id;
                b.textContent = bg.label;
                b.title = "Stage Background: " + bg.label;
                b.addEventListener("click", function () {
                    Array.from(bgGrp.children).forEach(function (x) { x.classList.toggle("active", x.dataset.bg === bg.id); });
                    canvasWrap.setAttribute("data-bg", bg.id);
                    if (bg.id === "dark") { canvasWrap.style.background = "#090d16"; }
                    else if (bg.id === "light") { canvasWrap.style.background = "#e2e8f0"; }
                    else { canvasWrap.style.background = ""; }
                });
                bgGrp.appendChild(b);
            });

            bar.appendChild(zoomGrp);
            bar.appendChild(bgGrp);
            const head = pvCard.querySelector(".card-head");
            if (head && head.nextSibling) {
                pvCard.insertBefore(bar, head.nextSibling);
            } else {
                pvCard.insertBefore(bar, canvasWrap);
            }
        };

        return { set: set, get: get, rect: rect, canvasDpr: canvasDpr, updateSplit: updateSplit, applySplitRatio: applySplitRatio, attachSplitResizer: attachSplitResizer };
    })();

    // =========================================================================
    //  Keyboard Support (Backspace & Ctrl/Cmd+Z/Y Undo/Redo inside CEP Panel)
    // =========================================================================
    const UndoManager = (function () {
        let globalUndoFn = null;
        let globalRedoFn = null;
        const fieldHistories = new WeakMap();
        let isApplyingFieldHistory = false;

        function isEditableTextField(el) {
            if (!el || el.disabled || el.readOnly) { return false; }
            const tag = (el.tagName || "").toUpperCase();
            if (tag === "TEXTAREA") { return true; }
            if (tag === "INPUT") {
                const t = (el.type || "text").toLowerCase();
                return t === "text" || t === "search" || t === "url" || t === "tel" || t === "email" || t === "password" || t === "number";
            }
            return !!el.isContentEditable;
        }

        function getFieldState(el) {
            let st = fieldHistories.get(el);
            if (!st) {
                const v = (el.value !== undefined) ? String(el.value) : "";
                st = {
                    undo: [{ value: v, start: el.selectionStart || 0, end: el.selectionEnd || 0 }],
                    redo: []
                };
                fieldHistories.set(el, st);
            }
            return st;
        }

        function recordFieldInput(el) {
            if (isApplyingFieldHistory || !isEditableTextField(el) || el.value === undefined) { return; }
            const st = getFieldState(el);
            const curVal = String(el.value);
            const top = st.undo[st.undo.length - 1];
            if (top && top.value === curVal) { return; }
            st.undo.push({
                value: curVal,
                start: el.selectionStart || 0,
                end: el.selectionEnd || 0
            });
            if (st.undo.length > 60) { st.undo.shift(); }
            st.redo.length = 0;
        }

        function applyFieldSnapshot(el, snap) {
            isApplyingFieldHistory = true;
            try {
                el.value = snap.value;
                if (typeof el.setSelectionRange === "function" && el.type !== "number") {
                    try { el.setSelectionRange(snap.start, snap.end); } catch (_) {}
                }
                el.dispatchEvent(new Event("input", { bubbles: true }));
                el.dispatchEvent(new Event("change", { bubbles: true }));
            } finally {
                isApplyingFieldHistory = false;
            }
        }

        function undoField(el) {
            if (!el || el.value === undefined) { return false; }
            const st = getFieldState(el);
            const before = el.value;
            let nativeChanged = false;
            try {
                if (typeof document.execCommand === "function") {
                    document.execCommand("undo");
                    nativeChanged = (el.value !== before);
                }
            } catch (_) {}
            if (nativeChanged) {
                recordFieldInput(el);
                return true;
            }
            if (st.undo.length > 1) {
                const cur = st.undo.pop();
                st.redo.push(cur);
                const prev = st.undo[st.undo.length - 1];
                applyFieldSnapshot(el, prev);
                return true;
            }
            return false;
        }

        function redoField(el) {
            if (!el || el.value === undefined) { return false; }
            const st = getFieldState(el);
            const before = el.value;
            let nativeChanged = false;
            try {
                if (typeof document.execCommand === "function") {
                    document.execCommand("redo");
                    nativeChanged = (el.value !== before);
                }
            } catch (_) {}
            if (nativeChanged) {
                recordFieldInput(el);
                return true;
            }
            if (st.redo.length > 0) {
                const next = st.redo.pop();
                st.undo.push(next);
                applyFieldSnapshot(el, next);
                return true;
            }
            return false;
        }

        function initListeners() {
            document.addEventListener("focusin", function (e) {
                if (isEditableTextField(e.target)) { getFieldState(e.target); }
            }, true);
            document.addEventListener("input", function (e) {
                if (isEditableTextField(e.target)) { recordFieldInput(e.target); }
            }, true);
            document.addEventListener("keydown", function (e) {
                const target = e.target;
                const key = (e.key || "").toLowerCase();
                const mod = !!(e.ctrlKey || e.metaKey);

                if (isEditableTextField(target)) {
                    // Ensure Backspace/Delete work cleanly inside inputs without leaking to host/global handlers
                    if (key === "backspace" || key === "delete") {
                        e.stopPropagation();
                        return;
                    }
                    if (mod && !e.altKey && key === "z" && !e.shiftKey) {
                        e.preventDefault();
                        e.stopPropagation();
                        undoField(target);
                        return;
                    }
                    if (mod && !e.altKey && ((key === "z" && e.shiftKey) || key === "y")) {
                        e.preventDefault();
                        e.stopPropagation();
                        redoField(target);
                        return;
                    }
                    return;
                }

                // Non-input focus: trigger plugin-level Undo / Redo on Ctrl/Cmd+Z and Ctrl/Cmd+Y
                if (mod && !e.altKey && key === "z" && !e.shiftKey) {
                    if (typeof globalUndoFn === "function" && globalUndoFn()) {
                        e.preventDefault();
                        e.stopPropagation();
                    }
                } else if (mod && !e.altKey && ((key === "z" && e.shiftKey) || key === "y")) {
                    if (typeof globalRedoFn === "function" && globalRedoFn()) {
                        e.preventDefault();
                        e.stopPropagation();
                    }
                }
            }, true);
        }

        if (document.readyState === "loading") { document.addEventListener("DOMContentLoaded", initListeners); }
        else { initListeners(); }

        return {
            setHandlers: function (onUndo, onRedo) {
                globalUndoFn = typeof onUndo === "function" ? onUndo : null;
                globalRedoFn = typeof onRedo === "function" ? onRedo : null;
            },
            undoField: undoField,
            redoField: redoField
        };
    })();

    K.UndoManager = UndoManager;
    K.UIScale = UIScale;
    global.SantypeUIScale = UIScale;

    global.TAKit = K;
})(window);
