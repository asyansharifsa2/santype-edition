/**
 * SANTYPE EDITION — Text Selection & Typing Studio V2 Engine
 * Module: js/typingEngine.js
 *
 * Production Text Interaction, Selection Geometry & Flexible Animation System:
 *  1. Anchor / Focus selection state model with 8 Boundary Modes (A-H) & 12 Directions.
 *  2. Grapheme-cluster safe text indexing & occurrence-aware range resolution.
 *  3. AE-validated text geometry ingestion + prefix-diff kerning Canvas fallback.
 *  4. Multi-line highlight segmentation & coordinate calibration.
 *  5. 14 Animation Mode presets with independent Intro, Typing, Selection, Hold,
 *     Delete/Replace, and Outro stages + deterministic FPS-quantized timing.
 *  6. 28 platform-authentic presets (Windows, macOS, iOS, Android, Custom) with
 *     full global overrides.
 *  7. 60 FPS interactive HTML5 Canvas preview renderer with debug overlay.
 *
 * Compatible with Node.js (CommonJS) and Adobe CEP Browser (window.SANT_TypingEngine).
 */

(function (root, factory) {
    "use strict";
    var api = factory();
    if (typeof root !== "undefined" && root) { root.SANT_TypingEngine = api; }
    if (typeof window !== "undefined" && window) { window.SANT_TypingEngine = api; }
    if (typeof self !== "undefined" && self) { self.SANT_TypingEngine = api; }
    if (typeof globalThis !== "undefined" && globalThis) { globalThis.SANT_TypingEngine = api; }
    if (typeof module === "object" && module.exports) { module.exports = api; }
}(typeof self !== "undefined" ? self : this, function () {
    "use strict";

    // =========================================================================
    // 1. CONSTANTS, ENUMS & PLATFORM PRESET CATALOG (28 PRESETS PRESERVED)
    // =========================================================================

    var BOUNDARY_MODES = {
        single_end: "Mode A — Single End Caret",
        single_start: "Mode B — Single Start Caret",
        dual_carets: "Mode C — Dual Boundary Carets",
        anchor_focus: "Mode D — Anchor + Moving Focus",
        dual_moving: "Mode E — Dual Moving Boundaries",
        hidden: "Mode F — Hidden Boundaries",
        mobile_handles: "Mode G — Mobile Selection Handles",
        custom: "Mode H — Custom Boundary"
    };

    var BOUNDARY_STYLES = [
        "vertical_line", "rounded_line", "teardrop", "lollipop",
        "circle_pin", "minimal_marker", "line_pin"
    ];

    var SELECTION_DIRECTIONS = {
        l2r: "Left to Right",
        r2l: "Right to Left",
        center_outward: "Center Outward",
        outside_inward: "Outside Inward",
        start_only: "Start Boundary Only",
        end_only: "End Boundary Only",
        independent_dual: "Independent Dual Motion",
        reverse: "Reverse Selection (Cross Anchor)",
        word_by_word: "Word-by-Word Selection",
        char_by_char: "Character-by-Character Selection",
        full_line: "Full Line Selection",
        multi_line: "Multi-Line Selection"
    };

    var ANIMATION_MODES = {
        intro_only: "Intro Only",
        selection_only: "Selection Only",
        outro_only: "Outro Only",
        intro_selection: "Intro + Selection",
        selection_outro: "Selection + Outro",
        intro_hold_outro: "Intro + Hold + Outro",
        selection_hold: "Selection + Hold",
        selection_hold_outro: "Selection + Hold + Outro",
        typing_selection: "Typing + Selection",
        typing_selection_delete: "Typing + Selection + Delete",
        typing_selection_replace: "Typing + Selection + Replace",
        full_animation: "Full Animation",
        custom_sequence: "Custom Sequence",
        static_selection: "Static Selection"
    };

    var INTRO_PRESETS = [
        "none", "fade_in", "slide_up", "slide_down", "slide_left", "slide_right",
        "scale_in", "pop_in", "soft_bounce", "typewriter_reveal", "cursor_reveal", "selection_reveal"
    ];

    var OUTRO_PRESETS = [
        "none", "fade_out", "slide_out", "scale_out", "collapse_selection",
        "reverse_selection", "highlight_disappear", "caret_disappear",
        "retract_to_anchor", "retract_both_sides", "hold_final"
    ];

    var TYPING_PRESETS = {
        // --- WINDOWS PRESETS ---
        "win10_select": {
            id: "win10_select",
            name: "Windows 10 Text Selection",
            category: "Windows",
            os: "windows",
            version: "10",
            fontFamily: "Segoe UI, SegoeUI, sans-serif",
            fontSize: 48,
            textColor: "#ffffff",
            highlightColor: "#0078d7",
            highlightOpacity: 0.65,
            highlightRadius: 0,
            caretColor: "#ffffff",
            caretWidth: 2,
            caretHeightOffset: 2,
            boundaryMode: "hidden",
            showCaret: false,
            blinkIdle: true,
            blinkFreq: 1.8,
            handles: false,
            contextMenu: false,
            menuStyle: "windows",
            desc: "Classic Windows 10 crisp rectangular blue highlight (desktop drag-select)"
        },
        "win11_select": {
            id: "win11_select",
            name: "Windows 11 Text Selection",
            category: "Windows",
            os: "windows",
            version: "11",
            fontFamily: "Segoe UI Variable, Segoe UI, sans-serif",
            fontSize: 48,
            textColor: "#f8fafc",
            highlightColor: "#0067b8",
            highlightOpacity: 0.55,
            highlightRadius: 3,
            caretColor: "#0067b8",
            caretWidth: 2.5,
            caretHeightOffset: 1,
            boundaryMode: "single_end",
            showCaret: true,
            blinkIdle: true,
            blinkFreq: 1.8,
            handles: false,
            contextMenu: false,
            menuStyle: "windows",
            desc: "Fluent design Windows 11 selection with soft rounded highlight and accent boundary"
        },
        "win_search": {
            id: "win_search",
            name: "Windows Search Bar",
            category: "Windows",
            os: "windows",
            fontFamily: "Segoe UI, sans-serif",
            fontSize: 42,
            textColor: "#ffffff",
            highlightColor: "#0078d7",
            highlightOpacity: 0.7,
            highlightRadius: 2,
            caretColor: "#38bdf8",
            caretWidth: 2,
            boundaryMode: "single_end",
            showCaret: true,
            blinkIdle: true,
            blinkFreq: 2.0,
            handles: false,
            contextMenu: false,
            searchBarUi: true,
            desc: "Windows Search & Start Menu interactive typing simulation"
        },
        "win_editor": {
            id: "win_editor",
            name: "Windows Text Editor",
            category: "Windows",
            os: "windows",
            fontFamily: "Consolas, Segoe UI, monospace",
            fontSize: 44,
            textColor: "#d4d4d4",
            highlightColor: "#264f78",
            highlightOpacity: 0.8,
            highlightRadius: 0,
            caretColor: "#aeafad",
            caretWidth: 2,
            boundaryMode: "single_end",
            showCaret: true,
            blinkIdle: true,
            blinkFreq: 1.6,
            handles: false,
            desc: "Notepad / VS Code Windows editor selection and typing experience"
        },
        "win_input": {
            id: "win_input",
            name: "Windows Input Field",
            category: "Windows",
            os: "windows",
            fontFamily: "Segoe UI, sans-serif",
            fontSize: 40,
            textColor: "#ffffff",
            highlightColor: "#0078d7",
            highlightOpacity: 0.6,
            highlightRadius: 3,
            caretColor: "#0078d7",
            caretWidth: 2,
            boundaryMode: "single_end",
            showCaret: true,
            blinkIdle: true,
            handles: false,
            desc: "Universal Windows modern UI text input field"
        },

        // --- MACOS PRESETS ---
        "macos_select": {
            id: "macos_select",
            name: "macOS Text Selection",
            category: "macOS",
            os: "macos",
            fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Text', Helvetica, sans-serif",
            fontSize: 48,
            textColor: "#ffffff",
            highlightColor: "#0058d0",
            highlightOpacity: 0.5,
            highlightRadius: 4,
            caretColor: "#007aff",
            caretWidth: 2,
            caretHeightOffset: 2,
            boundaryMode: "hidden",
            showCaret: false,
            blinkIdle: true,
            blinkFreq: 1.7,
            handles: false,
            contextMenu: false,
            menuStyle: "macos",
            desc: "Apple macOS signature blue text selection highlight (native drag selection)"
        },
        "macos_search": {
            id: "macos_search",
            name: "macOS Search Field",
            category: "macOS",
            os: "macos",
            fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Display', sans-serif",
            fontSize: 46,
            textColor: "#ffffff",
            highlightColor: "#0a60fe",
            highlightOpacity: 0.45,
            highlightRadius: 4,
            caretColor: "#0a60fe",
            caretWidth: 2,
            boundaryMode: "single_end",
            showCaret: true,
            blinkIdle: true,
            searchBarUi: true,
            desc: "Spotlight / Safari URL search bar typing and selection"
        },
        "macos_editor": {
            id: "macos_editor",
            name: "macOS Text Editor",
            category: "macOS",
            os: "macos",
            fontFamily: "Menlo, Monaco, monospace",
            fontSize: 42,
            textColor: "#e5e5e5",
            highlightColor: "#3e4451",
            highlightOpacity: 0.75,
            highlightRadius: 2,
            caretColor: "#528bff",
            caretWidth: 2,
            boundaryMode: "single_end",
            showCaret: true,
            blinkIdle: true,
            desc: "macOS TextEdit / Xcode style monospaced selection"
        },
        "macos_dark": {
            id: "macos_dark",
            name: "macOS Dark Mode",
            category: "macOS",
            os: "macos",
            fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Text', sans-serif",
            fontSize: 48,
            textColor: "#f5f5f7",
            highlightColor: "#1d61c4",
            highlightOpacity: 0.6,
            highlightRadius: 4,
            caretColor: "#007aff",
            caretWidth: 2,
            boundaryMode: "hidden",
            showCaret: false,
            blinkIdle: true,
            menuStyle: "macos",
            desc: "macOS Sonoma / Ventura dark mode high-contrast selection"
        },
        "macos_light": {
            id: "macos_light",
            name: "macOS Light Mode",
            category: "macOS",
            os: "macos",
            fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Text', sans-serif",
            fontSize: 48,
            textColor: "#1d1d1f",
            highlightColor: "#b3d7ff",
            highlightOpacity: 0.85,
            highlightRadius: 4,
            caretColor: "#007aff",
            caretWidth: 2,
            boundaryMode: "hidden",
            showCaret: false,
            blinkIdle: true,
            menuStyle: "macos",
            desc: "macOS Light appearance with translucent sky blue highlight"
        },

        // --- IOS / IPHONE PRESETS ---
        "ios_select": {
            id: "ios_select",
            name: "iPhone Text Selection",
            category: "iOS",
            os: "ios",
            fontFamily: "-apple-system, 'SF Pro Text', Helvetica, sans-serif",
            fontSize: 46,
            textColor: "#ffffff",
            highlightColor: "#007aff",
            highlightOpacity: 0.32,
            highlightRadius: 4,
            caretColor: "#007aff",
            caretWidth: 2.5,
            boundaryMode: "mobile_handles",
            showCaret: false,
            handles: true,
            handleStyle: "ios_lollipop",
            handleColor: "#007aff",
            handleRadius: 6,
            handleStemLength: 18,
            contextMenu: true,
            menuStyle: "ios_capsule",
            desc: "iOS native text selection with top-left & bottom-right lollipop pins"
        },
        "ios_typing": {
            id: "ios_typing",
            name: "iPhone Typing Cursor",
            category: "iOS",
            os: "ios",
            fontFamily: "-apple-system, 'SF Pro Text', sans-serif",
            fontSize: 46,
            textColor: "#ffffff",
            highlightColor: "#007aff",
            highlightOpacity: 0.32,
            caretColor: "#007aff",
            caretWidth: 2.5,
            boundaryMode: "single_end",
            showCaret: true,
            blinkIdle: true,
            blinkFreq: 2.0,
            handles: false,
            desc: "iOS bold blue rounded insertion cursor during active mobile typing"
        },
        "ios_search": {
            id: "ios_search",
            name: "iPhone Search Bar",
            category: "iOS",
            os: "ios",
            fontFamily: "-apple-system, 'SF Pro Text', sans-serif",
            fontSize: 42,
            textColor: "#ffffff",
            highlightColor: "#007aff",
            highlightOpacity: 0.35,
            caretColor: "#007aff",
            caretWidth: 2.5,
            boundaryMode: "single_end",
            showCaret: true,
            blinkIdle: true,
            handles: false,
            searchBarUi: true,
            desc: "iOS Safari / Spotlight rounded search input simulation"
        },
        "ios_field": {
            id: "ios_field",
            name: "iOS Input Field",
            category: "iOS",
            os: "ios",
            fontFamily: "-apple-system, 'SF Pro Text', sans-serif",
            fontSize: 44,
            textColor: "#ffffff",
            highlightColor: "#0a84ff",
            highlightOpacity: 0.35,
            caretColor: "#0a84ff",
            caretWidth: 2.5,
            boundaryMode: "single_end",
            showCaret: true,
            handles: false,
            desc: "iOS UIKit/SwiftUI dark-mode text field"
        },
        "ios_handles": {
            id: "ios_handles",
            name: "iOS Selection Handles",
            category: "iOS",
            os: "ios",
            fontFamily: "-apple-system, 'SF Pro Text', sans-serif",
            fontSize: 48,
            textColor: "#ffffff",
            highlightColor: "#007aff",
            highlightOpacity: 0.38,
            highlightRadius: 4,
            caretColor: "#007aff",
            caretWidth: 2.5,
            boundaryMode: "mobile_handles",
            showCaret: false,
            handles: true,
            handleStyle: "ios_lollipop",
            handleColor: "#007aff",
            handleRadius: 7,
            handleStemLength: 20,
            desc: "Emphasized iOS dual boundary selection handles expanding from center"
        },
        "ios_menu": {
            id: "ios_menu",
            name: "iOS Copy / Paste Menu",
            category: "iOS",
            os: "ios",
            fontFamily: "-apple-system, 'SF Pro Text', sans-serif",
            fontSize: 46,
            textColor: "#ffffff",
            highlightColor: "#007aff",
            highlightOpacity: 0.35,
            highlightRadius: 4,
            caretColor: "#007aff",
            caretWidth: 2.5,
            boundaryMode: "mobile_handles",
            showCaret: false,
            handles: true,
            handleStyle: "ios_lollipop",
            handleColor: "#007aff",
            handleRadius: 6,
            contextMenu: true,
            menuStyle: "ios_capsule",
            desc: "iPhone text selection with dark floating Copy | Cut | Select All capsule"
        },

        // --- ANDROID PRESETS ---
        "android_select": {
            id: "android_select",
            name: "Android Text Selection",
            category: "Android",
            os: "android",
            fontFamily: "Roboto, 'Noto Sans', sans-serif",
            fontSize: 46,
            textColor: "#ffffff",
            highlightColor: "#8ab4f8",
            highlightOpacity: 0.35,
            highlightRadius: 4,
            caretColor: "#8ab4f8",
            caretWidth: 2.5,
            boundaryMode: "mobile_handles",
            showCaret: false,
            handles: true,
            handleStyle: "android_teardrop",
            handleColor: "#8ab4f8",
            handleRadius: 7,
            contextMenu: false,
            menuStyle: "android_bar",
            desc: "Android Material You selection with left/right teardrop boundary pins"
        },
        "android_typing": {
            id: "android_typing",
            name: "Android Typing Cursor",
            category: "Android",
            os: "android",
            fontFamily: "Roboto, sans-serif",
            fontSize: 46,
            textColor: "#ffffff",
            highlightColor: "#4285f4",
            highlightOpacity: 0.35,
            caretColor: "#4285f4",
            caretWidth: 2.5,
            boundaryMode: "single_end",
            showCaret: true,
            blinkIdle: true,
            handles: false,
            desc: "Material Design blue typing caret"
        },
        "android_search": {
            id: "android_search",
            name: "Android Search Bar",
            category: "Android",
            os: "android",
            fontFamily: "Roboto, sans-serif",
            fontSize: 42,
            textColor: "#ffffff",
            highlightColor: "#8ab4f8",
            highlightOpacity: 0.35,
            caretColor: "#8ab4f8",
            caretWidth: 2.5,
            boundaryMode: "single_end",
            showCaret: true,
            searchBarUi: true,
            desc: "Google Pixel / Android Pill Search Bar typing animation"
        },
        "android_material": {
            id: "android_material",
            name: "Android Material Style",
            category: "Android",
            os: "android",
            fontFamily: "Roboto, sans-serif",
            fontSize: 46,
            textColor: "#e8eaed",
            highlightColor: "#a8c7fa",
            highlightOpacity: 0.32,
            highlightRadius: 4,
            caretColor: "#a8c7fa",
            caretWidth: 3,
            boundaryMode: "mobile_handles",
            showCaret: false,
            handles: true,
            handleStyle: "android_teardrop",
            handleColor: "#a8c7fa",
            handleRadius: 7,
            desc: "Material 3 dynamic pastel blue selection highlight and teardrops"
        },
        "android_handles": {
            id: "android_handles",
            name: "Android Selection Handles",
            category: "Android",
            os: "android",
            fontFamily: "Roboto, sans-serif",
            fontSize: 48,
            textColor: "#ffffff",
            highlightColor: "#38bdf8",
            highlightOpacity: 0.35,
            highlightRadius: 4,
            caretColor: "#38bdf8",
            caretWidth: 2.5,
            boundaryMode: "mobile_handles",
            showCaret: false,
            handles: true,
            handleStyle: "android_teardrop",
            handleColor: "#38bdf8",
            handleRadius: 8,
            desc: "High-visibility Android teardrop pins at both selection boundaries"
        },
        "android_toolbar": {
            id: "android_toolbar",
            name: "Android Floating Toolbar",
            category: "Android",
            os: "android",
            fontFamily: "Roboto, sans-serif",
            fontSize: 46,
            textColor: "#ffffff",
            highlightColor: "#8ab4f8",
            highlightOpacity: 0.35,
            highlightRadius: 4,
            caretColor: "#8ab4f8",
            caretWidth: 2.5,
            boundaryMode: "mobile_handles",
            showCaret: false,
            handles: true,
            handleStyle: "android_teardrop",
            handleColor: "#8ab4f8",
            handleRadius: 7,
            contextMenu: true,
            menuStyle: "android_bar",
            desc: "Android floating toolbar (Cut | Copy | Share) above selection"
        },

        // --- CUSTOM / CREATIVE MOTION PRESETS ---
        "minimal_typing": {
            id: "minimal_typing",
            name: "Minimal Typing",
            category: "Custom",
            os: "custom",
            fontFamily: "Inter, 'Plus Jakarta Sans', sans-serif",
            fontSize: 50,
            textColor: "#ffffff",
            highlightColor: "#ffffff",
            highlightOpacity: 0.25,
            highlightRadius: 4,
            caretColor: "#ffffff",
            caretWidth: 2,
            boundaryMode: "single_end",
            showCaret: true,
            blinkIdle: true,
            blinkFreq: 1.5,
            handles: false,
            desc: "Ultra-clean Swiss minimal typing cursor with subtle white selection"
        },
        "code_editor": {
            id: "code_editor",
            name: "Code Editor Typing",
            category: "Custom",
            os: "custom",
            fontFamily: "'JetBrains Mono', 'Fira Code', Consolas, monospace",
            fontSize: 40,
            textColor: "#e2e8f0",
            highlightColor: "#38bdf8",
            highlightOpacity: 0.3,
            highlightRadius: 2,
            caretColor: "#38bdf8",
            caretWidth: 2.5,
            boundaryMode: "single_end",
            showCaret: true,
            blinkIdle: true,
            handles: false,
            desc: "Developer IDE monospaced font with electric cyan active caret"
        },
        "terminal_typing": {
            id: "terminal_typing",
            name: "Terminal Typing",
            category: "Custom",
            os: "custom",
            fontFamily: "'JetBrains Mono', 'Courier New', monospace",
            fontSize: 42,
            textColor: "#4ade80",
            highlightColor: "#166534",
            highlightOpacity: 0.9,
            highlightRadius: 0,
            caretColor: "#4ade80",
            caretWidth: 10,
            caretStyle: "block",
            boundaryMode: "single_end",
            showCaret: true,
            blinkIdle: true,
            blinkFreq: 2.2,
            handles: false,
            desc: "Retro CLI terminal command typing with solid green block cursor"
        },
        "search_bar": {
            id: "search_bar",
            name: "Search Bar Typing",
            category: "Custom",
            os: "custom",
            fontFamily: "Inter, sans-serif",
            fontSize: 44,
            textColor: "#ffffff",
            highlightColor: "#38bdf8",
            highlightOpacity: 0.45,
            highlightRadius: 4,
            caretColor: "#38bdf8",
            caretWidth: 2,
            boundaryMode: "single_end",
            showCaret: true,
            searchBarUi: true,
            desc: "Universal search field with icon, typing, and instant clear"
        },
        "editorial_select": {
            id: "editorial_select",
            name: "Editorial Text Selection",
            category: "Custom",
            os: "custom",
            fontFamily: "Georgia, 'Playfair Display', serif",
            fontSize: 52,
            textColor: "#fef08a",
            highlightColor: "#ca8a04",
            highlightOpacity: 0.45,
            highlightRadius: 2,
            caretColor: "#facc15",
            caretWidth: 2,
            boundaryMode: "dual_carets",
            showCaret: true,
            handles: false,
            desc: "Warm publication editorial highlight for serif typography"
        },
        "cinematic_replace": {
            id: "cinematic_replace",
            name: "Cinematic Text Replacement",
            category: "Custom",
            os: "custom",
            fontFamily: "'Plus Jakarta Sans', sans-serif",
            fontSize: 50,
            textColor: "#ffffff",
            highlightColor: "#ec4899",
            highlightOpacity: 0.55,
            highlightRadius: 4,
            caretColor: "#f43f5e",
            caretWidth: 3,
            boundaryMode: "single_end",
            showCaret: true,
            blinkIdle: true,
            handles: false,
            desc: "Snappy commercial sequence: types a phrase, selects it, deletes it, and types replacement"
        }
    };

    // =========================================================================
    // 2. UNICODE GRAPHEME INDEXING & TARGET RANGE RESOLUTION
    // =========================================================================

    function splitGraphemes(str) {
        var s = String(str || "");
        var clusters = [];
        if (typeof Intl !== "undefined" && typeof Intl.Segmenter === "function") {
            try {
                var seg = new Intl.Segmenter("en", { granularity: "grapheme" });
                var it = seg.segment(s);
                var idx = 0;
                for (var item of it) {
                    clusters.push({
                        text: item.segment,
                        codeUnitStart: item.index,
                        codeUnitEnd: item.index + item.segment.length,
                        graphemeIndex: idx++
                    });
                }
                return clusters;
            } catch (eSeg) {}
        }
        var i = 0;
        var gIdx = 0;
        while (i < s.length) {
            var start = i;
            var code = s.charCodeAt(i);
            i += (code >= 0xD800 && code <= 0xDBFF && i + 1 < s.length) ? 2 : 1;
            while (i < s.length) {
                var next = s.charCodeAt(i);
                if ((next >= 0x0300 && next <= 0x036F) || next === 0xFE0F || next === 0xFE0E) {
                    i++;
                } else if (next === 0x200D && i + 1 < s.length) {
                    i++;
                    var nc = s.charCodeAt(i);
                    i += (nc >= 0xD800 && nc <= 0xDBFF && i + 1 < s.length) ? 2 : 1;
                } else {
                    break;
                }
            }
            clusters.push({
                text: s.slice(start, i),
                codeUnitStart: start,
                codeUnitEnd: i,
                graphemeIndex: gIdx++
            });
        }
        return clusters;
    }

    function resolveTextRange(text, rangeSpec) {
        var str = String(text || "");
        var clusters = splitGraphemes(str);
        var total = clusters.length;
        var spec = rangeSpec || {};
        var mode = String(spec.mode || "all");

        if (mode === "all") {
            return { start: 0, end: total, matchedText: str, occurrenceCount: 1, warning: null };
        }
        if (mode === "indices") {
            var s = Math.max(0, Math.min(total, Math.round(Number(spec.startIndex || 0))));
            var e = Math.max(0, Math.min(total, Math.round(Number(spec.endIndex !== undefined ? spec.endIndex : total))));
            var minI = Math.min(s, e);
            var maxI = Math.max(s, e);
            return {
                start: minI,
                end: maxI,
                matchedText: clusters.slice(minI, maxI).map(function (c) { return c.text; }).join(""),
                occurrenceCount: 1,
                warning: null
            };
        }

        var query = String(spec.query || "");
        if (!query) {
            return { start: 0, end: total, matchedText: str, occurrenceCount: 0, warning: "Empty query; defaulted to full text" };
        }

        var matches = [];
        var searchFrom = 0;
        var caseSensitive = spec.caseSensitive !== false;
        var hay = caseSensitive ? str : str.toLowerCase();
        var needle = caseSensitive ? query : query.toLowerCase();

        while (searchFrom <= hay.length - needle.length) {
            var pos = hay.indexOf(needle, searchFrom);
            if (pos === -1) break;
            if (mode === "word") {
                var prevCh = pos > 0 ? str.charAt(pos - 1) : " ";
                var nextCh = pos + query.length < str.length ? str.charAt(pos + query.length) : " ";
                var isWordBoundary = /[\s.,!?;:'"()\[\]{}<>\-\/\n\r]/.test(prevCh) && /[\s.,!?;:'"()\[\]{}<>\-\/\n\r]/.test(nextCh);
                if (!isWordBoundary) {
                    searchFrom = pos + 1;
                    continue;
                }
            }
            var gStart = 0;
            var gEnd = total;
            for (var g = 0; g < clusters.length; g++) {
                if (clusters[g].codeUnitStart <= pos) gStart = g;
                if (clusters[g].codeUnitEnd >= pos + query.length) { gEnd = g + 1; break; }
            }
            matches.push({ start: gStart, end: gEnd, text: str.slice(pos, pos + query.length) });
            searchFrom = pos + Math.max(1, needle.length);
        }

        if (matches.length === 0) {
            return { start: 0, end: total, matchedText: str, occurrenceCount: 0, warning: "Target text '" + query + "' not found; defaulted to full text" };
        }

        var occ = String(spec.occurrence || "first");
        var chosen = matches[0];
        if (occ === "second" && matches.length >= 2) chosen = matches[1];
        else if (occ === "last") chosen = matches[matches.length - 1];
        else if (occ === "index") {
            var idx = Math.max(0, Math.min(matches.length - 1, Math.round(Number(spec.matchIndex || 0))));
            chosen = matches[idx];
        }

        return {
            start: chosen.start,
            end: chosen.end,
            matchedText: chosen.text,
            occurrenceCount: matches.length,
            warning: null
        };
    }

    // =========================================================================
    // 2B. V2.5 SETTINGS & PRESET ENGINE (PHASE 0 — V3 SCHEMA, PROVENANCE, MIGRATION)
    // =========================================================================

    var V3_SCHEMA_VERSION = 3;

    var GLOBAL_DEFAULTS_V3 = {
        version: 3,
        presetId: "win11_select",
        platform: "Windows",
        recipeId: "none",
        geometry: {
            measurementMode: "auto_advance",
            tracking: 0,
            leadingMultiplier: 1.35,
            paddingX: 2,
            paddingY: 4,
            sideBearingBias: 0,
            spaceScale: 1,
            baselineOffset: 0,
            maxProbeChars: 400
        },
        highlight: {
            enabled: true,
            style: "solid",
            color: "#0078D7",
            opacity: 38,
            cornerRadius: 0,
            cornerRule: "all",
            newlineBehavior: "trim",
            selectedTextColorEnabled: false,
            selectedTextColor: "#ffffff"
        },
        caret: {
            enabled: true,
            style: "vertical_line",
            color: "#007aff",
            width: 2.5,
            heightOffset: 0,
            blinkIdle: true,
            blinkFreq: 1.8
        },
        boundary: {
            mode: "single_end",
            showStart: false,
            showEnd: true,
            startStyle: "vertical_line",
            endStyle: "vertical_line",
            startColor: "#007aff",
            endColor: "#007aff",
            height: 0,
            opacity: 100,
            offsetX: 0,
            offsetY: 0
        },
        handles: {
            enabled: false,
            type: "ios_lollipop",
            color: "#007aff",
            radius: 6,
            stemLength: 18,
            rotation: 0,
            collapsedMode: "single_center"
        },
        menu: {
            enabled: false,
            style: "ios_capsule",
            position: "above",
            autoFlip: true,
            anim: "pop_in",
            trigger: "complete",
            items: ["Copy", "Cut", "Select All"],
            shadow: true
        },
        pointer: {
            enabled: false,
            type: "none",
            color: "#ffffff",
            size: 16,
            offsetX: 0,
            offsetY: 0,
            clickPulse: true
        },
        magnifier: {
            enabled: false,
            zoom: 1.6,
            radius: 32,
            offsetY: -54,
            borderColor: "#ffffff",
            showCrosshair: false
        },
        timing: {
            fps: 30,
            introDuration: 0.4,
            typingSpeedCps: 15,
            selectionDuration: 0.75,
            holdDuration: 0.8,
            outroDuration: 0.4
        },
        animation: {
            mode: "selection_only",
            direction: "l2r",
            easing: "ease_in_out",
            motionStyle: "smooth_sweep",
            introPreset: "none",
            introTarget: "all",
            introEasing: "ease_out",
            outroPreset: "none",
            outroTarget: "overlay_only",
            outroEasing: "ease_in_out",
            stages: { intro: false, typing: false, selection: true, hold: true, outro: false, staticInstant: false }
        },
        text: {
            inputMode: "create_new",
            previewText: "Build Your Business",
            replacementText: "STUDIO",
            fontFamily: "Inter",
            fontSize: 48,
            textColor: "#ffffff",
            align: "left",
            rangeSpec: { mode: "all" }
        },
        debug: {
            showCaretStops: false,
            showBaselines: false,
            showInkBoxes: false,
            showSafeMargins: false,
            showTimingHud: false
        }
    };

    var PLATFORM_SPECS_V3 = {
        Windows: {
            highlight: { color: "#0078D7", opacity: 55, cornerRadius: 0, cornerRule: "none", newlineBehavior: "extend_space", selectedTextColorEnabled: true, selectedTextColor: "#ffffff" },
            caret: { style: "vertical_line", color: "#ffffff", width: 2, blinkFreq: 1.9 },
            handles: { enabled: false, type: "none" },
            menu: { style: "macos_popover", position: "above" },
            pointer: { type: "mouse_ibeam" }
        },
        macOS: {
            highlight: { color: "#0A84FF", opacity: 45, cornerRadius: 3, cornerRule: "outer_only", newlineBehavior: "extend_space", selectedTextColorEnabled: false, selectedTextColor: "#ffffff" },
            caret: { style: "vertical_line", color: "#0A84FF", width: 2, blinkFreq: 1.75 },
            handles: { enabled: false, type: "none" },
            menu: { style: "macos_popover", position: "above" },
            pointer: { type: "mouse_ibeam" }
        },
        iOS: {
            highlight: { color: "#007AFF", opacity: 28, cornerRadius: 3, cornerRule: "outer_only", newlineBehavior: "trim", selectedTextColorEnabled: false, selectedTextColor: "#ffffff" },
            caret: { style: "rounded_bar", color: "#007AFF", width: 2.5, blinkFreq: 1.8 },
            handles: { enabled: true, type: "ios_lollipop", color: "#007AFF", radius: 5.5, stemLength: 18 },
            menu: { enabled: true, style: "ios_capsule", position: "above", autoFlip: true, items: ["Copy", "Look Up", "Translate", "Share"] },
            pointer: { type: "touch_dot" }
        },
        Android: {
            highlight: { color: "#1A73E8", opacity: 32, cornerRadius: 2, cornerRule: "all", newlineBehavior: "trim", selectedTextColorEnabled: false, selectedTextColor: "#ffffff" },
            caret: { style: "vertical_line", color: "#1A73E8", width: 2.5, blinkFreq: 1.8 },
            handles: { enabled: true, type: "android_teardrop", color: "#1A73E8", radius: 7, stemLength: 16 },
            menu: { enabled: true, style: "android_bar", position: "above", autoFlip: true, items: ["Copy", "Share", "Select all"] },
            pointer: { type: "touch_ripple" }
        },
        Custom: {
            highlight: { color: "#F59E0B", opacity: 65, cornerRadius: 4, cornerRule: "all", newlineBehavior: "trim" },
            caret: { style: "thick_bar", color: "#F59E0B", width: 4 },
            handles: { enabled: false, type: "none" }
        }
    };

    var SELECTION_RECIPES_V3 = {
        none: { id: "none", name: "Preset Default", patch: {} },
        desktop_double_click_word: {
            id: "desktop_double_click_word",
            name: "Desktop Double-Click Word",
            patch: {
                animation: { mode: "instant_selection", direction: "center_out", easing: "ease_out" },
                pointer: { enabled: true, type: "mouse_ibeam", clickPulse: true },
                boundary: { mode: "hidden" }
            }
        },
        desktop_drag_phrase: {
            id: "desktop_drag_phrase",
            name: "Desktop Mouse Drag Sweep",
            patch: {
                animation: { mode: "selection_only", direction: "l2r", motionStyle: "smooth_sweep" },
                pointer: { enabled: true, type: "mouse_ibeam", clickPulse: false },
                boundary: { mode: "single_end" }
            }
        },
        mobile_long_press_handle_drag: {
            id: "mobile_long_press_handle_drag",
            name: "Mobile Long-Press + Handle Drag",
            patch: {
                animation: { mode: "selection_only", direction: "l2r", motionStyle: "handle_drag" },
                boundary: { mode: "mobile_handles" },
                handles: { enabled: true },
                menu: { enabled: true, trigger: "complete", autoFlip: true },
                pointer: { enabled: true, type: "touch_ripple", clickPulse: true },
                magnifier: { enabled: true }
            }
        },
        terminal_block_select: {
            id: "terminal_block_select",
            name: "Terminal Block Caret & Select",
            patch: {
                caret: { style: "block", width: 14 },
                highlight: { style: "solid", cornerRadius: 0, cornerRule: "none", newlineBehavior: "full_width", selectedTextColorEnabled: true, selectedTextColor: "#090b0e" },
                boundary: { mode: "single_end", endStyle: "block" }
            }
        },
        highlighter_marker_sweep: {
            id: "highlighter_marker_sweep",
            name: "Editorial Marker Sweep",
            patch: {
                highlight: { style: "marker", opacity: 80, cornerRadius: 4, cornerRule: "all" },
                boundary: { mode: "hidden" },
                handles: { enabled: false }
            }
        },
        type_then_correct_all: {
            id: "type_then_correct_all",
            name: "Type -> Select All -> Replace",
            patch: {
                animation: { mode: "type_select_replace", direction: "r2l" }
            }
        }
    };

    function deepCloneV3(obj) {
        if (obj === null || typeof obj !== "object") return obj;
        if (Array.isArray(obj)) return obj.map(deepCloneV3);
        var out = {};
        var keys = Object.keys(obj);
        for (var i = 0; i < keys.length; i++) {
            out[keys[i]] = deepCloneV3(obj[keys[i]]);
        }
        return out;
    }

    function normalizeHexColorV3(col, fallback) {
        if (typeof col !== "string") return fallback;
        var s = col.trim();
        if (/^#[0-9a-fA-F]{6}$/.test(s)) return s.toLowerCase();
        if (/^#[0-9a-fA-F]{3}$/.test(s)) {
            return ("#" + s[1] + s[1] + s[2] + s[2] + s[3] + s[3]).toLowerCase();
        }
        return fallback;
    }

    function clampNumV3(val, min, max, fallback) {
        var n = Number(val);
        if (!isFinite(n) || isNaN(n)) return fallback;
        if (n < min) return min;
        if (n > max) return max;
        return n;
    }

    function pickEnumV3(val, allowed, fallback) {
        var s = String(val || "");
        for (var i = 0; i < allowed.length; i++) {
            if (allowed[i] === s) return s;
        }
        return fallback;
    }

    function validateAndClampV3(cfg) {
        var c = deepCloneV3(cfg || GLOBAL_DEFAULTS_V3);
        c.version = V3_SCHEMA_VERSION;
        c.geometry = c.geometry || {};
        c.geometry.measurementMode = pickEnumV3(c.geometry.measurementMode, ["auto_advance", "ink_fallback", "monospace_grid"], "auto_advance");
        c.geometry.tracking = clampNumV3(c.geometry.tracking, -200, 500, 0);
        c.geometry.leadingMultiplier = clampNumV3(c.geometry.leadingMultiplier, 0.7, 3.0, 1.35);
        c.geometry.paddingX = clampNumV3(c.geometry.paddingX, -20, 60, 2);
        c.geometry.paddingY = clampNumV3(c.geometry.paddingY, -20, 60, 4);
        c.geometry.sideBearingBias = clampNumV3(c.geometry.sideBearingBias, -0.5, 0.5, 0);
        c.geometry.spaceScale = clampNumV3(c.geometry.spaceScale, 0.3, 3.0, 1);
        c.geometry.baselineOffset = clampNumV3(c.geometry.baselineOffset, -100, 100, 0);
        c.geometry.maxProbeChars = Math.round(clampNumV3(c.geometry.maxProbeChars, 20, 1000, 400));

        c.highlight = c.highlight || {};
        c.highlight.enabled = c.highlight.enabled !== false;
        c.highlight.style = pickEnumV3(c.highlight.style, ["solid", "underline", "half_height", "pill", "marker"], "solid");
        c.highlight.color = normalizeHexColorV3(c.highlight.color, "#0078d7");
        c.highlight.opacity = clampNumV3(c.highlight.opacity, 0, 100, 38);
        c.highlight.cornerRadius = clampNumV3(c.highlight.cornerRadius, 0, 64, 0);
        c.highlight.cornerRule = pickEnumV3(c.highlight.cornerRule, ["all", "outer_only", "first_last", "none"], "all");
        c.highlight.newlineBehavior = pickEnumV3(c.highlight.newlineBehavior, ["trim", "extend_space", "full_width"], "trim");
        c.highlight.selectedTextColorEnabled = !!c.highlight.selectedTextColorEnabled;
        c.highlight.selectedTextColor = normalizeHexColorV3(c.highlight.selectedTextColor, "#ffffff");

        c.caret = c.caret || {};
        c.caret.enabled = c.caret.enabled !== false;
        c.caret.style = pickEnumV3(c.caret.style, ["vertical_line", "thick_bar", "underline", "block", "rounded_bar"], "vertical_line");
        c.caret.color = normalizeHexColorV3(c.caret.color, "#007aff");
        c.caret.width = clampNumV3(c.caret.width, 0.5, 40, 2.5);
        c.caret.heightOffset = clampNumV3(c.caret.heightOffset, -60, 60, 0);
        c.caret.blinkIdle = c.caret.blinkIdle !== false;
        c.caret.blinkFreq = clampNumV3(c.caret.blinkFreq, 0.1, 10, 1.8);

        c.boundary = c.boundary || {};
        c.boundary.mode = pickEnumV3(c.boundary.mode, Object.keys(BOUNDARY_MODES), "single_end");
        c.boundary.startStyle = pickEnumV3(c.boundary.startStyle, Object.keys(BOUNDARY_STYLES), "vertical_line");
        c.boundary.endStyle = pickEnumV3(c.boundary.endStyle, Object.keys(BOUNDARY_STYLES), "vertical_line");
        c.boundary.startColor = normalizeHexColorV3(c.boundary.startColor, c.caret.color);
        c.boundary.endColor = normalizeHexColorV3(c.boundary.endColor, c.caret.color);
        c.boundary.height = clampNumV3(c.boundary.height, 0, 400, 0);
        c.boundary.opacity = clampNumV3(c.boundary.opacity, 0, 100, 100);
        c.boundary.offsetX = clampNumV3(c.boundary.offsetX, -100, 100, 0);
        c.boundary.offsetY = clampNumV3(c.boundary.offsetY, -100, 100, 0);

        c.handles = c.handles || {};
        c.handles.enabled = !!c.handles.enabled;
        c.handles.type = pickEnumV3(c.handles.type, ["ios_lollipop", "android_teardrop", "lollipop", "teardrop", "none"], "ios_lollipop");
        c.handles.color = normalizeHexColorV3(c.handles.color, c.caret.color);
        c.handles.radius = clampNumV3(c.handles.radius, 2, 32, 6);
        c.handles.stemLength = clampNumV3(c.handles.stemLength, 4, 80, 18);
        c.handles.rotation = clampNumV3(c.handles.rotation, -180, 180, 0);
        c.handles.collapsedMode = pickEnumV3(c.handles.collapsedMode, ["single_center", "hidden"], "single_center");

        c.menu = c.menu || {};
        c.menu.enabled = !!c.menu.enabled;
        c.menu.style = pickEnumV3(c.menu.style, ["ios_capsule", "android_bar", "macos_popover", "custom"], "ios_capsule");
        c.menu.position = pickEnumV3(c.menu.position, ["above", "below", "auto"], "above");
        c.menu.autoFlip = c.menu.autoFlip !== false;
        c.menu.anim = pickEnumV3(c.menu.anim, ["pop_in", "fade_in", "slide_up", "none"], "pop_in");
        c.menu.trigger = pickEnumV3(c.menu.trigger, ["complete", "immediate", "hold"], "complete");
        if (!Array.isArray(c.menu.items) || c.menu.items.length === 0) c.menu.items = ["Copy", "Cut", "Select All"];
        c.menu.shadow = c.menu.shadow !== false;

        c.pointer = c.pointer || {};
        c.pointer.enabled = !!c.pointer.enabled;
        c.pointer.type = pickEnumV3(c.pointer.type, ["none", "mouse_ibeam", "mouse_arrow", "touch_dot", "touch_ripple"], "none");
        c.pointer.color = normalizeHexColorV3(c.pointer.color, "#ffffff");
        c.pointer.size = clampNumV3(c.pointer.size, 6, 64, 16);
        c.pointer.offsetX = clampNumV3(c.pointer.offsetX, -200, 200, 0);
        c.pointer.offsetY = clampNumV3(c.pointer.offsetY, -200, 200, 0);
        c.pointer.clickPulse = c.pointer.clickPulse !== false;

        c.magnifier = c.magnifier || {};
        c.magnifier.enabled = !!c.magnifier.enabled;
        c.magnifier.zoom = clampNumV3(c.magnifier.zoom, 1.0, 4.0, 1.6);
        c.magnifier.radius = clampNumV3(c.magnifier.radius, 12, 100, 32);
        c.magnifier.offsetY = clampNumV3(c.magnifier.offsetY, -160, 160, -54);
        c.magnifier.borderColor = normalizeHexColorV3(c.magnifier.borderColor, "#ffffff");
        c.magnifier.showCrosshair = !!c.magnifier.showCrosshair;

        c.timing = c.timing || {};
        c.timing.fps = clampNumV3(c.timing.fps, 12, 120, 30);
        c.timing.introDuration = clampNumV3(c.timing.introDuration, 0.05, 10, 0.4);
        c.timing.typingSpeedCps = clampNumV3(c.timing.typingSpeedCps, 1, 120, 15);
        c.timing.selectionDuration = clampNumV3(c.timing.selectionDuration, 0.05, 15, 0.75);
        c.timing.holdDuration = clampNumV3(c.timing.holdDuration, 0, 30, 0.8);
        c.timing.outroDuration = clampNumV3(c.timing.outroDuration, 0.05, 10, 0.4);

        c.animation = c.animation || {};
        c.animation.mode = pickEnumV3(c.animation.mode, Object.keys(ANIMATION_MODES), "selection_only");
        c.animation.direction = pickEnumV3(c.animation.direction, Object.keys(SELECTION_DIRECTIONS), "l2r");
        c.animation.easing = String(c.animation.easing || "ease_in_out");
        c.animation.motionStyle = String(c.animation.motionStyle || "smooth_sweep");
        c.animation.introPreset = String(c.animation.introPreset || "none");
        c.animation.introTarget = String(c.animation.introTarget || "all");
        c.animation.introEasing = String(c.animation.introEasing || "ease_out");
        c.animation.outroPreset = String(c.animation.outroPreset || "none");
        c.animation.outroTarget = String(c.animation.outroTarget || "overlay_only");
        c.animation.outroEasing = String(c.animation.outroEasing || "ease_in_out");

        c.text = c.text || {};
        c.text.inputMode = pickEnumV3(c.text.inputMode, ["create_new", "existing_text", "overlay_only"], "create_new");
        c.text.previewText = String(c.text.previewText !== undefined ? c.text.previewText : "Build Your Business");
        c.text.replacementText = String(c.text.replacementText !== undefined ? c.text.replacementText : "STUDIO");
        c.text.fontFamily = String(c.text.fontFamily || "Inter");
        c.text.fontSize = clampNumV3(c.text.fontSize, 8, 400, 48);
        c.text.textColor = normalizeHexColorV3(c.text.textColor, "#ffffff");
        c.text.align = pickEnumV3(c.text.align, ["left", "center", "right"], "left");
        c.text.rangeSpec = c.text.rangeSpec || { mode: "all" };

        c.debug = c.debug || {};
        c.debug.showCaretStops = !!c.debug.showCaretStops;
        c.debug.showBaselines = !!c.debug.showBaselines;
        c.debug.showInkBoxes = !!c.debug.showInkBoxes;
        c.debug.showSafeMargins = !!c.debug.showSafeMargins;
        c.debug.showTimingHud = !!c.debug.showTimingHud;

        return c;
    }

    function migrateConfigToV3(rawConfig) {
        if (!rawConfig || typeof rawConfig !== "object") {
            return validateAndClampV3(deepCloneV3(GLOBAL_DEFAULTS_V3));
        }
        if (rawConfig.version === 3 && rawConfig.highlight && rawConfig.caret && rawConfig.geometry) {
            return validateAndClampV3(mergeLayerWithProvenance(deepCloneV3(GLOBAL_DEFAULTS_V3), rawConfig, "user", {}));
        }
        var v3 = deepCloneV3(GLOBAL_DEFAULTS_V3);
        if (rawConfig.id || rawConfig.presetId) v3.presetId = String(rawConfig.presetId || rawConfig.id);
        if (rawConfig.os || rawConfig.platform) v3.platform = String(rawConfig.platform || rawConfig.os);
        if (rawConfig.recipeId) v3.recipeId = String(rawConfig.recipeId);

        if (rawConfig.tracking !== undefined) v3.geometry.tracking = rawConfig.tracking;
        if (rawConfig.calibration && typeof rawConfig.calibration === "object") {
            if (rawConfig.calibration.baselineOffset !== undefined) v3.geometry.baselineOffset = rawConfig.calibration.baselineOffset;
            if (rawConfig.calibration.highlightPadding !== undefined) v3.geometry.paddingY = rawConfig.calibration.highlightPadding;
        }

        if (rawConfig.highlightColor !== undefined) v3.highlight.color = rawConfig.highlightColor;
        if (rawConfig.highlightOpacity !== undefined) {
            var op = Number(rawConfig.highlightOpacity);
            v3.highlight.opacity = op <= 1 ? Math.round(op * 100) : op;
        }
        if (rawConfig.highlightRadius !== undefined) v3.highlight.cornerRadius = rawConfig.highlightRadius;
        if (rawConfig.highlightStyle !== undefined) v3.highlight.style = rawConfig.highlightStyle;
        if (rawConfig.cornerRule !== undefined) v3.highlight.cornerRule = rawConfig.cornerRule;
        if (rawConfig.newlineBehavior !== undefined) v3.highlight.newlineBehavior = rawConfig.newlineBehavior;
        if (rawConfig.selectedTextColorEnabled !== undefined) v3.highlight.selectedTextColorEnabled = !!rawConfig.selectedTextColorEnabled;
        if (rawConfig.selectedTextColor !== undefined) v3.highlight.selectedTextColor = rawConfig.selectedTextColor;

        if (rawConfig.caretColor !== undefined) v3.caret.color = rawConfig.caretColor;
        if (rawConfig.caretStyle !== undefined) v3.caret.style = rawConfig.caretStyle;
        if (rawConfig.caretWidth !== undefined) v3.caret.width = rawConfig.caretWidth;
        if (rawConfig.caretHeightOffset !== undefined) v3.caret.heightOffset = rawConfig.caretHeightOffset;
        if (rawConfig.blinkIdle !== undefined) v3.caret.blinkIdle = rawConfig.blinkIdle !== false;
        if (rawConfig.blinkFreq !== undefined) v3.caret.blinkFreq = rawConfig.blinkFreq;

        if (rawConfig.boundaryMode !== undefined) v3.boundary.mode = rawConfig.boundaryMode;
        else if (rawConfig.handles) v3.boundary.mode = "mobile_handles";
        else if (rawConfig.showCaret === false) v3.boundary.mode = "hidden";
        if (rawConfig.showStartBoundary !== undefined) v3.boundary.showStart = !!rawConfig.showStartBoundary;
        if (rawConfig.showEndBoundary !== undefined) v3.boundary.showEnd = !!rawConfig.showEndBoundary;
        if (rawConfig.startBoundaryStyle !== undefined) v3.boundary.startStyle = rawConfig.startBoundaryStyle;
        if (rawConfig.endBoundaryStyle !== undefined) v3.boundary.endStyle = rawConfig.endBoundaryStyle;
        if (rawConfig.startBoundaryColor !== undefined) v3.boundary.startColor = rawConfig.startBoundaryColor;
        if (rawConfig.endBoundaryColor !== undefined) v3.boundary.endColor = rawConfig.endBoundaryColor;
        if (rawConfig.boundaryHeight !== undefined) v3.boundary.height = rawConfig.boundaryHeight;
        if (rawConfig.boundaryOpacity !== undefined) v3.boundary.opacity = rawConfig.boundaryOpacity;
        if (rawConfig.boundaryOffsetX !== undefined) v3.boundary.offsetX = rawConfig.boundaryOffsetX;
        if (rawConfig.boundaryOffsetY !== undefined) v3.boundary.offsetY = rawConfig.boundaryOffsetY;

        if (rawConfig.handles !== undefined) v3.handles.enabled = !!rawConfig.handles;
        if (rawConfig.handleStyle !== undefined) v3.handles.type = rawConfig.handleStyle;
        if (rawConfig.handleColor !== undefined) v3.handles.color = rawConfig.handleColor;
        if (rawConfig.handleRadius !== undefined) v3.handles.radius = rawConfig.handleRadius;
        if (rawConfig.handleStemLength !== undefined) v3.handles.stemLength = rawConfig.handleStemLength;
        if (rawConfig.handleRotation !== undefined) v3.handles.rotation = rawConfig.handleRotation;

        if (rawConfig.contextMenu !== undefined) v3.menu.enabled = !!rawConfig.contextMenu;
        if (rawConfig.menuStyle !== undefined) v3.menu.style = rawConfig.menuStyle;
        if (rawConfig.menuPosition !== undefined) v3.menu.position = rawConfig.menuPosition;
        if (rawConfig.menuAnim !== undefined) v3.menu.anim = rawConfig.menuAnim;
        if (rawConfig.menuTrigger !== undefined) v3.menu.trigger = rawConfig.menuTrigger;
        if (Array.isArray(rawConfig.menuItems)) v3.menu.items = rawConfig.menuItems.slice();

        if (rawConfig.pointerType !== undefined) {
            v3.pointer.type = rawConfig.pointerType;
            v3.pointer.enabled = rawConfig.pointerType !== "none";
        }
        if (rawConfig.magnifierEnabled !== undefined) v3.magnifier.enabled = !!rawConfig.magnifierEnabled;

        if (rawConfig.fps !== undefined) v3.timing.fps = rawConfig.fps;
        if (rawConfig.introDuration !== undefined) v3.timing.introDuration = rawConfig.introDuration;
        if (rawConfig.typingCps !== undefined) v3.timing.typingSpeedCps = rawConfig.typingCps;
        if (rawConfig.selectionDuration !== undefined) v3.timing.selectionDuration = rawConfig.selectionDuration;
        if (rawConfig.holdDuration !== undefined) v3.timing.holdDuration = rawConfig.holdDuration;
        if (rawConfig.outroDuration !== undefined) v3.timing.outroDuration = rawConfig.outroDuration;

        if (rawConfig.animationMode !== undefined) v3.animation.mode = rawConfig.animationMode;
        if (rawConfig.selectionDirection !== undefined) v3.animation.direction = rawConfig.selectionDirection;
        if (rawConfig.selectionEasing !== undefined) v3.animation.easing = rawConfig.selectionEasing;
        if (rawConfig.selectionMotionStyle !== undefined) v3.animation.motionStyle = rawConfig.selectionMotionStyle;
        if (rawConfig.introPreset !== undefined) v3.animation.introPreset = rawConfig.introPreset;
        if (rawConfig.introTarget !== undefined) v3.animation.introTarget = rawConfig.introTarget;
        if (rawConfig.introEasing !== undefined) v3.animation.introEasing = rawConfig.introEasing;
        if (rawConfig.outroPreset !== undefined) v3.animation.outroPreset = rawConfig.outroPreset;
        if (rawConfig.outroTarget !== undefined) v3.animation.outroTarget = rawConfig.outroTarget;
        if (rawConfig.outroEasing !== undefined) v3.animation.outroEasing = rawConfig.outroEasing;

        if (rawConfig.inputMode !== undefined) v3.text.inputMode = rawConfig.inputMode;
        if (rawConfig.previewText !== undefined) v3.text.previewText = rawConfig.previewText;
        else if (rawConfig.initialText !== undefined) v3.text.previewText = rawConfig.initialText;
        if (rawConfig.replacementText !== undefined) v3.text.replacementText = rawConfig.replacementText;
        if (rawConfig.fontFamily !== undefined) v3.text.fontFamily = rawConfig.fontFamily;
        if (rawConfig.fontSize !== undefined) v3.text.fontSize = rawConfig.fontSize;
        if (rawConfig.textColor !== undefined) v3.text.textColor = rawConfig.textColor;
        if (rawConfig.alignment !== undefined) v3.text.align = rawConfig.alignment;
        if (rawConfig.rangeSpec !== undefined) v3.text.rangeSpec = deepCloneV3(rawConfig.rangeSpec);

        if (rawConfig.debugOverlay) {
            v3.debug.showCaretStops = true;
            v3.debug.showBaselines = true;
            v3.debug.showInkBoxes = true;
        }
        return validateAndClampV3(v3);
    }

    function mergeLayerWithProvenance(target, patch, layerName, provenance, prefix) {
        if (!patch || typeof patch !== "object") return target;
        var keys = Object.keys(patch);
        for (var i = 0; i < keys.length; i++) {
            var k = keys[i];
            var val = patch[k];
            if (val === undefined) continue;
            var pathKey = prefix ? (prefix + "." + k) : k;
            if (val !== null && typeof val === "object" && !Array.isArray(val) && target[k] && typeof target[k] === "object" && !Array.isArray(target[k])) {
                mergeLayerWithProvenance(target[k], val, layerName, provenance, pathKey);
            } else {
                target[k] = deepCloneV3(val);
                if (provenance) provenance[pathKey] = layerName;
            }
        }
        return target;
    }

    function resolveConfigV3(layers) {
        layers = layers || {};
        var provenance = {};
        var config = deepCloneV3(GLOBAL_DEFAULTS_V3);
        mergeLayerWithProvenance(config, GLOBAL_DEFAULTS_V3, "GLOBAL_DEFAULTS", provenance, "");

        var presetObj = layers.customPreset || (layers.presetId ? TYPING_PRESETS[layers.presetId] : null);
        var platformName = layers.platform || (presetObj && presetObj.os) || config.platform;
        if (PLATFORM_SPECS_V3[platformName]) {
            mergeLayerWithProvenance(config, PLATFORM_SPECS_V3[platformName], "PLATFORM_SPECS", provenance, "");
            config.platform = platformName;
            provenance["platform"] = "PLATFORM_SPECS";
        }
        if (presetObj) {
            var presetV3 = migrateConfigToV3(presetObj);
            // Apply only preset-specific differences over defaults/platform
            mergeLayerWithProvenance(config, presetV3, "BUILT_IN_PRESET", provenance, "");
        }
        var recipeId = layers.recipeId || config.recipeId || "none";
        if (SELECTION_RECIPES_V3[recipeId] && SELECTION_RECIPES_V3[recipeId].patch) {
            mergeLayerWithProvenance(config, SELECTION_RECIPES_V3[recipeId].patch, "SELECTION_RECIPE", provenance, "");
            config.recipeId = recipeId;
            provenance["recipeId"] = "SELECTION_RECIPE";
        }
        if (layers.userOverrides) {
            var uPatch = layers.userOverrides.version === 3 ? layers.userOverrides : migratePartialOverridesToV3(layers.userOverrides);
            mergeLayerWithProvenance(config, uPatch, "USER_OVERRIDES", provenance, "");
        }
        if (layers.perLayerOverrides) {
            var lPatch = layers.perLayerOverrides.version === 3 ? layers.perLayerOverrides : migratePartialOverridesToV3(layers.perLayerOverrides);
            mergeLayerWithProvenance(config, lPatch, "PER_LAYER_OVERRIDES", provenance, "");
        }

        config = validateAndClampV3(config);
        var overriddenKeys = Object.keys(provenance).filter(function (k) {
            return provenance[k] === "USER_OVERRIDES" || provenance[k] === "PER_LAYER_OVERRIDES";
        });
        return {
            config: config,
            provenance: provenance,
            overriddenKeys: overriddenKeys
        };
    }

    function migratePartialOverridesToV3(raw) {
        if (!raw || typeof raw !== "object") return {};
        if (raw.version === 3) return raw;
        var out = {};
        if (raw.geometry) out.geometry = raw.geometry;
        if (raw.highlight) out.highlight = raw.highlight;
        if (raw.caret) out.caret = raw.caret;
        if (raw.boundary) out.boundary = raw.boundary;
        if (raw.handles) out.handles = raw.handles;
        if (raw.menu) out.menu = raw.menu;
        if (raw.pointer) out.pointer = raw.pointer;
        if (raw.magnifier) out.magnifier = raw.magnifier;
        if (raw.timing) out.timing = raw.timing;
        if (raw.animation) out.animation = raw.animation;
        if (raw.text) out.text = raw.text;
        if (raw.debug) out.debug = raw.debug;

        // Map flat V2 override keys cleanly
        if (raw.highlightColor !== undefined) { out.highlight = out.highlight || {}; out.highlight.color = raw.highlightColor; }
        if (raw.highlightOpacity !== undefined) { out.highlight = out.highlight || {}; out.highlight.opacity = Number(raw.highlightOpacity) <= 1 ? Math.round(Number(raw.highlightOpacity) * 100) : Number(raw.highlightOpacity); }
        if (raw.highlightRadius !== undefined) { out.highlight = out.highlight || {}; out.highlight.cornerRadius = raw.highlightRadius; }
        if (raw.highlightStyle !== undefined) { out.highlight = out.highlight || {}; out.highlight.style = raw.highlightStyle; }
        if (raw.cornerRule !== undefined) { out.highlight = out.highlight || {}; out.highlight.cornerRule = raw.cornerRule; }
        if (raw.newlineBehavior !== undefined) { out.highlight = out.highlight || {}; out.highlight.newlineBehavior = raw.newlineBehavior; }
        if (raw.selectedTextColorEnabled !== undefined) { out.highlight = out.highlight || {}; out.highlight.selectedTextColorEnabled = !!raw.selectedTextColorEnabled; }
        if (raw.selectedTextColor !== undefined) { out.highlight = out.highlight || {}; out.highlight.selectedTextColor = raw.selectedTextColor; }

        if (raw.caretColor !== undefined) { out.caret = out.caret || {}; out.caret.color = raw.caretColor; }
        if (raw.caretStyle !== undefined) { out.caret = out.caret || {}; out.caret.style = raw.caretStyle; }
        if (raw.caretWidth !== undefined) { out.caret = out.caret || {}; out.caret.width = raw.caretWidth; }
        if (raw.blinkIdle !== undefined) { out.caret = out.caret || {}; out.caret.blinkIdle = raw.blinkIdle; }
        if (raw.blinkFreq !== undefined) { out.caret = out.caret || {}; out.caret.blinkFreq = raw.blinkFreq; }

        if (raw.boundaryMode !== undefined) { out.boundary = out.boundary || {}; out.boundary.mode = raw.boundaryMode; }
        if (raw.showStartBoundary !== undefined) { out.boundary = out.boundary || {}; out.boundary.showStart = raw.showStartBoundary; }
        if (raw.showEndBoundary !== undefined) { out.boundary = out.boundary || {}; out.boundary.showEnd = raw.showEndBoundary; }
        if (raw.handleStyle !== undefined) { out.handles = out.handles || {}; out.handles.type = raw.handleStyle; }
        if (raw.handles !== undefined && typeof raw.handles === "boolean") { out.handles = out.handles || {}; out.handles.enabled = raw.handles; }
        if (raw.contextMenu !== undefined) { out.menu = out.menu || {}; out.menu.enabled = !!raw.contextMenu; }
        if (raw.menuPosition !== undefined) { out.menu = out.menu || {}; out.menu.position = raw.menuPosition; }
        if (raw.pointerType !== undefined) { out.pointer = out.pointer || {}; out.pointer.type = raw.pointerType; out.pointer.enabled = raw.pointerType !== "none"; }
        if (raw.pointerEnabled !== undefined) { out.pointer = out.pointer || {}; out.pointer.enabled = !!raw.pointerEnabled; }
        if (raw.magnifierEnabled !== undefined) { out.magnifier = out.magnifier || {}; out.magnifier.enabled = !!raw.magnifierEnabled; }
        if (raw.animationMode !== undefined) { out.animation = out.animation || {}; out.animation.mode = raw.animationMode; }
        if (raw.selectionDirection !== undefined) { out.animation = out.animation || {}; out.animation.direction = raw.selectionDirection; }
        if (raw.introPreset !== undefined) { out.animation = out.animation || {}; out.animation.introPreset = raw.introPreset; }
        if (raw.outroPreset !== undefined) { out.animation = out.animation || {}; out.animation.outroPreset = raw.outroPreset; }
        if (raw.previewText !== undefined) { out.text = out.text || {}; out.text.previewText = raw.previewText; }
        if (raw.inputMode !== undefined) { out.text = out.text || {}; out.text.inputMode = raw.inputMode; }
        if (raw.fontSize !== undefined) { out.text = out.text || {}; out.text.fontSize = raw.fontSize; }
        if (raw.fontFamily !== undefined) { out.text = out.text || {}; out.text.fontFamily = raw.fontFamily; }
        if (raw.rangeSpec !== undefined) { out.text = out.text || {}; out.text.rangeSpec = raw.rangeSpec; }
        return out;
    }

    function resetFieldInOverrides(overrides, dotPath) {
        if (!overrides || !dotPath) return overrides;
        var clone = deepCloneV3(overrides);
        var parts = String(dotPath).split(".");
        var cur = clone;
        for (var i = 0; i < parts.length - 1; i++) {
            if (!cur || typeof cur !== "object") return clone;
            cur = cur[parts[i]];
        }
        if (cur && typeof cur === "object") {
            delete cur[parts[parts.length - 1]];
        }
        return clone;
    }

    function flattenV3ToV2(v3) {
        var c = validateAndClampV3(v3);
        return {
            id: c.presetId,
            os: c.platform,
            fontFamily: c.text.fontFamily,
            fontSize: c.text.fontSize,
            textColor: c.text.textColor,
            alignment: c.text.align,
            previewText: c.text.previewText,
            replacementText: c.text.replacementText,
            inputMode: c.text.inputMode,
            rangeSpec: c.text.rangeSpec,
            highlightColor: c.highlight.color,
            highlightOpacity: c.highlight.opacity / 100,
            highlightRadius: c.highlight.cornerRadius,
            highlightStyle: c.highlight.style,
            cornerRule: c.highlight.cornerRule,
            newlineBehavior: c.highlight.newlineBehavior,
            selectedTextColorEnabled: c.highlight.selectedTextColorEnabled,
            selectedTextColor: c.highlight.selectedTextColor,
            caretColor: c.caret.color,
            caretStyle: c.caret.style,
            caretWidth: c.caret.width,
            caretHeightOffset: c.caret.heightOffset,
            blinkIdle: c.caret.blinkIdle,
            blinkFreq: c.caret.blinkFreq,
            boundaryMode: c.boundary.mode,
            showStartBoundary: c.boundary.showStart,
            showEndBoundary: c.boundary.showEnd,
            startBoundaryStyle: c.boundary.startStyle,
            endBoundaryStyle: c.boundary.endStyle,
            startBoundaryColor: c.boundary.startColor,
            endBoundaryColor: c.boundary.endColor,
            boundaryHeight: c.boundary.height,
            boundaryOpacity: c.boundary.opacity,
            boundaryOffsetX: c.boundary.offsetX,
            boundaryOffsetY: c.boundary.offsetY,
            handles: c.handles.enabled,
            handleStyle: c.handles.type,
            handleColor: c.handles.color,
            handleRadius: c.handles.radius,
            handleStemLength: c.handles.stemLength,
            handleRotation: c.handles.rotation,
            contextMenu: c.menu.enabled,
            menuStyle: c.menu.style,
            menuPosition: c.menu.position,
            menuAutoFlip: c.menu.autoFlip,
            menuAnim: c.menu.anim,
            menuTrigger: c.menu.trigger,
            menuItems: c.menu.items,
            pointerEnabled: c.pointer.enabled,
            pointerType: c.pointer.type,
            magnifierEnabled: c.magnifier.enabled,
            animationMode: c.animation.mode,
            selectionDirection: c.animation.direction,
            selectionEasing: c.animation.easing,
            selectionMotionStyle: c.animation.motionStyle,
            introPreset: c.animation.introPreset,
            introTarget: c.animation.introTarget,
            introEasing: c.animation.introEasing,
            outroPreset: c.animation.outroPreset,
            outroTarget: c.animation.outroTarget,
            outroEasing: c.animation.outroEasing,
            fps: c.timing.fps,
            introDuration: c.timing.introDuration,
            typingCps: c.timing.typingSpeedCps,
            selectionDuration: c.timing.selectionDuration,
            holdDuration: c.timing.holdDuration,
            outroDuration: c.timing.outroDuration,
            debugOverlay: c.debug.showCaretStops || c.debug.showBaselines || c.debug.showInkBoxes
        };
    }

    function exportPresetJson(name, configOrV3) {
        var v3 = migrateConfigToV3(configOrV3);
        return JSON.stringify({
            format: "SANTYPE_TYPING_PRESET_V3",
            name: String(name || "Custom Preset"),
            exportedAt: new Date().toISOString(),
            config: v3
        }, null, 2);
    }

    function importPresetJson(jsonStr) {
        var parsed = typeof jsonStr === "string" ? JSON.parse(jsonStr) : jsonStr;
        if (!parsed || typeof parsed !== "object") throw new Error("Invalid preset JSON");
        var cfg = parsed.config ? migrateConfigToV3(parsed.config) : migrateConfigToV3(parsed);
        return {
            name: String(parsed.name || cfg.presetId || "Imported Preset"),
            config: cfg
        };
    }

    var SettingsEngine = {
        VERSION: V3_SCHEMA_VERSION,
        GLOBAL_DEFAULTS: GLOBAL_DEFAULTS_V3,
        PLATFORM_SPECS: PLATFORM_SPECS_V3,
        SELECTION_RECIPES: SELECTION_RECIPES_V3,
        migrateConfigToV3: migrateConfigToV3,
        validateAndClampV3: validateAndClampV3,
        resolveConfigV3: resolveConfigV3,
        flattenV3ToV2: flattenV3ToV2,
        resetFieldInOverrides: resetFieldInOverrides,
        exportPresetJson: exportPresetJson,
        importPresetJson: importPresetJson
    };

    // =========================================================================
    // 3. TEXT METRICS & CALIBRATION ENGINE (PHASE 1 — ADVANCE + CACHE + AE)
    // =========================================================================

    var FONT_CALIBRATION_REGISTRY = {
        "inter": { ascenderRatio: 0.75, descenderRatio: 0.22, capHeightRatio: 0.72, sideBearingBias: 0.0, spaceScale: 1.0 },
        "segoe ui": { ascenderRatio: 0.76, descenderRatio: 0.24, capHeightRatio: 0.71, sideBearingBias: 0.01, spaceScale: 1.0 },
        "sf pro": { ascenderRatio: 0.76, descenderRatio: 0.22, capHeightRatio: 0.72, sideBearingBias: 0.0, spaceScale: 1.0 },
        "roboto": { ascenderRatio: 0.75, descenderRatio: 0.24, capHeightRatio: 0.71, sideBearingBias: 0.0, spaceScale: 1.0 },
        "consolas": { ascenderRatio: 0.74, descenderRatio: 0.22, capHeightRatio: 0.70, sideBearingBias: 0.0, spaceScale: 1.0, monospace: true },
        "jetbrains mono": { ascenderRatio: 0.75, descenderRatio: 0.22, capHeightRatio: 0.72, sideBearingBias: 0.0, spaceScale: 1.0, monospace: true },
        "georgia": { ascenderRatio: 0.74, descenderRatio: 0.25, capHeightRatio: 0.69, sideBearingBias: 0.02, spaceScale: 1.02 },
        "montserrat": { ascenderRatio: 0.76, descenderRatio: 0.22, capHeightRatio: 0.73, sideBearingBias: 0.01, spaceScale: 1.05 }
    };

    function registerFontCalibration(fontName, metrics) {
        if (!fontName || !metrics) return;
        FONT_CALIBRATION_REGISTRY[String(fontName).toLowerCase()] = Object.assign({}, getFontCalibration(fontName), metrics);
    }

    function getFontCalibration(fontName) {
        var key = String(fontName || "inter").toLowerCase();
        var keys = Object.keys(FONT_CALIBRATION_REGISTRY);
        for (var i = 0; i < keys.length; i++) {
            if (key.indexOf(keys[i]) !== -1) return FONT_CALIBRATION_REGISTRY[keys[i]];
        }
        return { ascenderRatio: 0.75, descenderRatio: 0.23, capHeightRatio: 0.72, sideBearingBias: 0.0, spaceScale: 1.0 };
    }

    var _geometryCache = {};
    var _geometryCacheOrder = [];
    var MAX_GEO_CACHE = 128;

    function hashGeometryKey(text, options) {
        return [
            String(text || ""),
            Number(options.fontSize || 48),
            String(options.fontFamily || "sans-serif"),
            Number(options.tracking || 0),
            Number(options.leading || 0),
            String(options.alignment || "left"),
            Number(options.boxWidth || 0),
            Number(options.sideBearingBias || 0),
            Number(options.spaceScale || 1)
        ].join("|");
    }

    function clearGeometryCache() {
        _geometryCache = {};
        _geometryCacheOrder = [];
    }

    var FONT_METRICS_RATIOS = {
        monospace: 0.60,
        sans: 0.52,
        serif: 0.50,
        condensed: 0.40,
        wide: 0.65
    };

    var KERNING_PAIRS = {
        "AV": -0.08, "AW": -0.06, "AT": -0.06, "AY": -0.08,
        "VA": -0.08, "Vo": -0.05, "Va": -0.06, "Ve": -0.05,
        "WA": -0.06, "Wo": -0.04, "We": -0.04, "Wa": -0.05,
        "TA": -0.06, "To": -0.06, "Ta": -0.05, "Te": -0.05, "Tr": -0.04, "Ty": -0.04,
        "YA": -0.08, "Yo": -0.06, "Ya": -0.06, "LT": -0.06, "LV": -0.06, "LW": -0.05,
        "PA": -0.06, "FA": -0.06
    };

    var _cachedCanvasCtx = null;
    function getMeasureCtx() {
        if (_cachedCanvasCtx) return _cachedCanvasCtx;
        if (typeof document !== "undefined" && typeof document.createElement === "function") {
            try {
                var cv = document.createElement("canvas");
                _cachedCanvasCtx = cv.getContext("2d");
            } catch (e) { _cachedCanvasCtx = null; }
        }
        return _cachedCanvasCtx;
    }

    function buildGeometryFromAeData(aeGeo) {
        if (!aeGeo || !aeGeo.lines || aeGeo.lines.length === 0) return null;
        var lh = Number(aeGeo.lineHeight || 54);
        var normLines = aeGeo.lines.map(function (ln, idx) {
            var chars = Array.isArray(ln.chars) ? ln.chars : [];
            var startX = Number(ln.startX || 0);
            var stops = Array.isArray(ln.caretStops) ? ln.caretStops.slice() : null;
            if (!stops || stops.length !== chars.length + 1) {
                stops = [startX];
                for (var ci = 0; ci < chars.length; ci++) {
                    var c = chars[ci];
                    var nextStop = (ci < chars.length - 1 && chars[ci + 1].left !== undefined)
                        ? ((Number(c.left || c.x || 0) + Number(c.width || 0) + Number(chars[ci + 1].left)) / 2)
                        : (Number(c.left !== undefined ? c.left : c.x || 0) + Number(c.width || 0));
                    if (nextStop < stops[stops.length - 1]) nextStop = stops[stops.length - 1] + Number(c.width || 0);
                    stops.push(nextStop);
                }
            }
            var lineY = Number(ln.y !== undefined ? ln.y : idx * lh);
            return {
                lineIndex: ln.lineIndex !== undefined ? ln.lineIndex : idx,
                text: String(ln.text || ""),
                startX: startX,
                width: Number(ln.width || (stops[stops.length - 1] - startX) || 0),
                y: lineY,
                height: Number(ln.height || lh),
                baselineY: ln.baselineY !== undefined ? Number(ln.baselineY) : (lineY + Number(ln.height || lh) * 0.78),
                capTopY: ln.capTopY !== undefined ? Number(ln.capTopY) : (lineY + Number(ln.height || lh) * 0.12),
                descenderY: ln.descenderY !== undefined ? Number(ln.descenderY) : (lineY + Number(ln.height || lh) * 0.94),
                caretStops: stops,
                chars: chars
            };
        });
        return {
            source: "after_effects",
            validated: !!aeGeo.validated,
            warning: aeGeo.warning || null,
            totalWidth: Number(aeGeo.totalWidth || 0),
            totalHeight: Number(aeGeo.totalHeight || 0),
            lineHeight: lh,
            alignment: aeGeo.alignment || "left",
            originX: Number(aeGeo.originX || 0),
            originY: Number(aeGeo.originY || 0),
            lines: normLines
        };
    }

    function measureTextGeometry(text, options) {
        options = options || {};
        if (options.aeGeometry) {
            var fromAe = buildGeometryFromAeData(options.aeGeometry);
            if (fromAe) return fromAe;
        }

        var fontSize = Number(options.fontSize || 48);
        var fontFamily = String(options.fontFamily || "sans-serif");
        var fontCal = getFontCalibration(fontFamily);
        var lineHeight = Number(options.leading || options.lineHeight || fontSize * 1.3);
        var tracking = Number(options.tracking || 0);
        var trackingPx = (tracking / 1000) * fontSize;
        var alignment = String(options.alignment || "left");
        var boxWidth = Number(options.boxWidth || 0);
        var sideBearingBias = Number(options.sideBearingBias !== undefined ? options.sideBearingBias : (fontCal.sideBearingBias || 0));
        var spaceScale = Number(options.spaceScale !== undefined ? options.spaceScale : (fontCal.spaceScale || 1));

        var cacheKey = hashGeometryKey(text, {
            fontSize: fontSize,
            fontFamily: fontFamily,
            tracking: tracking,
            leading: lineHeight,
            alignment: alignment,
            boxWidth: boxWidth,
            sideBearingBias: sideBearingBias,
            spaceScale: spaceScale
        });
        if (!options.bypassCache && _geometryCache[cacheKey]) {
            return _geometryCache[cacheKey];
        }

        var rawLines = String(text || "").split(/\r?\n/);
        var ctx = getMeasureCtx();
        if (ctx) {
            try { ctx.font = fontSize + "px " + fontFamily; } catch (eF) {}
        }

        var isMonospace = !!fontCal.monospace || /mono|consolas|courier|menlo|fira/i.test(fontFamily);

        function measureSubstringWidth(str) {
            if (!str) return 0;
            if (ctx) {
                try {
                    return ctx.measureText(str).width + (str.length * trackingPx) + (str.length * sideBearingBias * fontSize * 0.1);
                } catch (eM) {}
            }
            var w = 0;
            for (var i = 0; i < str.length; i++) {
                var ch = str.charAt(i);
                var cw = 0;
                if (isMonospace) cw = fontSize * 0.60;
                else if (ch === " " || ch === "\t") cw = fontSize * 0.28 * spaceScale;
                else if ("iljrtfI1|!.,;:'".indexOf(ch) !== -1) cw = fontSize * 0.30;
                else if ("mwMW@#%&".indexOf(ch) !== -1) cw = fontSize * 0.78;
                else if (ch >= "A" && ch <= "Z") cw = fontSize * 0.60;
                else cw = fontSize * 0.49;

                if (!isMonospace && i > 0) {
                    var pair = str.charAt(i - 1) + ch;
                    if (KERNING_PAIRS[pair]) cw += KERNING_PAIRS[pair] * fontSize;
                }
                w += cw + trackingPx + (sideBearingBias * fontSize * 0.1);
            }
            return w;
        }

        var wrappedLines = [];
        for (var rl = 0; rl < rawLines.length; rl++) {
            var lineText = rawLines[rl];
            if (boxWidth > 0 && measureSubstringWidth(lineText) > boxWidth && lineText.indexOf(" ") !== -1) {
                var words = lineText.split(" ");
                var cur = "";
                for (var wi = 0; wi < words.length; wi++) {
                    var candidate = cur ? (cur + " " + words[wi]) : words[wi];
                    if (cur && measureSubstringWidth(candidate) > boxWidth) {
                        wrappedLines.push(cur);
                        cur = words[wi];
                    } else {
                        cur = candidate;
                    }
                }
                if (cur || wrappedLines.length === 0) wrappedLines.push(cur);
            } else {
                wrappedLines.push(lineText);
            }
        }

        var result = {
            source: ctx ? "canvas_prefix_diff" : "heuristic_kerning",
            validated: false,
            warning: null,
            totalWidth: 0,
            totalHeight: wrappedLines.length * lineHeight,
            lineHeight: lineHeight,
            alignment: alignment,
            originX: 0,
            originY: 0,
            lines: []
        };

        var lineWidths = [];
        for (var l = 0; l < wrappedLines.length; l++) {
            var lw = measureSubstringWidth(wrappedLines[l]);
            lineWidths.push(lw);
            if (lw > result.totalWidth) result.totalWidth = lw;
        }
        var refWidth = boxWidth > 0 ? Math.max(boxWidth, result.totalWidth) : result.totalWidth;

        var globalCharIndex = 0;
        for (var l2 = 0; l2 < wrappedLines.length; l2++) {
            var lStr = wrappedLines[l2];
            var lW = lineWidths[l2];
            var offsetX = 0;
            if (alignment === "center") offsetX = (refWidth - lW) / 2;
            else if (alignment === "right") offsetX = refWidth - lW;

            var lineY = l2 * lineHeight;
            var clusters = splitGraphemes(lStr);
            var charBounds = [];
            var caretStops = [offsetX];
            var prevW = 0;

            for (var c = 0; c < clusters.length; c++) {
                var prefixStr = lStr.slice(0, clusters[c].codeUnitEnd);
                var nextW = measureSubstringWidth(prefixStr);
                var charW = Math.max(0, nextW - prevW);
                charBounds.push({
                    charIndex: globalCharIndex,
                    char: clusters[c].text,
                    x: offsetX + prevW,
                    y: lineY,
                    width: charW,
                    height: lineHeight
                });
                caretStops.push(offsetX + nextW);
                prevW = nextW;
                globalCharIndex++;
            }

            if (l2 < wrappedLines.length - 1) {
                globalCharIndex++;
            }

            result.lines.push({
                lineIndex: l2,
                text: lStr,
                startX: offsetX,
                width: lW,
                y: lineY,
                height: lineHeight,
                baselineY: lineY + fontSize * (fontCal.ascenderRatio || 0.75),
                capTopY: lineY + fontSize * ((fontCal.ascenderRatio || 0.75) - (fontCal.capHeightRatio || 0.72)),
                descenderY: lineY + fontSize * ((fontCal.ascenderRatio || 0.75) + (fontCal.descenderRatio || 0.23)),
                caretStops: caretStops,
                chars: charBounds
            });
        }

        if (!options.bypassCache) {
            if (_geometryCacheOrder.length >= MAX_GEO_CACHE) {
                var oldest = _geometryCacheOrder.shift();
                delete _geometryCache[oldest];
            }
            _geometryCache[cacheKey] = result;
            _geometryCacheOrder.push(cacheKey);
        }

        return result;
    }

    function findCharacterCoordinates(measuredGeometry, targetIndex) {
        var charCursor = 0;
        for (var l = 0; l < measuredGeometry.lines.length; l++) {
            var line = measuredGeometry.lines[l];
            var lineLen = line.chars ? line.chars.length : line.text.length;
            var lineStartX = line.startX || 0;
            var stops = Array.isArray(line.caretStops) && line.caretStops.length === lineLen + 1 ? line.caretStops : null;

            if (targetIndex >= charCursor && targetIndex <= charCursor + lineLen) {
                var offset = targetIndex - charCursor;
                if (offset <= 0) {
                    return { x: stops ? stops[0] : lineStartX, y: line.y, height: line.height, lineIndex: l };
                } else if (offset >= lineLen) {
                    return { x: stops ? stops[lineLen] : (lineStartX + line.width), y: line.y, height: line.height, lineIndex: l };
                } else {
                    var floorIdx = Math.floor(offset);
                    var frac = offset - floorIdx;
                    if (stops) {
                        var sx0 = stops[floorIdx];
                        var sx1 = stops[floorIdx + 1] !== undefined ? stops[floorIdx + 1] : sx0;
                        return { x: sx0 + (sx1 - sx0) * frac, y: line.y, height: line.height, lineIndex: l };
                    }
                    var ch = line.chars[floorIdx];
                    var xVal = ch ? (ch.x + ch.width * frac) : (lineStartX + line.width);
                    return { x: xVal, y: line.y, height: line.height, lineIndex: l };
                }
            }
            charCursor += lineLen + 1;
        }

        if (measuredGeometry.lines.length > 0) {
            var lastLine = measuredGeometry.lines[measuredGeometry.lines.length - 1];
            return { x: (lastLine.startX || 0) + lastLine.width, y: lastLine.y, height: lastLine.height, lineIndex: measuredGeometry.lines.length - 1 };
        }
        return { x: 0, y: 0, height: measuredGeometry.lineHeight || 48, lineIndex: 0 };
    }

    function computeSelectionBounds(measuredGeometry, anchorIdx, focusIdx, options) {
        options = options || {};
        var cal = options.calibration || {};
        var pad = Number(cal.highlightPadding !== undefined ? cal.highlightPadding : (options.padding !== undefined ? options.padding : 3));
        var globalOffX = Number(cal.offsetX || 0);
        var globalOffY = Number(cal.offsetY || 0);
        var baselineOff = Number(cal.baselineOffset || 0);
        var customHighlightH = Number(cal.highlightHeight || 0);
        var customBoundaryH = Number(cal.boundaryHeight || 0);
        var startBoundOff = Number(cal.startBoundaryOffset || 0);
        var endBoundOff = Number(cal.endBoundaryOffset || 0);
        var caretHeightOffset = Number(options.caretHeightOffset || 0);

        var start = Math.min(anchorIdx, focusIdx);
        var end = Math.max(anchorIdx, focusIdx);
        var isReversed = focusIdx < anchorIdx;
        var isSelecting = start < end;

        var highlightBoxes = [];
        var charCursor = 0;
        var cornerRule = String(options.cornerRule || "all");
        var newlineBehavior = String(options.newlineBehavior || "trim");
        var highlightStyle = String(options.highlightStyle || "solid");
        var maxLineW = 0;
        for (var ml = 0; ml < measuredGeometry.lines.length; ml++) {
            if (measuredGeometry.lines[ml].width > maxLineW) maxLineW = measuredGeometry.lines[ml].width;
        }

        for (var l = 0; l < measuredGeometry.lines.length; l++) {
            var line = measuredGeometry.lines[l];
            var lineLen = line.chars ? line.chars.length : line.text.length;
            var lineStartChar = charCursor;
            var lineEndChar = charCursor + lineLen;

            if (end > lineStartChar && start < lineEndChar) {
                var selInLineStart = Math.max(start, lineStartChar) - lineStartChar;
                var selInLineEnd = Math.min(end, lineEndChar) - lineStartChar;

                var startCoord = findCharacterCoordinates(measuredGeometry, lineStartChar + selInLineStart);
                var endCoord = findCharacterCoordinates(measuredGeometry, lineStartChar + selInLineEnd);
                var boxX = startCoord.x;
                var boxRight = endCoord.x;
                var extendsPastLine = end > lineEndChar;
                if (extendsPastLine && newlineBehavior === "extend_space") {
                    boxRight += (measuredGeometry.lineHeight || 48) * 0.25;
                } else if (extendsPastLine && newlineBehavior === "full_width") {
                    boxRight = Math.max(boxRight, (line.startX || 0) + maxLineW);
                }
                var boxW = Math.max(0, boxRight - boxX);
                var boxH = customHighlightH > 0 ? customHighlightH : (line.height + pad);
                var boxY = line.y - pad / 2 + globalOffY + baselineOff;

                if (highlightStyle === "underline") {
                    var ulH = Math.max(2, Math.round(boxH * 0.1));
                    boxY = boxY + boxH - ulH;
                    boxH = ulH;
                } else if (highlightStyle === "half_height") {
                    boxY = boxY + boxH * 0.48;
                    boxH = boxH * 0.52;
                } else if (highlightStyle === "marker") {
                    boxY = boxY + boxH * 0.12;
                    boxH = boxH * 0.78;
                }

                highlightBoxes.push({
                    lineIndex: l,
                    x: boxX - pad + globalOffX,
                    y: boxY,
                    width: boxW + pad * 2,
                    height: boxH,
                    corners: { tl: true, tr: true, br: true, bl: true }
                });
            }
            charCursor = lineEndChar + 1;
        }

        if (highlightBoxes.length > 0) {
            for (var hb = 0; hb < highlightBoxes.length; hb++) {
                var isFirst = hb === 0;
                var isLast = hb === highlightBoxes.length - 1;
                if (cornerRule === "none") {
                    highlightBoxes[hb].corners = { tl: false, tr: false, br: false, bl: false };
                } else if (cornerRule === "outer_only") {
                    highlightBoxes[hb].corners = { tl: isFirst, tr: isFirst, br: isLast, bl: isLast };
                } else if (cornerRule === "first_last") {
                    highlightBoxes[hb].corners = { tl: isFirst, tr: isLast, br: isLast, bl: isFirst };
                }
            }
        }

        var startPos = findCharacterCoordinates(measuredGeometry, start);
        var endPos = findCharacterCoordinates(measuredGeometry, end);
        var anchorPos = findCharacterCoordinates(measuredGeometry, anchorIdx);
        var focusPos = findCharacterCoordinates(measuredGeometry, focusIdx);

        var startH = customBoundaryH > 0 ? customBoundaryH : (startPos.height + caretHeightOffset);
        var endH = customBoundaryH > 0 ? customBoundaryH : (endPos.height + caretHeightOffset);
        var focusH = customBoundaryH > 0 ? customBoundaryH : (focusPos.height + caretHeightOffset);

        var startBoundary = {
            x: startPos.x + globalOffX + startBoundOff,
            y: startPos.y - caretHeightOffset / 2 + globalOffY + baselineOff,
            height: startH,
            lineIndex: startPos.lineIndex,
            visible: isSelecting
        };
        var endBoundary = {
            x: endPos.x + globalOffX + endBoundOff,
            y: endPos.y - caretHeightOffset / 2 + globalOffY + baselineOff,
            height: endH,
            lineIndex: endPos.lineIndex,
            visible: isSelecting
        };
        var activeCaret = {
            x: focusPos.x + globalOffX + (isReversed ? startBoundOff : endBoundOff),
            y: focusPos.y - caretHeightOffset / 2 + globalOffY + baselineOff,
            height: focusH,
            lineIndex: focusPos.lineIndex,
            visible: true
        };

        return {
            anchorIndex: anchorIdx,
            focusIndex: focusIdx,
            selStart: start,
            selEnd: end,
            activeEdge: isReversed ? "start" : "end",
            direction: isReversed ? "r2l" : (isSelecting ? "l2r" : "none"),
            isSelecting: isSelecting,
            isReversed: isReversed,
            highlightBoxes: highlightBoxes,
            startBoundary: startBoundary,
            endBoundary: endBoundary,
            anchorBoundary: {
                x: anchorPos.x + globalOffX,
                y: anchorPos.y - caretHeightOffset / 2 + globalOffY + baselineOff,
                height: customBoundaryH > 0 ? customBoundaryH : (anchorPos.height + caretHeightOffset),
                lineIndex: anchorPos.lineIndex,
                visible: true
            },
            focusBoundary: activeCaret,
            caret: activeCaret,
            startHandle: {
                x: startBoundary.x,
                y: startPos.y + globalOffY + baselineOff,
                height: startPos.height,
                lineIndex: startPos.lineIndex,
                visible: isSelecting
            },
            endHandle: {
                x: endBoundary.x,
                y: endPos.y + globalOffY + baselineOff,
                height: endPos.height,
                lineIndex: endPos.lineIndex,
                visible: isSelecting
            }
        };
    }

    // =========================================================================
    // 4. EASING, QUANTIZATION & SELECTION MOTION EVALUATORS
    // =========================================================================

    function evalEasing(t, easeType) {
        var u = Math.max(0, Math.min(1, t));
        switch (easeType) {
            case "linear": return u;
            case "ease_in": return u * u * u;
            case "ease_out": return 1 - Math.pow(1 - u, 3);
            case "ease_in_out": return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
            case "smooth": return u * u * (3 - 2 * u);
            case "fast_start": return 1 - Math.pow(1 - u, 4);
            case "slow_start": return Math.pow(u, 4);
            case "back_out":
                var c1 = 1.70158;
                var c3 = c1 + 1;
                return 1 + c3 * Math.pow(u - 1, 3) + c1 * Math.pow(u - 1, 2);
            default: return u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
        }
    }

    function quantizeTime(t, fps) {
        var rate = Number(fps || 30);
        if (rate <= 0) return Math.round(t * 1000) / 1000;
        return Math.round(t * rate) / rate;
    }

    function seededRandom(seed) {
        var x = Math.sin(seed * 9301 + 49297) * 233280;
        return x - Math.floor(x);
    }

    function evaluateSelectionDirection(direction, targetStart, targetEnd, u, options) {
        options = options || {};
        var text = String(options.text || "");
        var easeType = options.easing || "ease_in_out";
        var motionStyle = options.motionStyle || "smooth_sweep";
        var e = evalEasing(u, easeType);
        var minT = Math.min(targetStart, targetEnd);
        var maxT = Math.max(targetStart, targetEnd);
        var mid = Math.round((minT + maxT) / 2);

        function snapValue(val) {
            if (motionStyle === "char_step" || direction === "char_by_char") {
                return Math.round(val);
            }
            if (motionStyle === "word_step" || direction === "word_by_word") {
                var idx = Math.round(val);
                if (idx <= minT) return minT;
                if (idx >= maxT) return maxT;
                var sub = text.slice(minT, maxT);
                var bounds = [0];
                for (var i = 0; i < sub.length; i++) {
                    if (sub.charAt(i) === " " && i + 1 <= sub.length) bounds.push(i + 1);
                }
                bounds.push(sub.length);
                var rel = val - minT;
                var best = bounds[0];
                var bestDist = Math.abs(rel - best);
                for (var b = 1; b < bounds.length; b++) {
                    var d = Math.abs(rel - bounds[b]);
                    if (d < bestDist) { bestDist = d; best = bounds[b]; }
                }
                return minT + best;
            }
            return val;
        }

        switch (direction) {
            case "r2l":
                return { anchor: maxT, focus: snapValue(maxT - (maxT - minT) * e) };
            case "center_outward":
                return {
                    anchor: snapValue(mid - (mid - minT) * e),
                    focus: snapValue(mid + (maxT - mid) * e)
                };
            case "outside_inward":
                var fullLen = splitGraphemes(text).length;
                return {
                    anchor: snapValue(0 + (minT - 0) * e),
                    focus: snapValue(fullLen - (fullLen - maxT) * e)
                };
            case "start_only":
                return {
                    anchor: snapValue(minT + (maxT - minT) * e),
                    focus: maxT
                };
            case "end_only":
                return {
                    anchor: minT,
                    focus: snapValue(minT + (maxT - minT) * e)
                };
            case "independent_dual":
                var sStart = Number(options.startBegin !== undefined ? options.startBegin : minT);
                var sEnd = Number(options.startFinish !== undefined ? options.startFinish : minT);
                var eStart = Number(options.endBegin !== undefined ? options.endBegin : minT);
                var eEnd = Number(options.endFinish !== undefined ? options.endFinish : maxT);
                var sDelay = Number(options.startDelayFrac || 0);
                var eDelay = Number(options.endDelayFrac || 0);
                var su = Math.max(0, Math.min(1, (u - sDelay) / Math.max(0.01, 1 - sDelay)));
                var eu = Math.max(0, Math.min(1, (u - eDelay) / Math.max(0.01, 1 - eDelay)));
                return {
                    anchor: snapValue(sStart + (sEnd - sStart) * evalEasing(su, options.startEasing || easeType)),
                    focus: snapValue(eStart + (eEnd - eStart) * evalEasing(eu, options.endEasing || easeType))
                };
            case "reverse":
                if (u < 0.45) {
                    var u1 = evalEasing(u / 0.45, easeType);
                    return { anchor: mid, focus: snapValue(mid + (maxT - mid) * u1) };
                } else {
                    var u2 = evalEasing((u - 0.45) / 0.55, easeType);
                    return { anchor: mid, focus: snapValue(maxT - (maxT - minT) * u2) };
                }
            case "full_line":
            case "multi_line":
            case "word_by_word":
            case "char_by_char":
            case "l2r":
            default:
                return { anchor: minT, focus: snapValue(minT + (maxT - minT) * e) };
        }
    }

    // =========================================================================
    // 5. FLEXIBLE ANIMATION STAGE BUILDER & SEQUENCE COMPILER
    // =========================================================================

    function resolveAnimationStages(config) {
        var cfg = config || {};
        var mode = String(cfg.animationMode || "selection_only");
        var presetMap = {
            intro_only:             { intro: true,  typing: false, selection: false, hold: false, delete: false, replace: false, outro: false },
            selection_only:         { intro: false, typing: false, selection: true,  hold: false, delete: false, replace: false, outro: false },
            outro_only:             { intro: false, typing: false, selection: false, hold: false, delete: false, replace: false, outro: true  },
            intro_selection:        { intro: true,  typing: false, selection: true,  hold: false, delete: false, replace: false, outro: false },
            selection_outro:        { intro: false, typing: false, selection: true,  hold: false, delete: false, replace: false, outro: true  },
            intro_hold_outro:       { intro: true,  typing: false, selection: false, hold: true,  delete: false, replace: false, outro: true  },
            selection_hold:         { intro: false, typing: false, selection: true,  hold: true,  delete: false, replace: false, outro: false },
            selection_hold_outro:   { intro: false, typing: false, selection: true,  hold: true,  delete: false, replace: false, outro: true  },
            typing_selection:       { intro: false, typing: true,  selection: true,  hold: true,  delete: false, replace: false, outro: false },
            typing_selection_delete:{ intro: false, typing: true,  selection: true,  hold: true,  delete: true,  replace: false, outro: false },
            typing_selection_replace:{intro: false, typing: true,  selection: true,  hold: true,  delete: true,  replace: true,  outro: false },
            full_animation:         { intro: true,  typing: true,  selection: true,  hold: true,  delete: true,  replace: true,  outro: true  },
            static_selection:       { intro: false, typing: false, selection: true,  hold: true,  delete: false, replace: false, outro: false, staticInstant: true },
            custom_sequence:        null
        };

        var base = presetMap[mode] || presetMap.selection_only;
        if (!base || cfg.useManualStageToggles) {
            var st = cfg.stages || {};
            return {
                intro: !!st.intro,
                typing: !!st.typing,
                selection: st.selection !== undefined ? !!st.selection : true,
                hold: !!st.hold,
                delete: !!st.delete,
                replace: !!st.replace,
                outro: !!st.outro,
                staticInstant: mode === "static_selection"
            };
        }
        return Object.assign({}, base);
    }

    function compileSequence(steps, options) {
        options = options || {};
        var startTime = Number(options.startTime || 0);
        var fps = Number(options.fps || 30);
        var seed = Number(options.seed || 42);
        var currentTime = startTime;
        var currentText = String(options.initialText || "");
        var anchorIndex = currentText.length;
        var focusIndex = currentText.length;
        var selStart = anchorIndex;
        var selEnd = focusIndex;
        var showMenu = false;
        var showText = options.showText !== false;
        var showCaret = options.showCaret !== false;
        var showHandles = !!options.showHandles;
        var stageName = "init";

        var keyframes = [];

        function pushState(comment) {
            selStart = Math.min(anchorIndex, focusIndex);
            selEnd = Math.max(anchorIndex, focusIndex);
            keyframes.push({
                time: quantizeTime(currentTime, fps),
                text: currentText,
                showText: showText,
                anchorIndex: anchorIndex,
                focusIndex: focusIndex,
                caretIndex: focusIndex,
                selStart: selStart,
                selEnd: selEnd,
                showCaret: showCaret,
                showHandles: showHandles,
                showMenu: showMenu,
                stage: stageName,
                comment: comment || ""
            });
        }

        pushState("Init");

        for (var s = 0; s < steps.length; s++) {
            var step = steps[s];
            var op = String(step.op || "").toLowerCase();

            if (op === "intro") {
                stageName = "intro";
                showText = true;
                pushState("Intro Start");
                currentTime += Number(step.duration || 0.4);
                pushState("Intro End");
            } else if (op === "showtext") {
                showText = true;
                pushState("Show Text");
            } else if (op === "hidetext") {
                showText = false;
                pushState("Hide Text");
            } else if (op === "type") {
                stageName = "typing";
                showText = true;
                var clusters = splitGraphemes(String(step.text || ""));
                var speed = Number(step.speed || 0.06);
                var jitter = Number(step.jitter !== undefined ? step.jitter : 0.015);

                for (var c = 0; c < clusters.length; c++) {
                    var ch = clusters[c].text;
                    var curClusters = splitGraphemes(currentText);
                    var before = curClusters.slice(0, focusIndex).map(function (x) { return x.text; }).join("");
                    var after = curClusters.slice(focusIndex).map(function (x) { return x.text; }).join("");
                    currentText = before + ch + after;
                    focusIndex++;
                    anchorIndex = focusIndex;
                    showMenu = false;

                    var randOffset = (seededRandom(seed + s * 100 + c) - 0.5) * 2 * jitter;
                    var dt = Math.max(1 / Math.max(1, fps), speed + randOffset);
                    currentTime += dt;
                    pushState("Type: '" + ch + "'");
                }
            } else if (op === "pause" || op === "hold") {
                stageName = "hold";
                var pauseDur = Number(step.duration || 0.5);
                currentTime += pauseDur;
                pushState("Hold " + pauseDur + "s");
            } else if (op === "select" || op === "setselection" || op === "expandselection" || op === "contractselection") {
                stageName = "selection";
                var tStart = step.from !== undefined ? Number(step.from) : 0;
                var tEnd = step.to !== undefined ? Number(step.to) : splitGraphemes(currentText).length;
                var dur = Number(step.duration || 0.35);
                var direction = step.direction || (tStart <= tEnd ? "l2r" : "r2l");
                var stepsCount = Math.max(2, Math.round(dur * Math.min(fps, 30)));
                var timeStep = dur / stepsCount;

                for (var i = 0; i <= stepsCount; i++) {
                    var u = i / stepsCount;
                    var pair = evaluateSelectionDirection(direction, tStart, tEnd, u, {
                        text: currentText,
                        easing: step.easing || "ease_in_out",
                        motionStyle: step.motionStyle || "smooth_sweep"
                    });
                    anchorIndex = pair.anchor;
                    focusIndex = pair.focus;
                    if (i > 0) currentTime += timeStep;
                    pushState("Select [" + anchorIndex.toFixed(1) + ".." + focusIndex.toFixed(1) + "]");
                }
            } else if (op === "select_all") {
                stageName = "selection";
                anchorIndex = 0;
                focusIndex = splitGraphemes(currentText).length;
                currentTime += Number(step.duration || 0.2);
                pushState("Select All");
            } else if (op === "clearselection") {
                anchorIndex = focusIndex;
                showMenu = false;
                pushState("Clear Selection");
            } else if (op === "moveanchor") {
                anchorIndex = Number(step.to || 0);
                currentTime += Number(step.duration || 0.2);
                pushState("Move Anchor");
            } else if (op === "movefocus") {
                focusIndex = Number(step.to || 0);
                currentTime += Number(step.duration || 0.2);
                pushState("Move Focus");
            } else if (op === "delete" || op === "backspace") {
                stageName = "delete";
                var curC = splitGraphemes(currentText);
                var minS = Math.round(Math.min(anchorIndex, focusIndex));
                var maxS = Math.round(Math.max(anchorIndex, focusIndex));
                if (minS !== maxS) {
                    currentText = curC.slice(0, minS).map(function (x) { return x.text; }).join("") +
                                  curC.slice(maxS).map(function (x) { return x.text; }).join("");
                    anchorIndex = minS;
                    focusIndex = minS;
                    showMenu = false;
                    currentTime += Number(step.duration || 0.25);
                    pushState("Delete Selection");
                } else if (focusIndex > 0) {
                    var fi = Math.round(focusIndex);
                    currentText = curC.slice(0, fi - 1).map(function (x) { return x.text; }).join("") +
                                  curC.slice(fi).map(function (x) { return x.text; }).join("");
                    anchorIndex = fi - 1;
                    focusIndex = fi - 1;
                    currentTime += Number(step.duration || 0.1);
                    pushState("Backspace");
                }
            } else if (op === "replace") {
                stageName = "replace";
                var rC = splitGraphemes(currentText);
                var rMin = Math.round(Math.min(anchorIndex, focusIndex));
                var rMax = Math.round(Math.max(anchorIndex, focusIndex));
                if (rMin !== rMax) {
                    currentText = rC.slice(0, rMin).map(function (x) { return x.text; }).join("") +
                                  rC.slice(rMax).map(function (x) { return x.text; }).join("");
                    anchorIndex = rMin;
                    focusIndex = rMin;
                }
                var replClusters = splitGraphemes(String(step.text || ""));
                var replSpeed = Number(step.speed || 0.05);
                for (var r = 0; r < replClusters.length; r++) {
                    var rCh = replClusters[r].text;
                    var nowC = splitGraphemes(currentText);
                    var rFi = Math.round(focusIndex);
                    currentText = nowC.slice(0, rFi).map(function (x) { return x.text; }).join("") +
                                  rCh +
                                  nowC.slice(rFi).map(function (x) { return x.text; }).join("");
                    focusIndex = rFi + 1;
                    anchorIndex = focusIndex;
                    currentTime += replSpeed;
                    pushState("Replace Type: '" + rCh + "'");
                }
            } else if (op === "menu" || op === "showmenu" || op === "hidemenu") {
                showMenu = (op === "showmenu") ? true : ((op === "hidemenu") ? false : !!step.show);
                currentTime += Number(step.duration || 0.2);
                pushState("Menu: " + (showMenu ? "Show" : "Hide"));
            } else if (op === "showcaret") {
                showCaret = true;
                pushState("Show Caret");
            } else if (op === "hidecaret") {
                showCaret = false;
                pushState("Hide Caret");
            } else if (op === "showhandles") {
                showHandles = true;
                pushState("Show Handles");
            } else if (op === "hidehandles") {
                showHandles = false;
                pushState("Hide Handles");
            } else if (op === "move_caret") {
                var maxLen = splitGraphemes(currentText).length;
                focusIndex = Math.max(0, Math.min(maxLen, Number(step.to || 0)));
                anchorIndex = focusIndex;
                currentTime += Number(step.duration || 0.2);
                pushState("Move Caret to " + focusIndex);
            } else if (op === "outro") {
                stageName = "outro";
                currentTime += Number(step.duration || 0.4);
                pushState("Outro End");
            }
        }

        return {
            totalDuration: Math.max(0, quantizeTime(currentTime - startTime, fps)),
            keyframes: keyframes
        };
    }

    function sampleSequenceState(compiledSeq, t) {
        var kfs = compiledSeq.keyframes;
        if (!kfs || kfs.length === 0) {
            return { text: "", anchorIndex: 0, focusIndex: 0, caretIndex: 0, selStart: 0, selEnd: 0, showMenu: false, showText: true };
        }
        if (t <= kfs[0].time) return kfs[0];
        if (t >= kfs[kfs.length - 1].time) return kfs[kfs.length - 1];

        for (var i = kfs.length - 1; i >= 0; i--) {
            if (t >= kfs[i].time) return kfs[i];
        }
        return kfs[0];
    }

    // =========================================================================
    // 6. V2 FLEXIBLE ANIMATION PLANNER & EXTENDSCRIPT PAYLOAD BUILDER
    // =========================================================================

    var TWELVE_TRACK_DEFS = [
        { id: "text_intro", label: "1. Text Intro", color: "#8b5cf6", stageKey: "intro", target: "text" },
        { id: "typing", label: "2. Typing", color: "#38bdf8", stageKey: "typing", target: "text" },
        { id: "caret_movement", label: "3. Caret Movement", color: "#0ea5e9", stageKey: "typing", target: "carets" },
        { id: "selection_highlight", label: "4. Selection Highlight", color: "#10b981", stageKey: "selection", target: "highlight" },
        { id: "start_boundary", label: "5. Start Boundary", color: "#14b8a6", stageKey: "selection", target: "carets" },
        { id: "end_boundary", label: "6. End Boundary", color: "#06b6d4", stageKey: "selection", target: "carets" },
        { id: "selection_hold", label: "7. Selection Hold", color: "#f59e0b", stageKey: "hold", target: "overlay" },
        { id: "delete", label: "8. Delete", color: "#ef4444", stageKey: "delete", target: "text" },
        { id: "replace", label: "9. Replace", color: "#ec4899", stageKey: "replace", target: "text" },
        { id: "context_menu", label: "10. Context Menu", color: "#a855f7", stageKey: "hold", target: "menu" },
        { id: "pointer_touch", label: "11. Pointer / Touch", color: "#6366f1", stageKey: "selection", target: "pointer" },
        { id: "text_outro", label: "12. Text Outro", color: "#64748b", stageKey: "outro", target: "overlay" }
    ];

    function buildTwelveTrackTimeline(cfg, stages, schedule) {
        var tlCore = (typeof window !== "undefined" && window && window.SANT_TimelineCore) || null;
        if (!tlCore && typeof globalThis !== "undefined" && globalThis && globalThis.SANT_TimelineCore) {
            tlCore = globalThis.SANT_TimelineCore;
        }
        if (!tlCore && typeof require === "function") {
            try { tlCore = require("./timelineCore.js"); } catch (e) {}
        }
        var customTracks = (cfg && cfg.tracks) || {};
        var fps = Number((cfg && cfg.fps) || 30);
        var timingMode = String((cfg && cfg.timingLayout) || "auto_sequential");
        var stMap = (schedule && schedule.stages) || {};

        var rawTracks = TWELVE_TRACK_DEFS.map(function (def, idx) {
            var ov = customTracks[def.id] || {};
            var baseSt = stMap[def.stageKey] || { enabled: false, start: 0, duration: 0.4, end: 0.4 };
            var enabled = ov.enabled !== undefined ? !!ov.enabled : !!baseSt.enabled;
            if (def.id === "context_menu") enabled = ov.enabled !== undefined ? !!ov.enabled : !!cfg.contextMenu;
            if (def.id === "pointer_touch") enabled = ov.enabled !== undefined ? !!ov.enabled : !!(cfg.pointerEnabled && cfg.pointerType !== "none");
            if (def.id === "start_boundary") enabled = ov.enabled !== undefined ? !!ov.enabled : (!!baseSt.enabled && cfg.showStartBoundary !== false);
            if (def.id === "end_boundary") enabled = ov.enabled !== undefined ? !!ov.enabled : (!!baseSt.enabled && cfg.showEndBoundary !== false);

            return {
                id: def.id,
                label: def.label,
                color: def.color,
                order: ov.order !== undefined ? ov.order : idx,
                enabled: enabled,
                timingMode: ov.timingMode || (timingMode === "auto_sequential" ? "manual_absolute" : timingMode),
                startTime: ov.startTime !== undefined ? Number(ov.startTime) : Number(baseSt.start || 0),
                duration: ov.duration !== undefined ? Number(ov.duration) : Math.max(0.05, Number(baseSt.duration || 0.4)),
                delay: ov.delay !== undefined ? Number(ov.delay) : 0,
                relativeTo: ov.relativeTo || null,
                relativeAnchor: ov.relativeAnchor || "end",
                easing: ov.easing || cfg.selectionEasing || "ease_in_out",
                preset: ov.preset || "default",
                targetProperty: def.target,
                meta: { target: ov.target || def.target }
            };
        });

        if (tlCore && tlCore.resolveTrackSchedule) {
            return tlCore.resolveTrackSchedule(rawTracks, { fps: fps, timingMode: timingMode });
        }
        return { fps: fps, timingMode: timingMode, tracks: rawTracks, conflicts: [], totalDuration: schedule ? schedule.totalDuration : 1.5 };
    }

    function buildStageSchedule(cfg, stages) {
        var layout = String(cfg.timingLayout || "auto_sequential");
        var globalStart = Number(cfg.globalStart || 0);
        var timing = cfg.timing || {};
        var cursor = globalStart;
        var schedule = {};

        function addStage(key, defaultDur, enabled) {
            if (!enabled) {
                schedule[key] = { enabled: false, start: cursor, duration: 0, end: cursor };
                return;
            }
            var stCfg = timing[key] || {};
            var dur = Number(stCfg.duration !== undefined ? stCfg.duration : defaultDur);
            var delay = Number(stCfg.delay || 0);
            var start = cursor + delay;
            if (layout === "manual_absolute" && stCfg.start !== undefined) {
                start = globalStart + Number(stCfg.start) + delay;
            } else if (layout === "manual_relative" && stCfg.relativeTo && schedule[stCfg.relativeTo]) {
                start = schedule[stCfg.relativeTo].end + delay;
            }
            schedule[key] = {
                enabled: true,
                start: start,
                duration: dur,
                end: start + dur
            };
            cursor = schedule[key].end;
        }

        addStage("intro", 0.4, stages.intro);
        var typingTextLen = splitGraphemes(cfg.initialText || "SANTYPE EDITION").length;
        var typingRate = Math.max(1, Number(cfg.typingCps || 15));
        var wordPauseTotal = Number(cfg.pauseBetweenWords || 0) * Math.max(0, String(cfg.initialText || "").split(/\s+/).length - 1);
        var punctMatches = String(cfg.initialText || "").match(/[.,!?;:]/g);
        var punctPauseTotal = Number(cfg.pauseAfterPunctuation || 0) * (punctMatches ? punctMatches.length : 0);
        addStage("typing", Math.max(0.3, typingTextLen / typingRate + wordPauseTotal + punctPauseTotal), stages.typing);
        addStage("selection", stages.staticInstant ? 0.01 : 0.6, stages.selection);
        addStage("hold", 0.8, stages.hold);
        addStage("delete", 0.25, stages.delete);
        var replLen = splitGraphemes(cfg.replacementText || "STUDIO").length;
        addStage("replace", Math.max(0.25, replLen / typingRate), stages.replace);
        addStage("outro", 0.45, stages.outro);

        return {
            layout: layout,
            globalStart: globalStart,
            totalDuration: Math.max(0.1, cursor - globalStart),
            stages: schedule
        };
    }

    function buildExtendScriptPayload(presetId, customConfig, aeGeo) {
        var basePreset = TYPING_PRESETS[presetId] || TYPING_PRESETS["win11_select"];
        var cfg = Object.assign({}, basePreset, customConfig || {});
        var fps = Number(cfg.fps || 30);

        var inputMode = String(cfg.inputMode || "create_new");
        var text = String(cfg.initialText !== undefined ? cfg.initialText : (cfg.previewText || "Welcome to SANTYPE"));
        var stages = resolveAnimationStages(cfg);
        var schedule = buildStageSchedule(cfg, stages);

        var rangeSpec = cfg.rangeSpec || { mode: "all" };
        var resolvedRange = resolveTextRange(text, rangeSpec);
        var targetStart = resolvedRange.start;
        var targetEnd = resolvedRange.end;

        var boundaryMode = cfg.boundaryMode || (cfg.handles ? "mobile_handles" : (cfg.showCaret ? "single_end" : "hidden"));
        var selectionDirection = String(cfg.selectionDirection || "l2r");
        var selectionEasing = String(cfg.selectionEasing || "ease_in_out");
        var selectionMotionStyle = String(cfg.selectionMotionStyle || "smooth_sweep");

        var geo = measureTextGeometry(text, {
            aeGeometry: aeGeo || cfg.aeGeometry,
            fontSize: cfg.fontSize || 48,
            fontFamily: cfg.fontFamily,
            leading: cfg.leading,
            tracking: cfg.tracking || 0,
            alignment: cfg.alignment || "left",
            boxWidth: cfg.boxWidth || 0
        });

        var steps = [];
        if (cfg.sequence && Array.isArray(cfg.sequence) && cfg.animationMode === "custom_sequence") {
            steps = cfg.sequence;
        } else {
            if (stages.typing) {
                steps.push({ op: "type", text: text, speed: 1 / Math.max(1, Number(cfg.typingCps || 15)), jitter: cfg.typingJitter !== undefined ? cfg.typingJitter : 0.015 });
            }
            if (stages.selection && !stages.staticInstant) {
                steps.push({
                    op: "select",
                    from: targetStart,
                    to: targetEnd,
                    duration: schedule.stages.selection.duration,
                    direction: selectionDirection,
                    easing: selectionEasing,
                    motionStyle: selectionMotionStyle
                });
            }
            if (stages.hold) {
                steps.push({ op: "hold", duration: schedule.stages.hold.duration });
            }
            if (stages.delete) {
                steps.push({ op: "delete", duration: schedule.stages.delete.duration });
            }
            if (stages.replace) {
                steps.push({ op: "replace", text: cfg.replacementText || "STUDIO", speed: 1 / Math.max(1, Number(cfg.typingCps || 15)) });
            }
        }

        var compiled = compileSequence(steps, {
            startTime: stages.intro ? schedule.stages.intro.end : schedule.globalStart,
            initialText: stages.typing ? "" : text,
            fps: fps,
            seed: cfg.seed || 42,
            showCaret: boundaryMode !== "hidden",
            showHandles: boundaryMode === "mobile_handles" || !!cfg.handles
        });

        var selectionTimeline = [];
        if (stages.selection) {
            var selSt = schedule.stages.selection;
            if (stages.staticInstant) {
                var staticB = computeSelectionBounds(geo, targetStart, targetEnd, cfg);
                selectionTimeline.push({
                    time: quantizeTime(selSt.start, fps),
                    anchor: targetStart,
                    focus: targetEnd,
                    bounds: staticB
                });
            } else {
                var numFrames = Math.max(2, Math.round(selSt.duration * Math.min(fps, 30)));
                for (var f = 0; f <= numFrames; f++) {
                    var u = f / numFrames;
                    var tAbs = quantizeTime(selSt.start + u * selSt.duration, fps);
                    var pair = evaluateSelectionDirection(selectionDirection, targetStart, targetEnd, u, {
                        text: text,
                        easing: selectionEasing,
                        motionStyle: selectionMotionStyle,
                        startBegin: cfg.startBegin,
                        startFinish: cfg.startFinish,
                        endBegin: cfg.endBegin,
                        endFinish: cfg.endFinish,
                        startDelayFrac: cfg.startDelayFrac,
                        endDelayFrac: cfg.endDelayFrac,
                        startEasing: cfg.startEasing,
                        endEasing: cfg.endEasing
                    });
                    var bounds = computeSelectionBounds(geo, pair.anchor, pair.focus, cfg);
                    selectionTimeline.push({
                        time: tAbs,
                        anchor: pair.anchor,
                        focus: pair.focus,
                        bounds: bounds
                    });
                }
            }
        }

        var outroPreset = String(cfg.outroPreset || "none");
        var outroTimeline = [];
        if (stages.outro && (outroPreset === "collapse_selection" || outroPreset === "reverse_selection" || outroPreset === "retract_to_anchor" || outroPreset === "retract_both_sides")) {
            var outSt = schedule.stages.outro;
            var outFrames = Math.max(2, Math.round(outSt.duration * Math.min(fps, 30)));
            var midPt = Math.round((targetStart + targetEnd) / 2);
            for (var ofi = 0; ofi <= outFrames; ofi++) {
                var ou = ofi / outFrames;
                var oe = evalEasing(ou, cfg.outroEasing || "ease_in_out");
                var oAnchor = targetStart;
                var oFocus = targetEnd;
                if (outroPreset === "retract_both_sides" || outroPreset === "collapse_selection") {
                    oAnchor = targetStart + (midPt - targetStart) * oe;
                    oFocus = targetEnd - (targetEnd - midPt) * oe;
                } else {
                    oFocus = targetEnd - (targetEnd - targetStart) * oe;
                }
                outroTimeline.push({
                    time: quantizeTime(outSt.start + ou * outSt.duration, fps),
                    anchor: oAnchor,
                    focus: oFocus,
                    bounds: computeSelectionBounds(geo, oAnchor, oFocus, cfg)
                });
            }
        }

        var v3Resolved = resolveConfigV3({
            presetId: cfg.id || presetId,
            platform: cfg.os,
            recipeId: cfg.recipeId,
            userOverrides: customConfig || {}
        }).config;

        var startHandleSpec = getHandleGeometrySpec(v3Resolved.platform, v3Resolved.handles.type, "left", v3Resolved.handles.radius, v3Resolved.handles.stemLength);
        var endHandleSpec = getHandleGeometrySpec(v3Resolved.platform, v3Resolved.handles.type, "right", v3Resolved.handles.radius, v3Resolved.handles.stemLength);
        var lastSelBounds = selectionTimeline.length > 0 ? selectionTimeline[selectionTimeline.length - 1].bounds : computeSelectionBounds(geo, targetStart, targetEnd, cfg);
        var menuSpec = getContextMenuSpec(v3Resolved, lastSelBounds.highlightBoxes, { width: 1920, height: 1080 });
        var selectedTextSpec = getSelectedTextColorSpec(v3Resolved, targetStart, targetEnd);

        return {
            version: 2,
            v3: v3Resolved,
            instanceId: cfg.instanceId || ("sant_sel_" + Date.now()),
            presetId: cfg.id,
            presetName: cfg.name,
            os: cfg.os,
            inputMode: inputMode,
            animationMode: cfg.animationMode || "selection_only",
            stages: stages,
            schedule: schedule,
            twelveTracks: buildTwelveTrackTimeline(cfg, stages, schedule),
            initialText: text,
            replacementText: cfg.replacementText || "STUDIO",
            targetRange: resolvedRange,
            fontFamily: cfg.fontFamily,
            fontSize: Number(cfg.fontSize || 48),
            textColor: cfg.textColor || "#ffffff",
            highlightColor: cfg.highlightColor || "#0078d7",
            highlightOpacity: Number(cfg.highlightOpacity !== undefined ? cfg.highlightOpacity : 0.55),
            highlightRadius: Number(cfg.highlightRadius || 0),
            highlightStyle: v3Resolved.highlight.style,
            cornerRule: v3Resolved.highlight.cornerRule,
            newlineBehavior: v3Resolved.highlight.newlineBehavior,
            selectedTextColorEnabled: selectedTextSpec.enabled,
            selectedTextColor: selectedTextSpec.color,
            boundaryMode: boundaryMode,
            selectionDirection: selectionDirection,
            selectionEasing: selectionEasing,
            selectionMotionStyle: selectionMotionStyle,
            showStartBoundary: cfg.showStartBoundary !== undefined ? !!cfg.showStartBoundary : (boundaryMode === "single_start" || boundaryMode === "dual_carets" || boundaryMode === "anchor_focus" || boundaryMode === "dual_moving" || boundaryMode === "custom"),
            showEndBoundary: cfg.showEndBoundary !== undefined ? !!cfg.showEndBoundary : (boundaryMode === "single_end" || boundaryMode === "dual_carets" || boundaryMode === "anchor_focus" || boundaryMode === "dual_moving" || boundaryMode === "custom"),
            startBoundaryStyle: cfg.startBoundaryStyle || "vertical_line",
            endBoundaryStyle: cfg.endBoundaryStyle || "vertical_line",
            startBoundaryColor: cfg.startBoundaryColor || cfg.caretColor || "#007aff",
            endBoundaryColor: cfg.endBoundaryColor || cfg.caretColor || "#007aff",
            caretColor: cfg.caretColor || "#007aff",
            caretStyle: v3Resolved.caret.style,
            caretWidth: Number(cfg.caretWidth || 2.5),
            boundaryHeight: Number(cfg.boundaryHeight || 0),
            boundaryOpacity: Number(cfg.boundaryOpacity !== undefined ? cfg.boundaryOpacity : 100),
            boundaryOffsetX: Number(cfg.boundaryOffsetX || 0),
            boundaryOffsetY: Number(cfg.boundaryOffsetY || 0),
            caretHeightOffset: Number(cfg.caretHeightOffset || 0),
            showCaret: boundaryMode !== "hidden",
            blinkIdle: cfg.blinkIdle !== false,
            blinkFreq: Number(cfg.blinkFreq || 1.8),
            handles: boundaryMode === "mobile_handles" || !!cfg.handles,
            handleStyle: cfg.handleStyle || "ios_lollipop",
            handleColor: cfg.handleColor || cfg.caretColor || "#007aff",
            handleRadius: Number(cfg.handleRadius || 6),
            handleStemLength: Number(cfg.handleStemLength || 18),
            handleRotation: Number(cfg.handleRotation || 0),
            handleSpecs: { start: startHandleSpec, end: endHandleSpec },
            contextMenu: !!cfg.contextMenu,
            menuStyle: cfg.menuStyle || "ios_capsule",
            menuPosition: cfg.menuPosition || "above",
            menuAutoFlip: v3Resolved.menu.autoFlip,
            menuAnim: cfg.menuAnim || "pop_in",
            menuTrigger: cfg.menuTrigger || "complete",
            menuItems: cfg.menuItems || ["Copy", "Cut", "Select All"],
            menuSpec: menuSpec,
            pointer: v3Resolved.pointer,
            magnifier: v3Resolved.magnifier,
            introPreset: cfg.introPreset || "none",
            introTarget: cfg.introTarget || "all",
            introEasing: cfg.introEasing || "ease_out",
            outroPreset: outroPreset,
            outroTarget: cfg.outroTarget || "overlay_only",
            outroEasing: cfg.outroEasing || "ease_in_out",
            calibration: cfg.calibration || {},
            debugOverlay: !!cfg.debugOverlay,
            geometry: geo,
            selectionTimeline: selectionTimeline,
            outroTimeline: outroTimeline,
            totalDuration: Math.max(schedule.totalDuration, compiled.totalDuration),
            keyframeTimeline: stages.typing || stages.delete || stages.replace ? compiled.keyframes : []
        };
    }

    // =========================================================================
    // 6B. PLATFORM APPEARANCE ENGINE (PHASE 3 — HANDLES, MENUS, CONTRAST)
    // =========================================================================

    function getHandleGeometrySpec(platform, handleType, side, radius, stemLength) {
        var r = clampNumV3(radius, 2, 32, 6);
        var stem = clampNumV3(stemLength, 4, 80, 18);
        var isAndroid = handleType === "android_teardrop" || handleType === "teardrop" || (platform === "Android" && handleType !== "ios_lollipop");
        if (handleType === "none") {
            return { shape: "none", side: side, radius: r, stemLength: stem };
        }
        if (isAndroid) {
            var dir = side === "left" ? -1 : 1;
            var cx = dir * r * 0.72;
            var cy = r * 1.15;
            return {
                shape: "android_teardrop",
                side: side,
                radius: r,
                stemLength: stem,
                tip: [0, 0],
                center: [cx, cy],
                bezier: {
                    vertices: [[0, 0], [cx - r, cy], [cx, cy + r], [cx + r, cy]],
                    inTangents: [[0, 0], [0, -r * 0.55], [-r * 0.55, 0], [0, r * 0.55]],
                    outTangents: [[0, 0], [0, r * 0.55], [r * 0.55, 0], [0, -r * 0.55]]
                }
            };
        }
        return {
            shape: "ios_lollipop",
            side: side,
            radius: r,
            stemLength: stem,
            knobPosition: side === "left" ? "top" : "bottom"
        };
    }

    function getContextMenuSpec(v3Config, highlightBoxes, compBounds) {
        var cfg = v3Config && v3Config.menu ? v3Config : migrateConfigToV3(v3Config || {});
        var items = Array.isArray(cfg.menu.items) && cfg.menu.items.length > 0 ? cfg.menu.items : ["Copy", "Cut", "Select All"];
        var label = items.join("   |   ");
        var width = Math.max(170, Math.round(label.length * 7.2 + 28));
        var height = cfg.menu.style === "android_bar" ? 34 : 30;
        var pos = cfg.menu.position || "above";
        var flipped = false;

        var firstBox = (highlightBoxes && highlightBoxes.length > 0) ? highlightBoxes[0] : { x: 0, y: 0, width: 120, height: 48 };
        var midX = firstBox.x + firstBox.width / 2;
        var y = pos === "below" ? (firstBox.y + firstBox.height + 10) : (firstBox.y - height - 10);

        if (cfg.menu.autoFlip !== false && compBounds) {
            if (pos !== "below" && y < 8) {
                y = firstBox.y + firstBox.height + 10;
                flipped = true;
            } else if (pos === "below" && (y + height) > (compBounds.height - 8)) {
                y = firstBox.y - height - 10;
                flipped = true;
            }
            if (midX - width / 2 < 8) midX = width / 2 + 8;
            if (midX + width / 2 > compBounds.width - 8) midX = compBounds.width - width / 2 - 8;
        }

        return {
            enabled: !!cfg.menu.enabled,
            style: cfg.menu.style || "ios_capsule",
            items: items,
            label: label,
            x: midX,
            y: y,
            width: width,
            height: height,
            cornerRadius: cfg.menu.style === "android_bar" ? 6 : 9,
            shadow: cfg.menu.shadow !== false,
            flipped: flipped
        };
    }

    function getSelectedTextColorSpec(v3Config, startIdx, endIdx) {
        var cfg = v3Config && v3Config.highlight ? v3Config : migrateConfigToV3(v3Config || {});
        return {
            enabled: !!cfg.highlight.selectedTextColorEnabled,
            color: cfg.highlight.selectedTextColor || "#ffffff",
            start: Math.min(startIdx || 0, endIdx || 0),
            end: Math.max(startIdx || 0, endIdx || 0)
        };
    }

    var PlatformAppearanceEngine = {
        getHandleGeometrySpec: getHandleGeometrySpec,
        getContextMenuSpec: getContextMenuSpec,
        getSelectedTextColorSpec: getSelectedTextColorSpec
    };

    // =========================================================================
    // 7. 60 FPS HTML5 CANVAS PREVIEW RENDERER (V2 INTERACTIVE & DEBUG-AWARE)
    // =========================================================================

    function renderPreviewCanvas(canvas, presetConfig, timeSeconds) {
        if (!canvas) return;
        var ctx = canvas.getContext("2d");
        if (!ctx) return;

        var w = canvas.width;
        var h = canvas.height;
        ctx.clearRect(0, 0, w, h);

        var cfg = presetConfig || TYPING_PRESETS["win11_select"];
        var text = String(cfg.previewText || cfg.initialText || "Build Your Business");
        var stages = resolveAnimationStages(cfg);
        var schedule = buildStageSchedule(cfg, stages);
        var totalDur = Math.max(1.2, schedule.totalDuration + 0.6);
        var loopTime = timeSeconds % totalDur;

        var displayText = text;
        var range = resolveTextRange(text, cfg.rangeSpec || { mode: "all" });
        var anchorIdx = range.start;
        var focusIdx = range.end;
        var overlayAlpha = 1;
        var textAlpha = 1;
        var textOffsetY = 0;
        var textScale = 1;
        var showMenu = false;

        if (stages.intro && loopTime < schedule.stages.intro.end) {
            var iu = Math.max(0, Math.min(1, (loopTime - schedule.stages.intro.start) / Math.max(0.01, schedule.stages.intro.duration)));
            var ie = evalEasing(iu, cfg.introEasing || "ease_out");
            var ip = cfg.introPreset || "fade_in";
            if (ip === "fade_in") textAlpha = ie;
            else if (ip === "slide_up") { textAlpha = ie; textOffsetY = (1 - ie) * 24; }
            else if (ip === "slide_down") { textAlpha = ie; textOffsetY = -(1 - ie) * 24; }
            else if (ip === "scale_in" || ip === "pop_in") { textAlpha = ie; textScale = 0.8 + 0.2 * ie; }
            anchorIdx = range.start;
            focusIdx = range.start;
        } else if (stages.typing && loopTime < schedule.stages.typing.end) {
            var tu = Math.max(0, Math.min(1, (loopTime - schedule.stages.typing.start) / Math.max(0.01, schedule.stages.typing.duration)));
            var clusters = splitGraphemes(text);
            var typedCount = Math.round(tu * clusters.length);
            displayText = clusters.slice(0, typedCount).map(function (c) { return c.text; }).join("");
            anchorIdx = typedCount;
            focusIdx = typedCount;
        } else if (stages.selection && loopTime < schedule.stages.selection.end && !stages.staticInstant) {
            var su = Math.max(0, Math.min(1, (loopTime - schedule.stages.selection.start) / Math.max(0.01, schedule.stages.selection.duration)));
            var pair = evaluateSelectionDirection(cfg.selectionDirection || "l2r", range.start, range.end, su, {
                text: text,
                easing: cfg.selectionEasing || "ease_in_out",
                motionStyle: cfg.selectionMotionStyle || "smooth_sweep"
            });
            anchorIdx = pair.anchor;
            focusIdx = pair.focus;
            if (cfg.contextMenu && cfg.menuTrigger === "start") showMenu = true;
        } else if (stages.selection) {
            anchorIdx = range.start;
            focusIdx = range.end;
            if (cfg.contextMenu) showMenu = true;
        } else {
            anchorIdx = range.start;
            focusIdx = range.start;
        }

        if (stages.delete && loopTime >= schedule.stages.delete.start) {
            var delC = splitGraphemes(text);
            displayText = delC.slice(0, range.start).map(function (c) { return c.text; }).join("") +
                          delC.slice(range.end).map(function (c) { return c.text; }).join("");
            anchorIdx = range.start;
            focusIdx = range.start;
            showMenu = false;
        }
        if (stages.replace && loopTime >= schedule.stages.replace.start) {
            var ru = Math.max(0, Math.min(1, (loopTime - schedule.stages.replace.start) / Math.max(0.01, schedule.stages.replace.duration)));
            var replC = splitGraphemes(cfg.replacementText || "STUDIO");
            var rCount = Math.round(ru * replC.length);
            var baseC = splitGraphemes(text);
            displayText = baseC.slice(0, range.start).map(function (c) { return c.text; }).join("") +
                          replC.slice(0, rCount).map(function (c) { return c.text; }).join("") +
                          baseC.slice(range.end).map(function (c) { return c.text; }).join("");
            anchorIdx = range.start + rCount;
            focusIdx = anchorIdx;
        }

        if (stages.outro && loopTime >= schedule.stages.outro.start) {
            var ou = Math.max(0, Math.min(1, (loopTime - schedule.stages.outro.start) / Math.max(0.01, schedule.stages.outro.duration)));
            var oe = evalEasing(ou, cfg.outroEasing || "ease_in_out");
            var op = cfg.outroPreset || "fade_out";
            if (op === "fade_out" || op === "highlight_disappear") overlayAlpha = 1 - oe;
            else if (op === "collapse_selection" || op === "retract_both_sides") {
                var mid = (range.start + range.end) / 2;
                anchorIdx = range.start + (mid - range.start) * oe;
                focusIdx = range.end - (range.end - mid) * oe;
            } else if (op === "reverse_selection" || op === "retract_to_anchor") {
                focusIdx = range.end - (range.end - range.start) * oe;
            }
            if (cfg.outroTarget === "all") textAlpha = 1 - oe;
        }

        var fontSize = Math.min(34, Math.max(16, Math.round(w * 0.062)));
        var geo = measureTextGeometry(displayText, {
            fontSize: fontSize,
            fontFamily: cfg.fontFamily,
            lineHeight: fontSize * 1.35,
            tracking: cfg.tracking || 0,
            alignment: cfg.alignment || "left",
            boxWidth: cfg.boxWidth || 0
        });

        var selBounds = computeSelectionBounds(geo, anchorIdx, focusIdx, {
            padding: 3,
            caretWidth: cfg.caretWidth || 2,
            caretHeightOffset: cfg.caretHeightOffset || 2,
            cornerRule: cfg.cornerRule || "all",
            newlineBehavior: cfg.newlineBehavior || "trim",
            highlightStyle: cfg.highlightStyle || "solid",
            calibration: cfg.calibration
        });

        var startX = Math.round((w - geo.totalWidth) / 2);
        var startY = Math.round((h - geo.totalHeight) / 2) + textOffsetY;

        ctx.save();
        ctx.translate(startX, startY);
        if (textScale !== 1) {
            ctx.translate(geo.totalWidth / 2, geo.totalHeight / 2);
            ctx.scale(textScale, textScale);
            ctx.translate(-geo.totalWidth / 2, -geo.totalHeight / 2);
        }

        if (selBounds.highlightBoxes.length > 0 && overlayAlpha > 0) {
            ctx.save();
            ctx.fillStyle = cfg.highlightColor || "#0078d7";
            ctx.globalAlpha = Number(cfg.highlightOpacity !== undefined ? cfg.highlightOpacity : 0.5) * overlayAlpha;
            for (var b = 0; b < selBounds.highlightBoxes.length; b++) {
                var box = selBounds.highlightBoxes[b];
                var rad = cfg.highlightStyle === "pill" ? Math.round(box.height / 2) : Number(cfg.highlightRadius || 0);
                if (rad > 0) {
                    ctx.beginPath();
                    roundRectCornersPath(ctx, box.x, box.y, box.width, box.height, rad, box.corners);
                    ctx.fill();
                } else {
                    ctx.fillRect(box.x, box.y, box.width, box.height);
                }
            }
            ctx.restore();
        }

        ctx.save();
        ctx.font = fontSize + "px " + cfg.fontFamily;
        ctx.fillStyle = cfg.textColor || "#ffffff";
        ctx.globalAlpha = textAlpha;
        ctx.textBaseline = "top";
        for (var l = 0; l < geo.lines.length; l++) {
            var line = geo.lines[l];
            ctx.fillText(line.text, line.startX || 0, line.y);
        }
        // Selected Text Color contrast pass (clipped to highlight boxes)
        if (cfg.selectedTextColorEnabled && selBounds.highlightBoxes.length > 0 && overlayAlpha > 0) {
            ctx.save();
            ctx.beginPath();
            for (var sb = 0; sb < selBounds.highlightBoxes.length; sb++) {
                var sbox = selBounds.highlightBoxes[sb];
                ctx.rect(sbox.x, sbox.y - 4, sbox.width, sbox.height + 8);
            }
            ctx.clip();
            ctx.fillStyle = cfg.selectedTextColor || "#ffffff";
            for (var sl = 0; sl < geo.lines.length; sl++) {
                var sline = geo.lines[sl];
                ctx.fillText(sline.text, sline.startX || 0, sline.y);
            }
            ctx.restore();
        }
        ctx.restore();

        var bMode = cfg.boundaryMode || (cfg.handles ? "mobile_handles" : (cfg.showCaret ? "single_end" : "hidden"));
        var blinkAlpha = 1;
        if (!selBounds.isSelecting && cfg.blinkIdle !== false) {
            blinkAlpha = (Math.sin(loopTime * Math.PI * Number(cfg.blinkFreq || 1.8)) > 0) ? 1 : 0;
        }
        var bAlpha = (Number(cfg.boundaryOpacity !== undefined ? cfg.boundaryOpacity : 100) / 100) * overlayAlpha * blinkAlpha;

        if (bMode !== "hidden" && bMode !== "mobile_handles" && bAlpha > 0) {
            ctx.save();
            ctx.globalAlpha = bAlpha;
            var cw = Number(cfg.caretWidth || 2.5);
            if (bMode === "single_end") {
                ctx.fillStyle = cfg.endBoundaryColor || cfg.caretColor || "#007aff";
                ctx.fillRect(selBounds.caret.x, selBounds.caret.y, cfg.caretStyle === "block" ? fontSize * 0.6 : cw, selBounds.caret.height);
            } else if (bMode === "single_start") {
                ctx.fillStyle = cfg.startBoundaryColor || cfg.caretColor || "#007aff";
                ctx.fillRect(selBounds.startBoundary.x, selBounds.startBoundary.y, cw, selBounds.startBoundary.height);
            } else {
                if (cfg.showStartBoundary !== false) {
                    ctx.fillStyle = cfg.startBoundaryColor || cfg.caretColor || "#007aff";
                    ctx.fillRect(selBounds.startBoundary.x, selBounds.startBoundary.y, cw, selBounds.startBoundary.height);
                }
                if (cfg.showEndBoundary !== false) {
                    ctx.fillStyle = cfg.endBoundaryColor || cfg.caretColor || "#007aff";
                    ctx.fillRect(selBounds.endBoundary.x, selBounds.endBoundary.y, cw, selBounds.endBoundary.height);
                }
            }
            ctx.restore();
        }

        if ((bMode === "mobile_handles" || cfg.handles) && selBounds.isSelecting && overlayAlpha > 0) {
            ctx.save();
            ctx.globalAlpha = overlayAlpha;
            drawMobileHandles(ctx, cfg, selBounds.startHandle, selBounds.endHandle, fontSize);
            ctx.restore();
        }

        if (cfg.contextMenu && showMenu && selBounds.highlightBoxes.length > 0 && overlayAlpha > 0) {
            ctx.save();
            ctx.globalAlpha = overlayAlpha;
            drawContextMenu(ctx, cfg, selBounds.highlightBoxes, fontSize);
            ctx.restore();
        }

        if (cfg.pointerEnabled && cfg.pointerType && cfg.pointerType !== "none" && overlayAlpha > 0) {
            var ptrX = selBounds.isSelecting ? selBounds.endBoundary.x : selBounds.caret.x;
            var ptrY = (selBounds.isSelecting ? selBounds.endBoundary.y : selBounds.caret.y) + selBounds.caret.height * 0.65;
            drawPointerOverlay(ctx, cfg.pointerType, ptrX, ptrY, loopTime, overlayAlpha);
        }

        if (cfg.magnifierEnabled && selBounds.isSelecting && overlayAlpha > 0) {
            var magX = selBounds.endBoundary.x;
            var magY = selBounds.endBoundary.y - 36;
            drawMagnifierOverlay(ctx, magX, magY, displayText, cfg, fontSize, overlayAlpha);
        }

        var dbg = cfg.debug || {};
        var showAnyDebug = !!cfg.debugOverlay || dbg.showCaretStops || dbg.showBaselines || dbg.showInkBoxes || dbg.showSafeMargins || dbg.showTimingHud;
        if (showAnyDebug) {
            ctx.save();
            ctx.lineWidth = 1;
            for (var dl = 0; dl < geo.lines.length; dl++) {
                var dLine = geo.lines[dl];
                if (cfg.debugOverlay || dbg.showBaselines) {
                    var bY = dLine.baselineY !== undefined ? dLine.baselineY : (dLine.y + dLine.height * 0.82);
                    ctx.strokeStyle = "rgba(56, 189, 248, 0.7)";
                    ctx.beginPath();
                    ctx.moveTo(dLine.startX || 0, bY);
                    ctx.lineTo((dLine.startX || 0) + dLine.width, bY);
                    ctx.stroke();
                }
                if (cfg.debugOverlay || dbg.showInkBoxes) {
                    ctx.strokeStyle = "rgba(245, 158, 11, 0.45)";
                    for (var dc = 0; dc < dLine.chars.length; dc++) {
                        var chB = dLine.chars[dc];
                        ctx.strokeRect(chB.x, chB.y, chB.width, chB.height);
                    }
                }
                if (dbg.showCaretStops && Array.isArray(dLine.caretStops)) {
                    ctx.strokeStyle = "rgba(16, 185, 129, 0.85)";
                    for (var cs = 0; cs < dLine.caretStops.length; cs++) {
                        var sx = dLine.caretStops[cs];
                        ctx.beginPath();
                        ctx.moveTo(sx, dLine.y - 4);
                        ctx.lineTo(sx, dLine.y + dLine.height + 4);
                        ctx.stroke();
                    }
                }
            }
            ctx.restore();
        }

        ctx.restore();

        if (dbg.showSafeMargins) {
            ctx.save();
            ctx.strokeStyle = "rgba(239, 68, 68, 0.45)";
            ctx.setLineDash([4, 4]);
            ctx.strokeRect(16, 16, w - 32, h - 32);
            ctx.restore();
        }
        if (dbg.showTimingHud) {
            ctx.save();
            ctx.fillStyle = "rgba(15, 23, 42, 0.82)";
            ctx.fillRect(8, h - 24, 210, 18);
            ctx.fillStyle = "#38bdf8";
            ctx.font = "10px monospace";
            ctx.fillText("t=" + loopTime.toFixed(2) + "s / " + totalDur.toFixed(2) + "s  [" + Math.round(anchorIdx) + ".." + Math.round(focusIdx) + "]", 14, h - 12);
            ctx.restore();
        }

        canvas._lastPreviewMeta = {
            startX: startX,
            startY: startY,
            geo: geo,
            text: displayText
        };
    }

    function drawPointerOverlay(ctx, type, x, y, loopTime, alpha) {
        ctx.save();
        ctx.globalAlpha = alpha;
        if (type === "mouse_ibeam") {
            ctx.strokeStyle = "#ffffff";
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.moveTo(x - 4, y - 8); ctx.lineTo(x + 4, y - 8);
            ctx.moveTo(x, y - 8); ctx.lineTo(x, y + 8);
            ctx.moveTo(x - 4, y + 8); ctx.lineTo(x + 4, y + 8);
            ctx.stroke();
        } else if (type === "mouse_arrow") {
            ctx.fillStyle = "#ffffff";
            ctx.strokeStyle = "#090b0e";
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            ctx.moveTo(x, y);
            ctx.lineTo(x, y + 14);
            ctx.lineTo(x + 4, y + 10);
            ctx.lineTo(x + 9, y + 10);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
        } else if (type === "touch_dot" || type === "touch_ripple") {
            ctx.fillStyle = "rgba(255, 255, 255, 0.35)";
            ctx.strokeStyle = "rgba(255, 255, 255, 0.85)";
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.arc(x, y, 8, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            if (type === "touch_ripple") {
                var pulse = (loopTime * 1.4) % 1;
                ctx.globalAlpha = alpha * (1 - pulse) * 0.7;
                ctx.beginPath();
                ctx.arc(x, y, 8 + pulse * 14, 0, Math.PI * 2);
                ctx.stroke();
            }
        }
        ctx.restore();
    }

    function drawMagnifierOverlay(ctx, x, y, text, cfg, fontSize, alpha) {
        ctx.save();
        ctx.globalAlpha = alpha;
        var r = 24;
        ctx.fillStyle = "rgba(16, 20, 29, 0.95)";
        ctx.strokeStyle = "rgba(255, 255, 255, 0.75)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(x, y, r - 2, 0, Math.PI * 2);
        ctx.clip();
        ctx.fillStyle = cfg.textColor || "#ffffff";
        ctx.font = Math.round(fontSize * 1.35) + "px " + (cfg.fontFamily || "sans-serif");
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(text.slice(0, 3), x, y);
        ctx.restore();
    }

    function roundRectCornersPath(ctx, x, y, width, height, radius, corners) {
        var c = corners || { tl: true, tr: true, br: true, bl: true };
        var maxR = Math.min(radius, width / 2, height / 2);
        var rTL = c.tl ? maxR : 0;
        var rTR = c.tr ? maxR : 0;
        var rBR = c.br ? maxR : 0;
        var rBL = c.bl ? maxR : 0;
        ctx.moveTo(x + rTL, y);
        ctx.lineTo(x + width - rTR, y);
        if (rTR > 0) ctx.quadraticCurveTo(x + width, y, x + width, y + rTR); else ctx.lineTo(x + width, y);
        ctx.lineTo(x + width, y + height - rBR);
        if (rBR > 0) ctx.quadraticCurveTo(x + width, y + height, x + width - rBR, y + height); else ctx.lineTo(x + width, y + height);
        ctx.lineTo(x + rBL, y + height);
        if (rBL > 0) ctx.quadraticCurveTo(x, y + height, x, y + height - rBL); else ctx.lineTo(x, y + height);
        ctx.lineTo(x, y + rTL);
        if (rTL > 0) ctx.quadraticCurveTo(x, y, x + rTL, y); else ctx.lineTo(x, y);
    }

    function drawMobileHandles(ctx, cfg, startHandle, endHandle, fontSize) {
        var handleColor = cfg.handleColor || cfg.caretColor || "#007aff";
        var r = Number(cfg.handleRadius || 6);
        ctx.save();
        ctx.fillStyle = handleColor;
        ctx.strokeStyle = handleColor;
        ctx.lineWidth = Number(cfg.caretWidth || 2);

        if (cfg.handleStyle === "ios_lollipop" || cfg.handleStyle === "lollipop") {
            if (startHandle.visible) {
                ctx.beginPath();
                ctx.moveTo(startHandle.x, startHandle.y - 2);
                ctx.lineTo(startHandle.x, startHandle.y + startHandle.height + 2);
                ctx.stroke();
                ctx.beginPath();
                ctx.arc(startHandle.x, startHandle.y - 2 - r, r, 0, Math.PI * 2);
                ctx.fill();
            }
            if (endHandle.visible) {
                ctx.beginPath();
                ctx.moveTo(endHandle.x, endHandle.y - 2);
                ctx.lineTo(endHandle.x, endHandle.y + endHandle.height + 2);
                ctx.stroke();
                ctx.beginPath();
                ctx.arc(endHandle.x, endHandle.y + endHandle.height + 2 + r, r, 0, Math.PI * 2);
                ctx.fill();
            }
        } else {
            if (startHandle.visible) drawAndroidTeardrop(ctx, startHandle.x, startHandle.y + startHandle.height, r, "left");
            if (endHandle.visible) drawAndroidTeardrop(ctx, endHandle.x, endHandle.y + endHandle.height, r, "right");
        }
        ctx.restore();
    }

    function drawAndroidTeardrop(ctx, x, y, radius, side) {
        ctx.save();
        ctx.beginPath();
        var cx = side === "left" ? (x - radius * 0.7) : (x + radius * 0.7);
        var cy = y + radius * 1.1;
        ctx.moveTo(x, y);
        ctx.quadraticCurveTo(cx - radius, cy - radius * 0.4, cx - radius, cy);
        ctx.arc(cx, cy, radius, Math.PI, 0, true);
        ctx.quadraticCurveTo(cx + radius, cy - radius * 0.4, x, y);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
    }

    function drawContextMenu(ctx, cfg, highlightBoxes, fontSize) {
        if (!highlightBoxes || highlightBoxes.length === 0) return;
        var firstBox = highlightBoxes[0];
        var midX = firstBox.x + firstBox.width / 2;
        var topY = (cfg.menuPosition === "below") ? (firstBox.y + firstBox.height + 10) : (firstBox.y - 38);
        var label = (cfg.menuItems || ["Copy", "Cut", "Select All"]).join("   |   ");

        ctx.save();
        if (cfg.menuStyle === "android_bar") {
            var barW = Math.max(160, label.length * 6.5);
            var barH = 32;
            ctx.fillStyle = "#2d3139";
            ctx.strokeStyle = "rgba(255,255,255,0.12)";
            ctx.lineWidth = 1;
            ctx.beginPath();
            roundRectPath(ctx, midX - barW / 2, topY, barW, barH, 6);
            ctx.fill();
            ctx.stroke();
            ctx.fillStyle = "#e3e3e3";
            ctx.font = "11px Roboto, sans-serif";
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.fillText(label, midX, topY + barH / 2);
        } else {
            var capW = Math.max(175, label.length * 6.8);
            var capH = 30;
            ctx.fillStyle = "rgba(28, 28, 30, 0.96)";
            ctx.strokeStyle = "rgba(255, 255, 255, 0.16)";
            ctx.lineWidth = 1;
            ctx.beginPath();
            roundRectPath(ctx, midX - capW / 2, topY, capW, capH, 8);
            ctx.fill();
            ctx.stroke();
            ctx.fillStyle = "#ffffff";
            ctx.font = "600 11px -apple-system, sans-serif";
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.fillText(label, midX, topY + capH / 2);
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

    return {
        VERSION: "2.5.0",
        V3_SCHEMA_VERSION: V3_SCHEMA_VERSION,
        BOUNDARY_MODES: BOUNDARY_MODES,
        BOUNDARY_STYLES: BOUNDARY_STYLES,
        SELECTION_DIRECTIONS: SELECTION_DIRECTIONS,
        ANIMATION_MODES: ANIMATION_MODES,
        TWELVE_TRACK_DEFS: TWELVE_TRACK_DEFS,
        INTRO_PRESETS: INTRO_PRESETS,
        OUTRO_PRESETS: OUTRO_PRESETS,
        TYPING_PRESETS: TYPING_PRESETS,
        SELECTION_RECIPES: SELECTION_RECIPES_V3,
        SettingsEngine: SettingsEngine,
        PlatformAppearanceEngine: PlatformAppearanceEngine,
        registerFontCalibration: registerFontCalibration,
        getFontCalibration: getFontCalibration,
        clearGeometryCache: clearGeometryCache,
        getPresets: function () { return Object.keys(TYPING_PRESETS).map(function (k) { return TYPING_PRESETS[k]; }); },
        getPreset: function (id) { return TYPING_PRESETS[id] || null; },
        splitGraphemes: splitGraphemes,
        resolveTextRange: resolveTextRange,
        buildGeometryFromAeData: buildGeometryFromAeData,
        measureTextGeometry: measureTextGeometry,
        computeSelectionBounds: computeSelectionBounds,
        evaluateSelectionDirection: evaluateSelectionDirection,
        resolveAnimationStages: resolveAnimationStages,
        buildStageSchedule: buildStageSchedule,
        buildTwelveTrackTimeline: buildTwelveTrackTimeline,
        compileSequence: compileSequence,
        sampleSequenceState: sampleSequenceState,
        buildExtendScriptPayload: buildExtendScriptPayload,
        renderPreviewCanvas: renderPreviewCanvas
    };
}));
