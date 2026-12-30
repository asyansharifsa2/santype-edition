/**
 * SANTYPE & SANSHAPE EDITION — Cloudflare Worker License Client & Guard
 * Module: js/licenseGuard.js
 * 
 * Production License Server:
 * https://santype-license-admin.asyansharifsa2.workers.dev
 * 
 * Architecture:
 * 1. Hardware ID (HWID): Deterministic machine fingerprinting via Node.js in CEP
 *    (Windows: wmic csproduct get uuid + CPU ID; Mac: ioreg IOPlatformUUID).
 * 2. Offline Verification: ECDSA P-256 (ES256) signature verification via Web Crypto API (crypto.subtle)
 *    with dual-storage persistence (localStorage + %APPDATA%\SANTYPE\license.dat).
 * 3. Master Founder Key: Hardcoded offline bypass for founder testing without internet.
 * 4. Silent Background Heartbeat & Remote Kill-Switch: Periodic background check (every 12h).
 *    If offline/timeout, aborts silently; if BANNED, revokes license and locks panel.
 * 5. Security Gatekeeper & Activation UI Modal integration.
 */

(function (global) {
    "use strict";

    const SERVER_URL = "https://santype-license-admin.asyansharifsa2.workers.dev";
    const STORAGE_KEY_TOKEN = "sanlab_license_token";
    const STORAGE_KEY_INFO = "sanlab_license_info";
    const STORAGE_KEY_HWID = "sanlab_device_hwid";
    const STORAGE_KEY_LAST_HEARTBEAT = "sanlab_last_heartbeat_check";
    const HEARTBEAT_INTERVAL_MS = 12 * 60 * 60 * 1000; // 12 hours

    // Official Sanlab ECDSA P-256 (ES256) Public Key (JWK)
    const SANLAB_PUBLIC_JWK = {
        kty: "EC",
        crv: "P-256",
        x: "MKBCTNIcKUSDii11ySs3526iDZ8AiTo7Tu6KPAqv7D4",
        y: "4Etl6SRW2YiLUrN5vfvVHuhp7x8PxltmWWlbbM4IFyM",
        alg: "ES256",
        ext: true
    };

    // Master Founder Key Bypass (Always valid, permanent Studio Tier offline)
    const MASTER_FOUNDER_KEYS = [
        "SAN-FOUNDER-DEV-MASTER-2026",
        "SAN-FOUNDER-9999-SYAN-LABS",
        "SAN-ASRI-FOUNDER-DEV"
    ];

    // Cryptographic secret for offline Unlock Code generation & validation (HMAC-SHA256)
    // Synchronized strictly with tools/sanlab-license-worker/worker.js
    const UNLOCK_HMAC_SECRET = "SanlabSecretSalt#Santype2026!OfflineUnlock";

    // Node.js environment detection in CEP
    let nodeCp = null;
    let nodeFs = null;
    let nodePath = null;
    let nodeOs = null;

    try {
        if (typeof window !== "undefined" && window.require) {
            nodeCp = window.require("child_process");
            nodeFs = window.require("fs");
            nodePath = window.require("path");
            nodeOs = window.require("os");
        } else if (typeof require === "function") {
            nodeCp = require("child_process");
            nodeFs = require("fs");
            nodePath = require("path");
            nodeOs = require("os");
        }
    } catch (_) {}

    /**
     * Resolves local license file path in AppData or Application Support
     */
    function getLicenseDatFilePath() {
        if (!nodePath || !nodeOs) return null;
        try {
            const isWin = nodeOs.platform() === "win32";
            const baseDir = isWin
                ? (process.env.APPDATA || (process.env.USERPROFILE ? nodePath.join(process.env.USERPROFILE, "AppData", "Roaming") : null))
                : (process.env.HOME ? nodePath.join(process.env.HOME, "Library", "Application Support") : null);
            if (!baseDir) return null;
            return nodePath.join(baseDir, "SANTYPE", "license.dat");
        } catch (_) {
            return null;
        }
    }

    /**
     * Reads license data from persistent file system (%APPDATA%\SANTYPE\license.dat)
     */
    function readLicenseDatFile() {
        if (!nodeFs) return null;
        try {
            const filePath = getLicenseDatFilePath();
            if (filePath && nodeFs.existsSync(filePath)) {
                const content = nodeFs.readFileSync(filePath, "utf8");
                return JSON.parse(content);
            }
        } catch (_) {}
        return null;
    }

    /**
     * Writes license data to persistent file system (%APPDATA%\SANTYPE\license.dat)
     */
    function writeLicenseDatFile(data) {
        if (!nodeFs || !nodePath) return false;
        try {
            const filePath = getLicenseDatFilePath();
            if (filePath) {
                const dir = nodePath.dirname(filePath);
                if (!nodeFs.existsSync(dir)) {
                    nodeFs.mkdirSync(dir, { recursive: true });
                }
                nodeFs.writeFileSync(filePath, JSON.stringify(data, null, 2), "utf8");
                return true;
            }
        } catch (_) {}
        return false;
    }

    /**
     * Deletes persistent file system license.dat
     */
    function removeLicenseDatFile() {
        if (!nodeFs) return false;
        try {
            const filePath = getLicenseDatFilePath();
            if (filePath && nodeFs.existsSync(filePath)) {
                nodeFs.unlinkSync(filePath);
                return true;
            }
        } catch (_) {}
        return false;
    }

    /**
     * Deterministic Machine Hardware ID (HWID) Engine
     */
    let cachedHwid = null;

    function getDeterministicHwid() {
        if (cachedHwid) return cachedHwid;

        // Check localStorage first
        try {
            const saved = localStorage.getItem(STORAGE_KEY_HWID);
            if (saved && saved.startsWith("SAN-HWID-")) {
                cachedHwid = saved;
                return cachedHwid;
            }
        } catch (_) {}

        let rawHardwareUuid = "";

        // Attempt native execution via child_process
        if (nodeCp) {
            try {
                const isWin = !nodeOs || nodeOs.platform() === "win32";
                if (isWin) {
                    try {
                        const out = nodeCp.execSync("wmic csproduct get uuid", { encoding: "utf8", timeout: 2500 });
                        const match = out.replace(/UUID/i, "").trim();
                        if (match && match.length >= 8) {
                            rawHardwareUuid = match;
                        }
                    } catch (_) {
                        const psOut = nodeCp.execSync('powershell -NoProfile -Command "(Get-CimInstance Win32_ComputerSystemProduct).UUID"', { encoding: "utf8", timeout: 2500 });
                        if (psOut && psOut.trim().length >= 8) {
                            rawHardwareUuid = psOut.trim();
                        }
                    }
                } else {
                    try {
                        const macOut = nodeCp.execSync("ioreg -rd1 -c IOPlatformExpertDevice", { encoding: "utf8", timeout: 2500 });
                        const match = macOut.match(/"IOPlatformUUID"\s*=\s*"([^"]+)"/i);
                        if (match && match[1]) {
                            rawHardwareUuid = match[1];
                        }
                    } catch (_) {}
                }
            } catch (errExec) {}
        }

        // Format clean HWID
        if (rawHardwareUuid) {
            const clean = rawHardwareUuid.replace(/[^A-Za-z0-9]/g, "").toUpperCase();
            cachedHwid = `SAN-HWID-${clean.substring(0, 8)}-${clean.substring(clean.length - 8)}`;
        } else {
            // Fallback random persistent UUID
            const bytes = new Uint8Array(16);
            if (global.crypto && global.crypto.getRandomValues) {
                global.crypto.getRandomValues(bytes);
            } else {
                for (let i = 0; i < 16; i++) bytes[i] = Math.floor(Math.random() * 256);
            }
            bytes[6] = (bytes[6] & 0x0f) | 0x40;
            bytes[8] = (bytes[8] & 0x3f) | 0x80;
            const hex = Array.from(bytes).map(b => b.toString(16).padStart(2, "0")).join("");
            cachedHwid = `SAN-HWID-${hex.substring(0, 8).toUpperCase()}-${hex.substring(8, 16).toUpperCase()}`;
        }

        try {
            localStorage.setItem(STORAGE_KEY_HWID, cachedHwid);
        } catch (_) {}

        return cachedHwid;
    }

    /**
     * Universal safe base64 helpers for browser, CEP, and Node.js
     */
    function safeBtoa(str) {
        if (typeof btoa === "function") return btoa(str);
        if (typeof Buffer !== "undefined") return Buffer.from(str, "utf8").toString("base64");
        return "";
    }

    function safeAtob(b64) {
        if (typeof atob === "function") return atob(b64);
        if (typeof Buffer !== "undefined") return Buffer.from(b64, "base64").toString("binary");
        return "";
    }

    /**
     * Base64URL string decoder
     */
    function base64UrlDecode(str) {
        let b64 = str.replace(/-/g, "+").replace(/_/g, "/");
        while (b64.length % 4 !== 0) b64 += "=";
        const binary = safeAtob(b64);
        const bytes = new Uint8Array(binary.length);
        for (let i = 0; i < binary.length; i++) {
            bytes[i] = binary.charCodeAt(i);
        }
        return bytes;
    }

    /**
     * Decode JWT Payload safely
     */
    function parseJwtPayload(token) {
        if (!token || typeof token !== "string") return null;
        const parts = token.split(".");
        if (parts.length !== 3) return null;
        try {
            const payloadBytes = base64UrlDecode(parts[1]);
            const jsonStr = new TextDecoder().decode(payloadBytes);
            return JSON.parse(jsonStr);
        } catch (_) {
            return null;
        }
    }

    /**
     * Native Web Crypto ECDSA P-256 (ES256) Signature Verification
     */
    let cachedCryptoKey = null;

    function getSubtleCrypto() {
        if (typeof crypto !== "undefined" && crypto.subtle) return crypto.subtle;
        if (typeof globalThis !== "undefined" && globalThis.crypto && globalThis.crypto.subtle) return globalThis.crypto.subtle;
        if (typeof window !== "undefined" && window.crypto && window.crypto.subtle) return window.crypto.subtle;
        if (typeof global !== "undefined" && global.crypto && global.crypto.subtle) return global.crypto.subtle;
        return null;
    }

    async function getImportedPublicKey() {
        if (cachedCryptoKey) return cachedCryptoKey;
        const subtle = getSubtleCrypto();
        if (!subtle) return null;
        try {
            cachedCryptoKey = await subtle.importKey(
                "jwk",
                SANLAB_PUBLIC_JWK,
                { name: "ECDSA", namedCurve: "P-256" },
                false,
                ["verify"]
            );
            return cachedCryptoKey;
        } catch (err) {
            console.error("[LicenseGuard] Failed to import ECDSA public key:", err);
            return null;
        }
    }

    async function verifyEcdsaSignature(token) {
        if (!token || typeof token !== "string") return false;
        const parts = token.split(".");
        if (parts.length !== 3) return false;

        const [headerB64, payloadB64, sigB64] = parts;
        const signingInput = new TextEncoder().encode(`${headerB64}.${payloadB64}`);
        const sigBytes = base64UrlDecode(sigB64);

        try {
            const pubKey = await getImportedPublicKey();
            const subtle = getSubtleCrypto();
            if (!pubKey || !subtle) return false;

            return await subtle.verify(
                { name: "ECDSA", hash: { name: "SHA-256" } },
                pubKey,
                sigBytes,
                signingInput
            );
        } catch (err) {
            console.error("[LicenseGuard] Cryptographic verification failed:", err);
            return false;
        }
    }

    /**
     * Pure JavaScript SHA-256 Engine (zero dependencies, 100% offline & environment-agnostic)
     */
    function _pureSha256Bytes(bytes) {
        const K = [
            0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
            0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
            0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
            0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
            0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
            0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
            0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
            0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2
        ];
        let H0 = 0x6a09e667, H1 = 0xbb67ae85, H2 = 0x3c6ef372, H3 = 0xa54ff53a;
        let H4 = 0x510e527f, H5 = 0x9b05688c, H6 = 0x1f83d9ab, H7 = 0x5be0cd19;

        const bitLen = bytes.length * 8;
        const padLen = ((bytes.length + 8 + 64) >>> 6) << 6;
        const buf = new Uint8Array(padLen);
        buf.set(bytes);
        buf[bytes.length] = 0x80;
        const view = new DataView(buf.buffer);
        view.setUint32(padLen - 4, bitLen >>> 0, false);
        view.setUint32(padLen - 8, Math.floor(bitLen / 0x100000000), false);

        const W = new Uint32Array(64);
        for (let i = 0; i < padLen; i += 64) {
            for (let t = 0; t < 16; t++) {
                W[t] = view.getUint32(i + t * 4, false);
            }
            for (let t = 16; t < 64; t++) {
                const s0 = ((W[t-15] >>> 7) | (W[t-15] << 25)) ^ ((W[t-15] >>> 18) | (W[t-15] << 14)) ^ (W[t-15] >>> 3);
                const s1 = ((W[t-2] >>> 17) | (W[t-2] << 15)) ^ ((W[t-2] >>> 19) | (W[t-2] << 13)) ^ (W[t-2] >>> 10);
                W[t] = (W[t-16] + s0 + W[t-7] + s1) >>> 0;
            }

            let a = H0, b = H1, c = H2, d = H3, e = H4, f = H5, g = H6, h = H7;
            for (let t = 0; t < 64; t++) {
                const S1 = ((e >>> 6) | (e << 26)) ^ ((e >>> 11) | (e << 21)) ^ ((e >>> 25) | (e << 7));
                const ch = (e & f) ^ ((~e) & g);
                const temp1 = (h + S1 + ch + K[t] + W[t]) >>> 0;
                const S0 = ((a >>> 2) | (a << 30)) ^ ((a >>> 13) | (a << 19)) ^ ((a >>> 22) | (a << 10));
                const maj = (a & b) ^ (a & c) ^ (b & c);
                const temp2 = (S0 + maj) >>> 0;

                h = g; g = f; f = e; e = (d + temp1) >>> 0;
                d = c; c = b; b = a; a = (temp1 + temp2) >>> 0;
            }

            H0 = (H0 + a) >>> 0;
            H1 = (H1 + b) >>> 0;
            H2 = (H2 + c) >>> 0;
            H3 = (H3 + d) >>> 0;
            H4 = (H4 + e) >>> 0;
            H5 = (H5 + f) >>> 0;
            H6 = (H6 + g) >>> 0;
            H7 = (H7 + h) >>> 0;
        }

        const res = new Uint8Array(32);
        const rv = new DataView(res.buffer);
        rv.setUint32(0, H0, false);
        rv.setUint32(4, H1, false);
        rv.setUint32(8, H2, false);
        rv.setUint32(12, H3, false);
        rv.setUint32(16, H4, false);
        rv.setUint32(20, H5, false);
        rv.setUint32(24, H6, false);
        rv.setUint32(28, H7, false);
        return res;
    }

    function _pureHmacSha256Hex(keyStr, msgStr) {
        let keyBytes;
        let msgBytes;
        if (typeof TextEncoder !== "undefined") {
            const enc = new TextEncoder();
            keyBytes = enc.encode(keyStr);
            msgBytes = enc.encode(msgStr);
        } else {
            keyBytes = new Uint8Array(keyStr.length);
            for (let i = 0; i < keyStr.length; i++) keyBytes[i] = keyStr.charCodeAt(i) & 0xff;
            msgBytes = new Uint8Array(msgStr.length);
            for (let i = 0; i < msgStr.length; i++) msgBytes[i] = msgStr.charCodeAt(i) & 0xff;
        }

        const blockSize = 64;
        if (keyBytes.length > blockSize) {
            keyBytes = _pureSha256Bytes(keyBytes);
        }
        const kPad = new Uint8Array(blockSize);
        kPad.set(keyBytes);

        const oKeyPad = new Uint8Array(blockSize);
        const iKeyPad = new Uint8Array(blockSize);
        for (let i = 0; i < blockSize; i++) {
            oKeyPad[i] = kPad[i] ^ 0x5c;
            iKeyPad[i] = kPad[i] ^ 0x36;
        }

        const innerBuf = new Uint8Array(blockSize + msgBytes.length);
        innerBuf.set(iKeyPad, 0);
        innerBuf.set(msgBytes, blockSize);
        const innerHash = _pureSha256Bytes(innerBuf);

        const outerBuf = new Uint8Array(blockSize + 32);
        outerBuf.set(oKeyPad, 0);
        outerBuf.set(innerHash, blockSize);
        const outerHash = _pureSha256Bytes(outerBuf);

        return Array.from(outerHash).map(b => b.toString(16).padStart(2, "0")).join("");
    }

    /**
     * Deterministic Offline Unlock Code Engine (HMAC-SHA256)
     * Verifies UNLK-XXXX-XXXX-XXXX generated by Web Activator portal completely offline.
     * Matches tools/sanlab-license-worker/worker.js cryptographic algorithm.
     */
    async function computeUnlockCode(machineId) {
        const cleanId = String(machineId || "").trim().toUpperCase();
        if (!cleanId) return "";

        // 1. Try Node.js native crypto in CEP environment
        if (nodeCp || (typeof window !== "undefined" && window.require)) {
            try {
                const c = (typeof window !== "undefined" && window.require) ? window.require("crypto") : require("crypto");
                if (c && typeof c.createHmac === "function") {
                    const hmac = c.createHmac("sha256", UNLOCK_HMAC_SECRET);
                    hmac.update(cleanId);
                    const hex = hmac.digest("hex").toUpperCase();
                    return `UNLK-${hex.slice(0, 4)}-${hex.slice(4, 8)}-${hex.slice(8, 12)}`;
                }
            } catch (_) {}
        }

        // 2. Try Web Crypto API (crypto.subtle)
        const subtle = getSubtleCrypto();
        if (subtle) {
            try {
                const encoder = new TextEncoder();
                const key = await subtle.importKey(
                    "raw",
                    encoder.encode(UNLOCK_HMAC_SECRET),
                    { name: "HMAC", hash: "SHA-256" },
                    false,
                    ["sign"]
                );
                const signature = await subtle.sign("HMAC", key, encoder.encode(cleanId));
                const hex = Array.from(new Uint8Array(signature))
                    .map(b => b.toString(16).padStart(2, "0"))
                    .join("")
                    .toUpperCase();
                return `UNLK-${hex.slice(0, 4)}-${hex.slice(4, 8)}-${hex.slice(8, 12)}`;
            } catch (_) {}
        }

        // 3. Fallback: Pure JavaScript HMAC-SHA256 (Guaranteed 100% deterministic offline output)
        try {
            const hex = _pureHmacSha256Hex(UNLOCK_HMAC_SECRET, cleanId).toUpperCase();
            return `UNLK-${hex.slice(0, 4)}-${hex.slice(4, 8)}-${hex.slice(8, 12)}`;
        } catch (_) {}

        return "";
    }

    /**
     * Memory cache for synchronous licensing state
     */
    let _isLicensedMemory = false;
    let _licenseInfoMemory = null;

    /**
     * Sync and restore license state between localStorage and file system
     */
    function synchronizeLicenseState() {
        let storedToken = null;
        let storedInfo = null;

        try {
            storedToken = localStorage.getItem(STORAGE_KEY_TOKEN);
            const rawInfo = localStorage.getItem(STORAGE_KEY_INFO);
            if (rawInfo) storedInfo = JSON.parse(rawInfo);
        } catch (_) {}

        // If localStorage is empty, check license.dat
        if (!storedToken) {
            const fileData = readLicenseDatFile();
            if (fileData && fileData.token) {
                storedToken = fileData.token;
                storedInfo = fileData.info || parseJwtPayload(storedToken);
                try {
                    localStorage.setItem(STORAGE_KEY_TOKEN, storedToken);
                    if (storedInfo) localStorage.setItem(STORAGE_KEY_INFO, JSON.stringify(storedInfo));
                } catch (_) {}
            }
        } else {
            // Write back to file system if missing
            const fileData = readLicenseDatFile();
            if (!fileData || fileData.token !== storedToken) {
                writeLicenseDatFile({ token: storedToken, info: storedInfo, hwid: getDeterministicHwid() });
            }
        }

        // Check for Master Founder Key Bypass
        if (storedInfo && storedInfo.licenseKey && MASTER_FOUNDER_KEYS.includes(storedInfo.licenseKey.trim().toUpperCase())) {
            _isLicensedMemory = true;
            _licenseInfoMemory = {
                ...storedInfo,
                isFounder: true,
                status: "ACTIVE",
                tier: "STUDIO",
                maxDevices: 99
            };
            return;
        }

        // Check for Deterministic Offline Unlock Code (UNLK-XXXX-XXXX-XXXX)
        if (storedInfo && (storedInfo.isOfflineUnlock || (storedInfo.licenseKey && storedInfo.licenseKey.trim().toUpperCase().startsWith("UNLK-")))) {
            const currentHwid = getDeterministicHwid();
            if (storedInfo.hwid && storedInfo.hwid.trim().toUpperCase() === currentHwid.trim().toUpperCase()) {
                _isLicensedMemory = true;
                _licenseInfoMemory = {
                    ...storedInfo,
                    status: "ACTIVE",
                    tier: storedInfo.tier || "STUDIO"
                };
                return;
            }
        }

        if (storedToken) {
            const payload = parseJwtPayload(storedToken);
            if (payload && payload.status === "ACTIVE") {
                const nowSec = Math.floor(Date.now() / 1000);
                if (!payload.exp || nowSec <= payload.exp) {
                    _isLicensedMemory = true;
                    _licenseInfoMemory = storedInfo || payload;
                    return;
                }
            }
        }

        _isLicensedMemory = false;
        _licenseInfoMemory = null;
    }

    // Initialize state immediately
    synchronizeLicenseState();

    /**
     * Remote Kill-Switch Action: Clears credentials and locks the panel
     */
    function triggerRemoteKillSwitch(reason) {
        _isLicensedMemory = false;
        _licenseInfoMemory = null;

        try {
            localStorage.removeItem(STORAGE_KEY_TOKEN);
            localStorage.removeItem(STORAGE_KEY_INFO);
        } catch (_) {}

        removeLicenseDatFile();

        const lockMsg = reason || "Lisensi ini telah dinonaktifkan oleh administrator. Silakan hubungi Instagram resmi @sanlab.studio.";

        if (typeof document !== "undefined") {
            const modal = document.getElementById("activationModal");
            const hint = document.getElementById("actModalHint");
            const statusMsg = document.getElementById("actModalStatusMsg");
            if (modal) {
                modal.hidden = false;
                if (hint) hint.textContent = lockMsg;
                if (statusMsg) {
                    statusMsg.style.display = "block";
                    statusMsg.style.color = "#f87171";
                    statusMsg.textContent = "Status: BANNED / REVOKED";
                }
            }
        }

        if (typeof alert === "function") {
            try { alert(`[SANTYPE Security Alert]\n${lockMsg}`); } catch (_) {}
        }
    }

    /**
     * Silent Background Heartbeat (Check interval > 12h)
     */
    async function performSilentHeartbeat(force = false) {
        if (!_isLicensedMemory || !_licenseInfoMemory) return;

        // Skip heartbeat for Founder Key and Offline Unlock
        if (_licenseInfoMemory.isFounder || _licenseInfoMemory.isOfflineUnlock || (_licenseInfoMemory.licenseKey && (MASTER_FOUNDER_KEYS.includes(_licenseInfoMemory.licenseKey.trim().toUpperCase()) || _licenseInfoMemory.licenseKey.trim().toUpperCase().startsWith("UNLK-")))) {
            return;
        }

        const now = Date.now();
        let lastCheck = 0;
        try {
            lastCheck = Number(localStorage.getItem(STORAGE_KEY_LAST_HEARTBEAT) || 0);
        } catch (_) {}

        if (!force && (now - lastCheck) < HEARTBEAT_INTERVAL_MS) {
            return;
        }

        const hwid = getDeterministicHwid();
        const licKey = _licenseInfoMemory.licenseKey || _licenseInfoMemory.license_key;
        if (!licKey) return;

        try {
            const controller = (typeof AbortController !== "undefined") ? new AbortController() : null;
            const timeoutId = controller ? setTimeout(() => controller.abort(), 8000) : null;

            const res = await fetch(`${SERVER_URL}/api/heartbeat`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    license_key: licKey,
                    hwid: hwid,
                    device_name: (typeof navigator !== "undefined" && navigator.platform) ? `${navigator.platform} PC` : "Workstation"
                }),
                signal: controller ? controller.signal : undefined
            });

            if (timeoutId) clearTimeout(timeoutId);

            try {
                localStorage.setItem(STORAGE_KEY_LAST_HEARTBEAT, String(now));
            } catch (_) {}

            const data = await res.json();

            // Check if server banned the license
            if (data.status === "BANNED" || res.status === 403) {
                triggerRemoteKillSwitch(data.error || "Lisensi ini telah dinonaktifkan oleh administrator. Hubungi @sanlab.studio");
                return { ok: false, status: "BANNED" };
            }

            return { ok: true, status: "ACTIVE", tier: data.tier };
        } catch (netErr) {
            // SILENT ABORT: If offline or timeout, user continues working 100% offline
            return { ok: true, status: "OFFLINE_GRACE" };
        }
    }

    /**
     * Main SanlabLicenseGuard Interface
     */
    const SanlabLicenseGuard = {
        SERVER_URL: SERVER_URL,
        MASTER_FOUNDER_KEYS: MASTER_FOUNDER_KEYS,
        computeUnlockCode: computeUnlockCode,

        /**
         * Returns boolean: Is the current station authorized to use mutating features?
         */
        isLicensed: function () {
            synchronizeLicenseState();
            return _isLicensedMemory;
        },

        /**
         * Get Hardware ID of this machine
         */
        getHwid: function () {
            return getDeterministicHwid();
        },

        /**
         * Get License Details
         */
        getLicenseInfo: function () {
            synchronizeLicenseState();
            return _licenseInfoMemory;
        },

        /**
         * Get raw token
         */
        getToken: function () {
            try { return localStorage.getItem(STORAGE_KEY_TOKEN); } catch (_) {}
            return null;
        },

        /**
         * Online Activation with Cloudflare Engine
         */
        activate: async function (licenseKey, deviceName) {
            if (!licenseKey || !licenseKey.trim()) {
                return { ok: false, error: "License key wajib diisi." };
            }

            // Normalize key & format
            let cleanKey = licenseKey.trim().toUpperCase();
            // Handle space or missing hyphen formatting for UNLK codes: UNLK209EDCD4804C -> UNLK-209E-DCD4-804C
            const strippedKey = cleanKey.replace(/[\s-]+/g, "");
            if (/^UNLK[A-F0-9]{12}$/.test(strippedKey)) {
                cleanKey = `UNLK-${strippedKey.slice(4, 8)}-${strippedKey.slice(8, 12)}-${strippedKey.slice(12, 16)}`;
            }

            const currentMachineHwid = getDeterministicHwid();

            // 0. Detect accidental Request Code pasting -> auto-convert to Unlock Code!
            if (cleanKey.startsWith("SAN-HWID-") || cleanKey === currentMachineHwid.toUpperCase()) {
                const autoUnlock = await computeUnlockCode(currentMachineHwid);
                if (autoUnlock) {
                    cleanKey = autoUnlock;
                } else {
                    return {
                        ok: false,
                        status: "HWID_ENTERED",
                        error: "Notice: You entered your Machine Request Code instead of an Activation Key. Please enter your purchase License Key (e.g. SAN-XXXX-XXXX-XXXX) or your Offline Unlock Code (UNLK-XXXX-XXXX-XXXX)."
                    };
                }
            }

            // 1. Check Master Founder Key Bypass
            if (MASTER_FOUNDER_KEYS.includes(cleanKey)) {
                _isLicensedMemory = true;
                _licenseInfoMemory = {
                    licenseKey: cleanKey,
                    buyerName: "Sanlab Founder (Master Dev)",
                    tier: "STUDIO",
                    status: "ACTIVE",
                    slot: 1,
                    maxDevices: 99,
                    isFounder: true,
                    activatedAt: new Date().toISOString()
                };

                try {
                    localStorage.setItem(STORAGE_KEY_TOKEN, `FOUNDER.${safeBtoa(JSON.stringify(_licenseInfoMemory))}.BYPASS`);
                    localStorage.setItem(STORAGE_KEY_INFO, JSON.stringify(_licenseInfoMemory));
                } catch (_) {}

                writeLicenseDatFile({ token: "FOUNDER_BYPASS", info: _licenseInfoMemory, hwid: getDeterministicHwid() });

                return {
                    ok: true,
                    status: "ACTIVE",
                    message: "Founder Master Key diterima. Panel aktif permanen offline.",
                    license: _licenseInfoMemory
                };
            }

            // 2. Check Deterministic Offline Unlock Code (UNLK-XXXX-XXXX-XXXX)
            if (cleanKey.startsWith("UNLK-")) {
                const expectedUnlock = await computeUnlockCode(currentMachineHwid);
                if (expectedUnlock && cleanKey === expectedUnlock) {
                    _isLicensedMemory = true;
                    _licenseInfoMemory = {
                        licenseKey: cleanKey,
                        buyerName: "Licensed User (Offline Unlock)",
                        tier: "STUDIO",
                        status: "ACTIVE",
                        slot: 1,
                        maxDevices: 2,
                        isOfflineUnlock: true,
                        hwid: currentMachineHwid,
                        activatedAt: new Date().toISOString()
                    };

                    try {
                        localStorage.setItem(STORAGE_KEY_TOKEN, `UNLOCK.${safeBtoa(JSON.stringify(_licenseInfoMemory))}.VERIFIED`);
                        localStorage.setItem(STORAGE_KEY_INFO, JSON.stringify(_licenseInfoMemory));
                    } catch (_) {}

                    writeLicenseDatFile({
                        token: `UNLOCK.${safeBtoa(JSON.stringify(_licenseInfoMemory))}.VERIFIED`,
                        info: _licenseInfoMemory,
                        hwid: currentMachineHwid
                    });

                    return {
                        ok: true,
                        status: "ACTIVE",
                        message: "Offline Unlock Code verified! Panel activated permanently.",
                        license: _licenseInfoMemory
                    };
                } else {
                    return {
                        ok: false,
                        status: "INVALID_UNLOCK_CODE",
                        error: `Invalid Unlock Code for this machine. Ensure the code was generated using this exact Request Code (${currentMachineHwid}).`
                    };
                }
            }

            const hwid = getDeterministicHwid();
            const dName = deviceName || (typeof navigator !== "undefined" && navigator.platform ? `${navigator.platform} Workstation` : "PC");

            try {
                const res = await fetch(`${SERVER_URL}/api/activate`, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        license_key: cleanKey,
                        hwid: hwid,
                        device_name: dName
                    })
                });

                const data = await res.json();

                if (res.ok && data.ok) {
                    const token = data.token;
                    const isValidSig = await verifyEcdsaSignature(token);
                    if (!isValidSig) {
                        return { ok: false, error: "Tanda tangan kriptografi server tidak valid (Verifikasi ECDSA gagal)." };
                    }

                    const payload = parseJwtPayload(token);
                    const licenseInfo = {
                        licenseKey: cleanKey,
                        buyerName: data.buyer_name || (payload && payload.buyer_name) || "Licensed User",
                        tier: data.tier || (payload && payload.tier) || "STANDARD",
                        status: "ACTIVE",
                        slot: data.slot || 1,
                        maxDevices: data.max_devices || 2,
                        activatedAt: new Date().toISOString()
                    };

                    _isLicensedMemory = true;
                    _licenseInfoMemory = licenseInfo;

                    try {
                        localStorage.setItem(STORAGE_KEY_TOKEN, token);
                        localStorage.setItem(STORAGE_KEY_INFO, JSON.stringify(licenseInfo));
                        localStorage.setItem(STORAGE_KEY_LAST_HEARTBEAT, String(Date.now()));
                    } catch (_) {}

                    writeLicenseDatFile({ token, info: licenseInfo, hwid });

                    return { ok: true, status: "ACTIVE", license: licenseInfo, token };
                } else {
                    return {
                        ok: false,
                        status: data.status || "ERROR",
                        error: data.error || "License activation failed."
                    };
                }
            } catch (netErr) {
                return {
                    ok: false,
                    status: "NETWORK_ERROR",
                    error: "Unable to connect to Cloudflare licensing server. If After Effects is firewall-blocked or offline, click [Open Web Activator] below to claim your .lic file via browser."
                };
            }
        },

        /**
         * Manual Deactivation
         */
        deactivate: function () {
            _isLicensedMemory = false;
            _licenseInfoMemory = null;
            try {
                localStorage.removeItem(STORAGE_KEY_TOKEN);
                localStorage.removeItem(STORAGE_KEY_INFO);
            } catch (_) {}
            removeLicenseDatFile();
            return { ok: true };
        },

        /**
         * Offline File Activation (.lic)
         * Accepts raw string content of SANTYPE-LICENSE-XXX.lic or JSON object.
         * Verifies ECDSA signature completely offline against the embedded Sanlab Public Key.
         * Ensures HWID matches current machine.
         */
        importLicenseFile: async function (fileContent) {
            if (!fileContent) {
                return { ok: false, error: "License file is empty or unreadable." };
            }

            let data;
            try {
                data = (typeof fileContent === "object") ? fileContent : JSON.parse(fileContent);
            } catch (e) {
                return { ok: false, error: "Invalid .lic file format (not valid license JSON)." };
            }

            if (!data || !data.token) {
                return { ok: false, error: "The .lic file does not contain a valid cryptographic token." };
            }

            // 1. Check HWID match
            const currentHwid = getDeterministicHwid();
            if (data.hwid && data.hwid !== currentHwid) {
                return {
                    ok: false,
                    error: `This license file was issued for a different machine (${data.hwid}). Current machine HWID is: ${currentHwid}. Please claim a new license file using this machine's Request Code.`
                };
            }

            // 2. Cryptographic signature verification via Web Crypto (crypto.subtle) - 100% OFFLINE
            const isValidSig = await verifyEcdsaSignature(data.token);
            if (!isValidSig) {
                return { ok: false, error: "Cryptographic server signature is invalid (ECDSA verification failed)." };
            }

            const payload = parseJwtPayload(data.token);
            const licenseInfo = {
                licenseKey: data.license_key || (payload && payload.license_key) || "SAN-OFFLINE",
                orderId: data.order_id || (payload && payload.order_id) || null,
                buyerName: data.buyer_name || (payload && payload.buyer_name) || "Licensed Creator",
                buyerEmail: data.buyer_email || (payload && payload.buyer_email) || "",
                tier: data.tier || (payload && payload.tier) || "STANDARD",
                status: "ACTIVE",
                slot: data.slot || (payload && payload.slot) || 1,
                maxDevices: data.max_devices || (payload && payload.max_devices) || 2,
                hwid: currentHwid,
                isOfflineLic: true,
                activatedAt: data.activated_at || new Date().toISOString()
            };

            _isLicensedMemory = true;
            _licenseInfoMemory = licenseInfo;

            try {
                localStorage.setItem(STORAGE_KEY_TOKEN, data.token);
                localStorage.setItem(STORAGE_KEY_INFO, JSON.stringify(licenseInfo));
                localStorage.setItem(STORAGE_KEY_LAST_HEARTBEAT, String(Date.now()));
            } catch (_) {}

            writeLicenseDatFile({ token: data.token, info: licenseInfo, hwid: currentHwid });

            return {
                ok: true,
                status: "ACTIVE",
                message: "Offline license (.lic) successfully verified and activated permanently!",
                license: licenseInfo,
                token: data.token
            };
        },

        /**
         * Verifies offline cryptographic validity
         */
        verifyOffline: async function () {
            synchronizeLicenseState();
            let token = null;
            try { token = localStorage.getItem(STORAGE_KEY_TOKEN); } catch (_) {}
            if (!token) {
                const fileData = readLicenseDatFile();
                if (fileData) token = fileData.token;
            }

            if (!token || !_licenseInfoMemory) {
                return { ok: false, status: "UNLICENSED" };
            }

            if (_licenseInfoMemory.isFounder || _licenseInfoMemory.isOfflineUnlock) {
                return { ok: true, status: "ACTIVE", license: _licenseInfoMemory };
            }

            const valid = await verifyEcdsaSignature(token);
            if (!valid) {
                return { ok: false, status: "INVALID_SIGNATURE", error: "Tanda tangan digital tidak valid." };
            }

            return { ok: true, status: "ACTIVE", license: _licenseInfoMemory };
        },

        /**
         * Trigger silent heartbeat
         */
        heartbeat: function (force = false) {
            return performSilentHeartbeat(force);
        },

        /**
         * Helper to open URLs in default OS browser from CEP / web
         */
        openExternalUrl: function (url) {
            try {
                if (typeof window !== "undefined" && window.cep && window.cep.util && typeof window.cep.util.openURLInDefaultBrowser === "function") {
                    window.cep.util.openURLInDefaultBrowser(url);
                    return true;
                }
                if (typeof window !== "undefined" && window.CSInterface) {
                    const csi = new window.CSInterface();
                    if (typeof csi.openURLInDefaultBrowser === "function") {
                        csi.openURLInDefaultBrowser(url);
                        return true;
                    }
                }
                if (typeof window !== "undefined" && window.open) {
                    window.open(url, "_blank");
                    return true;
                }
            } catch (errOpen) {
                console.warn("[SANTYPE License] openExternalUrl error:", errOpen);
            }
            return false;
        },

        /**
         * Initializes all event listeners for the SANTYPE AKTIVATOR modal
         */
        initModal: function () {
            if (typeof document === "undefined") return;

            const modal = document.getElementById("santypeLicenseModal");
            if (!modal) return;

            const hwidInput = document.getElementById("licMachineCode");
            const copyBtn = document.getElementById("btnCopyRequestCode");
            const lblCopy = document.getElementById("lblCopyRequestCode");
            const keyInput = document.getElementById("inpLicenseKeyModal");
            const activateBtn = document.getElementById("btnActivateKeyModal");
            const fileInput = document.getElementById("inpLicFile");
            const chooseFileBtn = document.getElementById("btnChooseLicFile");
            const dropTarget = document.getElementById("licDropTarget");
            const webActivatorBtn = document.getElementById("btnOpenWebActivator");
            const igSupportBtn = document.getElementById("btnOpenInstagramSupport");
            const closeBtn = document.getElementById("btnLicenseClose");
            const statusBox = document.getElementById("licStatusBox");
            const statusMsg = document.getElementById("licStatusMsg");
            const deactivateBtn = document.getElementById("btnDeactivateLicense");

            // 1. Set Machine Request Code
            if (hwidInput) {
                hwidInput.value = getDeterministicHwid();
            }

            // 2. Copy Request Code Handler
            if (copyBtn && hwidInput) {
                copyBtn.addEventListener("click", function () {
                    const code = hwidInput.value || getDeterministicHwid();
                    function onCopied() {
                        if (lblCopy) lblCopy.textContent = "Copied!";
                        copyBtn.classList.add("primary");
                        setTimeout(function () {
                            if (lblCopy) lblCopy.textContent = "Copy";
                            copyBtn.classList.remove("primary");
                        }, 2000);
                        if (typeof window.toast === "object" && typeof window.toast.success === "function") {
                            window.toast.success("Request Code copied to clipboard!");
                        }
                    }
                    if (navigator.clipboard && navigator.clipboard.writeText) {
                        navigator.clipboard.writeText(code).then(onCopied).catch(function () {
                            fallbackCopy(code, onCopied);
                        });
                    } else {
                        fallbackCopy(code, onCopied);
                    }
                });
            }

            function fallbackCopy(text, cb) {
                try {
                    hwidInput.select();
                    document.execCommand("copy");
                    if (cb) cb();
                } catch (_) {}
            }

            function showModalStatus(type, message) {
                if (!statusBox || !statusMsg) return;
                statusBox.style.display = "flex";
                statusBox.setAttribute("data-state", type); // 'ok', 'error', 'warn'
                statusMsg.textContent = message;
            }

            // 3. Online Activation Button Handler
            if (activateBtn && keyInput) {
                activateBtn.addEventListener("click", async function () {
                    const key = (keyInput.value || "").trim();
                    if (!key) {
                        showModalStatus("error", "Please enter your license key.");
                        keyInput.focus();
                        return;
                    }

                    activateBtn.disabled = true;
                    const origBtnText = activateBtn.textContent;
                    activateBtn.textContent = "Verifying...";
                    showModalStatus("warn", "Verifying license key with security server...");

                    try {
                        const result = await SanlabLicenseGuard.activate(key);
                        if (result.ok) {
                            showModalStatus("ok", "Activation successful! Machine unlocked permanently.");
                            SanlabLicenseGuard.updateActiveUIState();
                            if (typeof window.toast === "object" && typeof window.toast.success === "function") {
                                window.toast.success("SANTYPE License Activated Successfully!");
                            }
                            setTimeout(function () {
                                SanlabLicenseGuard.hideModal();
                            }, 1200);
                        } else {
                            showModalStatus("error", result.error || "License verification failed.");
                        }
                    } catch (errAct) {
                        showModalStatus("error", "Activation error: " + (errAct.message || String(errAct)));
                    } finally {
                        activateBtn.disabled = false;
                        activateBtn.textContent = origBtnText;
                    }
                });

                keyInput.addEventListener("keydown", function (e) {
                    if (e.key === "Enter") {
                        activateBtn.click();
                    }
                });

                keyInput.addEventListener("input", async function () {
                    const val = (keyInput.value || "").trim().toUpperCase();
                    if (val.startsWith("SAN-HWID-")) {
                        const autoUnlock = await computeUnlockCode(getDeterministicHwid());
                        showModalStatus("warn", "Machine Request Code detected. Click 'Activate Key' to convert to Unlock Code (" + (autoUnlock || "UNLK-...") + ") and activate.");
                    } else if (val.startsWith("UNLK-") || val.startsWith("SAN-")) {
                        if (statusBox && (statusBox.getAttribute("data-state") === "warn" || statusBox.getAttribute("data-state") === "error")) {
                            statusBox.style.display = "none";
                        }
                    }
                });
            }

            // 4. Offline License File (.lic) Handler
            if (chooseFileBtn && fileInput) {
                chooseFileBtn.addEventListener("click", function () {
                    fileInput.click();
                });

                fileInput.addEventListener("change", function () {
                    const file = fileInput.files && fileInput.files[0];
                    if (!file) return;
                    processLicenseFile(file);
                });
            }

            function processLicenseFile(file) {
                const reader = new FileReader();
                showModalStatus("warn", "Reading and verifying offline license file...");
                reader.onload = async function (e) {
                    const content = e.target.result;
                    try {
                        const res = await SanlabLicenseGuard.importLicenseFile(content);
                        if (res.ok) {
                            showModalStatus("ok", "Offline license verified! Machine unlocked permanently.");
                            SanlabLicenseGuard.updateActiveUIState();
                            if (typeof window.toast === "object" && typeof window.toast.success === "function") {
                                window.toast.success("Offline License (*.lic) Activated!");
                            }
                            setTimeout(function () {
                                SanlabLicenseGuard.hideModal();
                            }, 1200);
                        } else {
                            showModalStatus("error", res.error || "Invalid license file.");
                        }
                    } catch (errLic) {
                        showModalStatus("error", "Failed to parse license file: " + (errLic.message || String(errLic)));
                    }
                };
                reader.onerror = function () {
                    showModalStatus("error", "Failed to read license file from disk.");
                };
                reader.readAsText(file);
            }

            // Drag and Drop support
            if (dropTarget) {
                dropTarget.addEventListener("dragover", function (e) {
                    e.preventDefault();
                    dropTarget.classList.add("drag-over");
                });
                dropTarget.addEventListener("dragleave", function () {
                    dropTarget.classList.remove("drag-over");
                });
                dropTarget.addEventListener("drop", function (e) {
                    e.preventDefault();
                    dropTarget.classList.remove("drag-over");
                    if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files.length > 0) {
                        processLicenseFile(e.dataTransfer.files[0]);
                    }
                });
            }

            // 5. Web Activator Button Handler
            if (webActivatorBtn) {
                webActivatorBtn.addEventListener("click", function () {
                    const hwid = (hwidInput && hwidInput.value) || getDeterministicHwid();
                    const url = SERVER_URL + "/activate?hwid=" + encodeURIComponent(hwid);
                    SanlabLicenseGuard.openExternalUrl(url);
                });
            }

            // 5B. Founder Key Auto-fill Handler (Developer / Testing bypass)
            const fillFounderBtn = document.getElementById("btnFillFounderKey");
            if (fillFounderBtn && keyInput && activateBtn) {
                fillFounderBtn.addEventListener("click", function () {
                    keyInput.value = "SAN-FOUNDER-DEV-MASTER-2026";
                    activateBtn.click();
                });
            }

            // 6. Instagram Support Button Handler
            if (igSupportBtn) {
                igSupportBtn.addEventListener("click", function () {
                    const url = (typeof window.SANTYPE_SUPPORT === "object" && window.SANTYPE_SUPPORT.profileUrl)
                        ? window.SANTYPE_SUPPORT.profileUrl
                        : "https://www.instagram.com/sanlab.studio/";
                    SanlabLicenseGuard.openExternalUrl(url);
                });
            }

            // 7. Deactivate Machine Button Handler
            if (deactivateBtn) {
                deactivateBtn.addEventListener("click", function () {
                    if (confirm("Are you sure you want to deactivate the license on this machine?")) {
                        SanlabLicenseGuard.deactivate();
                        SanlabLicenseGuard.showModal(true);
                        showModalStatus("warn", "Machine license deactivated. Please enter a license key to reactivate.");
                    }
                });
            }

            // 8. Close Button Handler (Only allowed when licensed)
            if (closeBtn) {
                closeBtn.addEventListener("click", function () {
                    SanlabLicenseGuard.hideModal();
                });
            }

            // Prevent backdrop click from dismissing if unlicensed
            modal.addEventListener("click", function (e) {
                if (e.target === modal) {
                    if (SanlabLicenseGuard.isLicensed()) {
                        SanlabLicenseGuard.hideModal();
                    }
                }
            });
        },

        /**
         * Refreshes the details card inside the modal when licensed
         */
        updateActiveUIState: function () {
            if (typeof document === "undefined") return;
            const isLic = SanlabLicenseGuard.isLicensed();
            const closeBtn = document.getElementById("btnLicenseClose");
            const activeCard = document.getElementById("licActiveDetailsCard");
            const activeTier = document.getElementById("licActiveTier");
            const activeBuyer = document.getElementById("licActiveBuyer");
            const statusBox = document.getElementById("licStatusBox");
            const statusMsg = document.getElementById("licStatusMsg");

            if (isLic) {
                if (closeBtn) closeBtn.style.display = "inline-flex";
                if (activeCard) activeCard.style.display = "flex";
                const info = SanlabLicenseGuard.getLicenseInfo() || {};
                if (activeTier) activeTier.textContent = info.tier || "STUDIO";
                if (activeBuyer) activeBuyer.textContent = info.buyerName || info.buyer_name || "Licensed Creator";
                if (statusBox && statusMsg) {
                    statusBox.style.display = "flex";
                    statusBox.setAttribute("data-state", "ok");
                    statusMsg.textContent = "Status: Licensed & Active (" + (info.tier || "STUDIO") + ")";
                }
            } else {
                if (closeBtn) closeBtn.style.display = "none";
                if (activeCard) activeCard.style.display = "none";
                if (statusBox && statusMsg) {
                    statusBox.style.display = "flex";
                    statusBox.setAttribute("data-state", "warn");
                    statusMsg.textContent = "Status: Unlicensed — Please activate your license to unlock SANTYPE.";
                }
            }
        },

        /**
         * Opens the modal dialog for license activation.
         * If blocking is true and station is unlicensed, prevents dismissing.
         */
        showModal: function (blocking = true) {
            if (typeof document === "undefined") return;
            const modal = document.getElementById("santypeLicenseModal");
            if (!modal) return;

            modal.hidden = false;
            SanlabLicenseGuard.updateActiveUIState();

            const isLic = SanlabLicenseGuard.isLicensed();
            const closeBtn = document.getElementById("btnLicenseClose");
            if (closeBtn) {
                closeBtn.style.display = (isLic && !blocking) || isLic ? "inline-flex" : "none";
            }

            const inp = document.getElementById("inpLicenseKeyModal");
            if (inp && !isLic) {
                setTimeout(function () { inp.focus(); }, 100);
            }
        },

        /**
         * Closes activation modal if authorized
         */
        hideModal: function () {
            if (typeof document === "undefined") return;
            const modal = document.getElementById("santypeLicenseModal");
            if (!modal) return;

            // Strict blocker: if not licensed, modal cannot be closed
            if (!SanlabLicenseGuard.isLicensed()) {
                SanlabLicenseGuard.showModal(true);
                return;
            }
            modal.hidden = true;
        },

        /**
         * Evaluates startup licensing state. If unlicensed, opens the blocking popup immediately.
         */
        checkStartupLicense: function () {
            synchronizeLicenseState();
            if (!SanlabLicenseGuard.isLicensed()) {
                SanlabLicenseGuard.showModal(true);
            } else {
                // Background silent heartbeat
                setTimeout(function () {
                    performSilentHeartbeat(false).catch(function () {});
                }, 3000);
            }
        },

        // Backward compatibility aliases
        openActivationModal: function () {
            SanlabLicenseGuard.showModal(false);
        },
        closeActivationModal: function () {
            SanlabLicenseGuard.hideModal();
        }
    };

    // Attach to global scope
    global.SanlabLicenseGuard = SanlabLicenseGuard;
    global.SantypeLicenseGuard = SanlabLicenseGuard; // Alias for seamless compatibility

})(typeof window !== "undefined" ? window : globalThis);
