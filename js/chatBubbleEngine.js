/**
 * SANTYPE EDITION — Chat Bubble Animator Engine
 * Module: js/chatBubbleEngine.js
 *
 * Professional Animated Messaging Interface Generator:
 *  1. Automatic text wrapping and dynamic bubble width/height calculation.
 *  2. Platform Presets (WhatsApp, iMessage/iOS, Android Messages, Telegram, Messenger, Modern Minimal).
 *  3. Message types: incoming, outgoing, multiline text, emoji, timestamps, status ticks (sent, delivered, read),
 *     typing indicators (3 bouncing dots), quoted replies, date pills, system alerts.
 *  4. Conversation Layout Engine: vertical stacking, alignment, auto-scroll viewport.
 *  5. Animation presets: Pop In, Slide In, Soft Fade, Elastic Bounce, Typing Dots.
 *  6. ExtendScript payload builder for native AE Shape and Text layers.
 *  7. 60 FPS HTML5 Canvas real-time preview simulation.
 *
 * Compatible with Node.js (CommonJS) and Adobe CEP Browser (window.SANT_ChatBubbleEngine).
 */

(function (root, factory) {
    "use strict";
    var tlCore = (typeof root !== "undefined" && root && root.SANT_TimelineCore) || null;
    if (!tlCore && typeof require === "function") {
        try { tlCore = require("./timelineCore.js"); } catch (e) {}
    }
    var api = factory(tlCore);
    if (typeof root !== "undefined" && root) {
        root.SANT_ChatBubbleEngine = api;
    }
    if (typeof window !== "undefined" && window) {
        window.SANT_ChatBubbleEngine = api;
    }
    if (typeof self !== "undefined" && self) {
        self.SANT_ChatBubbleEngine = api;
    }
    if (typeof globalThis !== "undefined" && globalThis) {
        globalThis.SANT_ChatBubbleEngine = api;
    }
    if (typeof module === "object" && module.exports) {
        module.exports = api;
    }
}(typeof self !== "undefined" ? self : this, function (TimelineCore) {
    "use strict";

    function evalEase(u, easingName) {
        if (TimelineCore && TimelineCore.evaluateEasing) {
            return TimelineCore.evaluateEasing(u, easingName);
        }
        var t = Math.max(0, Math.min(1, Number(u || 0)));
        if (easingName === "linear") return t;
        if (easingName === "ease_out" || easingName === "cubic_out") return 1 - Math.pow(1 - t, 3);
        return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    }

    function snapF(t, fps) {
        if (TimelineCore && TimelineCore.snapToFrame) return TimelineCore.snapToFrame(t, fps);
        var f = Number(fps || 30);
        return Math.round(Number(t || 0) * f) / f;
    }

    var BUBBLE_WIDTH_MODES = {
        auto_fit: "Auto Fit",
        compact: "Compact",
        wide: "Wide",
        fixed_width: "Fixed Width",
        square_like: "Square-Like",
        custom_aspect: "Custom Aspect Ratio"
    };

    var BUBBLE_INTRO_PRESETS = ["none", "fade", "slide", "scale", "pop", "bounce", "spring", "custom_bezier"];
    var BUBBLE_OUTRO_PRESETS = ["none", "fade", "slide", "scale", "collapse", "remove_message"];
    var HOLD_MODES = ["duration", "until_next", "until_scroll", "until_comp_end"];

    // =========================================================================
    // 1. CHAT PLATFORM PRESET CATALOG
    // =========================================================================

    var CHAT_PRESETS = {
        // --- WHATSAPP ---
        "wa_light": {
            id: "wa_light",
            name: "WhatsApp Light",
            category: "WhatsApp",
            platform: "whatsapp",
            theme: "light",
            fontFamily: "Segoe UI, -apple-system, Roboto, Helvetica, sans-serif",
            fontSize: 28,
            bgCompColor: "#efeae2",
            outgoingBg: "#d9fdd3",
            outgoingText: "#111b21",
            outgoingMeta: "#667781",
            incomingBg: "#ffffff",
            incomingText: "#111b21",
            incomingMeta: "#667781",
            tickColor: "#53bdeb", // WhatsApp read cyan
            cornerRadius: 12,
            hasTail: true,
            desc: "Classic WhatsApp light theme with beige wallpaper and soft green outgoing bubbles"
        },
        "wa_dark": {
            id: "wa_dark",
            name: "WhatsApp Dark",
            category: "WhatsApp",
            platform: "whatsapp",
            theme: "dark",
            fontFamily: "Segoe UI, -apple-system, Roboto, Helvetica, sans-serif",
            fontSize: 28,
            bgCompColor: "#0b141a",
            outgoingBg: "#005c4b",
            outgoingText: "#e9edef",
            outgoingMeta: "#8696a0",
            incomingBg: "#202c33",
            incomingText: "#e9edef",
            incomingMeta: "#8696a0",
            tickColor: "#53bdeb",
            cornerRadius: 12,
            hasTail: true,
            desc: "WhatsApp Dark mode with deep green outgoing bubbles and obsidian dark background"
        },
        "wa_incoming": {
            id: "wa_incoming",
            name: "WhatsApp Incoming Bubble",
            category: "WhatsApp",
            platform: "whatsapp",
            theme: "light",
            fontFamily: "Segoe UI, Roboto, sans-serif",
            fontSize: 28,
            outgoingBg: "#d9fdd3",
            outgoingText: "#111b21",
            incomingBg: "#ffffff",
            incomingText: "#111b21",
            cornerRadius: 12,
            hasTail: true,
            desc: "Single incoming WhatsApp bubble with left tail and sender timestamp"
        },
        "wa_outgoing": {
            id: "wa_outgoing",
            name: "WhatsApp Outgoing Bubble",
            category: "WhatsApp",
            platform: "whatsapp",
            theme: "light",
            fontFamily: "Segoe UI, Roboto, sans-serif",
            fontSize: 28,
            outgoingBg: "#d9fdd3",
            outgoingText: "#111b21",
            incomingBg: "#ffffff",
            incomingText: "#111b21",
            tickColor: "#53bdeb",
            cornerRadius: 12,
            hasTail: true,
            desc: "Single outgoing WhatsApp bubble with right tail and double blue read ticks"
        },
        "wa_group": {
            id: "wa_group",
            name: "WhatsApp Group Conversation",
            category: "WhatsApp",
            platform: "whatsapp",
            isGroup: true,
            fontFamily: "Segoe UI, Roboto, sans-serif",
            fontSize: 28,
            bgCompColor: "#0b141a",
            outgoingBg: "#005c4b",
            outgoingText: "#e9edef",
            incomingBg: "#202c33",
            incomingText: "#e9edef",
            showAvatars: true,
            showSenderNames: true,
            desc: "Multi-participant WhatsApp group conversation with sender color accents and avatars"
        },
        "wa_typing": {
            id: "wa_typing",
            name: "WhatsApp Typing Indicator",
            category: "WhatsApp",
            platform: "whatsapp",
            fontFamily: "Segoe UI, Roboto, sans-serif",
            fontSize: 28,
            outgoingBg: "#005c4b",
            incomingBg: "#202c33",
            dotColor: "#8696a0",
            cornerRadius: 14,
            isTypingOnly: true,
            desc: "Three bouncing animated dots inside an incoming WhatsApp bubble"
        },

        // --- IMESSAGE / IPHONE ---
        "imessage_light": {
            id: "imessage_light",
            name: "iMessage Light",
            category: "iMessage / iPhone",
            platform: "imessage",
            theme: "light",
            fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Text', sans-serif",
            fontSize: 29,
            bgCompColor: "#ffffff",
            outgoingBg: "#007aff", // Apple signature blue
            outgoingText: "#ffffff",
            outgoingMeta: "rgba(255,255,255,0.7)",
            incomingBg: "#e9e9eb", // Apple light gray
            incomingText: "#000000",
            incomingMeta: "#8e8e93",
            cornerRadius: 18,
            hasTail: true,
            desc: "Classic iPhone iMessage light theme with vibrant blue bubbles and rounded tail"
        },
        "imessage_dark": {
            id: "imessage_dark",
            name: "iMessage Dark",
            category: "iMessage / iPhone",
            platform: "imessage",
            theme: "dark",
            fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Text', sans-serif",
            fontSize: 29,
            bgCompColor: "#000000",
            outgoingBg: "#0b84fe",
            outgoingText: "#ffffff",
            outgoingMeta: "rgba(255,255,255,0.7)",
            incomingBg: "#26252a",
            incomingText: "#ffffff",
            incomingMeta: "#8e8e93",
            cornerRadius: 18,
            hasTail: true,
            desc: "iOS Dark appearance iMessage with pure black OLED background"
        },
        "imessage_blue": {
            id: "imessage_blue",
            name: "iMessage Blue Bubble",
            category: "iMessage / iPhone",
            platform: "imessage",
            fontFamily: "-apple-system, 'SF Pro Text', sans-serif",
            fontSize: 29,
            outgoingBg: "#007aff",
            outgoingText: "#ffffff",
            incomingBg: "#e9e9eb",
            incomingText: "#000000",
            cornerRadius: 18,
            hasTail: true,
            desc: "High-impact single blue Apple iMessage bubble with delivered receipt"
        },
        "imessage_gray": {
            id: "imessage_gray",
            name: "iMessage Gray Bubble",
            category: "iMessage / iPhone",
            platform: "imessage",
            fontFamily: "-apple-system, 'SF Pro Text', sans-serif",
            fontSize: 29,
            outgoingBg: "#007aff",
            outgoingText: "#ffffff",
            incomingBg: "#26252a",
            incomingText: "#ffffff",
            cornerRadius: 18,
            hasTail: true,
            desc: "Incoming SMS / dark gray iMessage bubble with left curved tail"
        },
        "imessage_typing": {
            id: "imessage_typing",
            name: "iMessage Typing Indicator",
            category: "iMessage / iPhone",
            platform: "imessage",
            outgoingBg: "#0b84fe",
            incomingBg: "#26252a",
            dotColor: "#999999",
            cornerRadius: 18,
            isTypingOnly: true,
            desc: "Apple three-dot wave pulsing animation in incoming gray bubble"
        },

        // --- ANDROID MESSAGES ---
        "android_light": {
            id: "android_light",
            name: "Android Messages Light",
            category: "Android",
            platform: "android",
            theme: "light",
            fontFamily: "'Google Sans', Roboto, sans-serif",
            fontSize: 28,
            bgCompColor: "#ffffff",
            outgoingBg: "#0b57d0", // Google Blue
            outgoingText: "#ffffff",
            incomingBg: "#f0f4f9", // Google light tint
            incomingText: "#1f1f1f",
            cornerRadius: 20,
            hasTail: false, // Modern Material You bubbles use asymmetrical radii
            desc: "Google Messages Material You light theme with smooth pill curves"
        },
        "android_dark": {
            id: "android_dark",
            name: "Android Messages Dark",
            category: "Android",
            platform: "android",
            theme: "dark",
            fontFamily: "'Google Sans', Roboto, sans-serif",
            fontSize: 28,
            bgCompColor: "#131314",
            outgoingBg: "#004a77",
            outgoingText: "#c2e7ff",
            incomingBg: "#1e1f20",
            incomingText: "#e3e3e3",
            cornerRadius: 20,
            hasTail: false,
            desc: "Android Messages dark mode with high-contrast Material You tones"
        },
        "android_material": {
            id: "android_material",
            name: "Material Design Bubble",
            category: "Android",
            platform: "android",
            fontFamily: "Roboto, sans-serif",
            fontSize: 28,
            outgoingBg: "#6750a4", // Material M3 Purple
            outgoingText: "#ffffff",
            incomingBg: "#e7e0ec",
            incomingText: "#1d192b",
            cornerRadius: 16,
            desc: "Material 3 expressive conversation bubble styling"
        },
        "android_group": {
            id: "android_group",
            name: "Android Group Chat",
            category: "Android",
            platform: "android",
            isGroup: true,
            fontFamily: "Roboto, sans-serif",
            fontSize: 28,
            bgCompColor: "#1e1f20",
            outgoingBg: "#0b57d0",
            incomingBg: "#2d2f31",
            showAvatars: true,
            desc: "Android RCS group chat with colorful sender avatars"
        },

        // --- OTHER & CREATIVE ---
        "telegram_style": {
            id: "telegram_style",
            name: "Telegram Inspired",
            category: "Other",
            platform: "telegram",
            theme: "dark",
            fontFamily: "-apple-system, Roboto, sans-serif",
            fontSize: 28,
            bgCompColor: "#0f1621",
            outgoingBg: "#2b5278",
            outgoingText: "#ffffff",
            incomingBg: "#182533",
            incomingText: "#ffffff",
            tickColor: "#4fae4e", // Telegram green ticks
            cornerRadius: 14,
            hasTail: true,
            desc: "Telegram dark sky aesthetic with distinct outgoing teal-blue and green double checks"
        },
        "messenger_style": {
            id: "messenger_style",
            name: "Messenger Inspired",
            category: "Other",
            platform: "messenger",
            theme: "dark",
            fontFamily: "Helvetica Neue, Helvetica, Arial, sans-serif",
            fontSize: 28,
            bgCompColor: "#18191a",
            outgoingBg: "#0084ff", // Gradient potential
            outgoingText: "#ffffff",
            incomingBg: "#3a3b3c",
            incomingText: "#e4e6eb",
            cornerRadius: 18,
            desc: "Facebook Messenger style with vibrant blue bubble and circular delivery receipts"
        },
        "minimal_chat": {
            id: "minimal_chat",
            name: "Minimal Chat",
            category: "Other",
            platform: "custom",
            fontFamily: "'Plus Jakarta Sans', Inter, sans-serif",
            fontSize: 26,
            bgCompColor: "#07090e",
            outgoingBg: "#38bdf8",
            outgoingText: "#07090e",
            incomingBg: "#131927",
            incomingText: "#f8fafc",
            cornerRadius: 14,
            desc: "Sleek SaaS minimal dark design with glowing cyan outgoing messages"
        },
        "corporate_chat": {
            id: "corporate_chat",
            name: "Modern Corporate Chat",
            category: "Other",
            platform: "custom",
            fontFamily: "Inter, sans-serif",
            fontSize: 26,
            bgCompColor: "#f8fafc",
            outgoingBg: "#2563eb",
            outgoingText: "#ffffff",
            incomingBg: "#f1f5f9",
            incomingText: "#0f172a",
            cornerRadius: 12,
            desc: "Clean Slack / Teams corporate messaging layout"
        },
        "floating_social": {
            id: "floating_social",
            name: "Floating Social Chat",
            category: "Other",
            platform: "custom",
            fontFamily: "'Plus Jakarta Sans', sans-serif",
            fontSize: 28,
            bgCompColor: "transparent",
            outgoingBg: "#ec4899",
            outgoingText: "#ffffff",
            incomingBg: "rgba(255, 255, 255, 0.15)",
            incomingText: "#ffffff",
            cornerRadius: 20,
            hasGlass: true,
            desc: "Translucent glassmorphism floating chat bubbles for TikTok / Instagram Reels overlays"
        },
        "custom_chat": {
            id: "custom_chat",
            name: "Custom Chat UI",
            category: "Other",
            platform: "custom",
            fontFamily: "sans-serif",
            fontSize: 28,
            bgCompColor: "#0b0f17",
            outgoingBg: "#3b82f6",
            outgoingText: "#ffffff",
            incomingBg: "#1e293b",
            incomingText: "#ffffff",
            cornerRadius: 14,
            desc: "Fully customizable conversation interface"
        },
        "signal_dark": {
            id: "signal_dark",
            name: "Signal Dark",
            category: "Signal",
            platform: "signal",
            fontFamily: "Inter, Segoe UI, sans-serif",
            fontSize: 28,
            bgCompColor: "#121214",
            outgoingBg: "#2c6bed",
            outgoingText: "#ffffff",
            incomingBg: "#2b2b2f",
            incomingText: "#f4f4f5",
            cornerRadius: 16,
            showAvatars: true,
            desc: "Signal Messenger dark mode with clean blue outgoing bubbles"
        },
        "wechat_light": {
            id: "wechat_light",
            name: "WeChat Light",
            category: "WeChat",
            platform: "wechat",
            fontFamily: "PingFang SC, Segoe UI, sans-serif",
            fontSize: 28,
            bgCompColor: "#ededed",
            outgoingBg: "#95ec69",
            outgoingText: "#111111",
            incomingBg: "#ffffff",
            incomingText: "#111111",
            cornerRadius: 8,
            showAvatars: true,
            desc: "WeChat signature green outgoing bubbles with avatars"
        },
        "kakaotalk": {
            id: "kakaotalk",
            name: "KakaoTalk",
            category: "KakaoTalk",
            platform: "kakaotalk",
            fontFamily: "Apple SD Gothic Neo, Segoe UI, sans-serif",
            fontSize: 28,
            bgCompColor: "#bacee0",
            outgoingBg: "#fee500",
            outgoingText: "#191919",
            incomingBg: "#ffffff",
            incomingText: "#191919",
            cornerRadius: 12,
            showAvatars: true,
            desc: "KakaoTalk sky-blue canvas with yellow outgoing bubbles"
        },
        "twitter_x": {
            id: "twitter_x",
            name: "X / Twitter Thread",
            category: "Social",
            platform: "twitter",
            fontFamily: "Segoe UI, sans-serif",
            fontSize: 26,
            bgCompColor: "#000000",
            outgoingBg: "#16181c",
            outgoingText: "#e7e9ea",
            incomingBg: "#16181c",
            incomingText: "#e7e9ea",
            cornerRadius: 14,
            showAvatars: true,
            showSenderNames: true,
            desc: "X / Twitter dark timeline card layout with avatars"
        }
    };

    // =========================================================================
    // 2. TEXT WRAPPING & BUBBLE SIZING ENGINE
    // =========================================================================

    /**
     * Approximate character width ratio
     */
    function getCharWidth(char, fontSize, isMonospace) {
        if (isMonospace) return fontSize * 0.60;
        if (char === " " || char === "\t") return fontSize * 0.28;
        if ("iljrtf1.:,'\"!|()[]".indexOf(char) !== -1) return fontSize * 0.30;
        if ("mwMW@#%&QO".indexOf(char) !== -1) return fontSize * 0.75;
        if (char >= "A" && char <= "Z") return fontSize * 0.58;
        return fontSize * 0.48;
    }

    /**
     * Wrap multiline text into lines given maximum bubble pixel width
     */
    function wrapText(text, maxWidth, fontSize, fontFamily) {
        var rawLines = String(text || "").split("\n");
        var wrappedLines = [];
        var isMono = String(fontFamily || "").toLowerCase().indexOf("mono") !== -1;

        for (var r = 0; r < rawLines.length; r++) {
            var words = rawLines[r].split(" ");
            var currentLine = "";
            var currentLineWidth = 0;

            for (var w = 0; w < words.length; w++) {
                var word = words[w];
                var wordWidth = 0;
                for (var i = 0; i < word.length; i++) {
                    wordWidth += getCharWidth(word.charAt(i), fontSize, isMono);
                }
                var spaceWidth = getCharWidth(" ", fontSize, isMono);

                if (currentLine === "") {
                    currentLine = word;
                    currentLineWidth = wordWidth;
                } else if (currentLineWidth + spaceWidth + wordWidth <= maxWidth) {
                    currentLine += " " + word;
                    currentLineWidth += spaceWidth + wordWidth;
                } else {
                    wrappedLines.push({ text: currentLine, width: currentLineWidth });
                    currentLine = word;
                    currentLineWidth = wordWidth;
                }
            }

            if (currentLine !== "") {
                wrappedLines.push({ text: currentLine, width: currentLineWidth });
            }
        }

        if (wrappedLines.length === 0) {
            wrappedLines.push({ text: "", width: 0 });
        }

        var maxActualWidth = 0;
        for (var l = 0; l < wrappedLines.length; l++) {
            if (wrappedLines[l].width > maxActualWidth) {
                maxActualWidth = wrappedLines[l].width;
            }
        }

        return {
            lines: wrappedLines,
            maxLineWidth: maxActualWidth,
            lineCount: wrappedLines.length
        };
    }

    /**
     * Compute exact 2D dimensions and layout coordinates for a single message bubble
     */
    function computeBubbleDimensions(message, presetConfig, viewportWidth, layoutOpts) {
        var cfg = presetConfig || CHAT_PRESETS["wa_dark"];
        layoutOpts = layoutOpts || {};
        var gGeo = layoutOpts.geometry || {};
        var mGeo = message.geometry || {};
        var gTypo = layoutOpts.typography || {};
        var mTypo = message.typography || {};

        var fontSize = Math.max(10, Number(mTypo.fontSize || message.fontSize || gTypo.fontSize || cfg.fontSize || 28));
        var fontFamily = String(mTypo.fontFamily || gTypo.fontFamily || cfg.fontFamily || "sans-serif");
        var lineHeightMult = Math.max(1.0, Number(mTypo.lineHeight || gTypo.lineHeight || 1.35));
        var lineHeight = fontSize * lineHeightMult;
        var padX = Math.max(4, Number(mGeo.padX !== undefined ? mGeo.padX : (gGeo.padX !== undefined ? gGeo.padX : (cfg.paddingX || 16))));
        var padY = Math.max(4, Number(mGeo.padY !== undefined ? mGeo.padY : (gGeo.padY !== undefined ? gGeo.padY : (cfg.paddingY || 12))));
        var cornerRadius = Math.max(0, Number(mGeo.cornerRadius !== undefined ? mGeo.cornerRadius : (gGeo.cornerRadius !== undefined ? gGeo.cornerRadius : (cfg.cornerRadius || 14))));
        var tailSize = Math.max(0, Number(mGeo.tailSize !== undefined ? mGeo.tailSize : (gGeo.tailSize !== undefined ? gGeo.tailSize : 10)));
        var tailPosition = String(mGeo.tailPosition || gGeo.tailPosition || "bottom");
        var metaFontSize = Math.round(fontSize * 0.72);

        var vW = Number(viewportWidth || 1080);
        var widthMode = String(mGeo.widthMode || gGeo.widthMode || "auto_fit");
        var defaultMaxW = Math.round(vW * 0.72);
        if (widthMode === "compact") defaultMaxW = Math.round(vW * 0.48);
        else if (widthMode === "wide") defaultMaxW = Math.round(vW * 0.86);
        else if (widthMode === "square_like") defaultMaxW = Math.round(vW * 0.56);

        var maxBubbleW = Math.max(80, Number(mGeo.maxWidth || gGeo.maxWidth || defaultMaxW));
        var minBubbleW = Math.max(48, Number(mGeo.minWidth || gGeo.minWidth || Math.round(fontSize * 3.5)));
        var prefWidth = Number(mGeo.preferredWidth || gGeo.preferredWidth || 0);
        if (widthMode === "fixed_width" && prefWidth > 0) {
            maxBubbleW = Math.max(48, prefWidth);
            minBubbleW = maxBubbleW;
        }

        // Special Message Type: Typing Indicator
        if (message.type === "typing") {
            return {
                bubbleWidth: 78,
                bubbleHeight: 46,
                textLines: [],
                padX: padX,
                padY: padY,
                cornerRadius: cornerRadius,
                tailSize: tailSize,
                tailPosition: tailPosition,
                fontSize: fontSize,
                fontFamily: fontFamily,
                lineHeight: lineHeight,
                isTyping: true
            };
        }

        // Special Message Type: Date Capsule / System Message
        if (message.type === "date" || message.type === "system") {
            var dateWrap = wrapText(message.text, maxBubbleW, metaFontSize, fontFamily);
            return {
                bubbleWidth: Math.max(80, dateWrap.maxLineWidth + 24),
                bubbleHeight: Math.max(28, dateWrap.lineCount * (metaFontSize * 1.4) + 12),
                textLines: dateWrap.lines,
                isPill: true,
                fontSize: metaFontSize,
                fontFamily: fontFamily,
                cornerRadius: 999
            };
        }

        // Normal Text Message — rewraps automatically to target inner width
        var wrapTargetW = Math.max(40, maxBubbleW - padX * 2);
        var wrapped = wrapText(message.text, wrapTargetW, fontSize, fontFamily);

        if (widthMode === "custom_aspect" && Number(mGeo.aspectRatio || gGeo.aspectRatio || 0) > 0) {
            var targetAR = Number(mGeo.aspectRatio || gGeo.aspectRatio);
            var estArea = Math.max(4000, wrapped.maxLineWidth * wrapped.lineCount * lineHeight);
            var targetW = Math.min(maxBubbleW, Math.max(minBubbleW, Math.round(Math.sqrt(estArea * targetAR))));
            wrapped = wrapText(message.text, Math.max(40, targetW - padX * 2), fontSize, fontFamily);
        }

        var metaText = message.time || "10:42 AM";
        var metaW = (metaText.length * metaFontSize * 0.52) + (message.sender === "outgoing" ? 22 : 0);

        var bubbleWidth = Math.max(minBubbleW, wrapped.maxLineWidth + padX * 2);
        if (widthMode === "fixed_width" && prefWidth > 0) {
            bubbleWidth = prefWidth;
        } else if (wrapped.lineCount === 1) {
            bubbleWidth = Math.max(bubbleWidth, wrapped.maxLineWidth + padX * 2 + metaW + 8);
        }
        bubbleWidth = Math.min(maxBubbleW, Math.max(minBubbleW, bubbleWidth));

        var bubbleHeight = wrapped.lineCount * lineHeight + padY * 2;
        if (wrapped.lineCount > 1) {
            bubbleHeight += metaFontSize * 0.8;
        }
        if (message.quote) {
            bubbleHeight += fontSize * 1.8;
            bubbleWidth = Math.max(bubbleWidth, Math.min(maxBubbleW, Math.round(maxBubbleW * 0.6)));
        }
        var minH = Math.max(28, Number(mGeo.minHeight || gGeo.minHeight || 0));
        var maxH = Number(mGeo.maxHeight || gGeo.maxHeight || 0);
        bubbleHeight = Math.max(minH, bubbleHeight);
        if (maxH > 0) bubbleHeight = Math.min(maxH, bubbleHeight);

        return {
            bubbleWidth: Math.round(Math.max(44, bubbleWidth)),
            bubbleHeight: Math.round(Math.max(28, bubbleHeight)),
            textLines: wrapped.lines,
            padX: padX,
            padY: padY,
            cornerRadius: cornerRadius,
            tailSize: tailSize,
            tailPosition: tailPosition,
            fontSize: fontSize,
            fontFamily: fontFamily,
            fontWeight: String(mTypo.fontWeight || gTypo.fontWeight || "normal"),
            textColor: mTypo.textColor || gTypo.textColor || null,
            textAlign: String(mTypo.textAlign || gTypo.textAlign || "left"),
            tracking: Number(mTypo.tracking || gTypo.tracking || 0),
            baselineOffset: Number(mTypo.baselineOffset || gTypo.baselineOffset || 0),
            lineHeight: lineHeight,
            metaFontSize: metaFontSize,
            metaW: metaW
        };
    }

    function resolveMessageStages(msg, seqCursor, fps, defaultGap, globalOpts) {
        var tl = msg.timeline || {};
        var timingMode = String(tl.timingMode || (globalOpts && globalOpts.timingMode) || "auto_sequential");
        var preDelay = Math.max(0, Number(tl.preTypingDelay !== undefined ? tl.preTypingDelay : (msg.preTypingDelay || 0)));
        var compCfg = msg.composerTyping || tl.composerTyping || {};
        var composerEnabled = (msg.sender === "outgoing") && !!compCfg.enabled;
        var incomingDots = (msg.type === "typing") || (msg.sender === "incoming" && !!tl.typingDotsEnabled);

        var typingDur = 0;
        if (composerEnabled) {
            var cps = Math.max(2, Number(compCfg.speedCps || 14));
            var autoTypeDur = Math.max(0.25, String(msg.text || "").length / cps);
            typingDur = Number(compCfg.duration > 0 ? compCfg.duration : autoTypeDur);
        } else if (incomingDots) {
            typingDur = Number(tl.typingDuration || 0.9);
        }
        var typingHold = composerEnabled ? Math.max(0, Number(compCfg.typingHold !== undefined ? compCfg.typingHold : 0.15)) : 0;
        var sendDelay = composerEnabled ? Math.max(0, Number(compCfg.sendDelay || 0.05)) : 0;
        var sendDur = composerEnabled ? Math.max(0.05, Number(compCfg.sendDuration || 0.18)) : 0;
        var revealDelay = composerEnabled ? Math.max(0, Number(compCfg.bubbleRevealDelay || 0.05)) : 0;

        var baseStart = (timingMode === "manual_absolute" && msg.startTime !== undefined)
            ? Math.max(0, Number(msg.startTime))
            : (timingMode === "manual_relative" ? Math.max(0, seqCursor + Number(tl.delay || 0)) : seqCursor);

        var tPreStart = snapF(baseStart, fps);
        var tTypeStart = snapF(tPreStart + preDelay, fps);
        var tTypeEnd = snapF(tTypeStart + typingDur, fps);
        var tHoldEnd = snapF(tTypeEnd + typingHold, fps);
        var tSendStart = snapF(tHoldEnd + sendDelay, fps);
        var tSendEnd = snapF(tSendStart + sendDur, fps);

        var introCfg = tl.intro || {};
        var introEnabled = introCfg.enabled !== false && msg.animPreset !== "none";
        var introDelay = Math.max(0, Number(introCfg.delay || 0));
        var introDur = introEnabled ? Math.max(0.05, Number(introCfg.duration || msg.animDuration || 0.45)) : 0;
        var tIntroStart = composerEnabled
            ? snapF(tSendEnd + revealDelay + introDelay, fps)
            : (msg.startTime !== undefined && timingMode === "manual_absolute" ? snapF(Number(msg.startTime) + introDelay, fps) : snapF(tTypeEnd + introDelay, fps));
        var tIntroEnd = snapF(tIntroStart + introDur, fps);

        var holdCfg = tl.hold || {};
        var holdMode = String(holdCfg.mode || "until_comp_end");
        var holdDur = Math.max(0, Number(holdCfg.duration !== undefined ? holdCfg.duration : 1.5));
        var tHoldUntil = tIntroEnd + holdDur;

        var outroCfg = tl.outro || {};
        var outroPreset = String(outroCfg.preset || "none");
        var outroEnabled = !!outroCfg.enabled && outroPreset !== "none";
        var outroDur = outroEnabled ? Math.max(0.05, Number(outroCfg.duration || 0.35)) : 0;
        var tOutroStart = outroCfg.startTime !== undefined ? snapF(Number(outroCfg.startTime), fps) : snapF(tHoldUntil, fps);
        var tOutroEnd = snapF(tOutroStart + outroDur, fps);

        // Highlights
        var rawHls = Array.isArray(msg.highlights) ? msg.highlights : (Array.isArray(tl.highlights) ? tl.highlights : []);
        var highlights = [];
        for (var hi = 0; hi < rawHls.length; hi++) {
            var h = rawHls[hi];
            var hs = snapF(h.startTime !== undefined ? Number(h.startTime) : (tIntroEnd + 0.2 + hi * 0.4), fps);
            var hd = Math.max(0.05, Number(h.duration || 0.45));
            var hh = Math.max(0, Number(h.hold !== undefined ? h.hold : 1.0));
            highlights.push({
                id: String(h.id || ("hl_" + hi)),
                rangeQuery: String(h.rangeQuery || ""),
                startChar: Number(h.startChar || 0),
                endChar: Number(h.endChar || 0),
                startTime: hs,
                duration: snapF(hd, fps),
                hold: snapF(hh, fps),
                endTime: snapF(hs + hd + hh, fps),
                color: String(h.color || "#facc15"),
                textColor: h.textColor || null,
                introAnim: String(h.introAnim || "sweep"),
                outroAnim: String(h.outroAnim || "fade"),
                easing: String(h.easing || "ease_in_out")
            });
        }

        // Delivery / Read status timeline
        var statusDelay = Math.max(0, Number(tl.statusDelay !== undefined ? tl.statusDelay : 0.45));
        var tReadTime = snapF(tIntroEnd + statusDelay, fps);

        var nextCursor = snapF(tIntroEnd + Number(defaultGap || 0.75), fps);

        return {
            timingMode: timingMode,
            stages: {
                preTyping: { enabled: preDelay > 0, start: tPreStart, end: tTypeStart, duration: snapF(preDelay, fps) },
                composerTyping: {
                    enabled: composerEnabled,
                    start: tTypeStart,
                    end: tTypeEnd,
                    duration: snapF(typingDur, fps),
                    speedCps: Number(compCfg.speedCps || 14),
                    variation: Number(compCfg.variation || 0.15),
                    cursorStyle: String(compCfg.cursorStyle || "line"),
                    cursorBlink: compCfg.cursorBlink !== false
                },
                typingDots: { enabled: incomingDots, start: tTypeStart, end: tTypeEnd, duration: snapF(typingDur, fps) },
                typingHold: { enabled: typingHold > 0, start: tTypeEnd, end: tHoldEnd, duration: snapF(typingHold, fps) },
                send: { enabled: composerEnabled, start: tSendStart, end: tSendEnd, duration: snapF(sendDur, fps), style: String(compCfg.sendStyle || "slide_up") },
                bubbleIntro: {
                    enabled: introEnabled,
                    start: tIntroStart,
                    end: tIntroEnd,
                    duration: snapF(introDur, fps),
                    preset: String(introCfg.preset || msg.animPreset || "pop"),
                    easing: String(introCfg.easing || "ease_out"),
                    scaleFrom: Number(introCfg.scaleFrom !== undefined ? introCfg.scaleFrom : 0.8),
                    scaleTo: Number(introCfg.scaleTo !== undefined ? introCfg.scaleTo : 1.0),
                    offsetX: Number(introCfg.offsetX || 0),
                    offsetY: Number(introCfg.offsetY || 0),
                    opacityFrom: Number(introCfg.opacityFrom !== undefined ? introCfg.opacityFrom : 0),
                    opacityTo: Number(introCfg.opacityTo !== undefined ? introCfg.opacityTo : 1),
                    overshoot: Number(introCfg.overshoot !== undefined ? introCfg.overshoot : 1.06)
                },
                messageHold: { enabled: true, mode: holdMode, duration: snapF(holdDur, fps), start: tIntroEnd, end: tOutroStart },
                highlights: highlights,
                deliveryStatus: { enabled: msg.sender === "outgoing", readTime: tReadTime, finalStatus: msg.status || "read" },
                bubbleOutro: {
                    enabled: outroEnabled,
                    preset: outroPreset,
                    start: tOutroStart,
                    end: tOutroEnd,
                    duration: snapF(outroDur, fps),
                    removeFromLayout: outroPreset === "remove_message" || !!outroCfg.removeFromLayout,
                    easing: String(outroCfg.easing || "ease_in")
                }
            },
            startTime: tIntroStart,
            animDuration: snapF(introDur, fps),
            endTime: outroEnabled ? tOutroEnd : tIntroEnd,
            nextCursor: nextCursor
        };
    }

    // =========================================================================
    // 3. CONVERSATION LAYOUT & ANIMATION ENGINE
    // =========================================================================

    function layoutConversation(messages, presetConfig, viewport, layoutOpts) {
        viewport = viewport || { width: 1080, height: 1920 };
        layoutOpts = layoutOpts || {};
        var cfg = presetConfig || CHAT_PRESETS["wa_dark"];
        var fps = Number(layoutOpts.fps || 30);
        var defaultGap = Number(layoutOpts.messageGap !== undefined ? layoutOpts.messageGap : 0.75);
        var vW = viewport.width;
        var vH = viewport.height;
        var marginX = Math.round(vW * Number(layoutOpts.marginXRatio || 0.05));
        var marginY = Math.round(vH * Number(layoutOpts.marginYRatio || 0.10));
        var messageSpacing = Number(layoutOpts.messageSpacing || cfg.messageSpacing || 16);

        var currentY = marginY;
        var processedMessages = [];
        var totalAnimDuration = 0;
        var seqCursor = Number(layoutOpts.startOffset || 0);

        for (var m = 0; m < messages.length; m++) {
            var msg = messages[m];
            var dims = computeBubbleDimensions(msg, cfg, vW, layoutOpts);

            var posX = 0;
            var isOut = msg.sender === "outgoing";
            var isSystem = msg.type === "date" || msg.type === "system";

            if (isSystem) {
                posX = Math.round((vW - dims.bubbleWidth) / 2);
            } else if (isOut) {
                posX = vW - marginX - dims.bubbleWidth;
            } else {
                posX = marginX + (cfg.showAvatars ? 48 : 0);
            }

            var stageRes = resolveMessageStages(msg, seqCursor, fps, defaultGap, layoutOpts);
            seqCursor = stageRes.nextCursor;

            processedMessages.push({
                index: m,
                id: String(msg.id || ("msg_" + m)),
                raw: msg,
                sender: msg.sender || "incoming",
                type: msg.type || "text",
                text: msg.text || "",
                timeText: msg.time || "10:42 AM",
                status: msg.status || "read",
                quote: msg.quote || null,
                dims: dims,
                x: posX,
                y: currentY,
                width: dims.bubbleWidth,
                height: dims.bubbleHeight,
                startTime: stageRes.startTime,
                animDuration: stageRes.animDuration,
                animPreset: stageRes.stages.bubbleIntro.preset || msg.animPreset || cfg.defaultAnim || "pop_in",
                timeline: stageRes
            });

            currentY += dims.bubbleHeight + messageSpacing;
            var msgMaxEnd = stageRes.endTime;
            for (var hi = 0; hi < stageRes.stages.highlights.length; hi++) {
                if (stageRes.stages.highlights[hi].endTime > msgMaxEnd) msgMaxEnd = stageRes.stages.highlights[hi].endTime;
            }
            if (msgMaxEnd > totalAnimDuration) {
                totalAnimDuration = msgMaxEnd;
            }
        }

        var totalContentH = currentY - marginY;
        var availableH = vH - marginY * 2;
        var maxScrollY = Math.max(0, totalContentH - availableH);
        var scrollCfg = Object.assign({
            mode: "auto", // auto | manual | none
            trigger: "on_bubble",
            startTime: 0,
            duration: 0.45,
            delay: 0,
            easing: "ease_in_out",
            viewportPadding: Math.round(vH * 0.15),
            followLatest: true
        }, layoutOpts.scrollConfig || {});

        return {
            viewport: viewport,
            fps: fps,
            scrollConfig: scrollCfg,
            messages: processedMessages,
            totalContentHeight: totalContentH,
            maxScrollY: maxScrollY,
            totalDuration: Math.max(2, snapF(totalAnimDuration + 1.2, fps))
        };
    }

    function evaluateConversationAtTime(conversationLayout, t) {
        var msgs = conversationLayout.messages;
        var scrollCfg = conversationLayout.scrollConfig || { mode: "auto", duration: 0.45, easing: "ease_in_out", viewportPadding: conversationLayout.viewport.height * 0.15 };
        var evaluatedMsgs = [];
        var activeScrollY = 0;
        var activeComposer = { visible: false, text: "", cursorVisible: false, sendingProgress: 0 };

        if (scrollCfg.mode === "manual") {
            var su = Math.max(0, Math.min(1, (t - Number(scrollCfg.startTime || 0) - Number(scrollCfg.delay || 0)) / Math.max(0.05, Number(scrollCfg.duration || 0.5))));
            activeScrollY = conversationLayout.maxScrollY * evalEase(su, scrollCfg.easing || "ease_in_out");
        } else if (scrollCfg.mode !== "none") {
            var targetBottom = conversationLayout.viewport.height - Number(scrollCfg.viewportPadding || conversationLayout.viewport.height * 0.15);
            for (var i = 0; i < msgs.length; i++) {
                var msg = msgs[i];
                if (t >= msg.startTime) {
                    var msgBottom = msg.y + msg.height;
                    if (msgBottom > targetBottom) {
                        var neededScroll = msgBottom - targetBottom;
                        if (neededScroll > activeScrollY) {
                            var sProg = Math.min(1, Math.max(0, (t - msg.startTime - Number(scrollCfg.delay || 0)) / Math.max(0.05, Number(scrollCfg.duration || 0.45))));
                            activeScrollY = neededScroll * evalEase(sProg, scrollCfg.easing || "ease_in_out");
                        }
                    }
                }
            }
        }

        for (var m = 0; m < msgs.length; m++) {
            var mObj = msgs[m];
            var st = mObj.timeline && mObj.timeline.stages;
            var localTime = t - mObj.startTime;

            // Composer typing check (before bubble appears!)
            if (st && st.composerTyping && st.composerTyping.enabled) {
                if (t >= st.composerTyping.start && t <= st.send.end) {
                    activeComposer.visible = true;
                    if (t <= st.composerTyping.end) {
                        var cu = Math.max(0, Math.min(1, (t - st.composerTyping.start) / Math.max(0.01, st.composerTyping.duration)));
                        var charCount = Math.round(cu * mObj.text.length);
                        activeComposer.text = mObj.text.slice(0, charCount);
                        activeComposer.cursorVisible = !st.composerTyping.cursorBlink || (Math.sin(t * Math.PI * 3.5) > 0);
                    } else if (t <= st.typingHold.end) {
                        activeComposer.text = mObj.text;
                        activeComposer.cursorVisible = (Math.sin(t * Math.PI * 3.5) > 0);
                    } else {
                        activeComposer.text = mObj.text;
                        activeComposer.sendingProgress = Math.max(0, Math.min(1, (t - st.send.start) / Math.max(0.01, st.send.duration)));
                    }
                }
            }

            var isVisible = localTime >= 0;
            var scale = 1;
            var opacity = 0;
            var offsetY = 0;
            var offsetX = 0;

            if (isVisible) {
                var introSt = st ? st.bubbleIntro : null;
                var animP = Math.min(1, localTime / Math.max(0.01, mObj.animDuration));
                var preset = (introSt && introSt.preset) || mObj.animPreset || "pop_in";
                var eased = evalEase(animP, (introSt && introSt.easing) || "ease_out");

                if (preset === "none") {
                    scale = 1; opacity = 1;
                } else if (preset === "pop_in" || preset === "pop" || preset === "elastic_bounce" || preset === "bounce" || preset === "spring") {
                    var ov = (introSt && introSt.overshoot) || 1.06;
                    if (animP < 0.7) scale = ((introSt && introSt.scaleFrom) || 0) + ((ov - ((introSt && introSt.scaleFrom) || 0)) * (animP / 0.7));
                    else scale = ov - (ov - 1.0) * ((animP - 0.7) / 0.3);
                    opacity = Math.min(1, animP * 2.5);
                } else if (preset === "scale") {
                    var sf = (introSt && introSt.scaleFrom !== undefined) ? introSt.scaleFrom : 0.75;
                    scale = sf + (1 - sf) * eased;
                    opacity = eased;
                } else if (preset === "slide_in" || preset === "slide") {
                    var dir = mObj.sender === "outgoing" ? 1 : -1;
                    scale = 1;
                    opacity = eased;
                    offsetX = (1 - eased) * 80 * dir;
                } else {
                    scale = 1;
                    opacity = eased;
                    offsetY = (1 - eased) * 20;
                }

                // Outro evaluation (visual disappearance without unexpected layout reflow)
                if (st && st.bubbleOutro && st.bubbleOutro.enabled && t >= st.bubbleOutro.start) {
                    var ou = Math.max(0, Math.min(1, (t - st.bubbleOutro.start) / Math.max(0.01, st.bubbleOutro.duration)));
                    var oe = evalEase(ou, st.bubbleOutro.easing || "ease_in");
                    if (st.bubbleOutro.preset === "scale" || st.bubbleOutro.preset === "collapse") scale *= (1 - oe);
                    else if (st.bubbleOutro.preset === "slide") offsetY -= oe * 24;
                    opacity *= (1 - oe);
                    if (ou >= 1) isVisible = false;
                }
            }

            // Active Highlights at time t
            var activeHighlights = [];
            if (st && Array.isArray(st.highlights)) {
                for (var hi = 0; hi < st.highlights.length; hi++) {
                    var h = st.highlights[hi];
                    if (t >= h.startTime && t <= h.endTime) {
                        var hProg = Math.min(1, (t - h.startTime) / Math.max(0.01, h.duration));
                        activeHighlights.push({
                            id: h.id,
                            rangeQuery: h.rangeQuery,
                            startChar: h.startChar,
                            endChar: h.endChar,
                            progress: evalEase(hProg, h.easing),
                            color: h.color,
                            textColor: h.textColor
                        });
                    }
                }
            }

            var curStatus = mObj.status;
            if (st && st.deliveryStatus && st.deliveryStatus.enabled) {
                curStatus = (t >= st.deliveryStatus.readTime) ? (st.deliveryStatus.finalStatus || "read") : "sent";
            }

            evaluatedMsgs.push({
                layout: mObj,
                visible: isVisible,
                scale: scale,
                opacity: opacity,
                x: mObj.x + offsetX,
                y: mObj.y + offsetY - activeScrollY,
                localTime: localTime,
                activeHighlights: activeHighlights,
                status: curStatus
            });
        }

        return {
            scrollY: activeScrollY,
            composer: activeComposer,
            messages: evaluatedMsgs
        };
    }

    // =========================================================================
    // 4. AFTER EFFECTS EXTENDSCRIPT PAYLOAD BUILDER
    // =========================================================================

    function buildExtendScriptPayload(presetId, conversationData, viewport, layoutOpts) {
        var basePreset = CHAT_PRESETS[presetId] || CHAT_PRESETS["wa_dark"];
        viewport = viewport || { width: 1080, height: 1920 };
        layoutOpts = layoutOpts || (conversationData && conversationData.layoutOpts) || {};

        var defaultMessages = [
            { sender: "incoming", text: "Hey! Did you check out the new SANTYPE update?", time: "10:41 AM" },
            { sender: "outgoing", text: "Yes! The Chat Bubble Animator is insane.", time: "10:42 AM", status: "read" },
            { sender: "incoming", type: "typing", time: "10:42 AM" },
            { sender: "incoming", text: "Automatic bubble sizing and 60 FPS preview? Game changer.", time: "10:43 AM" }
        ];

        var msgList = (conversationData && conversationData.messages && conversationData.messages.length > 0) ?
                      conversationData.messages : defaultMessages;

        var layout = layoutConversation(msgList, basePreset, viewport, layoutOpts);

        return {
            version: 2,
            instanceId: (conversationData && conversationData.instanceId) || ("sant_chat_" + Date.now()),
            updateExisting: !!(conversationData && conversationData.updateExisting),
            presetId: basePreset.id,
            presetName: basePreset.name,
            platform: basePreset.platform,
            theme: basePreset.theme || "dark",
            showAvatars: !!(basePreset.showAvatars || layoutOpts.showAvatars),
            showSpeakerNames: !!(basePreset.showSenderNames || layoutOpts.showSpeakerNames),
            viewport: viewport,
            fps: layout.fps,
            scrollConfig: layout.scrollConfig,
            bgCompColor: basePreset.bgCompColor || "#0b141a",
            outgoingBg: basePreset.outgoingBg || "#005c4b",
            outgoingText: basePreset.outgoingText || "#e9edef",
            incomingBg: basePreset.incomingBg || "#202c33",
            incomingText: basePreset.incomingText || "#e9edef",
            tickColor: basePreset.tickColor || "#53bdeb",
            cornerRadius: (layoutOpts.geometry && layoutOpts.geometry.cornerRadius !== undefined) ? layoutOpts.geometry.cornerRadius : (basePreset.cornerRadius || 14),
            hasTail: basePreset.hasTail !== false,
            fontFamily: (layoutOpts.typography && layoutOpts.typography.fontFamily) || basePreset.fontFamily || "sans-serif",
            fontSize: (layoutOpts.typography && layoutOpts.typography.fontSize) || basePreset.fontSize || 28,
            totalDuration: layout.totalDuration,
            maxScrollY: layout.maxScrollY,
            messages: layout.messages.map(function (m) {
                return {
                    id: m.id,
                    index: m.index,
                    sender: m.sender,
                    type: m.type,
                    text: m.text,
                    time: m.timeText,
                    status: m.status,
                    quote: m.quote,
                    x: m.x,
                    y: m.y,
                    width: m.width,
                    height: m.height,
                    cornerRadius: m.dims.cornerRadius,
                    fontSize: m.dims.fontSize,
                    fontFamily: m.dims.fontFamily,
                    startTime: m.startTime,
                    animDuration: m.animDuration,
                    animPreset: m.animPreset,
                    timeline: m.timeline,
                    textLines: m.dims.textLines.map(function (l) { return l.text; })
                };
            })
        };
    }

    // =========================================================================
    // 5. 60 FPS HTML5 CANVAS PREVIEW RENDERER
    // =========================================================================

    /**
     * Render live chat conversation on canvas with viewport scrolling & animations
     */
    function renderPreviewCanvas(canvas, presetConfig, conversationData, timeSeconds) {
        if (!canvas) return;
        var ctx = canvas.getContext("2d");
        if (!ctx) return;

        var cW = canvas.width;
        var cH = canvas.height;
        ctx.clearRect(0, 0, cW, cH);

        var cfg = presetConfig || CHAT_PRESETS["wa_dark"];

        // Draw background
        ctx.fillStyle = cfg.bgCompColor || "#0b141a";
        ctx.fillRect(0, 0, cW, cH);

        // Normalize layout to canvas aspect ratio
        var layout = layoutConversation(
            (conversationData && conversationData.messages) || [
                { sender: "incoming", text: "Hey! Did you check out the new SANTYPE update?", time: "10:41 AM" },
                { sender: "outgoing", text: "Yes! The Chat Bubble Animator is insane.", time: "10:42 AM", status: "read" },
                { sender: "incoming", type: "typing", time: "10:42 AM" },
                { sender: "incoming", text: "Automatic sizing & 60 FPS preview! Game changer.", time: "10:43 AM" }
            ],
            cfg,
            { width: cW, height: cH }
        );

        var loopTime = timeSeconds % (layout.totalDuration + 0.8);
        var evalState = evaluateConversationAtTime(layout, loopTime);

        // Render each visible message bubble
        for (var i = 0; i < evalState.messages.length; i++) {
            var item = evalState.messages[i];
            if (!item.visible || item.opacity <= 0) continue;

            ctx.save();
            ctx.globalAlpha = item.opacity;

            var bX = item.x;
            var bY = item.y;
            var bW = item.layout.width;
            var bH = item.layout.height;

            // Anchor scale around bubble center or tail
            var originX = item.layout.sender === "outgoing" ? (bX + bW) : bX;
            var originY = bY + bH / 2;
            ctx.translate(originX, originY);
            ctx.scale(item.scale, item.scale);
            ctx.translate(-originX, -originY);

            var isOut = item.layout.sender === "outgoing";
            var isTyping = item.layout.type === "typing";
            var isPill = item.layout.type === "date" || item.layout.type === "system";

            if (isPill) {
                // Date separator capsule
                ctx.fillStyle = "rgba(255, 255, 255, 0.12)";
                ctx.beginPath();
                roundRectPath(ctx, bX, bY, bW, bH, bH / 2);
                ctx.fill();

                ctx.fillStyle = "rgba(255, 255, 255, 0.75)";
                ctx.font = "600 11px sans-serif";
                ctx.textAlign = "center";
                ctx.textBaseline = "middle";
                ctx.fillText(item.layout.text, bX + bW / 2, bY + bH / 2);
            } else if (isTyping) {
                // Typing Indicator Bubble (3 animated bouncing dots)
                ctx.fillStyle = isOut ? (cfg.outgoingBg || "#005c4b") : (cfg.incomingBg || "#202c33");
                ctx.beginPath();
                roundRectPath(ctx, bX, bY, bW, bH, Number(cfg.cornerRadius || 14));
                ctx.fill();

                var dotColor = cfg.dotColor || "#8696a0";
                ctx.fillStyle = dotColor;
                for (var d = 0; d < 3; d++) {
                    var dotPhase = loopTime * 6 + d * 0.8;
                    var dotY = Math.sin(dotPhase) * 4;
                    ctx.beginPath();
                    ctx.arc(bX + 24 + d * 15, bY + bH / 2 + dotY, 3.5, 0, Math.PI * 2);
                    ctx.fill();
                }
            } else {
                // Standard Text Bubble
                ctx.fillStyle = isOut ? (cfg.outgoingBg || "#005c4b") : (cfg.incomingBg || "#202c33");

                // Subtle shadow
                ctx.shadowColor = "rgba(0, 0, 0, 0.25)";
                ctx.shadowBlur = 6;
                ctx.shadowOffsetY = 2;

                ctx.beginPath();
                roundRectPath(ctx, bX, bY, bW, bH, Number(cfg.cornerRadius || 14));
                ctx.fill();

                // Draw Bubble Tail if enabled
                if (cfg.hasTail) {
                    drawBubbleTail(ctx, bX, bY, bW, bH, isOut, cfg.platform);
                }

                ctx.shadowColor = "transparent"; // Reset shadow

                // Render Text Lines
                var fontSize = item.layout.dims.fontSize;
                ctx.font = fontSize + "px " + (cfg.fontFamily || "sans-serif");
                ctx.fillStyle = isOut ? (cfg.outgoingText || "#ffffff") : (cfg.incomingText || "#ffffff");
                ctx.textBaseline = "top";

                var textLines = item.layout.dims.textLines;
                var padX = item.layout.dims.padX;
                var padY = item.layout.dims.padY;
                var lineH = item.layout.dims.lineHeight;

                // Render Active Text Highlights (Phase 5)
                if (item.activeHighlights && item.activeHighlights.length > 0) {
                    for (var hli = 0; hli < item.activeHighlights.length; hli++) {
                        var hl = item.activeHighlights[hli];
                        var hlW = (bW - padX * 2) * Math.max(0.1, hl.progress);
                        ctx.save();
                        ctx.fillStyle = hl.color || "#facc15";
                        ctx.globalAlpha = 0.42;
                        ctx.fillRect(bX + padX, bY + padY - 2, hlW, lineH * textLines.length);
                        ctx.restore();
                    }
                }

                for (var l = 0; l < textLines.length; l++) {
                    ctx.fillText(textLines[l].text, bX + padX, bY + padY + l * lineH);
                }

                // Voice Note Waveform Bars (Chatty-style Rich Media)
                if (item.msg && item.msg.type === "voice") {
                    var barCount = 16;
                    var waveX = bX + padX;
                    var waveY = bY + bH * 0.52;
                    ctx.save();
                    ctx.fillStyle = isOut ? "rgba(255,255,255,0.88)" : "rgba(255,255,255,0.75)";
                    for (var bi = 0; bi < barCount; bi++) {
                        var bh = 4 + Math.abs(Math.sin(loopTime * 5 + bi * 0.7)) * 12;
                        ctx.fillRect(waveX + bi * 7, waveY - bh * 0.5, 4, bh);
                    }
                    ctx.restore();
                }

                // Media Attachment Badge
                if (item.msg && item.msg.type === "media") {
                    ctx.save();
                    ctx.strokeStyle = "rgba(255,255,255,0.28)";
                    ctx.lineWidth = 1.5;
                    ctx.strokeRect(bX + padX, bY + 6, bW - padX * 2, 16);
                    ctx.restore();
                }

                // Multi-Character Avatar & Speaker Name
                var layoutOpts = (conversationData && conversationData.layoutOpts) || {};
                if (cfg.showAvatars || layoutOpts.showAvatars) {
                    var avR = 11;
                    var avX = isOut ? (bX + bW + 14) : (bX - 14);
                    var avY = bY + avR;
                    if (avX > avR && avX < cW - avR) {
                        ctx.save();
                        ctx.fillStyle = (item.msg && item.msg.avatarColor) || (isOut ? "#3b82f6" : "#8b5cf6");
                        ctx.beginPath();
                        ctx.arc(avX, avY, avR, 0, Math.PI * 2);
                        ctx.fill();
                        ctx.fillStyle = "#ffffff";
                        ctx.font = "bold 9px sans-serif";
                        ctx.textAlign = "center";
                        ctx.textBaseline = "middle";
                        var initials = (item.msg && item.msg.speaker) ? String(item.msg.speaker).slice(0, 2).toUpperCase() : (isOut ? "ME" : "A");
                        ctx.fillText(initials, avX, avY);
                        ctx.restore();
                    }
                }
                if ((cfg.showSenderNames || layoutOpts.showSpeakerNames) && item.msg && item.msg.speaker) {
                    ctx.save();
                    ctx.fillStyle = "rgba(255,255,255,0.68)";
                    ctx.font = "bold 9.5px sans-serif";
                    ctx.textAlign = isOut ? "right" : "left";
                    ctx.fillText(String(item.msg.speaker), isOut ? (bX + bW) : bX, bY - 12);
                    ctx.restore();
                }

                // Render Metadata: Timestamp & Status Ticks
                var metaFontSize = item.layout.dims.metaFontSize;
                ctx.font = metaFontSize + "px " + (cfg.fontFamily || "sans-serif");
                ctx.fillStyle = isOut ? (cfg.outgoingMeta || "rgba(255,255,255,0.65)") : (cfg.incomingMeta || "rgba(255,255,255,0.65)");

                var timeStr = item.layout.timeText;
                var timeX = bX + bW - padX - (isOut ? 18 : 0);
                var timeY = bY + bH - metaFontSize - 6;

                ctx.textAlign = "right";
                ctx.fillText(timeStr, timeX, timeY);

                // Status Ticks (Outgoing only)
                if (isOut) {
                    drawStatusTicks(ctx, bX + bW - padX + 2, timeY + metaFontSize / 2, item.status || item.layout.status, cfg.tickColor || "#53bdeb");
                }
            }

            ctx.restore();
        }

        // Render Outgoing Composer Input Bar (Phase 3 — Typing Before Send)
        if (evalState.composer && evalState.composer.visible) {
            ctx.save();
            var barH = Math.max(30, Math.round(h * 0.085));
            var barY = h - barH - 8;
            var barW = w - 20;
            ctx.fillStyle = "rgba(18, 24, 36, 0.94)";
            ctx.strokeStyle = "rgba(56, 189, 248, 0.45)";
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            roundRectPath(ctx, 10, barY, barW, barH, barH / 2);
            ctx.fill();
            ctx.stroke();

            ctx.fillStyle = "#f1f5f9";
            ctx.font = "12px " + (cfg.fontFamily || "sans-serif");
            ctx.textAlign = "left";
            ctx.textBaseline = "middle";
            var compTxt = evalState.composer.text || "";
            var displayComp = compTxt.length > 34 ? ("..." + compTxt.slice(-31)) : compTxt;
            ctx.fillText(displayComp, 22, barY + barH / 2);

            if (evalState.composer.cursorVisible) {
                var tw = ctx.measureText(displayComp).width;
                ctx.fillStyle = "#38bdf8";
                ctx.fillRect(23 + tw, barY + 7, 2, barH - 14);
            }

            // Send button indicator
            var sendR = Math.max(10, Math.round(barH * 0.36));
            var sendX = 10 + barW - sendR - 6;
            var sendY = barY + barH / 2;
            ctx.fillStyle = evalState.composer.sendingProgress > 0 ? "#10b981" : "#38bdf8";
            ctx.beginPath();
            ctx.arc(sendX, sendY, sendR, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        }
    }

    /**
     * Draw speech bubble corner tail
     */
    function drawBubbleTail(ctx, x, y, w, h, isOut, platform) {
        ctx.save();
        ctx.beginPath();
        if (isOut) {
            // Right bottom tail
            ctx.moveTo(x + w - 2, y + h - 14);
            ctx.lineTo(x + w + 8, y + h);
            ctx.lineTo(x + w - 12, y + h);
            ctx.closePath();
            ctx.fill();
        } else {
            // Left bottom tail
            ctx.moveTo(x + 2, y + h - 14);
            ctx.lineTo(x - 8, y + h);
            ctx.lineTo(x + 12, y + h);
            ctx.closePath();
            ctx.fill();
        }
        ctx.restore();
    }

    /**
     * Draw single or double read checkmarks
     */
    function drawStatusTicks(ctx, x, y, status, tickColor) {
        ctx.save();
        ctx.strokeStyle = (status === "read") ? tickColor : "rgba(255,255,255,0.5)";
        ctx.lineWidth = 1.5;
        ctx.lineCap = "round";
        ctx.lineJoin = "round";

        // First checkmark
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + 3, y + 4);
        ctx.lineTo(x + 8, y - 3);
        ctx.stroke();

        // Second checkmark (for delivered or read)
        if (status === "delivered" || status === "read") {
            ctx.beginPath();
            ctx.moveTo(x + 4, y);
            ctx.lineTo(x + 7, y + 4);
            ctx.lineTo(x + 12, y - 3);
            ctx.stroke();
        }
        ctx.restore();
    }

    function roundRectPath(ctx, x, y, width, height, radius) {
        radius = Math.min(radius, width / 2, height / 2);
        ctx.moveTo(x + radius, y);
        ctx.lineTo(x + width - radius, y);
        ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
        ctx.lineTo(x + width, y + height - radius);
        ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
        ctx.lineTo(x + radius, y + height);
        ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
        ctx.lineTo(x, y + radius);
        ctx.quadraticCurveTo(x, y, x + radius, y);
    }

    // =========================================================================
    // EXPORT PUBLIC API
    // =========================================================================

    return {
        VERSION: "2.0.0",
        CHAT_PRESETS: CHAT_PRESETS,
        BUBBLE_WIDTH_MODES: BUBBLE_WIDTH_MODES,
        BUBBLE_INTRO_PRESETS: BUBBLE_INTRO_PRESETS,
        BUBBLE_OUTRO_PRESETS: BUBBLE_OUTRO_PRESETS,
        HOLD_MODES: HOLD_MODES,
        getPresets: function () { return Object.keys(CHAT_PRESETS).map(function (k) { return CHAT_PRESETS[k]; }); },
        getPreset: function (id) { return CHAT_PRESETS[id] || null; },
        wrapText: wrapText,
        computeBubbleDimensions: computeBubbleDimensions,
        resolveMessageStages: resolveMessageStages,
        layoutConversation: layoutConversation,
        evaluateConversationAtTime: evaluateConversationAtTime,
        buildExtendScriptPayload: buildExtendScriptPayload,
        renderPreviewCanvas: renderPreviewCanvas
    };
}));
