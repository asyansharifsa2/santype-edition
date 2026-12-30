/*
  bridge.js - pembungkus evalScript (UI <-> host.jsx)

  bridge.call("namaFungsi", objek, {timeout})  ->  Promise<data>
    - objek di-JSON-kan, lalu di-escape sebagai literal string JS (kutip, backslash, newline,
      unicode, U+2028/2029) sehingga aman dikirim lewat evalScript.
    - host membalas {ok:true,data} / {ok:false,error,code}; yang gagal menjadi BridgeError.
    - Bila host.jsx belum termuat ("EvalScript error."), bridge mencoba memuatnya sekali lalu mengulang.
*/
(function (global) {
    "use strict";

    const DEFAULT_TIMEOUT = 30000;
    const EVAL_ERROR = "EvalScript error.";

    const inCEP = !!global.__adobe_cep__ && typeof global.CSInterface === "function";
    const cs = inCEP ? new global.CSInterface() : null;

    // Register keyboard interest so After Effects does not hijack Backspace, Delete, Ctrl/Cmd+Z, etc.
    if (cs && typeof cs.registerKeyEventsInterest === "function") {
        try {
            const keyInterest = [
                // Windows virtual key codes
                { keyCode: 8 },   // Backspace
                { keyCode: 46 },  // Delete
                { keyCode: 13 },  // Enter
                { keyCode: 27 },  // Escape
                { keyCode: 65, ctrlKey: true }, // Ctrl+A
                { keyCode: 67, ctrlKey: true }, // Ctrl+C
                { keyCode: 86, ctrlKey: true }, // Ctrl+V
                { keyCode: 88, ctrlKey: true }, // Ctrl+X
                { keyCode: 89, ctrlKey: true }, // Ctrl+Y
                { keyCode: 90, ctrlKey: true }, // Ctrl+Z
                { keyCode: 90, ctrlKey: true, shiftKey: true }, // Ctrl+Shift+Z
                // macOS key codes
                { keyCode: 51 },  // Backspace
                { keyCode: 117 }, // Forward Delete
                { keyCode: 36 },  // Return
                { keyCode: 53 },  // Escape
                { keyCode: 0, metaKey: true },  // Cmd+A
                { keyCode: 8, metaKey: true },  // Cmd+C
                { keyCode: 9, metaKey: true },  // Cmd+V
                { keyCode: 7, metaKey: true },  // Cmd+X
                { keyCode: 16, metaKey: true }, // Cmd+Y
                { keyCode: 6, metaKey: true },  // Cmd+Z
                { keyCode: 6, metaKey: true, shiftKey: true } // Cmd+Shift+Z
            ];
            cs.registerKeyEventsInterest(JSON.stringify(keyInterest));
        } catch (eKey) {}
    }

    let hostAppId = (global.SANTYPE_EDITION && global.SANTYPE_EDITION.targetHost) ? String(global.SANTYPE_EDITION.targetHost).toUpperCase() : "AEFT";
    try {
        if (cs && typeof cs.getHostEnvironment === "function") {
            const env = cs.getHostEnvironment();
            if (env && env.appId) { hostAppId = String(env.appId).toUpperCase(); }
        }
    } catch (eEnv) {}
    const isPremiereHost = (hostAppId === "PPRO" || hostAppId.indexOf("PPRO") !== -1);
    const hostDisplayName = isPremiereHost ? "Adobe Premiere Pro" : "After Effects";

    let trafficListener = null;
    function emit(evt) {
        if (typeof trafficListener === "function") {
            try { trafficListener(evt); } catch (e) { /* log tidak boleh merusak panggilan */ }
        }
    }

    class BridgeError extends Error {
        constructor(message, code, detail) {
            super(message);
            this.name = "BridgeError";
            this.code = code || "BRIDGE_ERROR";
            this.detail = detail;
        }
    }

    // String -> literal JS yang valid di ExtendScript (ES3), murni ASCII.
    function literal(str) {
        return JSON.stringify(String(str)).replace(/[\u007f-\uffff]/g, function (c) {
            return "\\u" + ("0000" + c.charCodeAt(0).toString(16)).slice(-4);
        });
    }

    // Jalankan skrip mentah di host; resolve dengan string hasil.
    function evalRaw(script, timeout) {
        return new Promise(function (resolve, reject) {
            if (!cs) {
                reject(new BridgeError("Panel tidak berjalan di dalam After Effects (CSInterface tidak tersedia).", "NO_CEP"));
                return;
            }
            let settled = false;
            const timer = setTimeout(function () {
                if (settled) { return; }
                settled = true;
                reject(new BridgeError("After Effects tidak membalas dalam " + Math.round(timeout / 1000) +
                    " dtk (mungkin sedang sibuk atau menampilkan dialog).", "TIMEOUT"));
            }, timeout);
            try {
                cs.evalScript(script, function (result) {
                    if (settled) { return; }
                    settled = true;
                    clearTimeout(timer);
                    resolve(result);
                });
            } catch (e) {
                settled = true;
                clearTimeout(timer);
                reject(new BridgeError("evalScript gagal: " + (e && e.message ? e.message : e), "EVAL_THROW"));
            }
        });
    }

    let lastLoadError = "";

    const EXPECTED_HOST_VERSION = "1.1.2";

    function isEmptyOrEvalErr(r) {
        return r === undefined || r === null || r === "" || r === "undefined" || r === "null" || r === EVAL_ERROR;
    }

    async function hostLoaded() {
        const r = await evalRaw('((typeof TA !== "undefined" && typeof TA.call === "function" && TA.VERSION === "' + EXPECTED_HOST_VERSION + '") || (typeof $ !== "undefined" && $.global && $.global.TA && typeof $.global.TA.call === "function")) ? "true" : "false"', 5000);
        return r === "true";
    }

    // Muat host.jsx secara manual bila ScriptPath gagal atau belum dievaluasi oleh AE / Premiere Pro.
    async function ensureHost() {
        if (await hostLoaded()) { return true; }
        let extRoot = String(cs.getSystemPath(global.SystemPath.EXTENSION) || "").replace(/\\/g, "/");
        if (extRoot.indexOf("file:///") === 0) {
            extRoot = extRoot.substring(8);
        } else if (extRoot.indexOf("file://") === 0) {
            extRoot = extRoot.substring(7);
        }
        try { extRoot = decodeURIComponent(extRoot); } catch (eDec) {}
        const hostPath = extRoot + "/host/host.jsx";
        const loaderScript =
            "(function(){" +
            "try{" +
            "var f=new File(" + literal(hostPath) + ");" +
            "if(!f.exists){return 'ERR:File tidak ditemukan: '+f.fsName;}" +
            "$.evalFile(f);" +
            "if(typeof TA!=='undefined'&&typeof $!=='undefined'&&$.global){$.global.TA=TA;}" +
            "var gTA=(typeof TA!=='undefined')?TA:((typeof $!=='undefined'&&$.global)?$.global.TA:undefined);" +
            "return (gTA&&typeof gTA.call==='function')?'OK':'ERR:TA masih undefined setelah evalFile';" +
            "}catch(e){" +
            "return 'ERR:'+e.toString()+(e.line?' (baris '+e.line+')':'');" +
            "}" +
            "})()";
        const res = await evalRaw(loaderScript, 10000);
        if (res === "OK") {
            lastLoadError = "";
            return true;
        }
        lastLoadError = String(res || "evalFile mengembalikan kosong");
        return hostLoaded();
    }

    function parseReply(raw, fn) {
        if (isEmptyOrEvalErr(raw)) {
            const extra = lastLoadError ? " Detail muat host.jsx: " + lastLoadError : "";
            throw new BridgeError("Host tidak mengembalikan hasil untuk '" + fn + "'." + extra, "EMPTY_REPLY");
        }
        if (raw === "__TA_UNLOADED__" || (typeof raw === "string" && (raw.trim() === "__TA_UNLOADED__" || raw.trim() === '"__TA_UNLOADED__"'))) {
            const isEn = typeof window !== "undefined" && window.SantypeShell && window.SantypeShell.state && window.SantypeShell.state.lang === "en";
            const msg = isEn
                ? ("The SANTYPE " + hostDisplayName + " host has not loaded successfully. Reload the panel or restart " + hostDisplayName + ". If the issue persists, contact support.")
                : ("Mesin SANTYPE di " + hostDisplayName + " belum berhasil dimuat. Coba muat ulang panel atau mulai ulang " + hostDisplayName + ". Jika masalah berlanjut, laporkan melalui Contact & Support.");
            const isSyntax = lastLoadError && (lastLoadError.indexOf("SyntaxError") !== -1 || lastLoadError.indexOf("reserved word") !== -1);
            const code = isSyntax ? "HOST_SCRIPT_SYNTAX_ERROR" : "HOST_NOT_LOADED";
            throw new BridgeError(msg + (lastLoadError ? " [" + lastLoadError + "]" : ""), code, raw);
        }
        let msg;
        try {
            msg = JSON.parse(raw);
        } catch (e) {
            throw new BridgeError("Balasan host bukan JSON valid: " + String(raw).slice(0, 200), "BAD_JSON", raw);
        }
        if (!msg || typeof msg !== "object" || typeof msg.ok !== "boolean") {
            throw new BridgeError("Format balasan host tidak dikenali.", "BAD_REPLY", raw);
        }
        if (!msg.ok) {
            throw new BridgeError(msg.error || "Error host tidak diketahui.", msg.code || "HOST_ERROR", msg);
        }
        return msg.data;
    }

    const NON_MUTATING_FNS = [
        "ping",
        "compInfo",
        "getActiveCompInfo",
        "getLayers",
        "readCompInfo",
        "getBridgeStatus",
        "getSelectedLayerInfo",
        "exportCompAudioForSpeech",
        "inspectTextForHandwriting",
        "inspectTextForMorph",
        "inspectTextForHover",
        "inspectSelection",
        "getActiveCompLayers"
    ];

    let _integrityChecked = false;
    let _tamperLocked = false;
    function verifyRuntimeIntegrity(guard, opts) {
        if (_tamperLocked) {
            throw new BridgeError("Panel integrity verification failed.", "INTEGRITY_FAILED");
        }
        const forceCheck = !!(opts && opts.force);
        const fsRoot = opts && opts.fsRoot ? String(opts.fsRoot) : "";
        const isHardened = !!(typeof global !== "undefined" && global.__SANT_HARDENED__);
        if (!inCEP && !forceCheck && !fsRoot) { return; }

        // 1. Detect missing guard or trivial monkey-patch stubs like `isLicensed: () => true`
        if (!guard || typeof guard.isLicensed !== "function") {
            _tamperLocked = true;
            throw new BridgeError("License module missing or tampered.", "INTEGRITY_FAILED");
        }
        try {
            const fnSrc = Function.prototype.toString.call(guard.isLicensed);
            if (fnSrc.length < 24 || /return\s+true\s*;?\s*\}?$/.test(fnSrc)) {
                _tamperLocked = true;
                throw new BridgeError("License verification tampered.", "INTEGRITY_FAILED");
            }
        } catch (eFn) {
            if (eFn && eFn.code === "INTEGRITY_FAILED") { throw eFn; }
        }

        // 2. Hardened release must have __SANT_INTEGRITY__ manifest
        if (isHardened && (!global.__SANT_INTEGRITY__ || typeof global.__SANT_INTEGRITY__ !== "object")) {
            _tamperLocked = true;
            throw new BridgeError("Integrity manifest missing or tampered.", "INTEGRITY_FAILED");
        }

        // 3. Hardened release SHA-256 verification against js/integrity.js
        if ((!_integrityChecked || forceCheck || fsRoot) && typeof global !== "undefined" && global.__SANT_INTEGRITY__ && typeof require === "function" && (cs || fsRoot)) {
            try {
                const fs = require("fs");
                const path = require("path");
                const crypto = require("crypto");
                const extRoot = fsRoot || cs.getSystemPath(global.SystemPath.EXTENSION);
                const manifest = global.__SANT_INTEGRITY__;
                const keys = Object.keys(manifest);
                if (isHardened && keys.length === 0) {
                    _tamperLocked = true;
                    throw new BridgeError("Integrity manifest empty.", "INTEGRITY_FAILED");
                }
                for (let i = 0; i < keys.length; i++) {
                    const rel = keys[i];
                    const full = path.join(extRoot, rel);
                    if (!fs.existsSync(full)) {
                        _tamperLocked = true;
                        throw new BridgeError("Protected file missing: " + rel, "INTEGRITY_FAILED");
                    }
                    const digest = crypto.createHash("sha256").update(fs.readFileSync(full)).digest("hex");
                    if (digest !== manifest[rel]) {
                        _tamperLocked = true;
                        throw new BridgeError("File integrity mismatch: " + rel, "INTEGRITY_FAILED");
                    }
                }
                _integrityChecked = true;
            } catch (eInt) {
                if (eInt && eInt.code === "INTEGRITY_FAILED") { throw eInt; }
            }
        }
    }

    async function call(fn, args, opts) {
        if (_tamperLocked) {
            throw new BridgeError("Panel integrity verification failed.", "INTEGRITY_FAILED");
        }
        const guard = (typeof window !== "undefined" && (window.SanlabLicenseGuard || window.SantypeLicenseGuard))
            || (typeof global !== "undefined" && (global.SanlabLicenseGuard || global.SantypeLicenseGuard));
        if (typeof global !== "undefined" && global.__SANT_HARDENED__) {
            verifyRuntimeIntegrity(guard);
        }
        // License Gatekeeper: block mutating ExtendScript calls if unlicensed
        if (!NON_MUTATING_FNS.includes(fn)) {
            verifyRuntimeIntegrity(guard);
            if (guard && typeof guard.isLicensed === "function" && !guard.isLicensed()) {
                if (typeof guard.openActivationModal === "function") {
                    try { guard.openActivationModal(); } catch (_) {}
                }
                throw new BridgeError("Fitur ini memerlukan lisensi aktif SANTYPE. Silakan lakukan aktivasi di menu Settings.", "UNLICENSED");
            }
        }

        const timeout = (opts && opts.timeout) || DEFAULT_TIMEOUT;
        const silent = !!(opts && opts.silent);
        const payload = JSON.stringify(args === undefined ? {} : args);
        const script = '(typeof TA!=="undefined"&&typeof TA.call==="function"&&TA.VERSION==="' + EXPECTED_HOST_VERSION + '")?TA.call(' + literal(fn) + "," + literal(payload) + '):"__TA_UNLOADED__"';
        const t0 = performance.now();
        if (!silent) { emit({ dir: "out", fn: fn, text: payload }); }

        let raw;
        try {
            raw = await evalRaw(script, timeout);
            if ((raw === "__TA_UNLOADED__" || isEmptyOrEvalErr(raw)) && await ensureHost()) {
                raw = await evalRaw('((typeof TA!=="undefined"&&typeof TA.call==="function")?TA:$.global.TA).call(' + literal(fn) + "," + literal(payload) + ')', timeout);
            }
            const data = parseReply(raw, fn);
            if (!silent) { emit({ dir: "in", fn: fn, ok: true, ms: Math.round(performance.now() - t0), text: String(raw) }); }
            return data;
        } catch (e) {
            if (!silent) {
                emit({ dir: "in", fn: fn, ok: false, ms: Math.round(performance.now() - t0),
                       text: (e && e.code ? "[" + e.code + "] " : "") + (e && e.message ? e.message : String(e)) });
            }
            throw e;
        }
    }

    async function checkHostReady() {
        if (!inCEP) {
            return { ok: false, hostReady: false, code: "NO_CEP", message: "Outside Adobe After Effects CEP environment." };
        }
        try {
            const res = await call("getBridgeStatus", {}, { timeout: 5000, silent: true });
            return {
                ok: true,
                hostReady: true,
                apiVersion: (res && res.apiVersion) || EXPECTED_HOST_VERSION,
                capabilities: (res && res.capabilities) || { selectedLayers: true, speechAudioExport: true }
            };
        } catch (e) {
            return {
                ok: false,
                hostReady: false,
                code: e.code || "HOST_NOT_READY",
                message: e.message || String(e),
                lastLoadError: lastLoadError
            };
        }
    }

    const debouncedQueues = new Map(); // key -> { timer, inFlight, fn, args, opts, resolvers, rejecters }

    /**
     * Debounced & In-Flight Dropping caller for high-frequency UI events (sliders, scrubbing).
     * Collapses rapid repetitive calls into a single trailing dispatch, preventing AE UI freeze.
     */
    function callDebounced(key, fn, args, waitMs, opts) {
        waitMs = (waitMs !== undefined) ? Number(waitMs) : 60;
        opts = opts || {};

        return new Promise(function (resolve, reject) {
            let entry = debouncedQueues.get(key);
            if (!entry) {
                entry = {
                    timer: null,
                    inFlight: false,
                    fn: fn,
                    args: args,
                    opts: opts,
                    resolvers: [],
                    rejecters: []
                };
                debouncedQueues.set(key, entry);
            } else {
                entry.fn = fn;
                entry.args = args;
                entry.opts = opts;
            }

            entry.resolvers.push(resolve);
            entry.rejecters.push(reject);

            if (entry.timer) {
                clearTimeout(entry.timer);
                entry.timer = null;
            }

            function dispatch() {
                if (entry.inFlight) {
                    // AE is currently busy with previous dispatch of this key;
                    // newest args are already stored in entry.args and will fire as soon as inFlight finishes.
                    return;
                }

                entry.inFlight = true;
                const activeFn = entry.fn;
                const activeArgs = entry.args;
                const activeOpts = entry.opts;
                const currentResolvers = entry.resolvers.slice();
                const currentRejecters = entry.rejecters.slice();
                entry.resolvers = [];
                entry.rejecters = [];

                call(activeFn, activeArgs, activeOpts).then(function (res) {
                    entry.inFlight = false;
                    currentResolvers.forEach(function (r) { try { r(res); } catch (e) {} });
                    if (entry.resolvers.length > 0) {
                        dispatch();
                    }
                }).catch(function (err) {
                    entry.inFlight = false;
                    currentRejecters.forEach(function (rj) { try { rj(err); } catch (e) {} });
                    if (entry.resolvers.length > 0) {
                        dispatch();
                    }
                });
            }

            entry.timer = setTimeout(function () {
                entry.timer = null;
                dispatch();
            }, waitMs);
        });
    }

    global.bridge = {
        inCEP: inCEP,
        cs: cs,
        isPremiere: isPremiereHost,
        hostAppId: hostAppId,
        hostDisplayName: hostDisplayName,
        call: call,
        callDebounced: callDebounced,
        evalRaw: evalRaw,
        ensureHost: ensureHost,
        checkHostReady: checkHostReady,
        literal: literal,
        BridgeError: BridgeError,
        verifyIntegrity: function (opts) {
            const guard = (typeof window !== "undefined" && (window.SanlabLicenseGuard || window.SantypeLicenseGuard))
                || (typeof global !== "undefined" && (global.SanlabLicenseGuard || global.SantypeLicenseGuard));
            return verifyRuntimeIntegrity(guard, opts);
        },
        onTraffic: function (fn) { trafficListener = fn; }
    };
})(window);
