/*
  motionToolsUI.js - Clean Tabbed UI for:
    - motion-fx: 3 focused tabs (16 Layer Transitions | Keyframe Easing | Wiggle & Expressions)
    - adv-anim sub-tabs: Word Rotate & Kinetic, Keyword Callouts, Randsomator & Style Looks
*/
(function (global) {
    "use strict";

    const TRANSITION_PRESETS = [
        { id: "blur_in", name: "Blur In", desc: "Zooms in from far, blurred to sharp" },
        { id: "rise_settle", name: "Rise & Settle", desc: "Swings up and lands in place" },
        { id: "flip_in", name: "Flip In", desc: "Turns over in 3D" },
        { id: "split_open", name: "Split Open", desc: "Opens from the middle" },
        { id: "slide_in", name: "Slide In", desc: "Enters from one side" },
        { id: "wipe", name: "Wipe", desc: "Reveals across, not through" },
        { id: "pulse", name: "Pulse", desc: "Grows a little and back" },
        { id: "hover_lift", name: "Hover Lift", desc: "A card rises with soft shadow" },
        { id: "punch", name: "Punch", desc: "Fast scale snap punch-in" },
        { id: "rotate_in", name: "Rotate In", desc: "Angled rotate & scale settle" },
        { id: "circle_reveal", name: "Circle Reveal", desc: "Radial wipe circular reveal" },
        { id: "glitch_in", name: "Glitch In", desc: "Stepped jitter & opacity snap" },
        { id: "swing_in", name: "Swing In", desc: "3D pendulum swing settle" },
        { id: "nudge", name: "Nudge", desc: "Quick directional emphasis nudge" },
        { id: "shake", name: "Shake", desc: "Decaying horizontal shake" },
        { id: "float", name: "Float", desc: "Gentle continuous sine float" }
    ];

    function buildTransitionsTab(container, ctx) {
        const { K, L, runHostAction } = ctx;
        const trCard = K.el("div", { class: "tool-section-card" },
            K.el("h3", { class: "tool-section-title", text: L("16 Transisi Layer (Semua Tipe Layer)", "16 Layer Transitions (Any Layer Type)") }),
            K.el("p", { class: "hint-text", text: L("Terapkan ke Footage, Image, Shape, Solid, Text, atau Card dengan keyframe native AE.", "Apply to Footage, Images, Shapes, Solids, Text, or Cards with native AE keyframes.") })
        );

        let selectedPreset = "blur_in";
        const presetGrid = K.el("div", { class: "mt-preset-grid" });
        const presetCards = [];
        function renderPresetGrid() {
            presetCards.forEach(function (entry) { entry.el.classList.toggle("active", entry.id === selectedPreset); });
        }
        TRANSITION_PRESETS.forEach(function (p) {
            const item = K.el("button", { type: "button", class: "mt-preset-card" + (p.id === selectedPreset ? " active" : "") },
                K.el("div", { class: "mt-preset-name", text: p.name }),
                K.el("div", { class: "mt-preset-desc", text: p.desc })
            );
            item.addEventListener("click", function () { selectedPreset = p.id; renderPresetGrid(); });
            presetCards.push({ id: p.id, el: item });
            presetGrid.appendChild(item);
        });
        trCard.appendChild(presetGrid);

        const trOptGrid = K.el("div", { class: "mt-opt-grid" });
        const selMode = K.el("select", { class: "select" });
        [{ v: "in", l: "In Only" }, { v: "out", l: "Out Only" }, { v: "both", l: "In + Out" }].forEach(function (o) { selMode.appendChild(K.el("option", { value: o.v, text: o.l })); });
        const selDir = K.el("select", { class: "select" });
        [{ v: "left", l: "Left" }, { v: "right", l: "Right" }, { v: "top", l: "Top" }, { v: "bottom", l: "Bottom" }].forEach(function (o) { selDir.appendChild(K.el("option", { value: o.v, text: o.l })); });
        const nfDur = K.numberField({ value: 0.55, hardMin: 0.1, hardMax: 5.0, step: 0.05, unit: "s" });
        const nfStag = K.numberField({ value: 0.08, hardMin: 0, hardMax: 3.0, step: 0.02, unit: "s" });
        const nfDist = K.numberField({ value: 180, hardMin: 10, hardMax: 2000, step: 10, unit: "px" });
        const nfBlur = K.numberField({ value: 45, hardMin: 0, hardMax: 250, step: 5, unit: "px" });
        trOptGrid.appendChild(K.field("Mode", selMode));
        trOptGrid.appendChild(K.field("Direction", selDir));
        trOptGrid.appendChild(K.field("Duration", nfDur.el));
        trOptGrid.appendChild(K.field("Stagger", nfStag.el));
        trOptGrid.appendChild(K.field("Distance", nfDist.el));
        trOptGrid.appendChild(K.field("Blur Amount", nfBlur.el));
        trCard.appendChild(trOptGrid);

        const chkLoopPulse = K.check({ label: L("Ulangi Pulse terus-menerus (loopOut)", "Loop Pulse continuously (loopOut)"), checked: false });
        trCard.appendChild(chkLoopPulse.el);

        const trActBar = K.el("div", { class: "tool-actions-bar" });
        const btnApplyTr = K.btn(L("Terapkan Transisi", "Apply Transition"), {
            primary: true,
            onClick: function () {
                runHostAction(btnApplyTr, "applyLayerTransition", {
                    preset: selectedPreset, mode: selMode.value, direction: selDir.value,
                    duration: Number(nfDur.get()), stagger: Number(nfStag.get()),
                    distance: Number(nfDist.get()), blurAmount: Number(nfBlur.get()), loopPulse: chkLoopPulse.get()
                }, L("Transisi berhasil diterapkan!", "Layer transition applied!"));
            }
        });
        const btnRemoveTr = K.btn(L("Hapus Transisi", "Remove"), {
            danger: true,
            onClick: function () { runHostAction(btnRemoveTr, "removeLayerTransition", {}, L("Transisi dihapus.", "Layer transition removed.")); }
        });
        trActBar.appendChild(btnApplyTr);
        trActBar.appendChild(btnRemoveTr);
        trCard.appendChild(trActBar);
        container.appendChild(trCard);
    }

    function buildEasingTab(container, ctx) {
        const { K, L, runHostAction } = ctx;
        const easeCard = K.el("div", { class: "tool-section-card" },
            K.el("h3", { class: "tool-section-title", text: L("Keyframe Easing (Keyframe Apa Saja)", "Keyframe Easing (Any Selected Keyframes)") }),
            K.el("p", { class: "hint-text", text: L("Pilih keyframe di Timeline AE lalu terapkan kurva easing tanpa expression.", "Select keyframes in AE Timeline and apply smooth curves with zero expressions.") })
        );
        const selEaseCurve = K.el("select", { class: "select" });
        [
            { v: "expo_out", l: "Expo Out (Snappy Decelerate)" },
            { v: "quint_out", l: "Quint Out (Ultra Smooth)" },
            { v: "ease_in_out", l: "Ease In-Out (Balanced)" },
            { v: "ease_in", l: "Ease In (Accelerate)" },
            { v: "back_out", l: "Back Out (Crisp)" },
            { v: "bounce_out", l: "Bounce Out" },
            { v: "linear", l: "Linear (Reset)" }
        ].forEach(function (c) { selEaseCurve.appendChild(K.el("option", { value: c.v, text: c.l })); });
        easeCard.appendChild(K.field(L("Kurva Easing", "Curve"), selEaseCurve));
        const easeBar = K.el("div", { class: "tool-actions-bar" });
        const btnApplyEase = K.btn(L("Terapkan ke Keyframe Terpilih", "Apply to Selected Keyframes"), {
            primary: true,
            onClick: function () { runHostAction(btnApplyEase, "applyKeyframeEasing", { curve: selEaseCurve.value }, L("Easing diterapkan!", "Easing applied!")); }
        });
        const btnBakeExpr = K.btn(L("Bake Expression -> Keyframes", "Bake Expressions -> Keyframes"), {
            onClick: function () { runHostAction(btnBakeExpr, "bakeExpressionsToKeyframes", {}, L("Expressions berhasil di-bake ke keyframes!", "Expressions baked to keyframes!")); }
        });
        easeBar.appendChild(btnApplyEase);
        easeBar.appendChild(btnBakeExpr);
        easeCard.appendChild(easeBar);
        container.appendChild(easeCard);
    }

    function buildExpressionsTab(container, ctx) {
        const { K, L, runHostAction } = ctx;
        const wigCard = K.el("div", { class: "tool-section-card" },
            K.el("h3", { class: "tool-section-title", text: L("Expressions Tanpa Kode (Wiggle, Loop Out, Bounce, Counter)", "No-Code Expressions (Wiggle, Loop Out, Bounce, Counter)") })
        );
        const wigGrid = K.el("div", { class: "mt-opt-grid" });
        const nfFreq = K.numberField({ value: 2.5, hardMin: 0.1, hardMax: 60, step: 0.5, unit: "Hz" });
        const nfAmp = K.numberField({ value: 18, hardMin: 0.1, hardMax: 2000, step: 1, unit: "" });
        const nfOct = K.numberField({ value: 1, hardMin: 1, hardMax: 8, step: 1, unit: "" });
        wigGrid.appendChild(K.field("Frequency", nfFreq.el));
        wigGrid.appendChild(K.field("Amplitude", nfAmp.el));
        wigGrid.appendChild(K.field("Octaves", nfOct.el));
        wigCard.appendChild(wigGrid);

        const wigPropsRow = K.el("div", { class: "mt-check-row" });
        const chkWPos = K.check({ label: "Position", checked: true });
        const chkWRot = K.check({ label: "Rotation", checked: false });
        const chkWSc = K.check({ label: "Scale", checked: false });
        const chkWOp = K.check({ label: "Opacity", checked: false });
        const chkWSel = K.check({ label: L("Hanya Properti Terpilih", "Selected Props Only"), checked: false });
        wigPropsRow.appendChild(chkWPos.el); wigPropsRow.appendChild(chkWRot.el); wigPropsRow.appendChild(chkWSc.el); wigPropsRow.appendChild(chkWOp.el); wigPropsRow.appendChild(chkWSel.el);
        wigCard.appendChild(wigPropsRow);

        const wigActBar = K.el("div", { class: "tool-actions-bar" });
        const btnApplyWig = K.btn("Apply Wiggle", {
            primary: true,
            onClick: function () {
                const props = [];
                if (chkWPos.get()) props.push("ADBE Position");
                if (chkWRot.get()) props.push("ADBE Rotate Z");
                if (chkWSc.get()) props.push("ADBE Scale");
                if (chkWOp.get()) props.push("ADBE Opacity");
                runHostAction(btnApplyWig, "applyWiggle", { freq: Number(nfFreq.get()), amp: Number(nfAmp.get()), octaves: Number(nfOct.get()), properties: props, selectedPropsOnly: chkWSel.get() }, "Wiggle applied!");
            }
        });
        const btnLoopCycle = K.btn("Loop Out (Cycle)", { onClick: function () { runHostAction(btnLoopCycle, "applyExpressionPreset", { type: "loop_out", loopMode: "cycle" }, "Loop Out applied!"); } });
        const btnBounceExpr = K.btn("Bounce Expression", { onClick: function () { runHostAction(btnBounceExpr, "applyExpressionPreset", { type: "bounce", amp: 0.08, freq: 2.5, decay: 4.0 }, "Bounce applied!"); } });
        const btnRemoveWig = K.btn("Remove Wiggle", { danger: true, onClick: function () { runHostAction(btnRemoveWig, "removeWiggle", {}, "Wiggle removed."); } });
        wigActBar.appendChild(btnApplyWig); wigActBar.appendChild(btnLoopCycle); wigActBar.appendChild(btnBounceExpr); wigActBar.appendChild(btnRemoveWig);
        wigCard.appendChild(wigActBar);

        const cntGrid = K.el("div", { class: "mt-opt-grid", style: "margin-top:8px;padding-top:8px;border-top:1px solid var(--border);" });
        const nfCntStart = K.numberField({ value: 0, hardMin: -9999999, hardMax: 9999999, step: 1, unit: "" });
        const nfCntEnd = K.numberField({ value: 1250, hardMin: -9999999, hardMax: 9999999, step: 10, unit: "" });
        const nfCntDur = K.numberField({ value: 2.0, hardMin: 0.2, hardMax: 30, step: 0.1, unit: "s" });
        const inpCntPref = K.el("input", { type: "text", class: "textinput", value: "$", placeholder: "$ / +" });
        const inpCntSuff = K.el("input", { type: "text", class: "textinput", value: "", placeholder: "% / + / views" });
        cntGrid.appendChild(K.field("Counter Start", nfCntStart.el));
        cntGrid.appendChild(K.field("Counter End", nfCntEnd.el));
        cntGrid.appendChild(K.field("Duration", nfCntDur.el));
        cntGrid.appendChild(K.field("Prefix", inpCntPref));
        cntGrid.appendChild(K.field("Suffix", inpCntSuff));
        wigCard.appendChild(cntGrid);
        const chkCompactK = K.check({ label: L("Format Ringkas (1.2K / 3.4M)", "Compact Format (1.2K / 3.4M)"), checked: false });
        wigCard.appendChild(chkCompactK.el);
        const btnApplyCnt = K.btn(L("Buat / Terapkan Number Counter", "Create / Apply Number Counter"), {
            onClick: function () {
                runHostAction(btnApplyCnt, "applyExpressionPreset", {
                    type: "counter", numStart: Number(nfCntStart.get()), numEnd: Number(nfCntEnd.get()),
                    dur: Number(nfCntDur.get()), prefix: inpCntPref.value, suffix: inpCntSuff.value,
                    decimals: chkCompactK.get() ? 1 : 0, compactK: chkCompactK.get()
                }, L("Number Counter diterapkan!", "Number Counter applied!"));
            }
        });
        wigCard.appendChild(K.el("div", { class: "tool-actions-bar" }, btnApplyCnt));
        container.appendChild(wigCard);
    }

    function buildKineticTab(container, ctx) {
        const { K, L, toast, runHostAction } = ctx;
        const wrCard = K.el("div", { class: "tool-section-card" },
            K.el("h3", { class: "tool-section-title", text: L("Word Rotate & Kinetic Presets", "Word Rotate & Kinetic Presets (Mask Rise, Flip, Scramble, Stop Motion)") })
        );
        const inpPrefix = K.el("input", { type: "text", class: "textinput", value: "Make it ", placeholder: "Prefix..." });
        const inpWords = K.el("textarea", { class: "textarea", rows: "2", placeholder: "move, pop, land" });
        inpWords.value = "move\npop\nland";
        const inpSuffix = K.el("input", { type: "text", class: "textinput", value: "", placeholder: "Suffix..." });
        wrCard.appendChild(K.field("Prefix", inpPrefix));
        wrCard.appendChild(K.field("Rotating Words", inpWords));
        wrCard.appendChild(K.field("Suffix", inpSuffix));

        const wrGrid = K.el("div", { class: "mt-opt-grid" });
        const nfHold = K.numberField({ value: 1.1, hardMin: 0.2, hardMax: 10, step: 0.1, unit: "s" });
        const nfSwap = K.numberField({ value: 0.35, hardMin: 0.1, hardMax: 2, step: 0.05, unit: "s" });
        const nfWrDist = K.numberField({ value: 48, hardMin: 10, hardMax: 400, step: 4, unit: "px" });
        const nfWrFont = K.numberField({ value: 72, hardMin: 12, hardMax: 300, step: 2, unit: "px" });
        const selWrDir = K.el("select", { class: "select" });
        selWrDir.appendChild(K.el("option", { value: "up", text: "Slide Up" }));
        selWrDir.appendChild(K.el("option", { value: "down", text: "Slide Down" }));
        wrGrid.appendChild(K.field("Hold", nfHold.el));
        wrGrid.appendChild(K.field("Swap", nfSwap.el));
        wrGrid.appendChild(K.field("Slide Distance", nfWrDist.el));
        wrGrid.appendChild(K.field("Font Size", nfWrFont.el));
        wrGrid.appendChild(K.field("Direction", selWrDir));
        wrCard.appendChild(wrGrid);

        const wrActBar = K.el("div", { class: "tool-actions-bar" });
        const btnCreateWr = K.btn(L("Buat Layer Word Rotate", "Create Word Rotate Layer"), {
            primary: true,
            onClick: function () {
                const words = String(inpWords.value || "").split(/[\r\n,]+/).map(function (s) { return s.trim(); }).filter(Boolean);
                if (words.length < 2) { toast.warn("Enter at least 2 rotating words."); return; }
                runHostAction(btnCreateWr, "createWordRotate", {
                    prefix: inpPrefix.value, suffix: inpSuffix.value, words: words,
                    holdSec: Number(nfHold.get()), transSec: Number(nfSwap.get()),
                    distance: Number(nfWrDist.get()), fontSize: Number(nfWrFont.get()), direction: selWrDir.value
                }, "Word Rotate layer created!");
            }
        });
        const selKinetic = K.el("select", { class: "select", style: "max-width:170px;" });
        [{ v: "mask_rise", l: "Mask Rise" }, { v: "flip_3d", l: "3D Flip" }, { v: "scramble", l: "Scramble Decode" }, { v: "stop_motion", l: "Stop Motion (8 fps)" }].forEach(function (kp) { selKinetic.appendChild(K.el("option", { value: kp.v, text: kp.l })); });
        const btnApplyKin = K.btn(L("Terapkan Kinetic", "Apply Kinetic"), {
            onClick: function () { runHostAction(btnApplyKin, "applyKineticPreset", { preset: selKinetic.value, duration: 0.6, fps: 8 }, "Kinetic preset applied!"); }
        });
        wrActBar.appendChild(btnCreateWr);
        wrActBar.appendChild(selKinetic);
        wrActBar.appendChild(btnApplyKin);
        wrCard.appendChild(wrActBar);
        container.appendChild(wrCard);
    }

    function buildCalloutTab(container, ctx) {
        const { K, L, runHostAction } = ctx;
        const kwCard = K.el("div", { class: "tool-section-card" },
            K.el("h3", { class: "tool-section-title", text: L("Keyword Callout Shapes (Sorot Kata Otomatis)", "Keyword Callout Shapes") }),
            K.el("p", { class: "hint-text", text: L("Otomatis buat Shape Layer di belakang/bawah kata target (Marker Box, Brush Underline, Circle, Strike).", "Automatically create timed Shape Layers behind/around target words.") })
        );
        const kwGrid = K.el("div", { class: "mt-opt-grid" });
        const inpKw = K.el("input", { type: "text", class: "textinput", placeholder: L("Kata target...", "Target word...") });
        const selKwStyle = K.el("select", { class: "select" });
        [
            { v: "marker_box", l: "Marker Box" },
            { v: "rounded_box", l: "Rounded Box" },
            { v: "lower_half", l: "Lower Half Highlight" },
            { v: "brush_underline", l: "Brush Underline" },
            { v: "circle", l: "Pen Circle" },
            { v: "strike", l: "Strike-Through" }
        ].forEach(function (s) { selKwStyle.appendChild(K.el("option", { value: s.v, text: s.l })); });
        const inpKwCol = K.el("input", { type: "color", value: "#facc15", style: "width:48px;height:26px;" });
        kwGrid.appendChild(K.field(L("Kata Kunci", "Keyword"), inpKw));
        kwGrid.appendChild(K.field(L("Gaya Callout", "Style"), selKwStyle));
        kwGrid.appendChild(K.field(L("Warna", "Color"), inpKwCol));
        kwCard.appendChild(kwGrid);
        const btnApplyKw = K.btn(L("Buat Callout Shape", "Create Callout Shape"), {
            primary: true,
            onClick: function () {
                runHostAction(btnApplyKw, "applyKeywordCallout", { keyword: inpKw.value, style: selKwStyle.value, color: inpKwCol.value }, L("Callout Shape dibuat!", "Callout Shape created!"));
            }
        });
        kwCard.appendChild(K.el("div", { class: "tool-actions-bar" }, btnApplyKw));
        container.appendChild(kwCard);
    }

    function buildRansomStyleTab(container, ctx) {
        const { K, L, runHostAction } = ctx;
        const rnCard = K.el("div", { class: "tool-section-card" },
            K.el("h3", { class: "tool-section-title", text: L("Randsomator & Style Looks", "Randsomator & Style Looks") }),
            K.el("p", { class: "hint-text", text: L("Acak font sistem, rotasi, dan potongan kertas per huruf lewat 1 Seed Slider, atau terapkan Style Look.", "Randomize system fonts, rotation, and paper cutouts per letter via 1 Seed Slider, or apply Style Looks.") })
        );
        const inpRnText = K.el("input", { type: "text", class: "textinput", value: "RANSOM NOTE" });
        const nfRnSeed = K.numberField({ value: 7, hardMin: 1, hardMax: 999, step: 1, unit: "" });
        const nfRnSize = K.numberField({ value: 72, hardMin: 18, hardMax: 240, step: 2, unit: "px" });
        const chkRnBox = K.check({ label: L("Sertakan Kotak Cutout Warna", "Include Color Cutout Boxes"), checked: true });
        const rnGrid = K.el("div", { class: "mt-opt-grid" });
        rnGrid.appendChild(K.field("Text", inpRnText));
        rnGrid.appendChild(K.field("Seed", nfRnSeed.el));
        rnGrid.appendChild(K.field("Font Size", nfRnSize.el));
        rnCard.appendChild(rnGrid);
        rnCard.appendChild(chkRnBox.el);

        const styleGrid = K.el("div", { class: "mt-opt-grid", style: "margin-top:8px;padding-top:8px;border-top:1px solid var(--border);" });
        const selLook = K.el("select", { class: "select" });
        [{ v: "gradient", l: "2-Color Gradient" }, { v: "shine_sweep", l: "Shine Sweep" }, { v: "glow_flash", l: "Glow Flash" }, { v: "roughen_edges", l: "Roughen Edges" }].forEach(function (lk) { selLook.appendChild(K.el("option", { value: lk.v, text: lk.l })); });
        const inpLkC1 = K.el("input", { type: "color", value: "#38bdf8", style: "width:44px;height:26px;" });
        const inpLkC2 = K.el("input", { type: "color", value: "#a855f7", style: "width:44px;height:26px;" });
        styleGrid.appendChild(K.field("Style Look", selLook));
        styleGrid.appendChild(K.field("Color 1", inpLkC1));
        styleGrid.appendChild(K.field("Color 2", inpLkC2));
        rnCard.appendChild(styleGrid);

        const rnBar = K.el("div", { class: "tool-actions-bar" });
        const btnCreateRn = K.btn(L("Buat Ransom Note", "Generate Ransom Note"), {
            primary: true,
            onClick: function () { runHostAction(btnCreateRn, "createRansomNote", { text: inpRnText.value, seed: Number(nfRnSeed.get()), fontSize: Number(nfRnSize.get()), bgCutout: chkRnBox.get() }, L("Ransom Note dibuat!", "Ransom Note generated!")); }
        });
        const btnApplyLook = K.btn(L("Terapkan Style Look", "Apply Style Look"), {
            onClick: function () { runHostAction(btnApplyLook, "applyStyleLook", { look: selLook.value, color1: inpLkC1.value, color2: inpLkC2.value }, L("Style Look diterapkan!", "Style Look applied!")); }
        });
        rnBar.appendChild(btnCreateRn);
        rnBar.appendChild(btnApplyLook);
        rnCard.appendChild(rnBar);
        container.appendChild(rnCard);
    }

    function renderTransitionPreview(canvas, opts, tSec) {
        if (!canvas) { return; }
        const c = canvas.getContext("2d");
        if (!c) { return; }
        const W = canvas.width, H = canvas.height;
        c.clearRect(0, 0, W, H);
        c.fillStyle = "#0b0f17";
        c.fillRect(0, 0, W, H);

        // Subtle grid
        c.strokeStyle = "rgba(148, 163, 184, 0.08)";
        c.lineWidth = 1;
        for (let gx = 40; gx < W; gx += 40) { c.beginPath(); c.moveTo(gx, 0); c.lineTo(gx, H); c.stroke(); }
        for (let gy = 40; gy < H; gy += 40) { c.beginPath(); c.moveTo(0, gy); c.lineTo(W, gy); c.stroke(); }

        const dur = Math.max(0.15, Number(opts.duration) || 0.55);
        const hold = 1.0;
        const cycle = dur + hold;
        const localT = (tSec % cycle);
        const u = Math.min(1, localT / dur);
        const easeOut = 1 - Math.pow(1 - u, 3);

        const p = opts.preset || "blur_in";
        const dir = opts.direction || "left";
        const dist = Math.min(140, Number(opts.distance) || 120);
        let x = W / 2, y = H / 2, sx = 1, sy = 1, rot = 0, op = 1, blurPx = 0, wipeFrac = 1, circleFrac = 1, shadowBlur = 0, shadowY = 0;

        if (p === "blur_in") {
            sx = sy = 1.35 - 0.35 * easeOut;
            op = easeOut;
            blurPx = Math.max(0, (1 - easeOut) * 14);
        } else if (p === "rise_settle") {
            const over = u < 0.7 ? (u / 0.7) * 1.08 : (1.08 - 0.08 * ((u - 0.7) / 0.3));
            y += (1 - over) * dist * 0.7;
            rot = (1 - easeOut) * -6;
            op = Math.min(1, u * 2);
        } else if (p === "flip_in") {
            sx = (dir === "top" || dir === "bottom") ? 1 : Math.max(0.05, Math.abs(Math.cos((1 - easeOut) * Math.PI * 0.5)));
            sy = (dir === "top" || dir === "bottom") ? Math.max(0.05, Math.abs(Math.cos((1 - easeOut) * Math.PI * 0.5))) : 1;
            op = Math.min(1, u * 2.2);
        } else if (p === "split_open") {
            sx = (dir === "top" || dir === "bottom") ? 1 : easeOut;
            sy = (dir === "top" || dir === "bottom") ? easeOut : 1;
            op = Math.min(1, u * 2.5);
        } else if (p === "slide_in") {
            const dx = dir === "left" ? -dist : (dir === "right" ? dist : 0);
            const dy = dir === "top" ? -dist * 0.7 : (dir === "bottom" ? dist * 0.7 : 0);
            x += (1 - easeOut) * dx;
            y += (1 - easeOut) * dy;
            op = Math.min(1, u * 1.5);
        } else if (p === "wipe") {
            wipeFrac = easeOut;
        } else if (p === "circle_reveal") {
            circleFrac = easeOut;
        } else if (p === "punch") {
            sx = sy = 1.48 - 0.48 * easeOut;
            op = Math.min(1, u * 3);
        } else if (p === "rotate_in") {
            rot = (1 - easeOut) * -26;
            sx = sy = 0.72 + 0.28 * easeOut;
            op = Math.min(1, u * 2);
        } else if (p === "glitch_in") {
            if (u < 0.85) {
                const st = Math.floor(u * 8);
                x += ((st % 2 === 0) ? 1 : -1) * 18 * (1 - u);
                op = (st % 2 === 0) ? 0.35 : 0.95;
            }
        } else if (p === "swing_in") {
            sy = Math.max(0.15, Math.cos((1 - easeOut) * 1.3) + Math.sin(u * Math.PI * 2) * 0.12 * (1 - u));
            op = Math.min(1, u * 2.5);
        } else if (p === "pulse") {
            const ph = Math.sin(u * Math.PI);
            sx = sy = 1 + 0.14 * ph;
        } else if (p === "nudge") {
            x += Math.sin(u * Math.PI) * 28;
        } else if (p === "shake") {
            x += Math.sin(u * Math.PI * 6) * 18 * (1 - u);
        } else if (p === "float") {
            y += Math.sin(tSec * 3.2) * 10;
        } else if (p === "hover_lift") {
            y -= easeOut * 14;
            sx = sy = 1 + 0.06 * easeOut;
            shadowBlur = 24 * easeOut;
            shadowY = 14 * easeOut;
        }

        c.save();
        c.globalAlpha = Math.max(0, Math.min(1, op));
        if (blurPx > 0.2) { c.filter = "blur(" + blurPx.toFixed(1) + "px)"; }
        if (wipeFrac < 1) {
            c.beginPath();
            c.rect(0, 0, W * wipeFrac, H);
            c.clip();
        }
        if (circleFrac < 1) {
            c.beginPath();
            c.arc(W / 2, H / 2, Math.max(2, circleFrac * Math.hypot(W, H) * 0.5), 0, Math.PI * 2);
            c.clip();
        }
        c.translate(x, y);
        c.rotate((rot * Math.PI) / 180);
        c.scale(sx, sy);

        // Card + Text Preview Object
        c.shadowColor = "rgba(0, 0, 0, 0.55)";
        c.shadowBlur = shadowBlur || 10;
        c.shadowOffsetY = shadowY || 4;
        c.fillStyle = "#1e293b";
        c.strokeStyle = "#3b82f6";
        c.lineWidth = 2;
        c.beginPath();
        const rx = -125, ry = -42, rw = 250, rh = 84, rr = 12;
        c.moveTo(rx + rr, ry);
        c.lineTo(rx + rw - rr, ry);
        c.quadraticCurveTo(rx + rw, ry, rx + rw, ry + rr);
        c.lineTo(rx + rw, ry + rh - rr);
        c.quadraticCurveTo(rx + rw, ry + rh, rx + rw - rr, ry + rh);
        c.lineTo(rx + rr, ry + rh);
        c.quadraticCurveTo(rx, ry + rh, rx, ry + rh - rr);
        c.lineTo(rx, ry + rr);
        c.quadraticCurveTo(rx, ry, rx + rr, ry);
        c.closePath();
        c.fill();
        c.stroke();

        c.shadowColor = "transparent";
        c.fillStyle = "#f8fafc";
        c.font = "700 26px 'Segoe UI', sans-serif";
        c.textAlign = "center";
        c.textBaseline = "middle";
        c.fillText("HELLO", 0, -4);
        c.fillStyle = "#94a3b8";
        c.font = "600 11px monospace";
        c.fillText(p.toUpperCase(), 0, 22);
        c.restore();
    }

    global.SANT_MotionToolsUI = {
        buildKineticTab: buildKineticTab,
        buildCalloutTab: buildCalloutTab,
        buildRansomStyleTab: buildRansomStyleTab,
        build: function (mount, ctx) {
            const { K, L } = ctx;
            K.clear(mount);
            const split = K.el("div", { class: "tool-split-layout" });

            // Left Sticky Preview Column
            const leftCol = K.el("div", { class: "tool-preview-column" });
            const pvCard = K.el("div", { class: "card compact tool-preview-sticky" });
            pvCard.appendChild(K.el("div", { class: "card-head" },
                K.el("h3", { class: "card-title", text: L("Pratinjau Transisi", "Transition Live Preview") }),
                K.el("span", { class: "badge", text: "Any Layer" })
            ));
            const canvasWrap = K.el("div", { class: "pv-viewport-wrap" });
            const canvas = K.el("canvas", { width: "640", height: "360", style: "width:100%;height:auto;display:block;" });
            canvasWrap.appendChild(canvas);
            pvCard.appendChild(canvasWrap);
            if (typeof K.attachPreviewStageTools === "function") { K.attachPreviewStageTools(pvCard, canvasWrap, canvas); }

            let isPlaying = true;
            let playT = 0;
            let rafId = null;
            let lastNow = performance.now();
            const pvBar = K.el("div", { class: "pv-controls", style: "margin-top:8px;" });
            const btnPlay = K.btn("Pause", { small: true, primary: true });
            const btnReplay = K.btn("Restart", { small: true, ghost: true });
            pvBar.appendChild(btnPlay);
            pvBar.appendChild(btnReplay);
            pvCard.appendChild(pvBar);
            leftCol.appendChild(pvCard);
            split.appendChild(leftCol);

            // Right Controls Column
            const rightCol = K.el("div", { class: "tool-controls-column" });
            let activeTab = "transitions";
            const tabContent = K.el("div");
            const tabSeg = K.segmented({
                options: [
                    { value: "transitions", label: L("16 Transisi Layer", "16 Layer Transitions") },
                    { value: "easing", label: L("Keyframe Easing & Bake", "Easing & Bake") },
                    { value: "expressions", label: L("Wiggle & Expressions", "Wiggle & Expressions") }
                ],
                value: activeTab,
                onChange: function (v) {
                    activeTab = v;
                    renderTab();
                }
            });

            function getCurrentPreviewOpts() {
                const activeBtn = tabContent.querySelector(".mt-preset-card.active .mt-preset-name");
                const pName = activeBtn ? activeBtn.textContent.toLowerCase().replace(/ & /g, "_").replace(/\s+/g, "_") : "blur_in";
                return { preset: pName, duration: 0.65, direction: "left", distance: 120 };
            }

            function tick(now) {
                rafId = null;
                if (!isPlaying || document.hidden || mount.hidden) { return; }
                const dt = Math.min(0.1, Math.max(0, (now - lastNow) / 1000));
                lastNow = now;
                playT += dt;
                renderTransitionPreview(canvas, getCurrentPreviewOpts(), playT);
                rafId = requestAnimationFrame(tick);
            }
            function syncLoop() {
                if (isPlaying && !document.hidden && !mount.hidden) {
                    if (!rafId) { lastNow = performance.now(); rafId = requestAnimationFrame(tick); }
                } else {
                    if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
                    renderTransitionPreview(canvas, getCurrentPreviewOpts(), playT);
                }
            }
            btnPlay.addEventListener("click", function () {
                isPlaying = !isPlaying;
                btnPlay.textContent = isPlaying ? "Pause" : "Play";
                syncLoop();
            });
            btnReplay.addEventListener("click", function () {
                playT = 0;
                renderTransitionPreview(canvas, getCurrentPreviewOpts(), 0);
            });
            tabContent.addEventListener("click", function () {
                setTimeout(function () { playT = 0; renderTransitionPreview(canvas, getCurrentPreviewOpts(), 0); }, 0);
            });

            function renderTab() {
                K.clear(tabContent);
                if (activeTab === "transitions") { buildTransitionsTab(tabContent, ctx); }
                else if (activeTab === "easing") { buildEasingTab(tabContent, ctx); }
                else { buildExpressionsTab(tabContent, ctx); }
                renderTransitionPreview(canvas, getCurrentPreviewOpts(), playT);
            }

            rightCol.appendChild(K.el("div", { class: "tool-section-card", style: "padding:8px 10px;" }, tabSeg.el));
            rightCol.appendChild(tabContent);
            split.appendChild(rightCol);
            if (K.UIScale && typeof K.UIScale.attachSplitResizer === "function") { K.UIScale.attachSplitResizer(split); }
            renderTab();
            syncLoop();
            mount.appendChild(split);
        }
    };
})(window);
