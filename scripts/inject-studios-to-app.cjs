const fs = require('fs');
const path = require('path');
const vm = require('vm');

const APP_PATH = 'C:/Users/ADMIN/.gemini/antigravity/scratch/SANTYPE-RC2/js/app.js';
let content = fs.readFileSync(APP_PATH, 'utf8');

console.log('=== Injecting 3 Advanced Animation Studios into js/app.js ===');

// Check if already injected
if (content.includes('function buildTextTypingStudio')) {
  console.log('Already injected, skipping.');
  process.exit(0);
}

// 1. ADD NEW PRESETS TO PRESET_CATALOG
const catalogMarker = '// 2. Apple-Inspired Motion';
const catalogMarkerIndex = content.indexOf(catalogMarker);
if (catalogMarkerIndex === -1) {
  console.error('FATAL: Could not find catalogMarker in app.js');
  process.exit(1);
}

const newPresetsCode = `        // Text Selection & Typing Presets
        { name: "Windows 11 Selection", cat: "text-typing", tag: "Typing", desc: "Fluent design Windows 11 text selection with animated boundary caret" },
        { name: "macOS Text Selection", cat: "text-typing", tag: "Typing", desc: "Apple macOS signature blue text selection highlight with boundary tracking" },
        { name: "iPhone Text Selection", cat: "text-typing", tag: "Mobile UI", desc: "iOS selection with animated lollipop boundary handles and popup capsule menu" },
        { name: "Android Material Selection", cat: "text-typing", tag: "Mobile UI", desc: "Material You text selection with teardrop boundary handles" },
        { name: "Code Editor Typing", cat: "text-typing", tag: "Typing", desc: "IDE style typing with amber block caret and dark blue selection" },
        { name: "Terminal Typing", cat: "text-typing", tag: "Typing", desc: "Retro CLI command typing with solid green block cursor" },

        // Chat Bubble Animator Presets
        { name: "WhatsApp Dark Chat", cat: "chat", tag: "Chat UI", desc: "WhatsApp Dark mode with deep green outgoing bubbles and read ticks" },
        { name: "iMessage Blue Bubble", cat: "chat", tag: "Chat UI", desc: "High-impact Apple iMessage blue bubble with delivered receipt" },
        { name: "Android Messages Dark", cat: "chat", tag: "Chat UI", desc: "Material You Google Messages conversation with pill curves" },
        { name: "Telegram Dark Chat", cat: "chat", tag: "Chat UI", desc: "Telegram dark sky aesthetic with teal-blue bubbles and green checks" },
        { name: "Floating Social Chat", cat: "chat", tag: "Chat UI", desc: "Translucent glassmorphism floating chat bubbles for TikTok / Reels" },

        // Extrusion FX Studio Presets
        { name: "Deep Extrusion 3D", cat: "extrusion", tag: "3D FX", desc: "Dimensional multi-slice extrusion with deep cyan shading" },
        { name: "Retro 3D Typography", cat: "extrusion", tag: "3D FX", desc: "Vintage chromatic block extrusion with warm sunset gradient" },
        { name: "Chrome Metallic Depth", cat: "extrusion", tag: "3D FX", desc: "Metallic chrome typography with high-contrast specular bevels" },
        { name: "Neon Cyber Extrusion", cat: "extrusion", tag: "3D FX", desc: "Cyberpunk glowing neon edge with downward dimensional drop" },
        { name: "Color Stack Sandwich", cat: "extrusion", tag: "3D FX", desc: "Vibrant multi-color stacked sandwich layers with bouncy spring" },
        { name: "Cinematic 3D Extrude", cat: "extrusion", tag: "3D FX", desc: "True Ray-traced / Cinema 4D native 3D geometry with bevels" },

`;

content = content.slice(0, catalogMarkerIndex) + newPresetsCode + content.slice(catalogMarkerIndex);
console.log('✓ Added new presets to PRESET_CATALOG.');

// 2. ADD CATEGORIES TO renderPresetCategories()
const catMarker = '{ id: "text", label: L("Gerak Teks", "Text Motion"), count: allPresets.filter((p) => p.cat === "text").length },';
const catMarkerIndex = content.indexOf(catMarker);
if (catMarkerIndex !== -1) {
  const newCats = `{ id: "text-typing", label: L("Ketik & Seleksi", "Typing & Selection"), count: allPresets.filter((p) => p.cat === "text-typing").length },\n` +
                  `                { id: "chat", label: L("Balon Chat", "Chat Bubbles"), count: allPresets.filter((p) => p.cat === "chat").length },\n` +
                  `                { id: "extrusion", label: L("Extrusion 3D", "Extrusion 3D"), count: allPresets.filter((p) => p.cat === "extrusion").length },\n                `;
  content = content.slice(0, catMarkerIndex) + newCats + content.slice(catMarkerIndex);
  console.log('✓ Added new categories to Preset Library sidebar.');
}

// 3. REGISTER 3 TOOLS IN TOOL_REGISTRY
const regMarker = '// CREATIVE MOTION';
const regMarkerIndex = content.indexOf(regMarker);
if (regMarkerIndex === -1) {
  console.error('FATAL: Could not find TOOL_REGISTRY CREATIVE MOTION marker in app.js');
  process.exit(1);
}

const newToolsRegistryCode = `// CREATIVE MOTION — ADVANCED ANIMATION MODULES
            {
                id: "text-typing",
                category: "CREATIVE MOTION",
                title: "Text Selection & Typing",
                titleId: "Seleksi & Ketik Teks",
                titleEn: "Text Selection & Typing",
                description: "Realistic typing, moving boundary caret, and mobile selection handles.",
                descId: "Simulasi ketik realistis, caret batas bergerak, dan handle seleksi iOS/Android.",
                descEn: "Realistic typing, moving boundary caret, and mobile selection handles.",
                icon: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="4 7 4 4 20 4 20 7"></polyline><line x1="9" y1="20" x2="15" y2="20"></line><line x1="12" y1="4" x2="12" y2="20"></line></svg>',
                status: "ready",
                init: function (mount) { buildTextTypingStudio(mount); },
                onShow: function () { if (typingStudioRefs && typingStudioRefs.onShow) { typingStudioRefs.onShow(); } },
                onHide: function () { if (typingStudioRefs && typingStudioRefs.onHide) { typingStudioRefs.onHide(); } }
            },
            {
                id: "chat-animator",
                category: "CREATIVE MOTION",
                title: "Chat Bubble Animator",
                titleId: "Animator Balon Chat",
                titleEn: "Chat Bubble Animator",
                description: "Animated messaging conversation generator with auto-bubble sizing.",
                descId: "Generator animasi percakapan chat dengan ukuran balon pesan otomatis.",
                descEn: "Animated messaging conversation generator with auto-bubble sizing.",
                icon: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>',
                status: "ready",
                init: function (mount) { buildChatBubbleStudio(mount); },
                onShow: function () { if (chatStudioRefs && chatStudioRefs.onShow) { chatStudioRefs.onShow(); } },
                onHide: function () { if (chatStudioRefs && chatStudioRefs.onHide) { chatStudioRefs.onHide(); } }
            },
            {
                id: "extrusion-fx",
                category: "CREATIVE MOTION",
                title: "Extrusion FX Studio",
                titleId: "Studio Extrusion FX",
                titleEn: "Extrusion FX Studio",
                description: "Dimensional 2.5D multi-slice & native 3D typography extrusion.",
                descId: "Ekstrusi tipografi dimensional 2.5D multi-slice dan 3D asli After Effects.",
                descEn: "Dimensional 2.5D multi-slice & native 3D typography extrusion.",
                icon: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="12 2 2 7 12 12 22 7 12 2"></polygon><polyline points="2 17 12 22 22 17"></polyline><polyline points="2 12 12 17 22 12"></polyline></svg>',
                status: "ready",
                init: function (mount) { buildExtrusionStudio(mount); },
                onShow: function () { if (extrusionStudioRefs && extrusionStudioRefs.onShow) { extrusionStudioRefs.onShow(); } },
                onHide: function () { if (extrusionStudioRefs && extrusionStudioRefs.onHide) { extrusionStudioRefs.onHide(); } }
            },
            `;

content = content.slice(0, regMarkerIndex) + newToolsRegistryCode + content.slice(regMarkerIndex);
console.log('✓ Registered 3 new tools in TOOL_REGISTRY.');

// 4. APPEND THE UI BUILDER FUNCTIONS AT THE END OF APP.JS (BEFORE init)
const endMarker = '    function init() {';
const endMarkerIndex = content.lastIndexOf(endMarker);
if (endMarkerIndex === -1) {
  console.error('FATAL: Could not find endMarker in app.js');
  process.exit(1);
}

const studioUiBuildersCode = `
        // =========================================================================
        // STUDIO 1: TEXT SELECTION & TYPING STUDIO UI BUILDER
        // =========================================================================
        let typingStudioRefs = null;

        function buildTextTypingStudio(mount) {
            K.clear(mount);
            const TE = window.SANT_TypingEngine;
            const presets = TE ? TE.getPresets() : [];

            let activePresetId = store.get("typingActivePreset", "win11_select");
            let activePreset = (TE && TE.getPreset(activePresetId)) || (presets[0] || {});
            let previewText = store.get("typingPreviewText", "Welcome to SANTYPE EDITION");
            let isPlaying = true;
            let playTime = 0;
            let animReqId = null;

            // Root split container
            const container = K.el("div", { class: "tool-split-layout" });

            // LEFT COLUMN: Sticky Live Preview Canvas
            const leftCol = K.el("div", { class: "tool-preview-column" });
            const pvCard = K.el("div", { class: "card compact tool-preview-sticky" });

            const pvHead = K.el("div", { class: "card-head", style: "display:flex;justify-content:space-between;align-items:center;" },
                K.el("h3", { class: "card-title", text: L("Preview Interaksi Teks", "Text Interaction Preview") }),
                K.el("div", { class: "badge", text: "60 FPS Active" })
            );
            pvCard.appendChild(pvHead);

            const canvasWrap = K.el("div", { style: "position:relative;background:#090d16;border-radius:8px;overflow:hidden;border:1px solid var(--border);display:flex;justify-content:center;align-items:center;min-height:220px;" });
            const canvas = K.el("canvas", { width: "640", height: "300", style: "width:100%;height:auto;display:block;" });
            canvasWrap.appendChild(canvas);
            pvCard.appendChild(canvasWrap);

            const pvControls = K.el("div", { class: "pv-controls", style: "display:flex;align-items:center;gap:8px;margin-top:8px;" });
            const btnPlay = K.btn(isPlaying ? "Pause" : "Play", { small: true, primary: true });
            btnPlay.addEventListener("click", function () {
                isPlaying = !isPlaying;
                btnPlay.textContent = isPlaying ? "Pause" : "Play";
            });
            const btnRestart = K.btn("Restart", { small: true, ghost: true });
            btnRestart.addEventListener("click", function () {
                playTime = 0;
            });
            pvControls.appendChild(btnPlay);
            pvControls.appendChild(btnRestart);
            pvCard.appendChild(pvControls);
            leftCol.appendChild(pvCard);
            container.appendChild(leftCol);

            // RIGHT COLUMN: Controls & Presets
            const rightCol = K.el("div", { class: "tool-controls-column" });

            // 1. Preset Selection Card
            const presetCard = makeCollapsibleCard("Preset Platform & Tampilan", "Platform & Style Presets", false);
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
                store.set("typingActivePreset", activePresetId);
                activePreset = (TE && TE.getPreset(activePresetId)) || {};
                descText.textContent = activePreset.desc || "";
                playTime = 0;
            });

            // 2. Content & Typography Card
            const contentCard = makeCollapsibleCard("Konten Teks & Tipografi", "Text Content & Typography", false);
            const txtGroup = K.el("div", { style: "display:flex;flex-direction:column;gap:6px;margin-bottom:10px;" });
            txtGroup.appendChild(K.el("label", { style: "font-size:11px;font-weight:700;color:var(--text-muted);", text: L("Teks Utama:", "Primary Text:") }));
            const inpText = K.el("textarea", {
                class: "textinput",
                rows: "2",
                style: "resize:vertical;font-family:inherit;min-height:50px;",
                text: previewText
            });
            txtGroup.appendChild(inpText);
            contentCard.body.appendChild(txtGroup);

            inpText.addEventListener("input", function () {
                previewText = inpText.value;
                store.set("typingPreviewText", previewText);
                playTime = 0;
            });

            // Font Size and Caret Controls
            const sizeRow = K.el("div", { style: "display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:10px;" });
            const fSizeField = K.field({
                label: L("Ukuran Font (px)", "Font Size (px)"),
                type: "number",
                value: String(activePreset.fontSize || 48),
                onChange: function (v) { activePreset.fontSize = Number(v); }
            });
            const cWidthField = K.field({
                label: L("Tebal Caret (px)", "Caret Width (px)"),
                type: "number",
                value: String(activePreset.caretWidth || 2.5),
                onChange: function (v) { activePreset.caretWidth = Number(v); }
            });
            sizeRow.appendChild(fSizeField.el);
            sizeRow.appendChild(cWidthField.el);
            contentCard.body.appendChild(sizeRow);

            rightCol.appendChild(contentCard.card);

            // 3. Action Buttons Card
            const actionCard = K.el("div", { class: "card compact", style: "margin-top:12px;background:var(--bg-surface-alt,#101524);border:1px solid var(--border);" });
            const btnApply = K.btn(L("Terapkan ke After Effects", "Apply Typing to Comp"), { primary: true });
            btnApply.style.width = "100%";
            btnApply.style.padding = "10px";
            btnApply.style.fontSize = "13px";
            btnApply.style.fontWeight = "700";

            btnApply.addEventListener("click", async function () {
                if (!window.bridge || !window.bridge.inCEP) {
                    toast.warn(L("Menjalankan simulasi payload (AE belum terhubung).", "Running payload simulation (AE not connected)."));
                }
                const payload = TE.buildExtendScriptPayload(activePresetId, {
                    initialText: previewText,
                    fontSize: activePreset.fontSize || 48,
                    caretWidth: activePreset.caretWidth || 2.5
                });
                try {
                    btnApply.disabled = true;
                    btnApply.textContent = L("Menerapkan...", "Applying...");
                    const res = await bridge.call("applyTextTypingStudio", payload);
                    if (res && res.ok) {
                        toast.success(L("Typing & Selection berhasil diterapkan ke comp!", "Typing & Selection applied to comp successfully!"));
                    } else {
                        toast.error(L("Gagal menerapkan: " + ((res && res.error) || "Error"), "Failed to apply: " + ((res && res.error) || "Error")));
                    }
                } catch (err) {
                    toast.error(String(err));
                } finally {
                    btnApply.disabled = false;
                    btnApply.textContent = L("Terapkan ke After Effects", "Apply Typing to Comp");
                }
            });

            actionCard.appendChild(btnApply);
            rightCol.appendChild(actionCard);

            container.appendChild(rightCol);
            mount.appendChild(container);

            // Animation Loop
            let lastT = performance.now();
            function loop(now) {
                const dt = (now - lastT) / 1000;
                lastT = now;
                if (isPlaying) {
                    playTime += dt;
                }
                if (TE) {
                    TE.renderPreviewCanvas(canvas, Object.assign({}, activePreset, { previewText: previewText }), playTime);
                }
                animReqId = requestAnimationFrame(loop);
            }
            animReqId = requestAnimationFrame(loop);

            typingStudioRefs = {
                onShow: function () {
                    lastT = performance.now();
                    if (!animReqId) animReqId = requestAnimationFrame(loop);
                },
                onHide: function () {
                    if (animReqId) {
                        cancelAnimationFrame(animReqId);
                        animReqId = null;
                    }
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

            const pvControls = K.el("div", { class: "pv-controls", style: "display:flex;align-items:center;gap:8px;margin-top:8px;" });
            const btnPlay = K.btn(isPlaying ? "Pause" : "Play", { small: true, primary: true });
            btnPlay.addEventListener("click", function () {
                isPlaying = !isPlaying;
                btnPlay.textContent = isPlaying ? "Pause" : "Play";
            });
            const btnRestart = K.btn("Restart", { small: true, ghost: true });
            btnRestart.addEventListener("click", function () {
                playTime = 0;
            });
            pvControls.appendChild(btnPlay);
            pvControls.appendChild(btnRestart);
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

            // Add Message Action Row
            const addRow = K.el("div", { style: "display:flex;gap:6px;" });
            const btnAddIn = K.btn("+ Incoming Message", { small: true });
            btnAddIn.addEventListener("click", function () {
                conversationMessages.push({ sender: "incoming", text: "New message", time: "10:44 AM" });
                store.set("chatMessagesData", conversationMessages);
                renderMessagesList();
                playTime = 0;
            });
            const btnAddOut = K.btn("+ Outgoing Message", { small: true });
            btnAddOut.addEventListener("click", function () {
                conversationMessages.push({ sender: "outgoing", text: "Awesome!", time: "10:44 AM", status: "read" });
                store.set("chatMessagesData", conversationMessages);
                renderMessagesList();
                playTime = 0;
            });
            const btnAddDots = K.btn("+ Typing Dots", { small: true, ghost: true });
            btnAddDots.addEventListener("click", function () {
                conversationMessages.push({ sender: "incoming", type: "typing", time: "10:44 AM" });
                store.set("chatMessagesData", conversationMessages);
                renderMessagesList();
                playTime = 0;
            });
            addRow.appendChild(btnAddIn);
            addRow.appendChild(btnAddOut);
            addRow.appendChild(btnAddDots);
            msgCard.body.appendChild(addRow);
            rightCol.appendChild(msgCard.card);

            // 3. Action Buttons Card
            const actionCard = K.el("div", { class: "card compact", style: "margin-top:12px;background:var(--bg-surface-alt,#101524);border:1px solid var(--border);" });
            const btnApply = K.btn(L("Buat Animasi Chat di AE", "Create Chat Animation in Comp"), { primary: true });
            btnApply.style.width = "100%";
            btnApply.style.padding = "10px";
            btnApply.style.fontSize = "13px";
            btnApply.style.fontWeight = "700";

            btnApply.addEventListener("click", async function () {
                if (!window.bridge || !window.bridge.inCEP) {
                    toast.warn(L("Menjalankan simulasi payload (AE belum terhubung).", "Running payload simulation (AE not connected)."));
                }
                const payload = CBE.buildExtendScriptPayload(activePresetId, {
                    messages: conversationMessages
                }, { width: 1080, height: 1920 });

                try {
                    btnApply.disabled = true;
                    btnApply.textContent = L("Membuat Komposisi Chat...", "Generating Chat Comp...");
                    const res = await bridge.call("applyChatBubbleStudio", payload);
                    if (res && res.ok) {
                        toast.success(L("Komposisi Chat Animator berhasil dibuat!", "Chat Animator comp created successfully!"));
                    } else {
                        toast.error(L("Gagal: " + ((res && res.error) || "Error"), "Failed: " + ((res && res.error) || "Error")));
                    }
                } catch (err) {
                    toast.error(String(err));
                } finally {
                    btnApply.disabled = false;
                    btnApply.textContent = L("Buat Animasi Chat di AE", "Create Chat Animation in Comp");
                }
            });

            actionCard.appendChild(btnApply);
            rightCol.appendChild(actionCard);

            container.appendChild(rightCol);
            mount.appendChild(container);

            // Animation Loop
            let lastT = performance.now();
            function loop(now) {
                const dt = (now - lastT) / 1000;
                lastT = now;
                if (isPlaying) {
                    playTime += dt;
                }
                if (CBE) {
                    CBE.renderPreviewCanvas(canvas, activePreset, { messages: conversationMessages }, playTime);
                }
                animReqId = requestAnimationFrame(loop);
            }
            animReqId = requestAnimationFrame(loop);

            chatStudioRefs = {
                onShow: function () {
                    lastT = performance.now();
                    if (!animReqId) animReqId = requestAnimationFrame(loop);
                },
                onHide: function () {
                    if (animReqId) {
                        cancelAnimationFrame(animReqId);
                        animReqId = null;
                    }
                }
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

            const pvControls = K.el("div", { class: "pv-controls", style: "display:flex;align-items:center;gap:8px;margin-top:8px;" });
            const btnPlay = K.btn(isPlaying ? "Pause" : "Play", { small: true, primary: true });
            btnPlay.addEventListener("click", function () {
                isPlaying = !isPlaying;
                btnPlay.textContent = isPlaying ? "Pause" : "Play";
            });
            const btnRestart = K.btn("Restart", { small: true, ghost: true });
            btnRestart.addEventListener("click", function () {
                playTime = 0;
            });
            pvControls.appendChild(btnPlay);
            pvControls.appendChild(btnRestart);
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

            const txtField = K.field({
                label: L("Teks Ekstrusi:", "Extruded Text:"),
                type: "text",
                value: previewText,
                onChange: function (v) {
                    previewText = v || "SANTYPE";
                    store.set("extrusionPreviewText", previewText);
                    playTime = 0;
                }
            });
            geoCard.body.appendChild(txtField.el);

            const slidersGrid = K.el("div", { style: "display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:10px;" });
            const depthField = K.field({
                label: L("Kedalaman / Depth (px)", "Extrusion Depth (px)"),
                type: "number",
                value: String(activePreset.depth || 60),
                onChange: function (v) { activePreset.depth = Number(v); }
            });
            const angleField = K.field({
                label: L("Arah Sudut / Angle (°)", "Direction Angle (°)"),
                type: "number",
                value: String(activePreset.angle || 45),
                onChange: function (v) { activePreset.angle = Number(v); }
            });
            slidersGrid.appendChild(depthField.el);
            slidersGrid.appendChild(angleField.el);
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

            // Animation Loop
            let lastT = performance.now();
            function loop(now) {
                const dt = (now - lastT) / 1000;
                lastT = now;
                if (isPlaying) {
                    playTime += dt;
                }
                if (EE) {
                    EE.renderPreviewCanvas(canvas, activePreset, previewText, playTime);
                }
                animReqId = requestAnimationFrame(loop);
            }
            animReqId = requestAnimationFrame(loop);

            extrusionStudioRefs = {
                onShow: function () {
                    lastT = performance.now();
                    if (!animReqId) animReqId = requestAnimationFrame(loop);
                },
                onHide: function () {
                    if (animReqId) {
                        cancelAnimationFrame(animReqId);
                        animReqId = null;
                    }
                }
            };
        }
`;

content = content.slice(0, endMarkerIndex) + studioUiBuildersCode + content.slice(endMarkerIndex);
fs.writeFileSync(APP_PATH, content, 'utf8');
console.log('✓ Successfully injected 3 studio builders into js/app.js!');
