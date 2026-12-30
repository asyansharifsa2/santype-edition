/*
  studioBuilders.js - Lazy-initialized UI builders for Studios 1-3:
    1. Text Selection & Typing Studio
    2. Chat Bubble Animator
    3. Extrusion FX Studio
  Extracted from app.js to reduce main bundle size and parse overhead.
*/
(function (global) {
    "use strict";
    global.SANT_StudioBuilders = {
        init: function (ctx) {
            const { K, C, L, store, toast, bridge, makeCollapsibleCard, copyText, state } = ctx;
        function createStudioLoop(mount, isPlayingFn, renderFrameFn) {
            let rafId = null;
            let lastT = performance.now();
            let visible = true;
            let scheduledOnce = false;

            function renderOnce(dt) {
                try { renderFrameFn(dt || 0); } catch (_) {}
            }

            function tick(now) {
                rafId = null;
                if (!visible || document.hidden || !isPlayingFn()) {
                    return;
                }
                const dt = Math.min(0.1, Math.max(0, (now - lastT) / 1000));
                lastT = now;
                renderOnce(dt);
                if (visible && !document.hidden && isPlayingFn()) {
                    rafId = requestAnimationFrame(tick);
                }
            }

            function sync() {
                if (visible && !document.hidden && isPlayingFn()) {
                    if (!rafId) {
                        lastT = performance.now();
                        rafId = requestAnimationFrame(tick);
                    }
                } else {
                    if (rafId) {
                        cancelAnimationFrame(rafId);
                        rafId = null;
                    }
                    renderOnce(0);
                }
            }

            function scheduleRenderOnce() {
                if (isPlayingFn() || scheduledOnce) { return; }
                scheduledOnce = true;
                requestAnimationFrame(function () {
                    scheduledOnce = false;
                    renderOnce(0);
                });
            }

            if (mount) {
                mount.addEventListener("input", scheduleRenderOnce);
                mount.addEventListener("change", scheduleRenderOnce);
                mount.addEventListener("click", function () { setTimeout(sync, 0); });
            }
            document.addEventListener("visibilitychange", sync);

            sync();
            return {
                sync: sync,
                renderOnce: renderOnce,
                onShow: function () { visible = true; sync(); },
                onHide: function () {
                    visible = false;
                    if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
                }
            };
        }

        // =========================================================================
        // STUDIO 1: TEXT SELECTION & TYPING STUDIO V2 UI BUILDER
        // =========================================================================
        let typingStudioRefs = null;

        function buildTextTypingStudio(mount) {
            K.clear(mount);
            const TE = window.SANT_TypingEngine;
            const presets = TE ? TE.getPresets() : [];

            let activePresetId = store.get("typingActivePreset", "win11_select");
            let activePreset = Object.assign({}, (TE && TE.getPreset(activePresetId)) || (presets[0] || {}));
            let previewText = store.get("typingPreviewText", "Build Your Business");
            let isPlaying = true;
            let playTime = 0;
            let animReqId = null;
            let cachedAeGeometry = null;
            let lastInstanceId = store.get("typingLastInstanceId", "");
            let uiMode = store.get("typingUiMode", "advanced");
            let customPresetsMap = store.get("typingCustomPresets", {});
            const undoStack = [];
            const redoStack = [];

            const cfg = {
                inputMode: store.get("typingInputMode", "create_new"),
                animationMode: store.get("typingAnimMode", "selection_only"),
                recipeId: "none",
                boundaryMode: activePreset.boundaryMode || "single_end",
                selectionDirection: "l2r",
                selectionEasing: "ease_in_out",
                selectionMotionStyle: "smooth_sweep",
                timingLayout: "auto_sequential",
                fontSize: activePreset.fontSize || 48,
                caretWidth: activePreset.caretWidth || 2.5,
                highlightColor: activePreset.highlightColor || "#0067b8",
                highlightOpacity: activePreset.highlightOpacity !== undefined ? activePreset.highlightOpacity : 0.55,
                highlightRadius: activePreset.highlightRadius || 3,
                highlightStyle: "solid",
                cornerRule: "all",
                newlineBehavior: "trim",
                selectedTextColorEnabled: false,
                selectedTextColor: "#ffffff",
                startBoundaryColor: activePreset.caretColor || "#007aff",
                endBoundaryColor: activePreset.caretColor || "#007aff",
                blinkIdle: activePreset.blinkIdle !== false,
                handles: !!activePreset.handles,
                handleStyle: activePreset.handleStyle || "ios_lollipop",
                contextMenu: !!activePreset.contextMenu,
                menuStyle: activePreset.menuStyle || "ios_capsule",
                menuPosition: "above",
                pointerEnabled: false,
                pointerType: "none",
                magnifierEnabled: false,
                introPreset: "none",
                introTarget: "all",
                outroPreset: "none",
                outroTarget: "overlay_only",
                replacementText: "STUDIO",
                rangeMode: "all",
                rangeQuery: "",
                rangeOccurrence: "first",
                rangeStartIdx: 0,
                rangeEndIdx: previewText.length,
                timing: {
                    intro: { duration: 0.4, delay: 0 },
                    selection: { duration: 0.6, delay: 0 },
                    hold: { duration: 0.8, delay: 0 },
                    outro: { duration: 0.45, delay: 0 }
                },
                calibration: {
                    offsetX: 0,
                    offsetY: 0,
                    highlightPadding: 3,
                    boundaryHeight: 0,
                    baselineOffset: 0
                },
                debugOverlay: false,
                debug: {
                    showCaretStops: false,
                    showBaselines: false,
                    showInkBoxes: false,
                    showSafeMargins: false,
                    showTimingHud: false
                }
            };

            function snapshotCfg() {
                return JSON.parse(JSON.stringify(cfg));
            }
            function pushUndo() {
                undoStack.push(snapshotCfg());
                if (undoStack.length > 30) undoStack.shift();
                redoStack.length = 0;
            }

            function getEffectiveConfig() {
                return Object.assign({}, activePreset, cfg, {
                    previewText: previewText,
                    initialText: previewText,
                    caretColor: cfg.endBoundaryColor,
                    rangeSpec: {
                        mode: cfg.rangeMode,
                        query: cfg.rangeQuery,
                        occurrence: cfg.rangeOccurrence,
                        startIndex: cfg.rangeStartIdx,
                        endIndex: cfg.rangeEndIdx
                    }
                });
            }

            const container = K.el("div", { class: "tool-split-layout" });

            // LEFT COLUMN: Sticky Live Preview Canvas + Stage Bar
            const leftCol = K.el("div", { class: "tool-preview-column" });
            const pvCard = K.el("div", { class: "card compact tool-preview-sticky" });

            const geoBadge = K.el("div", { class: "badge", text: "UI Preview" });
            const pvHead = K.el("div", { class: "card-head", style: "display:flex;justify-content:space-between;align-items:center;" },
                K.el("h3", { class: "card-title", text: "Text Selection & Typing Preview" }),
                geoBadge
            );
            pvCard.appendChild(pvHead);

            const canvasWrap = K.el("div", { style: "position:relative;background:#090d16;border-radius:8px;overflow:hidden;border:1px solid var(--border);display:flex;justify-content:center;align-items:center;min-height:220px;cursor:text;" });
            const canvas = K.el("canvas", { width: "640", height: "300", style: "width:100%;height:auto;display:block;" });
            canvasWrap.appendChild(canvas);
            pvCard.appendChild(canvasWrap);
            if (typeof K.attachPreviewStageTools === "function") { K.attachPreviewStageTools(pvCard, canvasWrap, canvas); }
            if (K.UIScale && typeof K.UIScale.attachSplitResizer === "function") { K.UIScale.attachSplitResizer(container); }

            const stageBar = K.el("div", { style: "display:flex;gap:4px;margin-top:8px;flex-wrap:wrap;" });
            pvCard.appendChild(stageBar);

            function renderStageBar() {
                K.clear(stageBar);
                if (!TE) return;
                const st = TE.resolveAnimationStages(getEffectiveConfig());
                const list = [
                    { k: "intro", label: "Intro", col: "#8b5cf6" },
                    { k: "typing", label: "Type", col: "#38bdf8" },
                    { k: "selection", label: "Select", col: "#10b981" },
                    { k: "hold", label: "Hold", col: "#f59e0b" },
                    { k: "delete", label: "Del", col: "#ef4444" },
                    { k: "replace", label: "Replace", col: "#ec4899" },
                    { k: "outro", label: "Outro", col: "#64748b" }
                ];
                list.forEach(function (item) {
                    if (!st[item.k]) return;
                    stageBar.appendChild(K.el("span", {
                        style: "font-size:10px;font-weight:700;padding:2px 7px;border-radius:4px;background:" + item.col + "22;color:" + item.col + ";border:1px solid " + item.col + "55;",
                        text: item.label
                    }));
                });
            }

            const pvControls = K.el("div", { class: "pv-controls", style: "display:flex;align-items:center;gap:6px;margin-top:8px;flex-wrap:wrap;" });
            const btnPlay = K.btn(isPlaying ? "Pause" : "Play", { small: true, primary: true });
            btnPlay.addEventListener("click", function () {
                isPlaying = !isPlaying;
                btnPlay.textContent = isPlaying ? "Pause" : "Play";
            });
            const btnRestart = K.btn("Restart", { small: true, ghost: true });
            btnRestart.addEventListener("click", function () { playTime = 0; });
            const btnStepBack = K.btn("-1f", { small: true, ghost: true });
            btnStepBack.addEventListener("click", function () { isPlaying = false; btnPlay.textContent = "Play"; playTime = Math.max(0, playTime - 1 / 30); });
            const btnStepFwd = K.btn("+1f", { small: true, ghost: true });
            btnStepFwd.addEventListener("click", function () { isPlaying = false; btnPlay.textContent = "Play"; playTime += 1 / 30; });

            const pvScrubber = K.el("input", { type: "range", min: "0", max: "240", value: "0", style: "flex:1;min-width:90px;accent-color:#38bdf8;" });
            pvScrubber.addEventListener("input", function () {
                isPlaying = false;
                btnPlay.textContent = "Play";
                const eff = getEffectiveConfig();
                const sched = TE ? TE.buildStageSchedule(eff, TE.resolveAnimationStages(eff)) : { totalDuration: 2.0 };
                const maxD = Math.max(1.2, sched.totalDuration + 0.6);
                playTime = (Number(pvScrubber.value) / 240) * maxD;
            });

            pvControls.appendChild(btnPlay);
            pvControls.appendChild(btnRestart);
            pvControls.appendChild(btnStepBack);
            pvControls.appendChild(btnStepFwd);
            pvControls.appendChild(pvScrubber);
            pvCard.appendChild(pvControls);

            const debugBar = K.el("div", { style: "display:flex;gap:4px;margin-top:6px;flex-wrap:wrap;align-items:center;" });
            [
                { k: "showCaretStops", l: "Stops" },
                { k: "showBaselines", l: "Base" },
                { k: "showInkBoxes", l: "Ink" },
                { k: "showSafeMargins", l: "Safe" },
                { k: "showTimingHud", l: "HUD" }
            ].forEach(function (dItem) {
                const dBtn = K.btn(dItem.l, { small: true, ghost: true });
                dBtn.style.fontSize = "10px";
                dBtn.style.padding = "2px 6px";
                dBtn.addEventListener("click", function () {
                    cfg.debug[dItem.k] = !cfg.debug[dItem.k];
                    dBtn.style.borderColor = cfg.debug[dItem.k] ? "#38bdf8" : "";
                    dBtn.style.color = cfg.debug[dItem.k] ? "#38bdf8" : "";
                });
                debugBar.appendChild(dBtn);
            });
            const btnCalComp = K.btn("Cal Comp", { small: true, ghost: true });
            btnCalComp.style.fontSize = "10px";
            btnCalComp.style.marginLeft = "auto";
            btnCalComp.addEventListener("click", async function () {
                try {
                    await bridge.call("createTypingCalibrationComp", { sampleText: previewText, fontSize: cfg.fontSize });
                    toast("Calibration comp created in After Effects.", "ok");
                } catch (eCal) {
                    toast(eCal.message || "Failed to create calibration comp.", "err");
                }
            });
            debugBar.appendChild(btnCalComp);
            pvCard.appendChild(debugBar);

            leftCol.appendChild(pvCard);
            container.appendChild(leftCol);

            // RIGHT COLUMN: V2.5 Toolbar + Sections A - E
            const rightCol = K.el("div", { class: "tool-controls-column" });

            const topToolbar = K.el("div", { class: "card compact", style: "padding:10px;display:flex;flex-direction:column;gap:8px;" });
            const tbRow1 = K.el("div", { style: "display:flex;gap:6px;align-items:center;flex-wrap:wrap;" });
            const btnModeSimple = K.btn("Simple", { small: true, primary: uiMode === "simple", ghost: uiMode !== "simple" });
            const btnModeAdv = K.btn("Advanced", { small: true, primary: uiMode !== "simple", ghost: uiMode === "simple" });
            const inpSearchCfg = K.el("input", { type: "search", class: "textinput", placeholder: "Filter settings...", style: "flex:1;min-width:120px;height:28px;font-size:11px;" });
            const btnUndoCfg = K.btn("Undo", { small: true, ghost: true });
            const btnRedoCfg = K.btn("Redo", { small: true, ghost: true });
            tbRow1.appendChild(btnModeSimple);
            tbRow1.appendChild(btnModeAdv);
            tbRow1.appendChild(inpSearchCfg);
            tbRow1.appendChild(btnUndoCfg);
            tbRow1.appendChild(btnRedoCfg);

            const tbRow2 = K.el("div", { style: "display:flex;gap:6px;align-items:center;flex-wrap:wrap;" });
            const selRecipe = K.el("select", { class: "select", style: "flex:1;min-width:140px;height:28px;font-size:11px;" });
            const recipeMap = (TE && TE.SELECTION_RECIPES) || { none: { id: "none", name: "Preset Default" } };
            Object.keys(recipeMap).forEach(function (rk) {
                selRecipe.appendChild(K.el("option", { value: rk, text: "Recipe: " + recipeMap[rk].name }));
            });
            const btnSaveCustom = K.btn("Save Preset", { small: true, ghost: true });
            const btnExportPreset = K.btn("Export", { small: true, ghost: true });
            const btnImportPreset = K.btn("Import", { small: true, ghost: true });
            tbRow2.appendChild(selRecipe);
            tbRow2.appendChild(btnSaveCustom);
            tbRow2.appendChild(btnExportPreset);
            tbRow2.appendChild(btnImportPreset);
            topToolbar.appendChild(tbRow1);
            topToolbar.appendChild(tbRow2);
            rightCol.appendChild(topToolbar);

            // --- SECTION A: SOURCE & TARGET RANGE ---
            const secA = makeCollapsibleCard("Section A — Source & Target Range", "Section A — Source & Target Range", true);

            const inputModeRow = K.el("div", { style: "display:flex;flex-direction:column;gap:4px;" });
            inputModeRow.appendChild(K.el("label", { style: "font-size:11px;font-weight:700;color:var(--text-muted);", text: "Input Mode" }));
            const selInputMode = K.el("select", { class: "select" });
            [
                { v: "create_new", l: "Create New Editable Text Layer" },
                { v: "use_selected", l: "Use Selected Text Layer (Non-Destructive)" },
                { v: "overlay_only", l: "Overlay Only (Keep Existing Text Untouched)" }
            ].forEach(function (opt) {
                const oEl = K.el("option", { value: opt.v, text: opt.l });
                if (cfg.inputMode === opt.v) oEl.selected = true;
                selInputMode.appendChild(oEl);
            });
            inputModeRow.appendChild(selInputMode);
            secA.body.appendChild(inputModeRow);

            const btnReadLayer = K.btn("Read & Measure Selected AE Text Layer", { small: true });
            btnReadLayer.style.width = "100%";
            secA.body.appendChild(btnReadLayer);

            const txtGroup = K.el("div", { style: "display:flex;flex-direction:column;gap:4px;" });
            txtGroup.appendChild(K.el("label", { style: "font-size:11px;font-weight:700;color:var(--text-muted);", text: "Text Content" }));
            const inpText = K.el("textarea", {
                class: "textinput",
                rows: "2",
                style: "resize:vertical;font-family:inherit;min-height:48px;",
                text: previewText
            });
            txtGroup.appendChild(inpText);
            secA.body.appendChild(txtGroup);

            const rangeGrid = K.el("div", { style: "display:grid;grid-template-columns:1fr 1fr;gap:8px;" });
            const selRangeMode = K.el("select", { class: "select" });
            [
                { v: "all", l: "Select All" },
                { v: "word", l: "Target Word" },
                { v: "phrase", l: "Target Phrase" },
                { v: "indices", l: "Character Indices" }
            ].forEach(function (opt) {
                const oEl = K.el("option", { value: opt.v, text: opt.l });
                if (cfg.rangeMode === opt.v) oEl.selected = true;
                selRangeMode.appendChild(oEl);
            });
            const selOccurrence = K.el("select", { class: "select" });
            [
                { v: "first", l: "First Occurrence" },
                { v: "second", l: "Second Occurrence" },
                { v: "last", l: "Last Occurrence" }
            ].forEach(function (opt) {
                selOccurrence.appendChild(K.el("option", { value: opt.v, text: opt.l }));
            });
            rangeGrid.appendChild(K.field("Target Range", selRangeMode));
            rangeGrid.appendChild(K.field("Match", selOccurrence));
            secA.body.appendChild(rangeGrid);

            const inpRangeQuery = K.el("input", {
                type: "text",
                class: "textinput",
                placeholder: "Type target word or phrase (e.g. Business)",
                value: cfg.rangeQuery
            });
            const rangeQueryWrap = K.field("Target Word / Phrase", inpRangeQuery);
            rangeQueryWrap.style.display = (cfg.rangeMode === "word" || cfg.rangeMode === "phrase") ? "flex" : "none";
            secA.body.appendChild(rangeQueryWrap);

            const idxGrid = K.el("div", { style: "display:" + (cfg.rangeMode === "indices" ? "grid" : "none") + ";grid-template-columns:1fr 1fr;gap:8px;" });
            const nfStartIdx = K.numberField({ value: cfg.rangeStartIdx, hardMin: 0, hardMax: 500, step: 1, onChange: function (v) { cfg.rangeStartIdx = Number(v); updateMatchPreview(); playTime = 0; } });
            const nfEndIdx = K.numberField({ value: cfg.rangeEndIdx, hardMin: 0, hardMax: 500, step: 1, onChange: function (v) { cfg.rangeEndIdx = Number(v); updateMatchPreview(); playTime = 0; } });
            idxGrid.appendChild(K.field("Start Index", nfStartIdx.el));
            idxGrid.appendChild(K.field("End Index", nfEndIdx.el));
            secA.body.appendChild(idxGrid);

            const matchStatus = K.el("div", { class: "hint-text", style: "font-size:11px;color:#38bdf8;" });
            secA.body.appendChild(matchStatus);
            function updateMatchPreview() {
                if (!TE) return;
                const r = TE.resolveTextRange(previewText, {
                    mode: cfg.rangeMode,
                    query: cfg.rangeQuery,
                    occurrence: cfg.rangeOccurrence,
                    startIndex: cfg.rangeStartIdx,
                    endIndex: cfg.rangeEndIdx
                });
                matchStatus.textContent = r.warning ? ("Warning: " + r.warning) : ("Target [" + r.start + ".." + r.end + "]: \"" + r.matchedText + "\"");
            }
            updateMatchPreview();

            selInputMode.addEventListener("change", function () {
                cfg.inputMode = selInputMode.value;
                store.set("typingInputMode", cfg.inputMode);
            });
            inpText.addEventListener("input", function () {
                previewText = inpText.value;
                store.set("typingPreviewText", previewText);
                cachedAeGeometry = null;
                geoBadge.textContent = "UI Preview";
                updateMatchPreview();
                playTime = 0;
            });
            selRangeMode.addEventListener("change", function () {
                cfg.rangeMode = selRangeMode.value;
                rangeQueryWrap.style.display = (cfg.rangeMode === "word" || cfg.rangeMode === "phrase") ? "flex" : "none";
                idxGrid.style.display = (cfg.rangeMode === "indices") ? "grid" : "none";
                updateMatchPreview();
                playTime = 0;
            });
            selOccurrence.addEventListener("change", function () {
                cfg.rangeOccurrence = selOccurrence.value;
                updateMatchPreview();
                playTime = 0;
            });
            inpRangeQuery.addEventListener("input", function () {
                cfg.rangeQuery = inpRangeQuery.value;
                updateMatchPreview();
                playTime = 0;
            });

            async function refreshAeGeometry(quiet) {
                if (!window.bridge || !window.bridge.inCEP) {
                    if (!quiet) toast.warn("Connect to After Effects to measure live AE text geometry.");
                    return null;
                }
                try {
                    btnReadLayer.disabled = true;
                    btnReadLayer.textContent = "Measuring AE Layer Geometry...";
                    const res = await bridge.call("inspectTypingTextGeometry", {});
                    if (res && res.ok && res.layerInfo) {
                        previewText = res.layerInfo.text || previewText;
                        inpText.value = previewText;
                        cfg.fontSize = res.layerInfo.fontSize || cfg.fontSize;
                        cachedAeGeometry = res.aeGeometry;
                        geoBadge.textContent = res.aeGeometry && res.aeGeometry.validated ? "AE Validated" : "AE Heuristic";
                        updateMatchPreview();
                        if (!quiet) toast.success("Measured \"" + res.layerInfo.layerName + "\" (" + res.layerInfo.font + ", " + res.layerInfo.fontSize + "px)");
                        return res;
                    } else if (!quiet) {
                        toast.error((res && res.error) || "Select a Text Layer in After Effects.");
                    }
                } catch (err) {
                    if (!quiet) toast.error(String(err));
                } finally {
                    btnReadLayer.disabled = false;
                    btnReadLayer.textContent = "Read & Measure Selected AE Text Layer";
                }
                return null;
            }
            btnReadLayer.addEventListener("click", function () { refreshAeGeometry(false); });
            rightCol.appendChild(secA.card);

            // --- SECTION B: PLATFORM PRESET ---
            const secB = makeCollapsibleCard("Section B — Platform Preset", "Section B — Platform Preset", false);
            const selPreset = K.el("select", { class: "select" });
            presets.forEach(function (p) {
                const opt = K.el("option", { value: p.id, text: p.name + " (" + p.category + ")" });
                if (p.id === activePresetId) opt.selected = true;
                selPreset.appendChild(opt);
            });
            secB.body.appendChild(K.field("Preset", selPreset));
            const descText = K.el("p", { class: "hint-text", text: activePreset.desc || "" });
            secB.body.appendChild(descText);

            const btnRestorePreset = K.btn("Restore Preset Defaults", { small: true, ghost: true });
            secB.body.appendChild(btnRestorePreset);
            rightCol.appendChild(secB.card);

            // --- SECTION C: SELECTION & BOUNDARY MODES ---
            const secC = makeCollapsibleCard("Section C — Selection & Boundaries", "Section C — Selection & Boundaries", true);
            const selBoundaryMode = K.el("select", { class: "select" });
            Object.keys(TE ? TE.BOUNDARY_MODES : {}).forEach(function (k) {
                const oEl = K.el("option", { value: k, text: TE.BOUNDARY_MODES[k] });
                if (cfg.boundaryMode === k) oEl.selected = true;
                selBoundaryMode.appendChild(oEl);
            });
            secC.body.appendChild(K.field("Boundary Mode", selBoundaryMode));

            const selDirection = K.el("select", { class: "select" });
            Object.keys(TE ? TE.SELECTION_DIRECTIONS : {}).forEach(function (k) {
                const oEl = K.el("option", { value: k, text: TE.SELECTION_DIRECTIONS[k] });
                if (cfg.selectionDirection === k) oEl.selected = true;
                selDirection.appendChild(oEl);
            });
            secC.body.appendChild(K.field("Direction", selDirection));

            const selMotionStyle = K.el("select", { class: "select" });
            [
                { v: "smooth_sweep", l: "Smooth Sweep" },
                { v: "char_step", l: "Character Step" },
                { v: "word_step", l: "Word Step" },
                { v: "natural_drag", l: "Natural Drag" },
                { v: "dual_sweep", l: "Dual Sweep" }
            ].forEach(function (m) {
                selMotionStyle.appendChild(K.el("option", { value: m.v, text: m.l }));
            });
            secC.body.appendChild(K.field("Motion Style", selMotionStyle));

            const sizeRow = K.el("div", { style: "display:grid;grid-template-columns:1fr 1fr;gap:8px;" });
            const fSizeInput = K.numberField({
                value: cfg.fontSize, hardMin: 10, hardMax: 300, step: 1, unit: "px",
                onChange: function (v) { cfg.fontSize = Number(v); playTime = 0; }
            });
            const cWidthInput = K.numberField({
                value: cfg.caretWidth, hardMin: 0.5, hardMax: 30, step: 0.5, unit: "px",
                onChange: function (v) { cfg.caretWidth = Number(v); playTime = 0; }
            });
            sizeRow.appendChild(K.field("Font Size", fSizeInput.el));
            sizeRow.appendChild(K.field("Boundary Width", cWidthInput.el));
            secC.body.appendChild(sizeRow);

            const colorRow = K.el("div", { style: "display:grid;grid-template-columns:1fr 1fr;gap:8px;" });
            const hlColorInp = K.el("input", { type: "color", value: cfg.highlightColor, style: "width:100%;height:28px;border:none;background:none;cursor:pointer;" });
            const bdColorInp = K.el("input", { type: "color", value: cfg.endBoundaryColor, style: "width:100%;height:28px;border:none;background:none;cursor:pointer;" });
            hlColorInp.addEventListener("input", function () { cfg.highlightColor = hlColorInp.value; });
            bdColorInp.addEventListener("input", function () { cfg.startBoundaryColor = bdColorInp.value; cfg.endBoundaryColor = bdColorInp.value; });
            colorRow.appendChild(K.field("Highlight Color", hlColorInp));
            colorRow.appendChild(K.field("Boundary Color", bdColorInp));
            secC.body.appendChild(colorRow);

            const toggleRow = K.el("div", { style: "display:flex;gap:14px;flex-wrap:wrap;padding-top:4px;" });
            const chkHandles = K.check({ label: "Mobile Handles", checked: cfg.handles, onChange: function (v) { cfg.handles = !!v; } });
            const chkMenu = K.check({ label: "Context Menu", checked: cfg.contextMenu, onChange: function (v) { cfg.contextMenu = !!v; } });
            const chkBlink = K.check({ label: "Caret Blink", checked: cfg.blinkIdle, onChange: function (v) { cfg.blinkIdle = !!v; } });
            toggleRow.appendChild(chkHandles.el);
            toggleRow.appendChild(chkMenu.el);
            toggleRow.appendChild(chkBlink.el);
            secC.body.appendChild(toggleRow);

            selBoundaryMode.addEventListener("change", function () {
                cfg.boundaryMode = selBoundaryMode.value;
                if (cfg.boundaryMode === "mobile_handles") cfg.handles = true;
                else if (cfg.boundaryMode === "hidden") cfg.handles = false;
                playTime = 0;
            });
            selDirection.addEventListener("change", function () { cfg.selectionDirection = selDirection.value; playTime = 0; });
            selMotionStyle.addEventListener("change", function () { cfg.selectionMotionStyle = selMotionStyle.value; playTime = 0; });
            rightCol.appendChild(secC.card);

            // --- SECTION D: ANIMATION STAGES & TIMING ---
            const secD = makeCollapsibleCard("Section D — Animation Stages & Timing", "Section D — Animation Stages & Timing", true);
            const selAnimMode = K.el("select", { class: "select" });
            Object.keys(TE ? TE.ANIMATION_MODES : {}).forEach(function (k) {
                const oEl = K.el("option", { value: k, text: TE.ANIMATION_MODES[k] });
                if (cfg.animationMode === k) oEl.selected = true;
                selAnimMode.appendChild(oEl);
            });
            secD.body.appendChild(K.field("Animation Mode", selAnimMode));

            const durRow = K.el("div", { style: "display:grid;grid-template-columns:1fr 1fr;gap:8px;" });
            const nfSelDur = K.numberField({ value: cfg.timing.selection.duration, hardMin: 0.05, hardMax: 10, step: 0.05, unit: "s", onChange: function (v) { cfg.timing.selection.duration = Number(v); playTime = 0; } });
            const nfHoldDur = K.numberField({ value: cfg.timing.hold.duration, hardMin: 0, hardMax: 20, step: 0.1, unit: "s", onChange: function (v) { cfg.timing.hold.duration = Number(v); playTime = 0; } });
            durRow.appendChild(K.field("Selection Dur", nfSelDur.el));
            durRow.appendChild(K.field("Hold Dur", nfHoldDur.el));
            secD.body.appendChild(durRow);

            const ioGrid = K.el("div", { style: "display:grid;grid-template-columns:1fr 1fr;gap:8px;" });
            const selIntro = K.el("select", { class: "select" });
            (TE ? TE.INTRO_PRESETS : ["none"]).forEach(function (p) { selIntro.appendChild(K.el("option", { value: p, text: p.replace(/_/g, " ") })); });
            const selOutro = K.el("select", { class: "select" });
            (TE ? TE.OUTRO_PRESETS : ["none"]).forEach(function (p) { selOutro.appendChild(K.el("option", { value: p, text: p.replace(/_/g, " ") })); });
            ioGrid.appendChild(K.field("Intro Preset", selIntro));
            ioGrid.appendChild(K.field("Outro Preset", selOutro));
            secD.body.appendChild(ioGrid);

            const inpRepl = K.el("input", { type: "text", class: "textinput", value: cfg.replacementText, placeholder: "Replacement text" });
            inpRepl.addEventListener("input", function () { cfg.replacementText = inpRepl.value; playTime = 0; });
            secD.body.appendChild(K.field("Replace Text", inpRepl));

            // V2 12-Track Timeline Controls (Intro-Inspired Visual Language)
            cfg.tracks = cfg.tracks || {};
            let selectedTrackId = "selection_highlight";
            const selTimingMode = K.el("select", { class: "select" });
            [
                { v: "auto_sequential", l: "Automatic Sequential" },
                { v: "manual_absolute", l: "Manual Absolute" },
                { v: "manual_relative", l: "Manual Relative" }
            ].forEach(function (opt) { selTimingMode.appendChild(K.el("option", { value: opt.v, text: opt.l })); });
            selTimingMode.value = cfg.timingLayout || "auto_sequential";
            selTimingMode.addEventListener("change", function () { pushUndo(); cfg.timingLayout = selTimingMode.value; refreshTypingTracks(); });
            secD.body.appendChild(K.field("Timing Mode", selTimingMode));

            const pauseGrid = K.el("div", { style: "display:grid;grid-template-columns:1fr 1fr;gap:8px;" });
            const nfWordPause = K.numberField({ value: 0, hardMin: 0, hardMax: 2, step: 0.02, unit: "s", onChange: function (v) { cfg.pauseBetweenWords = Number(v); refreshTypingTracks(); } });
            const nfPunctPause = K.numberField({ value: 0, hardMin: 0, hardMax: 2, step: 0.02, unit: "s", onChange: function (v) { cfg.pauseAfterPunctuation = Number(v); refreshTypingTracks(); } });
            pauseGrid.appendChild(K.field("Word Pause", nfWordPause.el));
            pauseGrid.appendChild(K.field("Punct Pause", nfPunctPause.el));
            secD.body.appendChild(pauseGrid);

            const TLCore = window.SANT_TimelineCore;
            let typingTlWidget = null;
            if (TLCore && TLCore.buildTimelineTrackWidget) {
                typingTlWidget = TLCore.buildTimelineTrackWidget(K, {
                    selectedId: selectedTrackId,
                    onScrub: function (sec) { isPlaying = false; btnPlay.textContent = "Play"; playTime = sec; },
                    onSelectTrack: function (tId) { selectedTrackId = tId; refreshTypingTracks(); }
                });
                secD.body.appendChild(typingTlWidget.el);
            }

            const trackInspRow = K.el("div", { style: "display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px;margin-top:6px;" });
            const chkTrackEn = K.check({ label: "Track Enabled", checked: true, onChange: function (v) { cfg.tracks[selectedTrackId] = cfg.tracks[selectedTrackId] || {}; cfg.tracks[selectedTrackId].enabled = !!v; refreshTypingTracks(); } });
            const nfTrStart = K.numberField({ value: 0, hardMin: 0, hardMax: 60, step: 0.05, unit: "s", onChange: function (v) { cfg.tracks[selectedTrackId] = cfg.tracks[selectedTrackId] || {}; cfg.tracks[selectedTrackId].startTime = Number(v); cfg.tracks[selectedTrackId].timingMode = "manual_absolute"; refreshTypingTracks(); } });
            const nfTrDur = K.numberField({ value: 0.6, hardMin: 0.05, hardMax: 30, step: 0.05, unit: "s", onChange: function (v) { cfg.tracks[selectedTrackId] = cfg.tracks[selectedTrackId] || {}; cfg.tracks[selectedTrackId].duration = Number(v); refreshTypingTracks(); } });
            trackInspRow.appendChild(chkTrackEn.el);
            trackInspRow.appendChild(K.field("Start", nfTrStart.el));
            trackInspRow.appendChild(K.field("Duration", nfTrDur.el));
            secD.body.appendChild(trackInspRow);

            const tlBtnRow = K.el("div", { style: "display:flex;gap:6px;margin-top:6px;" });
            const btnResetTl = K.btn("Reset Timing", { small: true, ghost: true });
            btnResetTl.addEventListener("click", function () { pushUndo(); cfg.tracks = {}; cfg.timingLayout = "auto_sequential"; selTimingMode.value = "auto_sequential"; refreshTypingTracks(); toast.info("Timeline reset."); });
            const btnSaveTl = K.btn("Save Timeline Preset", { small: true, ghost: true });
            btnSaveTl.addEventListener("click", function () {
                if (!TLCore) return;
                const json = TLCore.serializeTimelinePreset("Text Selection Timeline", { timingLayout: cfg.timingLayout, tracks: cfg.tracks });
                if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(json);
                toast.ok("Timeline preset copied to clipboard.");
            });
            tlBtnRow.appendChild(btnResetTl);
            tlBtnRow.appendChild(btnSaveTl);
            secD.body.appendChild(tlBtnRow);

            function refreshTypingTracks() {
                if (!TE || !TE.buildTwelveTrackTimeline || !typingTlWidget) return;
                const eff = getEffectiveConfig();
                const st = TE.resolveAnimationStages(eff);
                const sched = TE.buildStageSchedule(eff, st);
                const tlRes = TE.buildTwelveTrackTimeline(eff, st, sched);
                typingTlWidget.render(tlRes.tracks, playTime, Math.max(2.0, tlRes.totalDuration + 0.5), selectedTrackId);
            }
            refreshTypingTracks();

            selAnimMode.addEventListener("change", function () {
                cfg.animationMode = selAnimMode.value;
                store.set("typingAnimMode", cfg.animationMode);
                renderStageBar();
                refreshTypingTracks();
                playTime = 0;
            });
            selIntro.addEventListener("change", function () { cfg.introPreset = selIntro.value; refreshTypingTracks(); playTime = 0; });
            selOutro.addEventListener("change", function () { cfg.outroPreset = selOutro.value; refreshTypingTracks(); playTime = 0; });
            renderStageBar();
            rightCol.appendChild(secD.card);

            // --- SECTION E: ADVANCED GEOMETRY CALIBRATION ---
            const secE = makeCollapsibleCard("Section E — Advanced & Calibration", "Section E — Advanced & Calibration", false);
            const calGrid = K.el("div", { style: "display:grid;grid-template-columns:1fr 1fr;gap:8px;" });
            const nfOffX = K.numberField({ value: 0, hardMin: -500, hardMax: 500, step: 1, unit: "px", onChange: function (v) { cfg.calibration.offsetX = Number(v); } });
            const nfOffY = K.numberField({ value: 0, hardMin: -500, hardMax: 500, step: 1, unit: "px", onChange: function (v) { cfg.calibration.offsetY = Number(v); } });
            const nfPad = K.numberField({ value: 3, hardMin: -20, hardMax: 50, step: 1, unit: "px", onChange: function (v) { cfg.calibration.highlightPadding = Number(v); } });
            const nfBase = K.numberField({ value: 0, hardMin: -200, hardMax: 200, step: 1, unit: "px", onChange: function (v) { cfg.calibration.baselineOffset = Number(v); } });
            calGrid.appendChild(K.field("Offset X", nfOffX.el));
            calGrid.appendChild(K.field("Offset Y", nfOffY.el));
            calGrid.appendChild(K.field("HL Padding", nfPad.el));
            calGrid.appendChild(K.field("Baseline Off", nfBase.el));
            secE.body.appendChild(calGrid);

            const v25Grid = K.el("div", { style: "display:grid;grid-template-columns:1fr 1fr;gap:8px;" });
            const selHlStyle = K.el("select", { class: "select" });
            ["solid", "underline", "half_height", "pill", "marker"].forEach(function (v) { selHlStyle.appendChild(K.el("option", { value: v, text: v.replace(/_/g, " ") })); });
            selHlStyle.addEventListener("change", function () { pushUndo(); cfg.highlightStyle = selHlStyle.value; playTime = 0; });

            const selCornerRule = K.el("select", { class: "select" });
            ["all", "outer_only", "first_last", "none"].forEach(function (v) { selCornerRule.appendChild(K.el("option", { value: v, text: v.replace(/_/g, " ") })); });
            selCornerRule.addEventListener("change", function () { pushUndo(); cfg.cornerRule = selCornerRule.value; playTime = 0; });

            const selNewlineBeh = K.el("select", { class: "select" });
            ["trim", "extend_space", "full_width"].forEach(function (v) { selNewlineBeh.appendChild(K.el("option", { value: v, text: v.replace(/_/g, " ") })); });
            selNewlineBeh.addEventListener("change", function () { pushUndo(); cfg.newlineBehavior = selNewlineBeh.value; playTime = 0; });

            const selPointer = K.el("select", { class: "select" });
            ["none", "mouse_ibeam", "mouse_arrow", "touch_dot", "touch_ripple"].forEach(function (v) { selPointer.appendChild(K.el("option", { value: v, text: v.replace(/_/g, " ") })); });
            selPointer.addEventListener("change", function () {
                pushUndo();
                cfg.pointerType = selPointer.value;
                cfg.pointerEnabled = cfg.pointerType !== "none";
                playTime = 0;
            });

            v25Grid.appendChild(K.field("Highlight Style", selHlStyle));
            v25Grid.appendChild(K.field("Corner Rule", selCornerRule));
            v25Grid.appendChild(K.field("Newline Rule", selNewlineBeh));
            v25Grid.appendChild(K.field("Pointer Cursor", selPointer));
            secE.body.appendChild(v25Grid);

            const selTextRow = K.el("div", { style: "display:flex;align-items:center;gap:8px;justify-content:space-between;" });
            const chkSelTextCol = K.check({ label: "Recolor Selected Text", checked: false, onChange: function (v) { pushUndo(); cfg.selectedTextColorEnabled = !!v; } });
            const inpSelTextCol = K.el("input", { type: "color", value: cfg.selectedTextColor, style: "width:36px;height:26px;border:none;background:transparent;cursor:pointer;" });
            inpSelTextCol.addEventListener("input", function () { cfg.selectedTextColor = inpSelTextCol.value; });
            selTextRow.appendChild(chkSelTextCol.el);
            selTextRow.appendChild(inpSelTextCol);
            secE.body.appendChild(selTextRow);

            const chkMag = K.check({ label: "Show Touch Magnifier Loupe", checked: false, onChange: function (v) { pushUndo(); cfg.magnifierEnabled = !!v; } });
            secE.body.appendChild(chkMag.el);

            const chkDebug = K.check({ label: "Show Debug Geometry Overlay", checked: false, onChange: function (v) { cfg.debugOverlay = !!v; } });
            secE.body.appendChild(chkDebug.el);
            rightCol.appendChild(secE.card);

            // Simple / Advanced UI Mode + Search + Undo/Redo + Custom Presets
            function applyUiMode(mode) {
                uiMode = mode;
                store.set("typingUiMode", mode);
                const isSimple = mode === "simple";
                secC.card.style.display = isSimple ? "none" : "";
                secD.card.style.display = isSimple ? "none" : "";
                secE.card.style.display = isSimple ? "none" : "";
                btnModeSimple.classList.toggle("primary", isSimple);
                btnModeAdv.classList.toggle("primary", !isSimple);
            }
            applyUiMode(uiMode);

            btnModeSimple.addEventListener("click", function () { applyUiMode("simple"); });
            btnModeAdv.addEventListener("click", function () { applyUiMode("advanced"); });

            inpSearchCfg.addEventListener("input", function () {
                const q = String(inpSearchCfg.value || "").trim().toLowerCase();
                const allCards = [secA.card, secB.card, secC.card, secD.card, secE.card];
                allCards.forEach(function (cardEl) {
                    if (!q) { cardEl.style.display = ""; return; }
                    const txt = String(cardEl.textContent || "").toLowerCase();
                    cardEl.style.display = txt.indexOf(q) !== -1 ? "" : "none";
                });
                if (!q) applyUiMode(uiMode);
            });

            function syncUiFromCfg() {
                selBoundaryMode.value = cfg.boundaryMode;
                hlColorInp.value = cfg.highlightColor;
                bdColorInp.value = cfg.endBoundaryColor;
                selHlStyle.value = cfg.highlightStyle;
                selCornerRule.value = cfg.cornerRule;
                selNewlineBeh.value = cfg.newlineBehavior;
                selPointer.value = cfg.pointerType;
                inpSelTextCol.value = cfg.selectedTextColor;
                playTime = 0;
            }

            btnUndoCfg.addEventListener("click", function () {
                if (undoStack.length === 0) { toast.info("Nothing to undo."); return; }
                redoStack.push(snapshotCfg());
                Object.assign(cfg, undoStack.pop());
                syncUiFromCfg();
            });
            btnRedoCfg.addEventListener("click", function () {
                if (redoStack.length === 0) { toast.info("Nothing to redo."); return; }
                undoStack.push(snapshotCfg());
                Object.assign(cfg, redoStack.pop());
                syncUiFromCfg();
            });

            selRecipe.addEventListener("change", function () {
                pushUndo();
                cfg.recipeId = selRecipe.value;
                if (TE && TE.SettingsEngine) {
                    const res = TE.SettingsEngine.resolveConfigV3({ presetId: activePresetId, recipeId: cfg.recipeId });
                    const flat = TE.SettingsEngine.flattenV3ToV2(res.config);
                    Object.assign(cfg, flat);
                    syncUiFromCfg();
                }
            });

            btnSaveCustom.addEventListener("click", function () {
                const name = window.prompt("Custom Preset Name:", activePreset.name + " Custom");
                if (!name) return;
                const id = "custom_" + Date.now();
                customPresetsMap[id] = { id: id, name: name, config: snapshotCfg() };
                store.set("typingCustomPresets", customPresetsMap);
                selPreset.appendChild(K.el("option", { value: id, text: "[Custom] " + name }));
                selPreset.value = id;
                toast.ok("Saved custom preset: " + name);
            });

            btnExportPreset.addEventListener("click", function () {
                if (!TE || !TE.SettingsEngine) return;
                const json = TE.SettingsEngine.exportPresetJson(activePreset.name || activePresetId, getEffectiveConfig());
                if (navigator.clipboard && navigator.clipboard.writeText) {
                    navigator.clipboard.writeText(json);
                    toast.ok("Preset JSON copied to clipboard.");
                } else {
                    window.prompt("Copy Preset JSON:", json);
                }
            });

            btnImportPreset.addEventListener("click", function () {
                if (!TE || !TE.SettingsEngine) return;
                const raw = window.prompt("Paste SANTYPE Typing Preset V3 JSON:");
                if (!raw) return;
                try {
                    const imported = TE.SettingsEngine.importPresetJson(raw);
                    const flat = TE.SettingsEngine.flattenV3ToV2(imported.config);
                    pushUndo();
                    Object.assign(cfg, flat);
                    syncUiFromCfg();
                    toast.ok("Imported preset: " + imported.name);
                } catch (eImp) {
                    toast.err("Invalid preset JSON.");
                }
            });

            // Preset switching logic
            function applyPresetDefaults(pId) {
                if (customPresetsMap[pId]) {
                    pushUndo();
                    Object.assign(cfg, customPresetsMap[pId].config);
                    syncUiFromCfg();
                    return;
                }
                activePresetId = pId;
                store.set("typingActivePreset", activePresetId);
                activePreset = Object.assign({}, (TE && TE.getPreset(activePresetId)) || {});
                descText.textContent = activePreset.desc || "";
                cfg.boundaryMode = activePreset.boundaryMode || "single_end";
                cfg.highlightColor = activePreset.highlightColor || "#0078d7";
                cfg.highlightOpacity = activePreset.highlightOpacity !== undefined ? activePreset.highlightOpacity : 0.55;
                cfg.highlightRadius = activePreset.highlightRadius || 0;
                cfg.startBoundaryColor = activePreset.caretColor || "#007aff";
                cfg.endBoundaryColor = activePreset.caretColor || "#007aff";
                cfg.caretWidth = activePreset.caretWidth || 2.5;
                cfg.handles = !!activePreset.handles;
                cfg.handleStyle = activePreset.handleStyle || "ios_lollipop";
                cfg.contextMenu = !!activePreset.contextMenu;
                cfg.menuStyle = activePreset.menuStyle || "ios_capsule";
                syncUiFromCfg();
            }
            selPreset.addEventListener("change", function () { applyPresetDefaults(selPreset.value); });
            btnRestorePreset.addEventListener("click", function () { applyPresetDefaults(activePresetId); toast.info("Preset defaults restored."); });

            // --- SECTION F: ACTIONS ---
            const actionCard = K.el("div", { class: "card compact", style: "margin-top:10px;background:var(--bg-surface-alt,#101524);border:1px solid var(--border);display:flex;flex-direction:column;gap:8px;" });
            const btnApply = K.btn("Generate Selection Animation in AE", { primary: true });
            btnApply.style.width = "100%";
            btnApply.style.padding = "10px";
            btnApply.style.fontWeight = "700";

            const btnRow2 = K.el("div", { style: "display:grid;grid-template-columns:1fr 1fr;gap:8px;" });
            const btnUpdate = K.btn("Update Existing", { small: true });
            const btnRefreshGeo = K.btn("Refresh Geometry", { small: true, ghost: true });
            btnRow2.appendChild(btnUpdate);
            btnRow2.appendChild(btnRefreshGeo);

            async function executeApply(isUpdate) {
                if (!window.bridge || !window.bridge.inCEP) {
                    toast.warn("AE not connected — running payload simulation.");
                }
                if ((cfg.inputMode === "use_selected" || cfg.inputMode === "overlay_only") && !cachedAeGeometry && window.bridge && window.bridge.inCEP) {
                    await refreshAeGeometry(true);
                }
                const eff = getEffectiveConfig();
                if (isUpdate && lastInstanceId) eff.instanceId = lastInstanceId;
                const payload = TE.buildExtendScriptPayload(activePresetId, eff, cachedAeGeometry);
                try {
                    btnApply.disabled = true;
                    btnUpdate.disabled = true;
                    const res = await bridge.call(isUpdate ? "updateTextTypingStudio" : "applyTextTypingStudio", payload);
                    if (res && (res.status === "OK" || res.ok)) {
                        lastInstanceId = res.instanceId || payload.instanceId;
                        store.set("typingLastInstanceId", lastInstanceId);
                        toast.success((isUpdate ? "Updated" : "Created") + " Text Selection (" + (res.layersCount || 1) + " layers).");
                    } else {
                        toast.error("Failed: " + ((res && res.error) || "Check active composition & text selection"));
                    }
                } catch (err) {
                    toast.error(String(err));
                } finally {
                    btnApply.disabled = false;
                    btnUpdate.disabled = false;
                }
            }

            btnApply.addEventListener("click", function () { executeApply(false); });
            btnUpdate.addEventListener("click", function () { executeApply(true); });
            btnRefreshGeo.addEventListener("click", function () { refreshAeGeometry(false); });

            actionCard.appendChild(btnApply);
            actionCard.appendChild(btnRow2);
            rightCol.appendChild(actionCard);

            container.appendChild(rightCol);
            mount.appendChild(container);

            // On-Demand Animation Loop (0% CPU when paused or hidden)
            const studioLoop = createStudioLoop(mount, function () { return isPlaying; }, function (dt) {
                if (isPlaying && dt > 0) { playTime += dt; }
                if (TE) {
                    const eff = getEffectiveConfig();
                    TE.renderPreviewCanvas(canvas, eff, playTime);
                    if (isPlaying) {
                        const sched = TE.buildStageSchedule(eff, TE.resolveAnimationStages(eff));
                        const maxD = Math.max(1.2, sched.totalDuration + 0.6);
                        pvScrubber.value = String(Math.round(((playTime % maxD) / maxD) * 240));
                    }
                }
            });

            typingStudioRefs = {
                onShow: studioLoop.onShow,
                onHide: studioLoop.onHide,
                undo: function () {
                    if (undoStack.length === 0) { return false; }
                    btnUndoCfg.click();
                    return true;
                },
                redo: function () {
                    if (redoStack.length === 0) { return false; }
                    btnRedoCfg.click();
                    return true;
                }
            };
        }


        // =========================================================================
        // STUDIO 2: CHAT BUBBLE ANIMATOR UI BUILDER
        // =========================================================================
        let chatStudioRefs = null;

        function buildChatBubbleStudio(mount) {
            K.clear(mount);
            const CBE = window.SANT_ChatBubbleEngine;
            const presets = CBE ? CBE.getPresets() : [];

            let activePresetId = store.get("chatActivePreset", "wa_dark");
            let activePreset = (CBE && CBE.getPreset(activePresetId)) || (presets[0] || {});
            let isPlaying = true;
            let playTime = 0;
            let animReqId = null;

            let conversationMessages = store.get("chatMessagesData", [
                { sender: "incoming", text: "Hey! Did you check out the new SANTYPE update?", time: "10:41 AM" },
                { sender: "outgoing", text: "Yes! The Chat Bubble Animator is insane.", time: "10:42 AM", status: "read" },
                { sender: "incoming", type: "typing", time: "10:42 AM" },
                { sender: "incoming", text: "Automatic sizing & 60 FPS preview! Game changer.", time: "10:43 AM" }
            ]);

            const container = K.el("div", { class: "tool-split-layout" });

            // LEFT COLUMN: Sticky Live Preview Canvas
            const leftCol = K.el("div", { class: "tool-preview-column" });
            const pvCard = K.el("div", { class: "card compact tool-preview-sticky" });

            const pvHead = K.el("div", { class: "card-head", style: "display:flex;justify-content:space-between;align-items:center;" },
                K.el("h3", { class: "card-title", text: L("Preview Percakapan Chat", "Chat Conversation Preview") }),
                K.el("div", { class: "badge", text: "Phone Viewport" })
            );
            pvCard.appendChild(pvHead);

            const canvasWrap = K.el("div", { style: "position:relative;background:#0b141a;border-radius:12px;overflow:hidden;border:1px solid var(--border);display:flex;justify-content:center;align-items:center;min-height:360px;" });
            const canvas = K.el("canvas", { width: "360", height: "480", style: "width:100%;max-width:320px;height:auto;display:block;border-radius:10px;" });
            canvasWrap.appendChild(canvas);
            pvCard.appendChild(canvasWrap);
            if (typeof K.attachPreviewStageTools === "function") { K.attachPreviewStageTools(pvCard, canvasWrap, canvas); }
            if (K.UIScale && typeof K.UIScale.attachSplitResizer === "function") { K.UIScale.attachSplitResizer(container); }

            const chatLayoutOpts = store.get("chatLayoutOpts", {
                timingMode: "auto_sequential",
                fps: 30,
                messageGap: 0.75,
                geometry: { widthMode: "auto_fit", preferredWidth: 520, cornerRadius: 14, padX: 16, padY: 12 },
                typography: { fontSize: 28, lineHeight: 1.35 },
                scrollConfig: { mode: "auto", duration: 0.45, delay: 0, startTime: 0 }
            });
            let chatLastInstanceId = store.get("chatLastInstanceId", "");
            let selectedChatMsgIdx = 0;

            const pvControls = K.el("div", { class: "pv-controls", style: "display:flex;align-items:center;gap:6px;margin-top:8px;flex-wrap:wrap;" });
            const btnPlay = K.btn(isPlaying ? "Pause" : "Play", { small: true, primary: true });
            btnPlay.addEventListener("click", function () {
                isPlaying = !isPlaying;
                btnPlay.textContent = isPlaying ? "Pause" : "Play";
            });
            const btnRestart = K.btn("Restart", { small: true, ghost: true });
            btnRestart.addEventListener("click", function () { playTime = 0; });
            const btnChatBack = K.btn("-1f", { small: true, ghost: true });
            btnChatBack.addEventListener("click", function () { isPlaying = false; btnPlay.textContent = "Play"; playTime = Math.max(0, playTime - 1 / 30); });
            const btnChatFwd = K.btn("+1f", { small: true, ghost: true });
            btnChatFwd.addEventListener("click", function () { isPlaying = false; btnPlay.textContent = "Play"; playTime += 1 / 30; });
            const chatScrubber = K.el("input", { type: "range", min: "0", max: "240", value: "0", style: "flex:1;min-width:80px;accent-color:#38bdf8;" });
            chatScrubber.addEventListener("input", function () {
                isPlaying = false;
                btnPlay.textContent = "Play";
                if (CBE) {
                    const lay = CBE.layoutConversation(conversationMessages, activePreset, { width: 1080, height: 1920 }, chatLayoutOpts);
                    playTime = (Number(chatScrubber.value) / 240) * Math.max(2, lay.totalDuration);
                }
            });
            pvControls.appendChild(btnPlay);
            pvControls.appendChild(btnRestart);
            pvControls.appendChild(btnChatBack);
            pvControls.appendChild(btnChatFwd);
            pvControls.appendChild(chatScrubber);
            pvCard.appendChild(pvControls);
            leftCol.appendChild(pvCard);
            container.appendChild(leftCol);

            // RIGHT COLUMN: Controls & Messages
            const rightCol = K.el("div", { class: "tool-controls-column" });

            // 1. Preset Selector Card
            const presetCard = makeCollapsibleCard("Tema & Preset Platform", "Platform Theme & Presets", false);
            const pRow = K.el("div", { class: "frow", style: "gap:8px;margin-bottom:8px;" });
            const selPreset = K.el("select", { class: "select", style: "flex:1;" });
            presets.forEach(function (p) {
                const opt = K.el("option", { value: p.id, text: p.name + " (" + p.category + ")" });
                if (p.id === activePresetId) opt.selected = true;
                selPreset.appendChild(opt);
            });
            pRow.appendChild(selPreset);
            presetCard.body.appendChild(pRow);

            const descText = K.el("p", { class: "hint-text", text: activePreset.desc || "" });
            presetCard.body.appendChild(descText);
            rightCol.appendChild(presetCard.card);

            selPreset.addEventListener("change", function () {
                activePresetId = selPreset.value;
                store.set("chatActivePreset", activePresetId);
                activePreset = (CBE && CBE.getPreset(activePresetId)) || {};
                descText.textContent = activePreset.desc || "";
                playTime = 0;
            });

            // 2. Messages Manager Card
            const msgCard = makeCollapsibleCard("Manajer Balon Pesan", "Conversation Message Manager", false);
            const msgListContainer = K.el("div", { style: "display:flex;flex-direction:column;gap:8px;margin-bottom:12px;" });
            msgCard.body.appendChild(msgListContainer);

            function renderMessagesList() {
                K.clear(msgListContainer);
                conversationMessages.forEach(function (m, idx) {
                    const row = K.el("div", {
                        style: "background:rgba(255,255,255,0.04);border:1px solid var(--border);border-radius:8px;padding:8px 10px;display:flex;flex-direction:column;gap:6px;"
                    });

                    const headRow = K.el("div", { style: "display:flex;justify-content:space-between;align-items:center;" });
                    const senderBadge = K.el("span", {
                        class: "badge",
                        style: "background:" + (m.sender === "outgoing" ? "#005c4b" : "#202c33") + ";color:#fff;font-size:10px;padding:2px 6px;",
                        text: "#" + (idx + 1) + " " + (m.sender === "outgoing" ? "Outgoing" : "Incoming")
                    });

                    const btnGroup = K.el("div", { style: "display:flex;gap:4px;" });
                    const btnToggleSender = K.btn("Swap", { small: true, ghost: true });
                    btnToggleSender.addEventListener("click", function () {
                        m.sender = (m.sender === "outgoing") ? "incoming" : "outgoing";
                        store.set("chatMessagesData", conversationMessages);
                        renderMessagesList();
                        playTime = 0;
                    });
                    const btnDel = K.btn("✕", { small: true, danger: true, ghost: true });
                    btnDel.addEventListener("click", function () {
                        conversationMessages.splice(idx, 1);
                        store.set("chatMessagesData", conversationMessages);
                        renderMessagesList();
                        playTime = 0;
                    });
                    btnGroup.appendChild(btnToggleSender);
                    btnGroup.appendChild(btnDel);

                    headRow.appendChild(senderBadge);
                    headRow.appendChild(btnGroup);
                    row.appendChild(headRow);

                    if (m.type === "typing") {
                        row.appendChild(K.el("span", { style: "font-size:12px;color:var(--text-muted);font-style:italic;", text: "(Animated Typing Dots ...)" }));
                    } else {
                        const spkInp = K.el("input", {
                            type: "text",
                            class: "textinput",
                            style: "font-size:10.5px;padding:2px 6px;margin-bottom:4px;",
                            placeholder: L("Nama pengirim (opsional, mis. Alex)...", "Speaker name (optional, e.g. Alex)..."),
                            value: m.speaker || ""
                        });
                        spkInp.addEventListener("input", function () {
                            m.speaker = spkInp.value;
                            store.set("chatMessagesData", conversationMessages);
                            playTime = 0;
                        });
                        row.appendChild(spkInp);

                        const txtInput = K.el("input", {
                            type: "text",
                            class: "textinput",
                            style: "font-size:12px;padding:4px 8px;",
                            value: m.text || ""
                        });
                        txtInput.addEventListener("input", function () {
                            m.text = txtInput.value;
                            store.set("chatMessagesData", conversationMessages);
                            playTime = 0;
                        });
                        row.appendChild(txtInput);
                    }

                    msgListContainer.appendChild(row);
                });
            }
            renderMessagesList();

            const avatarRow = K.el("div", { style: "display:flex;gap:12px;flex-wrap:wrap;margin-top:6px;" });
            avatarRow.appendChild(K.check({
                label: L("Tampilkan Avatar", "Show Avatars"),
                checked: !!chatLayoutOpts.showAvatars,
                onChange: function (v) { chatLayoutOpts.showAvatars = !!v; store.set("chatLayoutOpts", chatLayoutOpts); playTime = 0; }
            }).el);
            avatarRow.appendChild(K.check({
                label: L("Tampilkan Nama Pengirim", "Show Speaker Names"),
                checked: !!chatLayoutOpts.showSpeakerNames,
                onChange: function (v) { chatLayoutOpts.showSpeakerNames = !!v; store.set("chatLayoutOpts", chatLayoutOpts); playTime = 0; }
            }).el);
            msgCard.body.appendChild(avatarRow);

            // Add Message Action Row
            const addRow = K.el("div", { style: "display:flex;gap:6px;flex-wrap:wrap;margin-top:6px;" });
            const btnAddIn = K.btn("+ Incoming", { small: true });
            btnAddIn.addEventListener("click", function () {
                conversationMessages.push({ sender: "incoming", speaker: "Alex", text: "New message", time: "10:44 AM" });
                store.set("chatMessagesData", conversationMessages);
                renderMessagesList();
                playTime = 0;
            });
            const btnAddOut = K.btn("+ Outgoing", { small: true });
            btnAddOut.addEventListener("click", function () {
                conversationMessages.push({ sender: "outgoing", speaker: "Me", text: "Awesome!", time: "10:44 AM", status: "read" });
                store.set("chatMessagesData", conversationMessages);
                renderMessagesList();
                playTime = 0;
            });
            const btnAddDots = K.btn("+ Typing", { small: true, ghost: true });
            btnAddDots.addEventListener("click", function () {
                conversationMessages.push({ sender: "incoming", type: "typing", time: "10:44 AM" });
                store.set("chatMessagesData", conversationMessages);
                renderMessagesList();
                playTime = 0;
            });
            const btnAddVoice = K.btn("+ Voice Note", { small: true, ghost: true });
            btnAddVoice.addEventListener("click", function () {
                conversationMessages.push({ sender: "incoming", speaker: "Alex", type: "voice", text: "0:14", time: "10:45 AM" });
                store.set("chatMessagesData", conversationMessages);
                renderMessagesList();
                playTime = 0;
            });
            const btnAddMedia = K.btn("+ Media Card", { small: true, ghost: true });
            btnAddMedia.addEventListener("click", function () {
                conversationMessages.push({ sender: "outgoing", speaker: "Me", type: "media", text: "[Attachment] Preview.mp4", time: "10:46 AM", status: "read" });
                store.set("chatMessagesData", conversationMessages);
                renderMessagesList();
                playTime = 0;
            });
            addRow.appendChild(btnAddIn);
            addRow.appendChild(btnAddOut);
            addRow.appendChild(btnAddDots);
            addRow.appendChild(btnAddVoice);
            addRow.appendChild(btnAddMedia);
            msgCard.body.appendChild(addRow);
            rightCol.appendChild(msgCard.card);

            // 3. Action Buttons Card
            const actionCard = K.el("div", { class: "card compact", style: "margin-top:12px;background:var(--bg-surface-alt,#101524);border:1px solid var(--border);" });
            const btnApply = K.btn(L("Buat Animasi Chat di AE", "Create Chat Animation in Comp"), { primary: true });
            btnApply.style.width = "100%";
            btnApply.style.padding = "10px";
            btnApply.style.fontSize = "13px";
            btnApply.style.fontWeight = "700";

            // 3. Conversation & Per-Message Timeline Card (Intro-Inspired Visual Language)
            const chatTlCard = makeCollapsibleCard("Timeline Percakapan & Pesan", "Conversation & Message Timeline", true);
            const TLCoreChat = window.SANT_TimelineCore;
            let chatTlWidget = null;
            if (TLCoreChat && TLCoreChat.buildTimelineTrackWidget) {
                chatTlWidget = TLCoreChat.buildTimelineTrackWidget(K, {
                    selectedId: "msg_" + selectedChatMsgIdx,
                    onScrub: function (sec) { isPlaying = false; btnPlay.textContent = "Play"; playTime = sec; },
                    onSelectTrack: function (tId) {
                        if (tId.indexOf("msg_") === 0) {
                            selectedChatMsgIdx = Math.max(0, Math.min(conversationMessages.length - 1, Number(tId.slice(4))));
                            syncChatMsgInspector();
                            refreshChatTracks();
                        }
                    }
                });
                chatTlCard.body.appendChild(chatTlWidget.el);
            }

            const msgSelGrid = K.el("div", { style: "display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px;" });
            const selChatTimingMode = K.el("select", { class: "select" });
            [
                { v: "auto_sequential", l: "Auto Sequential" },
                { v: "manual_absolute", l: "Manual Absolute" },
                { v: "manual_relative", l: "Manual Relative" }
            ].forEach(function (opt) { selChatTimingMode.appendChild(K.el("option", { value: opt.v, text: opt.l })); });
            selChatTimingMode.value = chatLayoutOpts.timingMode || "auto_sequential";
            selChatTimingMode.addEventListener("change", function () {
                chatLayoutOpts.timingMode = selChatTimingMode.value;
                store.set("chatLayoutOpts", chatLayoutOpts);
                refreshChatTracks();
            });

            const nfMsgGap = K.numberField({ value: chatLayoutOpts.messageGap || 0.75, hardMin: 0, hardMax: 10, step: 0.05, unit: "s", onChange: function (v) { chatLayoutOpts.messageGap = Number(v); store.set("chatLayoutOpts", chatLayoutOpts); refreshChatTracks(); } });
            msgSelGrid.appendChild(K.field("Timing Mode", selChatTimingMode));
            msgSelGrid.appendChild(K.field("Message Gap", nfMsgGap.el));
            chatTlCard.body.appendChild(msgSelGrid);

            const chkComposer = K.check({ label: "Enable Composer Typing Before Send (Outgoing)", checked: false, onChange: function (v) {
                const m = conversationMessages[selectedChatMsgIdx];
                if (!m) return;
                m.composerTyping = m.composerTyping || {};
                m.composerTyping.enabled = !!v;
                store.set("chatMessagesData", conversationMessages);
                refreshChatTracks();
                playTime = 0;
            } });
            chatTlCard.body.appendChild(chkComposer.el);

            const msgAnimGrid = K.el("div", { style: "display:grid;grid-template-columns:1fr 1fr;gap:8px;" });
            const selBubbleIntro = K.el("select", { class: "select" });
            ((CBE && CBE.BUBBLE_INTRO_PRESETS) || ["pop", "fade", "slide", "scale"]).forEach(function (p) { selBubbleIntro.appendChild(K.el("option", { value: p, text: p })); });
            selBubbleIntro.addEventListener("change", function () {
                const m = conversationMessages[selectedChatMsgIdx];
                if (!m) return;
                m.timeline = m.timeline || {};
                m.timeline.intro = m.timeline.intro || {};
                m.timeline.intro.preset = selBubbleIntro.value;
                m.animPreset = selBubbleIntro.value;
                store.set("chatMessagesData", conversationMessages);
                refreshChatTracks();
            });

            const selBubbleOutro = K.el("select", { class: "select" });
            ((CBE && CBE.BUBBLE_OUTRO_PRESETS) || ["none", "fade", "slide", "scale", "collapse", "remove_message"]).forEach(function (p) { selBubbleOutro.appendChild(K.el("option", { value: p, text: p.replace(/_/g, " ") })); });
            selBubbleOutro.addEventListener("change", function () {
                const m = conversationMessages[selectedChatMsgIdx];
                if (!m) return;
                m.timeline = m.timeline || {};
                m.timeline.outro = m.timeline.outro || {};
                m.timeline.outro.preset = selBubbleOutro.value;
                m.timeline.outro.enabled = selBubbleOutro.value !== "none";
                store.set("chatMessagesData", conversationMessages);
                refreshChatTracks();
            });

            msgAnimGrid.appendChild(K.field("Bubble Intro", selBubbleIntro));
            msgAnimGrid.appendChild(K.field("Bubble Outro", selBubbleOutro));
            chatTlCard.body.appendChild(msgAnimGrid);

            const hlBtnRow = K.el("div", { style: "display:flex;gap:6px;margin-top:6px;" });
            const btnAddChatHl = K.btn("+ Add Text Highlight", { small: true, ghost: true });
            btnAddChatHl.addEventListener("click", function () {
                const m = conversationMessages[selectedChatMsgIdx];
                if (!m) return;
                m.highlights = m.highlights || [];
                m.highlights.push({ id: "hl_" + Date.now(), duration: 0.45, hold: 1.2, color: "#facc15" });
                store.set("chatMessagesData", conversationMessages);
                refreshChatTracks();
                toast.ok("Highlight added to message #" + (selectedChatMsgIdx + 1));
            });
            const btnClearChatHl = K.btn("Clear Highlights", { small: true, ghost: true });
            btnClearChatHl.addEventListener("click", function () {
                const m = conversationMessages[selectedChatMsgIdx];
                if (!m) return;
                m.highlights = [];
                store.set("chatMessagesData", conversationMessages);
                refreshChatTracks();
            });
            hlBtnRow.appendChild(btnAddChatHl);
            hlBtnRow.appendChild(btnClearChatHl);
            chatTlCard.body.appendChild(hlBtnRow);

            function syncChatMsgInspector() {
                const m = conversationMessages[selectedChatMsgIdx];
                if (!m) return;
                if (chkComposer.input) chkComposer.input.checked = !!(m.composerTyping && m.composerTyping.enabled);
                selBubbleIntro.value = (m.timeline && m.timeline.intro && m.timeline.intro.preset) || m.animPreset || "pop";
                selBubbleOutro.value = (m.timeline && m.timeline.outro && m.timeline.outro.preset) || "none";
            }

            function refreshChatTracks() {
                if (!CBE || !chatTlWidget) return;
                const lay = CBE.layoutConversation(conversationMessages, activePreset, { width: 1080, height: 1920 }, chatLayoutOpts);
                const tracks = lay.messages.map(function (m) {
                    return {
                        id: "msg_" + m.index,
                        label: "#" + (m.index + 1) + " " + (m.sender === "outgoing" ? "Out" : "In"),
                        start: m.startTime,
                        end: m.startTime + m.animDuration,
                        duration: m.animDuration,
                        color: m.sender === "outgoing" ? "#10b981" : "#38bdf8",
                        enabled: true
                    };
                });
                tracks.push({
                    id: "auto_scroll",
                    label: "Auto-Scroll",
                    start: Number((chatLayoutOpts.scrollConfig && chatLayoutOpts.scrollConfig.startTime) || 0),
                    end: Number((chatLayoutOpts.scrollConfig && chatLayoutOpts.scrollConfig.startTime) || 0) + Number((chatLayoutOpts.scrollConfig && chatLayoutOpts.scrollConfig.duration) || 0.45),
                    duration: Number((chatLayoutOpts.scrollConfig && chatLayoutOpts.scrollConfig.duration) || 0.45),
                    color: "#f59e0b",
                    enabled: !(chatLayoutOpts.scrollConfig && chatLayoutOpts.scrollConfig.mode === "none")
                });
                chatTlWidget.render(tracks, playTime, Math.max(2.0, lay.totalDuration), "msg_" + selectedChatMsgIdx);
            }
            refreshChatTracks();
            rightCol.appendChild(chatTlCard.card);

            // 4. Bubble Geometry, Typography & Auto-Scroll Card
            const geoTypoCard = makeCollapsibleCard("Geometri, Tipografi & Scroll", "Bubble Geometry, Typography & Scroll", false);
            const gtGrid = K.el("div", { style: "display:grid;grid-template-columns:1fr 1fr;gap:8px;" });
            const selWidthMode = K.el("select", { class: "select" });
            Object.keys((CBE && CBE.BUBBLE_WIDTH_MODES) || { auto_fit: "Auto Fit" }).forEach(function (wk) {
                selWidthMode.appendChild(K.el("option", { value: wk, text: CBE.BUBBLE_WIDTH_MODES[wk] }));
            });
            selWidthMode.value = (chatLayoutOpts.geometry && chatLayoutOpts.geometry.widthMode) || "auto_fit";
            selWidthMode.addEventListener("change", function () {
                chatLayoutOpts.geometry = chatLayoutOpts.geometry || {};
                chatLayoutOpts.geometry.widthMode = selWidthMode.value;
                store.set("chatLayoutOpts", chatLayoutOpts);
                playTime = 0;
            });

            const selScrollMode = K.el("select", { class: "select" });
            [
                { v: "auto", l: "Auto Scroll" },
                { v: "manual", l: "Manual Scroll" },
                { v: "none", l: "No Scroll" }
            ].forEach(function (opt) { selScrollMode.appendChild(K.el("option", { value: opt.v, text: opt.l })); });
            selScrollMode.value = (chatLayoutOpts.scrollConfig && chatLayoutOpts.scrollConfig.mode) || "auto";
            selScrollMode.addEventListener("change", function () {
                chatLayoutOpts.scrollConfig = chatLayoutOpts.scrollConfig || {};
                chatLayoutOpts.scrollConfig.mode = selScrollMode.value;
                store.set("chatLayoutOpts", chatLayoutOpts);
                refreshChatTracks();
            });

            const nfChatFontSize = K.numberField({ value: (chatLayoutOpts.typography && chatLayoutOpts.typography.fontSize) || 28, hardMin: 12, hardMax: 96, step: 1, unit: "px", onChange: function (v) { chatLayoutOpts.typography = chatLayoutOpts.typography || {}; chatLayoutOpts.typography.fontSize = Number(v); store.set("chatLayoutOpts", chatLayoutOpts); } });
            const nfChatRadius = K.numberField({ value: (chatLayoutOpts.geometry && chatLayoutOpts.geometry.cornerRadius) || 14, hardMin: 0, hardMax: 48, step: 1, unit: "px", onChange: function (v) { chatLayoutOpts.geometry = chatLayoutOpts.geometry || {}; chatLayoutOpts.geometry.cornerRadius = Number(v); store.set("chatLayoutOpts", chatLayoutOpts); } });

            gtGrid.appendChild(K.field("Width Mode", selWidthMode));
            gtGrid.appendChild(K.field("Scroll Mode", selScrollMode));
            gtGrid.appendChild(K.field("Font Size", nfChatFontSize.el));
            gtGrid.appendChild(K.field("Corner Radius", nfChatRadius.el));
            geoTypoCard.body.appendChild(gtGrid);
            rightCol.appendChild(geoTypoCard.card);

            async function executeChatApply(isUpdate) {
                if (!window.bridge || !window.bridge.inCEP) {
                    toast.warn(L("Menjalankan simulasi payload (AE belum terhubung).", "Running payload simulation (AE not connected)."));
                }
                const payload = CBE.buildExtendScriptPayload(activePresetId, {
                    instanceId: isUpdate && chatLastInstanceId ? chatLastInstanceId : ("sant_chat_" + Date.now()),
                    updateExisting: !!isUpdate && !!chatLastInstanceId,
                    messages: conversationMessages,
                    layoutOpts: chatLayoutOpts
                }, { width: 1080, height: 1920 }, chatLayoutOpts);

                try {
                    btnApply.disabled = true;
                    btnUpdateChat.disabled = true;
                    btnApply.textContent = L("Membuat Komposisi Chat...", "Generating Chat Comp...");
                    const res = await bridge.call(isUpdate ? "updateChatBubbleStudio" : "applyChatBubbleStudio", payload);
                    if (res && res.ok) {
                        if (res.data && res.data.instanceId) {
                            chatLastInstanceId = res.data.instanceId;
                            store.set("chatLastInstanceId", chatLastInstanceId);
                        }
                        toast.success(L("Komposisi Chat Animator berhasil diterapkan!", "Chat Animator comp applied successfully!"));
                    } else {
                        toast.error(L("Gagal: " + ((res && res.error) || "Error"), "Failed: " + ((res && res.error) || "Error")));
                    }
                } catch (err) {
                    toast.error(String(err));
                } finally {
                    btnApply.disabled = false;
                    btnUpdateChat.disabled = false;
                    btnApply.textContent = L("Buat Animasi Chat di AE", "Create Chat Animation in Comp");
                }
            }

            btnApply.addEventListener("click", function () { executeChatApply(false); });
            const btnUpdateChat = K.btn(L("Update Chat yang Ada", "Update Existing Chat"), { small: true });
            btnUpdateChat.style.width = "100%";
            btnUpdateChat.addEventListener("click", function () { executeChatApply(true); });

            actionCard.appendChild(btnApply);
            actionCard.appendChild(btnUpdateChat);
            rightCol.appendChild(actionCard);

            container.appendChild(rightCol);
            mount.appendChild(container);

            // On-Demand Animation Loop (0% CPU when paused or hidden)
            const studioLoop = createStudioLoop(mount, function () { return isPlaying; }, function (dt) {
                if (isPlaying && dt > 0) { playTime += dt; }
                if (CBE) {
                    CBE.renderPreviewCanvas(canvas, activePreset, { messages: conversationMessages, layoutOpts: chatLayoutOpts }, playTime);
                    if (isPlaying) {
                        const lay = CBE.layoutConversation(conversationMessages, activePreset, { width: 1080, height: 1920 }, chatLayoutOpts);
                        const maxD = Math.max(2, lay.totalDuration);
                        chatScrubber.value = String(Math.round(((playTime % maxD) / maxD) * 240));
                        if (chatTlWidget) chatTlWidget.updatePlayhead(playTime % maxD);
                    }
                }
            });

            chatStudioRefs = {
                onShow: studioLoop.onShow,
                onHide: studioLoop.onHide
            };
        }


        // =========================================================================
        // STUDIO 3: EXTRUSION FX STUDIO UI BUILDER
        // =========================================================================
        let extrusionStudioRefs = null;

        function buildExtrusionStudio(mount) {
            K.clear(mount);
            const EE = window.SANT_ExtrusionEngine;
            const presets = EE ? EE.getPresets() : [];

            let activePresetId = store.get("extrusionActivePreset", "deep_extrusion");
            let activePreset = (EE && EE.getPreset(activePresetId)) || (presets[0] || {});
            let previewText = store.get("extrusionPreviewText", "SANTYPE");
            let isPlaying = true;
            let playTime = 0;
            let animReqId = null;

            const container = K.el("div", { class: "tool-split-layout" });

            // LEFT COLUMN: Sticky Live Preview Canvas
            const leftCol = K.el("div", { class: "tool-preview-column" });
            const pvCard = K.el("div", { class: "card compact tool-preview-sticky" });

            const pvHead = K.el("div", { class: "card-head", style: "display:flex;justify-content:space-between;align-items:center;" },
                K.el("h3", { class: "card-title", text: L("Preview 3D Extrusion", "3D Extrusion Preview") }),
                K.el("div", { class: "badge", text: activePreset.mode || "2.5D" })
            );
            pvCard.appendChild(pvHead);

            const canvasWrap = K.el("div", { style: "position:relative;background:#07090e;border-radius:10px;overflow:hidden;border:1px solid var(--border);display:flex;justify-content:center;align-items:center;min-height:240px;" });
            const canvas = K.el("canvas", { width: "640", height: "320", style: "width:100%;height:auto;display:block;" });
            canvasWrap.appendChild(canvas);
            pvCard.appendChild(canvasWrap);
            if (typeof K.attachPreviewStageTools === "function") { K.attachPreviewStageTools(pvCard, canvasWrap, canvas); }
            if (K.UIScale && typeof K.UIScale.attachSplitResizer === "function") { K.UIScale.attachSplitResizer(container); }

            const chatLayoutOpts = store.get("chatLayoutOpts", {
                timingMode: "auto_sequential",
                fps: 30,
                messageGap: 0.75,
                geometry: { widthMode: "auto_fit", preferredWidth: 520, cornerRadius: 14, padX: 16, padY: 12 },
                typography: { fontSize: 28, lineHeight: 1.35 },
                scrollConfig: { mode: "auto", duration: 0.45, delay: 0, startTime: 0 }
            });
            let chatLastInstanceId = store.get("chatLastInstanceId", "");
            let selectedChatMsgIdx = 0;

            const pvControls = K.el("div", { class: "pv-controls", style: "display:flex;align-items:center;gap:6px;margin-top:8px;flex-wrap:wrap;" });
            const btnPlay = K.btn(isPlaying ? "Pause" : "Play", { small: true, primary: true });
            btnPlay.addEventListener("click", function () {
                isPlaying = !isPlaying;
                btnPlay.textContent = isPlaying ? "Pause" : "Play";
            });
            const btnRestart = K.btn("Restart", { small: true, ghost: true });
            btnRestart.addEventListener("click", function () { playTime = 0; });
            const btnChatBack = K.btn("-1f", { small: true, ghost: true });
            btnChatBack.addEventListener("click", function () { isPlaying = false; btnPlay.textContent = "Play"; playTime = Math.max(0, playTime - 1 / 30); });
            const btnChatFwd = K.btn("+1f", { small: true, ghost: true });
            btnChatFwd.addEventListener("click", function () { isPlaying = false; btnPlay.textContent = "Play"; playTime += 1 / 30; });
            const chatScrubber = K.el("input", { type: "range", min: "0", max: "240", value: "0", style: "flex:1;min-width:80px;accent-color:#38bdf8;" });
            chatScrubber.addEventListener("input", function () {
                isPlaying = false;
                btnPlay.textContent = "Play";
                if (CBE) {
                    const lay = CBE.layoutConversation(conversationMessages, activePreset, { width: 1080, height: 1920 }, chatLayoutOpts);
                    playTime = (Number(chatScrubber.value) / 240) * Math.max(2, lay.totalDuration);
                }
            });
            pvControls.appendChild(btnPlay);
            pvControls.appendChild(btnRestart);
            pvControls.appendChild(btnChatBack);
            pvControls.appendChild(btnChatFwd);
            pvControls.appendChild(chatScrubber);
            pvCard.appendChild(pvControls);
            leftCol.appendChild(pvCard);
            container.appendChild(leftCol);

            // RIGHT COLUMN: Controls & Presets
            const rightCol = K.el("div", { class: "tool-controls-column" });

            // 1. Preset Selector Card
            const presetCard = makeCollapsibleCard("Preset & Gaya Extrusion", "Extrusion Presets & Styles", false);
            const pRow = K.el("div", { class: "frow", style: "gap:8px;margin-bottom:8px;" });
            const selPreset = K.el("select", { class: "select", style: "flex:1;" });
            presets.forEach(function (p) {
                const opt = K.el("option", { value: p.id, text: p.name + " (" + (p.mode || "2.5D") + ")" });
                if (p.id === activePresetId) opt.selected = true;
                selPreset.appendChild(opt);
            });
            pRow.appendChild(selPreset);
            presetCard.body.appendChild(pRow);

            const descText = K.el("p", { class: "hint-text", text: activePreset.desc || "" });
            presetCard.body.appendChild(descText);
            rightCol.appendChild(presetCard.card);

            selPreset.addEventListener("change", function () {
                activePresetId = selPreset.value;
                store.set("extrusionActivePreset", activePresetId);
                activePreset = (EE && EE.getPreset(activePresetId)) || {};
                descText.textContent = activePreset.desc || "";
                playTime = 0;
            });

            // 2. Geometry & Depth Settings Card
            const geoCard = makeCollapsibleCard("Geometri & Kedalaman", "Geometry & Depth Controls", false);

            const txtGroup = K.el("div", { style: "display:flex;flex-direction:column;gap:6px;margin-bottom:10px;" });
            txtGroup.appendChild(K.el("label", { style: "font-size:11px;font-weight:700;color:var(--text-muted);", text: L("Teks Ekstrusi:", "Extruded Text:") }));
            const inpText = K.el("input", {
                type: "text",
                class: "textinput",
                value: previewText,
                style: "font-size:13px;padding:6px 10px;"
            });
            inpText.addEventListener("input", function () {
                previewText = inpText.value || "SANTYPE";
                store.set("extrusionPreviewText", previewText);
                playTime = 0;
            });
            txtGroup.appendChild(inpText);
            geoCard.body.appendChild(txtGroup);

            const extModeGrid = K.el("div", { style: "display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:8px;" });
            const selExtType = K.el("select", { class: "select" });
            [
                { v: "directional", l: "Directional (2.5D)" },
                { v: "vanishing", l: "Vanishing Point" },
                { v: "3d_camera", l: "Full 3D (Camera)" }
            ].forEach(function (o) { selExtType.appendChild(K.el("option", { value: o.v, text: o.l })); });
            selExtType.value = activePreset.extrusionType || "directional";
            selExtType.addEventListener("change", function () {
                activePreset.extrusionType = selExtType.value;
                activePreset.mode = (selExtType.value === "3d_camera") ? "native3D" : "2.5D";
                playTime = 0;
            });

            const selShading = K.el("select", { class: "select" });
            [
                { v: "gradient", l: "Gradient Shading" },
                { v: "solid", l: "Solid Color" }
            ].forEach(function (o) { selShading.appendChild(K.el("option", { value: o.v, text: o.l })); });
            selShading.value = activePreset.shadingMode || "gradient";
            selShading.addEventListener("change", function () {
                activePreset.shadingMode = selShading.value;
                playTime = 0;
            });

            extModeGrid.appendChild(K.field("Extrusion Mode", selExtType));
            extModeGrid.appendChild(K.field("Shading", selShading));
            geoCard.body.appendChild(extModeGrid);

            const extToggles = K.el("div", { style: "display:flex;gap:12px;flex-wrap:wrap;margin-bottom:6px;" });
            const chkInner = K.check({
                label: L("Inner Extrusion", "Inner Extrusion"),
                checked: !!activePreset.innerExtrusion,
                onChange: function (v) { activePreset.innerExtrusion = !!v; playTime = 0; }
            });
            const chkMotionBlur = K.check({
                label: L("Motion Blur", "Motion Blur"),
                checked: !!activePreset.motionBlur,
                onChange: function (v) { activePreset.motionBlur = !!v; }
            });
            extToggles.appendChild(chkInner.el);
            extToggles.appendChild(chkMotionBlur.el);
            geoCard.body.appendChild(extToggles);

            const slidersGrid = K.el("div", { style: "display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:10px;" });
            const depthInput = K.numberField({
                value: activePreset.depth || 60,
                hardMin: 5,
                hardMax: 500,
                step: 5,
                unit: "px",
                onChange: function (v) {
                    activePreset.depth = Number(v);
                    playTime = 0;
                }
            });
            const angleInput = K.numberField({
                value: activePreset.angle || 45,
                hardMin: 0,
                hardMax: 360,
                step: 5,
                unit: "°",
                onChange: function (v) {
                    activePreset.angle = Number(v);
                    playTime = 0;
                }
            });
            slidersGrid.appendChild(K.field(L("Kedalaman", "Depth"), depthInput.el));
            slidersGrid.appendChild(K.field(L("Arah Sudut", "Angle"), angleInput.el));
            geoCard.body.appendChild(slidersGrid);

            rightCol.appendChild(geoCard.card);

            // 3. Action Buttons Card
            const actionCard = K.el("div", { class: "card compact", style: "margin-top:12px;background:var(--bg-surface-alt,#101524);border:1px solid var(--border);" });
            const btnApply = K.btn(L("Terapkan Extrusion ke Layer", "Apply Extrusion FX to Layer"), { primary: true });
            btnApply.style.width = "100%";
            btnApply.style.padding = "10px";
            btnApply.style.fontSize = "13px";
            btnApply.style.fontWeight = "700";

            btnApply.addEventListener("click", async function () {
                if (!window.bridge || !window.bridge.inCEP) {
                    toast.warn(L("Menjalankan simulasi payload (AE belum terhubung).", "Running payload simulation (AE not connected)."));
                }
                const payload = EE.buildExtendScriptPayload(activePresetId, {
                    text: previewText,
                    depth: activePreset.depth || 60,
                    angle: activePreset.angle || 45
                });
                try {
                    btnApply.disabled = true;
                    btnApply.textContent = L("Menerapkan...", "Applying...");
                    const res = await bridge.call("applyExtrusionStudio", payload);
                    if (res && res.ok) {
                        toast.success(L("Extrusion FX berhasil diterapkan ke layer!", "Extrusion FX applied to layer successfully!"));
                    } else {
                        toast.error(L("Gagal menerapkan: " + ((res && res.error) || "Error"), "Failed to apply: " + ((res && res.error) || "Error")));
                    }
                } catch (err) {
                    toast.error(String(err));
                } finally {
                    btnApply.disabled = false;
                    btnApply.textContent = L("Terapkan Extrusion ke Layer", "Apply Extrusion FX to Layer");
                }
            });

            const btnRemove = K.btn(L("Hapus Extrusion dari Layer", "Remove Extrusion from Layer"), { danger: true, ghost: true });
            btnRemove.style.width = "100%";
            btnRemove.style.marginTop = "6px";
            btnRemove.addEventListener("click", async function () {
                try {
                    const res = await bridge.call("removeExtrusionStudio", {});
                    if (res && res.ok) {
                        toast.success(L("Extrusion berhasil dibersihkan.", "Extrusion removed."));
                    }
                } catch (eR) {}
            });

            actionCard.appendChild(btnApply);
            actionCard.appendChild(btnRemove);
            rightCol.appendChild(actionCard);

            container.appendChild(rightCol);
            mount.appendChild(container);

            // On-Demand Animation Loop (0% CPU when paused or hidden)
            const studioLoop = createStudioLoop(mount, function () { return isPlaying; }, function (dt) {
                if (isPlaying && dt > 0) { playTime += dt; }
                if (EE) {
                    EE.renderPreviewCanvas(canvas, activePreset, previewText, playTime);
                }
            });

            extrusionStudioRefs = {
                onShow: studioLoop.onShow,
                onHide: studioLoop.onHide
            };
        }
            return {
                buildTextTypingStudio: buildTextTypingStudio,
                buildChatBubbleStudio: buildChatBubbleStudio,
                buildExtrusionStudio: buildExtrusionStudio,
                getTypingRefs: function () { return typingStudioRefs; },
                getChatRefs: function () { return chatStudioRefs; },
                getExtrusionRefs: function () { return extrusionStudioRefs; }
            };
        }
    };
})(window);
