/**
 * SANTYPE EDITION (OFFLINE AI) — Local Whisper.cpp Speech-to-Text & FFmpeg Audio Pipeline
 * Module: js/speechToText.js
 *
 * Strictly local inference using bin/whisper/ffmpeg.exe, bin/whisper/ffprobe.exe,
 * bin/whisper/whisper-cli.exe, and GGML multilingual models.
 * Zero cloud APIs, zero API keys, zero mandatory subscriptions.
 */
(function (global) {
    "use strict";

    const MODEL_CATALOG = [
        {
            id: "small-q5_1",
            fileName: "ggml-small-q5_1.bin",
            nameId: "Small Multilingual (Q5_1 • Rekomendasi Akurasi Seimbang ID/EN)",
            nameEn: "Small Multilingual (Q5_1 • Recommended Balanced Accuracy ID/EN)",
            sizeMB: 181,
            exactBytes: 190085487,
            sha256: "AE85E4A935D7A567BD102FE55AFC16BB595BDB618E11B2FC7591BC08120411BB",
            bundled: true,
            url: "https://huggingface.co/ggerganov/whisper.cpp/resolve/main/ggml-small-q5_1.bin"
        },
        {
            id: "base-q5_1",
            fileName: "ggml-base-q5_1.bin",
            nameId: "Base Multilingual (Q5_1 • Cepat & Ringan)",
            nameEn: "Base Multilingual (Q5_1 • Fast & Lightweight)",
            sizeMB: 57,
            exactBytes: 59707625,
            sha256: "422F1AE452ADE6F30A004D7E5C6A43195E4433BC370BF23FAC9CC591F01A8898",
            bundled: true,
            url: "https://huggingface.co/ggerganov/whisper.cpp/resolve/main/ggml-base-q5_1.bin"
        },
        {
            id: "tiny-q5_1",
            fileName: "ggml-tiny-q5_1.bin",
            nameId: "Tiny Multilingual (Q5_1 • Sangat Cepat / Minimal)",
            nameEn: "Tiny Multilingual (Q5_1 • Ultra Fast / Minimal RAM)",
            sizeMB: 31,
            exactBytes: 32152673,
            sha256: "818710568DA3CA15689E31A743197B520007872FF9576237BDA97BD1B469C3D7",
            bundled: false,
            url: "https://huggingface.co/ggerganov/whisper.cpp/resolve/main/ggml-tiny-q5_1.bin"
        },
        {
            id: "base-f16",
            fileName: "ggml-base.bin",
            nameId: "Base Multilingual (F16 Penuh • Standar)",
            nameEn: "Base Multilingual (Full F16 • Standard)",
            sizeMB: 141,
            exactBytes: 147951465,
            sha256: "60ED5BC3DD14EEA856493D334349B405782DDCAF0028D4B5DF4088345FBA2EFE",
            bundled: false,
            url: "https://huggingface.co/ggerganov/whisper.cpp/resolve/main/ggml-base.bin"
        },
        {
            id: "medium-q5_0",
            fileName: "ggml-medium-q5_0.bin",
            nameId: "Medium Multilingual (Q5_0 • Akurasi Studio Pro)",
            nameEn: "Medium Multilingual (Q5_0 • Broadcast Studio Accuracy)",
            sizeMB: 514,
            exactBytes: 539212467,
            sha256: "19FEA4B380C3A618EC4723C3EEF2EB785FFBA0D0538CF43F8F235E7B3B34220F",
            bundled: false,
            url: "https://huggingface.co/ggerganov/whisper.cpp/resolve/main/ggml-medium-q5_0.bin"
        }
    ];

    const LANGUAGE_CATALOG = [
        // Utama & Nusantara
        { code: "auto", group: "Populer & Nusantara", labelId: "✨ Deteksi Bahasa Otomatis (Auto-Detect 99 Bahasa)", labelEn: "✨ Auto-Detect Language (99 Languages)" },
        { code: "id",   group: "Populer & Nusantara", labelId: "🇮🇩 Bahasa Indonesia (id)", labelEn: "🇮🇩 Indonesian — Bahasa Indonesia (id)" },
        { code: "en",   group: "Populer & Nusantara", labelId: "🇬🇧 Bahasa Inggris — English (en)", labelEn: "🇬🇧 English (en)" },
        { code: "jw",   group: "Populer & Nusantara", labelId: "🇮🇩 Bahasa Jawa — Basa Jawa (jw)", labelEn: "🇮🇩 Javanese — Basa Jawa (jw)" },
        { code: "su",   group: "Populer & Nusantara", labelId: "🇮🇩 Bahasa Sunda — Basa Sunda (su)", labelEn: "🇮🇩 Sundanese — Basa Sunda (su)" },
        { code: "ms",   group: "Populer & Nusantara", labelId: "🇲🇾 Bahasa Melayu — Malay (ms)", labelEn: "🇲🇾 Malay — Bahasa Melayu (ms)" },

        // Asia Tenggara & Asia Timur
        { code: "ja",   group: "Asia Timur & Tenggara", labelId: "🇯🇵 Jepang — 日本語 (ja)", labelEn: "🇯🇵 Japanese — 日本語 (ja)" },
        { code: "ko",   group: "Asia Timur & Tenggara", labelId: "🇰🇷 Korea — 한국어 (ko)", labelEn: "🇰🇷 Korean — 한국어 (ko)" },
        { code: "zh",   group: "Asia Timur & Tenggara", labelId: "🇨🇳 Mandarin / Chinese — 中文 (zh)", labelEn: "🇨🇳 Chinese Mandarin — 中文 (zh)" },
        { code: "tl",   group: "Asia Timur & Tenggara", labelId: "🇵🇭 Tagalog / Filipino (tl)", labelEn: "🇵🇭 Tagalog / Filipino (tl)" },
        { code: "th",   group: "Asia Timur & Tenggara", labelId: "🇹🇭 Thailand — ไทย (th)", labelEn: "🇹🇭 Thai — ไทย (th)" },
        { code: "vi",   group: "Asia Timur & Tenggara", labelId: "🇻🇳 Vietnam — Tiếng Việt (vi)", labelEn: "🇻🇳 Vietnamese — Tiếng Việt (vi)" },
        { code: "my",   group: "Asia Timur & Tenggara", labelId: "🇲🇲 Myanmar / Burmese (my)", labelEn: "🇲🇲 Burmese / Myanmar (my)" },
        { code: "km",   group: "Asia Timur & Tenggara", labelId: "🇰🇭 Kamboja / Khmer (km)", labelEn: "🇰🇭 Khmer / Cambodian (km)" },
        { code: "lo",   group: "Asia Timur & Tenggara", labelId: "🇱🇦 Laos — ລາວ (lo)", labelEn: "🇱🇦 Lao (lo)" },

        // Timur Tengah & Asia Selatan
        { code: "ar",   group: "Timur Tengah & Asia Selatan", labelId: "🇸🇦 Arab — العربية (ar)", labelEn: "🇸🇦 Arabic — العربية (ar)" },
        { code: "tr",   group: "Timur Tengah & Asia Selatan", labelId: "🇹🇷 Turki — Türkçe (tr)", labelEn: "🇹🇷 Turkish — Türkçe (tr)" },
        { code: "fa",   group: "Timur Tengah & Asia Selatan", labelId: "🇮🇷 Persia / Farsi — فارسی (fa)", labelEn: "🇮🇷 Persian / Farsi (fa)" },
        { code: "he",   group: "Timur Tengah & Asia Selatan", labelId: "🇮🇱 Ibrani — עברית (he)", labelEn: "🇮🇱 Hebrew (he)" },
        { code: "hi",   group: "Timur Tengah & Asia Selatan", labelId: "🇮🇳 Hindi — हिन्दी (hi)", labelEn: "🇮🇳 Hindi — हिन्दी (hi)" },
        { code: "ur",   group: "Timur Tengah & Asia Selatan", labelId: "🇵🇰 Urdu — اردو (ur)", labelEn: "🇵🇰 Urdu (ur)" },
        { code: "bn",   group: "Timur Tengah & Asia Selatan", labelId: "🇧🇩 Bengali — বাংলা (bn)", labelEn: "🇧🇩 Bengali (bn)" },
        { code: "ta",   group: "Timur Tengah & Asia Selatan", labelId: "🇮🇳 Tamil — தமிழ் (ta)", labelEn: "🇮🇳 Tamil (ta)" },
        { code: "te",   group: "Timur Tengah & Asia Selatan", labelId: "🇮🇳 Telugu — తెలుగు (te)", labelEn: "🇮🇳 Telugu (te)" },
        { code: "ml",   group: "Timur Tengah & Asia Selatan", labelId: "🇮🇳 Malayalam — മലയാളം (ml)", labelEn: "🇮🇳 Malayalam (ml)" },
        { code: "mr",   group: "Timur Tengah & Asia Selatan", labelId: "🇮🇳 Marathi — मराठी (mr)", labelEn: "🇮🇳 Marathi (mr)" },
        { code: "gu",   group: "Timur Tengah & Asia Selatan", labelId: "🇮🇳 Gujarati — ગુજરાતી (gu)", labelEn: "🇮🇳 Gujarati (gu)" },
        { code: "pa",   group: "Timur Tengah & Asia Selatan", labelId: "🇮🇳 Punjabi — ਪੰਜਾਬੀ (pa)", labelEn: "🇮🇳 Punjabi (pa)" },
        { code: "ne",   group: "Timur Tengah & Asia Selatan", labelId: "🇳🇵 Nepal — नेपाली (ne)", labelEn: "🇳🇵 Nepali (ne)" },
        { code: "si",   group: "Timur Tengah & Asia Selatan", labelId: "🇱🇰 Sinhala — සිංහල (si)", labelEn: "🇱🇰 Sinhala (si)" },

        // Eropa Barat, Selatan & Amerika
        { code: "es",   group: "Eropa & Amerika", labelId: "🇪🇸 Spanyol — Español (es)", labelEn: "🇪🇸 Spanish — Español (es)" },
        { code: "fr",   group: "Eropa & Amerika", labelId: "🇫🇷 Prancis — Français (fr)", labelEn: "🇫🇷 French — Français (fr)" },
        { code: "de",   group: "Eropa & Amerika", labelId: "🇩🇪 Jerman — Deutsch (de)", labelEn: "🇩🇪 German — Deutsch (de)" },
        { code: "pt",   group: "Eropa & Amerika", labelId: "🇵🇹 Portugis — Português (pt)", labelEn: "🇵🇹 Portuguese — Português (pt)" },
        { code: "it",   group: "Eropa & Amerika", labelId: "🇮🇹 Italia — Italiano (it)", labelEn: "🇮🇹 Italian — Italiano (it)" },
        { code: "nl",   group: "Eropa & Amerika", labelId: "🇳🇱 Belanda — Nederlands (nl)", labelEn: "🇳🇱 Dutch — Nederlands (nl)" },
        { code: "ru",   group: "Eropa & Amerika", labelId: "🇷🇺 Rusia — Русский (ru)", labelEn: "🇷🇺 Russian — Русский (ru)" },
        { code: "pl",   group: "Eropa & Amerika", labelId: "🇵🇱 Polandia — Polski (pl)", labelEn: "🇵🇱 Polish — Polski (pl)" },
        { code: "uk",   group: "Eropa & Amerika", labelId: "🇺🇦 Ukraina — Українська (uk)", labelEn: "🇺🇦 Ukrainian — Українська (uk)" },
        { code: "sv",   group: "Eropa & Amerika", labelId: "🇸🇪 Swedia — Svenska (sv)", labelEn: "🇸🇪 Swedish — Svenska (sv)" },
        { code: "no",   group: "Eropa & Amerika", labelId: "🇳🇴 Norwegia — Norsk (no)", labelEn: "🇳🇴 Norwegian — Norsk (no)" },
        { code: "da",   group: "Eropa & Amerika", labelId: "🇩🇰 Denmark — Dansk (da)", labelEn: "🇩🇰 Danish — Dansk (da)" },
        { code: "fi",   group: "Eropa & Amerika", labelId: "🇫🇮 Finlandia — Suomi (fi)", labelEn: "🇫🇮 Finnish — Suomi (fi)" },
        { code: "el",   group: "Eropa & Amerika", labelId: "🇬🇷 Yunani — Ελληνικά (el)", labelEn: "🇬🇷 Greek — Ελληνικά (el)" },
        { code: "cs",   group: "Eropa & Amerika", labelId: "🇨🇿 Ceko — Čeština (cs)", labelEn: "🇨🇿 Czech — Čeština (cs)" },
        { code: "ro",   group: "Eropa & Amerika", labelId: "🇷🇴 Rumania — Română (ro)", labelEn: "🇷🇴 Romanian — Română (ro)" },
        { code: "hu",   group: "Eropa & Amerika", labelId: "🇭🇺 Hungaria — Magyar (hu)", labelEn: "🇭🇺 Hungarian — Magyar (hu)" },
        { code: "sk",   group: "Eropa & Amerika", labelId: "🇸🇰 Slowakia — Slovenčina (sk)", labelEn: "🇸🇰 Slovak — Slovenčina (sk)" },
        { code: "bg",   group: "Eropa & Amerika", labelId: "🇧🇬 Bulgaria — Български (bg)", labelEn: "🇧🇬 Bulgarian (bg)" },
        { code: "hr",   group: "Eropa & Amerika", labelId: "🇭🇷 Kroasia — Hrvatski (hr)", labelEn: "🇭🇷 Croatian (hr)" },
        { code: "sr",   group: "Eropa & Amerika", labelId: "🇷🇸 Serbia — Српски (sr)", labelEn: "🇷🇸 Serbian (sr)" },
        { code: "ca",   group: "Eropa & Amerika", labelId: "🇪🇸 Katalan — Català (ca)", labelEn: "🇪🇸 Catalan (ca)" },

        // Afrika & Lainnya
        { code: "sw",   group: "Afrika & Lainnya", labelId: "🇰🇪 Swahili — Kiswahili (sw)", labelEn: "🇰🇪 Swahili (sw)" },
        { code: "af",   group: "Afrika & Lainnya", labelId: "🇿🇦 Afrikaans (af)", labelEn: "🇿🇦 Afrikaans (af)" },
        { code: "am",   group: "Afrika & Lainnya", labelId: "🇪🇹 Amharik — አማርኛ (am)", labelEn: "🇪🇹 Amharic (am)" },
        { code: "az",   group: "Afrika & Lainnya", labelId: "🇦🇿 Azerbaijan — Azərbaycan (az)", labelEn: "🇦🇿 Azerbaijani (az)" },
        { code: "kk",   group: "Afrika & Lainnya", labelId: "🇰🇿 Kazakh — Қазақ (kk)", labelEn: "🇰🇿 Kazakh (kk)" },
        { code: "uz",   group: "Afrika & Lainnya", labelId: "🇺🇿 Uzbek — Oʻzbek (uz)", labelEn: "🇺🇿 Uzbek (uz)" },
        { code: "la",   group: "Afrika & Lainnya", labelId: "🏛️ Latin — Lingua Latina (la)", labelEn: "🏛️ Latin (la)" }
    ];

    const ERROR_MESSAGES = {
        FFMPEG_MISSING: {
            id: "FFmpeg executable missing: Komponen konverter audio FFmpeg (bin/whisper/ffmpeg.exe) tidak ditemukan.",
            en: "FFmpeg executable missing: Audio converter binary (bin/whisper/ffmpeg.exe) was not found."
        },
        NO_AUDIO_STREAM: {
            id: "Audio stream not found: File video/media yang dipilih tidak memiliki jalur suara (audio stream).",
            en: "Audio stream not found: The selected video/media file does not contain any audio stream."
        },
        UNSUPPORTED_OR_CORRUPTED_MEDIA: {
            id: "Unsupported or corrupted media: File media rusak, kosong, atau formatnya tidak didukung.",
            en: "Unsupported or corrupted media: The media file is corrupted, empty, or uses an unsupported container/codec."
        },
        CANNOT_WRITE_TEMP_WAV: {
            id: "Cannot write temporary WAV: Tidak dapat menulis file WAV sementara (folder tujuan read-only atau penuh).",
            en: "Cannot write temporary WAV: Unable to write temporary WAV file (target directory is read-only or disk is full)."
        },
        MEDIA_CONVERSION_FAILED: {
            id: "Media conversion failed: Gagal mengekstrak audio WAV 16kHz PCM dari file media.",
            en: "Media conversion failed: Failed to extract 16kHz PCM WAV audio from media file."
        },
        INVALID_OUTPUT_WAV_FORMAT: {
            id: "Output audio has invalid format: Hasil konversi WAV tidak memenuhi standar 16000 Hz, 1-channel, 16-bit PCM.",
            en: "Output audio has invalid format: Converted WAV does not match required 16000 Hz, 1-channel, 16-bit PCM format."
        },
        WHISPER_READ_WAV_FAILED: {
            id: "Speech engine could not read WAV: Mesin Whisper.cpp gagal membaca file audio WAV.",
            en: "Speech engine could not read WAV: Whisper.cpp engine could not read the WAV audio file."
        },
        WHISPER_BINARY_MISSING: {
            id: "Whisper.cpp executable missing: bin/whisper/whisper-cli.exe tidak ditemukan.",
            en: "Whisper.cpp executable missing: bin/whisper/whisper-cli.exe was not found."
        },
        MODEL_MISSING: {
            id: "Model Whisper belum terpasang. Pilih atau unduh model terlebih dahulu.",
            en: "Whisper model is not installed. Please select or download a model first."
        },
        ALL_LAYERS_SKIPPED: {
            id: "Semua layer yang dipilih memerlukan render After Effects, tetapi mode saat ini adalah Fast Direct (No AE Render).",
            en: "All selected layers require After Effects rendering, but current mode is Fast Direct (No AE Render)."
        },
        CANCELLED: {
            id: "Proses dibatalkan oleh pengguna.",
            en: "Operation cancelled by user."
        }
    };

    function resolveVadModel(extRoot) {
        const req = getNodeRequire();
        if (!req) { return { ok: false, reason: "Node.js runtime unavailable." }; }
        const fs = req("fs");
        const path = req("path");
        const root = extRoot || getExtensionRootPath();
        const candidate = path.join(root, "models", "ggml-silero-vad.bin");
        if (fs.existsSync(candidate)) {
            try {
                const stat = fs.statSync(candidate);
                return {
                    ok: true,
                    modelName: "Silero VAD (v6.2.0)",
                    fileName: "ggml-silero-vad.bin",
                    filePath: candidate,
                    fileSize: stat.size,
                    actualMB: (stat.size / (1024 * 1024)).toFixed(2)
                };
            } catch (e) {
                return { ok: false, reason: e.message };
            }
        }
        return { ok: false, reason: "models/ggml-silero-vad.bin tidak ditemukan." };
    }

    function getNodeRequire() {
        if (typeof global.cep_node !== "undefined" && typeof global.cep_node.require === "function") {
            return global.cep_node.require;
        }
        if (typeof global.require === "function") {
            return global.require;
        }
        if (typeof require === "function") {
            return require;
        }
        return null;
    }

    function sanitizePathForDiag(str) {
        if (!str) { return ""; }
        let out = String(str);
        const req = getNodeRequire();
        if (req) {
            try {
                const os = req("os");
                const home = os.homedir();
                if (home) {
                    const escaped = home.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
                    out = out.replace(new RegExp(escaped, "gi"), "%USERPROFILE%");
                }
            } catch (e) {}
        }
        return out;
    }

    function createPipelineError(code, customSummary, detailsObj) {
        const msgPair = ERROR_MESSAGES[code] || ERROR_MESSAGES.MEDIA_CONVERSION_FAILED;
        const summary = customSummary || (msgPair.id + " (" + msgPair.en + ")");
        const err = new Error(summary);
        err.code = code || "MEDIA_CONVERSION_FAILED";
        err.errorCode = err.code;
        err.summaryId = msgPair.id;
        err.summaryEn = msgPair.en;

        const diag = Object.assign({
            timestamp: new Date().toISOString(),
            errorCode: err.code,
            summary: sanitizePathForDiag(summary)
        }, detailsObj || {});

        if (diag.inputPath) { diag.inputPath = sanitizePathForDiag(diag.inputPath); }
        if (diag.outputWavPath) { diag.outputWavPath = sanitizePathForDiag(diag.outputWavPath); }
        if (diag.ffmpegPath) { diag.ffmpegPath = sanitizePathForDiag(diag.ffmpegPath); }
        if (diag.stderr) { diag.stderr = sanitizePathForDiag(String(diag.stderr).slice(-1200)); }
        if (diag.stdout) { diag.stdout = sanitizePathForDiag(String(diag.stdout).slice(-600)); }
        if (diag.fallbackError) { diag.fallbackError = sanitizePathForDiag(diag.fallbackError); }

        err.diagnostics = diag;
        err.technicalDetails = JSON.stringify(diag, null, 2);
        return err;
    }

    function formatSanitizedTechnicalError(err) {
        if (!err) { return ""; }
        if (err.technicalDetails) { return err.technicalDetails; }
        return JSON.stringify({
            timestamp: new Date().toISOString(),
            errorCode: err.code || "UNKNOWN_ERROR",
            message: sanitizePathForDiag(err.message || String(err))
        }, null, 2);
    }

    function getExtensionRootPath() {
        const req = getNodeRequire();
        if (global.bridge && global.bridge.cs && global.SystemPath) {
            try {
                const p = global.bridge.cs.getSystemPath(global.SystemPath.EXTENSION);
                if (p) {
                    return req ? req("path").normalize(p) : p;
                }
            } catch (e) {}
        }
        if (req) {
            try {
                const path = req("path");
                if (typeof __dirname === "string") {
                    return path.resolve(__dirname, "..");
                }
            } catch (e2) {}
        }
        return "";
    }

    function getModelsDirectories(customRoot) {
        const req = getNodeRequire();
        if (!req) { return []; }
        const path = req("path");
        const os = req("os");
        const extRoot = customRoot || getExtensionRootPath();
        const dirs = [];
        if (extRoot) {
            dirs.push(path.join(extRoot, "models"));
        }
        const appData = process.env.APPDATA || path.join(os.homedir(), "AppData", "Roaming");
        dirs.push(path.join(appData, "SANTYPE", "models"));
        return dirs;
    }

    function resolveWhisperBinary(customRoot) {
        const req = getNodeRequire();
        if (!req) {
            return { ok: false, exePath: null, binDir: null, reason: "Node.js CEP runtime is not available." };
        }
        const fs = req("fs");
        const path = req("path");
        const extRoot = customRoot || getExtensionRootPath();
        const binDir = path.join(extRoot, "bin", "whisper");
        const candidates = [
            path.join(binDir, "whisper-cli.exe"),
            path.join(binDir, "main.exe")
        ];
        for (let i = 0; i < candidates.length; i++) {
            if (fs.existsSync(candidates[i])) {
                return { ok: true, exePath: candidates[i], binDir: binDir };
            }
        }
        return {
            ok: false,
            exePath: candidates[0],
            binDir: binDir,
            reason: "Whisper.cpp executable not found at " + candidates[0]
        };
    }

    function resolveFFmpegBinaries(customRoot, opts) {
        opts = opts || {};
        const req = getNodeRequire();
        if (!req) {
            return { ok: false, ffmpegPath: null, ffprobePath: null, binDir: null, reason: "Node.js CEP runtime is not available." };
        }
        if (opts.forceMissingFFmpeg) {
            return {
                ok: false,
                ffmpegPath: null,
                ffprobePath: null,
                binDir: null,
                reason: "FFmpeg binary missing (forced by test/configuration)."
            };
        }

        const fs = req("fs");
        const path = req("path");
        const extRoot = customRoot || getExtensionRootPath();
        const binDir = path.join(extRoot, "bin", "whisper");

        if (opts.customFFmpegPath) {
            if (fs.existsSync(opts.customFFmpegPath)) {
                const probeCand = path.join(path.dirname(opts.customFFmpegPath), "ffprobe.exe");
                return {
                    ok: true,
                    ffmpegPath: opts.customFFmpegPath,
                    ffprobePath: fs.existsSync(probeCand) ? probeCand : null,
                    binDir: path.dirname(opts.customFFmpegPath)
                };
            }
            return {
                ok: false,
                ffmpegPath: opts.customFFmpegPath,
                ffprobePath: null,
                binDir: binDir,
                reason: "Custom FFmpeg binary not found at " + opts.customFFmpegPath
            };
        }

        const bundledFFmpeg = path.join(binDir, "ffmpeg.exe");
        const bundledFFprobe = path.join(binDir, "ffprobe.exe");
        if (fs.existsSync(bundledFFmpeg)) {
            return {
                ok: true,
                ffmpegPath: bundledFFmpeg,
                ffprobePath: fs.existsSync(bundledFFprobe) ? bundledFFprobe : null,
                binDir: binDir
            };
        }

        // Secondary check in bin/ffmpeg/
        const altBinDir = path.join(extRoot, "bin", "ffmpeg");
        const altFFmpeg = path.join(altBinDir, "ffmpeg.exe");
        const altFFprobe = path.join(altBinDir, "ffprobe.exe");
        if (fs.existsSync(altFFmpeg)) {
            return {
                ok: true,
                ffmpegPath: altFFmpeg,
                ffprobePath: fs.existsSync(altFFprobe) ? altFFprobe : null,
                binDir: altBinDir
            };
        }

        return {
            ok: false,
            ffmpegPath: bundledFFmpeg,
            ffprobePath: null,
            binDir: binDir,
            reason: "FFmpeg executable not found at " + bundledFFmpeg
        };
    }

    function listModelsStatus(customRoot) {
        const req = getNodeRequire();
        const fs = req ? req("fs") : null;
        const path = req ? req("path") : null;
        const dirs = getModelsDirectories(customRoot);

        return MODEL_CATALOG.map(function (m) {
            let foundPath = null;
            let fileSize = 0;
            if (fs && path) {
                for (let i = 0; i < dirs.length; i++) {
                    const candidate = path.join(dirs[i], m.fileName);
                    if (fs.existsSync(candidate)) {
                        try {
                            const st = fs.statSync(candidate);
                            if (st.size > 1024 * 1024) {
                                foundPath = candidate;
                                fileSize = st.size;
                                break;
                            }
                        } catch (e) {}
                    }
                }
            }
            return {
                id: m.id,
                fileName: m.fileName,
                nameId: m.nameId,
                nameEn: m.nameEn,
                sizeMB: m.sizeMB,
                bundled: m.bundled,
                url: m.url,
                installed: !!foundPath,
                filePath: foundPath,
                actualMB: fileSize ? Math.round((fileSize / (1024 * 1024)) * 10) / 10 : m.sizeMB
            };
        });
    }

    function downloadModel(modelId, opts) {
        opts = opts || {};
        const req = getNodeRequire();
        if (!req) {
            return Promise.reject(new Error("Node.js runtime tidak tersedia di lingkungan ini."));
        }
        const modelMeta = MODEL_CATALOG.find(function (m) { return m.id === modelId; });
        if (!modelMeta) {
            return Promise.reject(new Error("Model ID tidak dikenal: " + modelId));
        }

        const fs = req("fs");
        const path = req("path");
        const https = req("https");
        const crypto = req("crypto");
        const dirs = getModelsDirectories(opts.extRoot);
        let targetDir = dirs[0];
        try {
            fs.mkdirSync(targetDir, { recursive: true });
        } catch (eMk) {
            targetDir = dirs[dirs.length - 1];
            fs.mkdirSync(targetDir, { recursive: true });
        }

        const finalPath = path.join(targetDir, modelMeta.fileName);
        const tempPath = path.join(targetDir, modelMeta.fileName + ".part_" + Date.now() + "_" + Math.floor(Math.random() * 100000));
        const backupPath = finalPath + ".old";

        return new Promise(function (resolve, reject) {
            let aborted = false;
            let activeReq = null;
            let activeFileStream = null;
            let timeoutTimer = null;
            const TIMEOUT_MS = opts.timeoutMs || 30000;

            function cleanupTemp() {
                try {
                    if (fs.existsSync(tempPath)) { fs.unlinkSync(tempPath); }
                } catch (e) {}
            }

            function resetTimeout() {
                if (timeoutTimer) { clearTimeout(timeoutTimer); }
                if (aborted) { return; }
                timeoutTimer = setTimeout(function () {
                    if (aborted) { return; }
                    aborted = true;
                    if (activeReq) {
                        try { activeReq.destroy(); } catch (e) {}
                    }
                    if (activeFileStream) {
                        try { activeFileStream.destroy(); } catch (e) {}
                    }
                    cleanupTemp();
                    reject(new Error("Unduhan model terhenti (timeout " + Math.round(TIMEOUT_MS / 1000) + " detik tanpa data)."));
                }, TIMEOUT_MS);
            }

            if (typeof opts.onCancelRegister === "function") {
                opts.onCancelRegister(function () {
                    aborted = true;
                    if (timeoutTimer) { clearTimeout(timeoutTimer); }
                    if (activeReq) {
                        try { activeReq.destroy(); } catch (eD) {}
                    }
                    if (activeFileStream) {
                        try { activeFileStream.destroy(); } catch (eS) {}
                    }
                    cleanupTemp();
                    reject(createPipelineError("CANCELLED", "Unduhan model dibatalkan oleh pengguna."));
                });
            }

            function fetchUrl(urlStr, redirectsLeft) {
                if (aborted) { return; }
                if (redirectsLeft <= 0) {
                    cleanupTemp();
                    reject(new Error("Terlalu banyak pengalihan URL saat mengunduh model."));
                    return;
                }

                resetTimeout();

                try {
                    activeReq = https.get(urlStr, function (res) {
                        if (aborted) { res.resume(); return; }

                        if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
                            res.resume();
                            const nextUrl = res.headers.location.startsWith("http")
                                ? res.headers.location
                                : new URL(res.headers.location, urlStr).toString();
                            fetchUrl(nextUrl, redirectsLeft - 1);
                            return;
                        }

                        if (res.statusCode !== 200) {
                            res.resume();
                            cleanupTemp();
                            reject(new Error("Gagal mengunduh model (HTTP " + res.statusCode + "). Pastikan koneksi internet aktif."));
                            return;
                        }

                        const contentLengthHeader = parseInt(res.headers["content-length"] || "0", 10);
                        const totalBytes = contentLengthHeader || modelMeta.exactBytes || (modelMeta.sizeMB * 1024 * 1024);
                        let receivedBytes = 0;

                        const hash = crypto.createHash("sha256");
                        const fileStream = fs.createWriteStream(tempPath);
                        activeFileStream = fileStream;

                        let streamFinished = false;

                        res.on("data", function (chunk) {
                            if (aborted) { return; }
                            resetTimeout();
                            receivedBytes += chunk.length;
                            hash.update(chunk);

                            if (typeof opts.onProgress === "function") {
                                const pct = totalBytes > 0 ? Math.min(99, Math.round((receivedBytes / totalBytes) * 100)) : 0;
                                opts.onProgress({
                                    percent: pct,
                                    receivedBytes: receivedBytes,
                                    totalBytes: totalBytes,
                                    receivedMB: Math.round((receivedBytes / (1024 * 1024)) * 10) / 10,
                                    totalMB: Math.round((totalBytes / (1024 * 1024)) * 10) / 10
                                });
                            }
                        });

                        res.on("error", function (err) {
                            if (aborted) { return; }
                            if (timeoutTimer) { clearTimeout(timeoutTimer); }
                            cleanupTemp();
                            reject(new Error("Terjadi kesalahan stream unduhan: " + err.message));
                        });

                        res.on("aborted", function () {
                            if (aborted) { return; }
                            if (timeoutTimer) { clearTimeout(timeoutTimer); }
                            cleanupTemp();
                            reject(new Error("Koneksi unduhan model terputus oleh server."));
                        });

                        res.on("close", function () {
                            if (!streamFinished && !aborted) {
                                if (contentLengthHeader > 0 && receivedBytes < contentLengthHeader) {
                                    if (timeoutTimer) { clearTimeout(timeoutTimer); }
                                    cleanupTemp();
                                    reject(new Error("Respons unduhan terputus sebelum selesai (diterima " + receivedBytes + " dari " + contentLengthHeader + " bytes)."));
                                }
                            }
                        });

                        fileStream.on("error", function (err) {
                            if (timeoutTimer) { clearTimeout(timeoutTimer); }
                            cleanupTemp();
                            reject(err);
                        });

                        fileStream.on("finish", function () {
                            streamFinished = true;
                            if (timeoutTimer) { clearTimeout(timeoutTimer); }
                            fileStream.close(function () {
                                if (aborted) {
                                    cleanupTemp();
                                    return;
                                }

                                // 1. Validate complete byte size
                                if (contentLengthHeader > 0 && receivedBytes !== contentLengthHeader) {
                                    cleanupTemp();
                                    reject(new Error("Ukuran file tidak lengkap: diterima " + receivedBytes + " bytes, diharapkan " + contentLengthHeader + " bytes."));
                                    return;
                                }
                                if (modelMeta.exactBytes && receivedBytes !== modelMeta.exactBytes) {
                                    cleanupTemp();
                                    reject(new Error("Ukuran file model tidak cocok: diterima " + receivedBytes + " bytes, katalog menentukan " + modelMeta.exactBytes + " bytes."));
                                    return;
                                }

                                // 2. Validate SHA256 checksum
                                const calculatedSha256 = hash.digest("hex").toUpperCase();
                                if (modelMeta.sha256 && calculatedSha256 !== modelMeta.sha256.toUpperCase()) {
                                    cleanupTemp();
                                    reject(new Error("Verifikasi checksum model gagal! Dihitung: " + calculatedSha256 + ", diharapkan: " + modelMeta.sha256));
                                    return;
                                }

                                // 3. Atomic replacement preserving previous model if existing
                                try {
                                    if (fs.existsSync(finalPath)) {
                                        try { if (fs.existsSync(backupPath)) fs.unlinkSync(backupPath); } catch (eUnl) {}
                                        fs.renameSync(finalPath, backupPath);
                                    }
                                    fs.renameSync(tempPath, finalPath);
                                    // Successfully swapped, remove backup
                                    try { if (fs.existsSync(backupPath)) fs.unlinkSync(backupPath); } catch (eOld) {}
                                    resolve({ ok: true, filePath: finalPath, model: modelMeta, sha256: calculatedSha256 });
                                } catch (eSwap) {
                                    // If swap failed, attempt restore from backup
                                    try {
                                        if (!fs.existsSync(finalPath) && fs.existsSync(backupPath)) {
                                            fs.renameSync(backupPath, finalPath);
                                        }
                                    } catch (eRest) {}
                                    cleanupTemp();
                                    reject(new Error("Gagal menyimpan model secara atomik: " + eSwap.message));
                                }
                            });
                        });

                        res.pipe(fileStream);
                    });

                    activeReq.on("error", function (err) {
                        if (aborted) { return; }
                        if (timeoutTimer) { clearTimeout(timeoutTimer); }
                        cleanupTemp();
                        reject(new Error("Koneksi unduhan gagal: " + err.message));
                    });
                } catch (eReq) {
                    if (timeoutTimer) { clearTimeout(timeoutTimer); }
                    cleanupTemp();
                    reject(eReq);
                }
            }

            fetchUrl(modelMeta.url, 6);
        });
    }

    /**
     * Parse binary RIFF/WAVE header & chunks to verify:
     * - RIFF & WAVE magic bytes
     * - fmt chunk: audioFormat === 1 (PCM), channels === 1, sampleRate === 16000, bitsPerSample === 16
     * - data chunk: dataSize > 0 and durationSec > 0
     */
    function parseWavHeaderSync(wavPath) {
        const req = getNodeRequire();
        const fs = req("fs");
        if (!fs.existsSync(wavPath)) {
            return { ok: false, reason: "Output WAV file does not exist." };
        }
        const stat = fs.statSync(wavPath);
        if (!stat || stat.size <= 44) {
            return { ok: false, reason: "WAV file size (" + (stat ? stat.size : 0) + " bytes) is not greater than a 44-byte empty header." };
        }

        const readLen = Math.min(stat.size, 65536);
        const fd = fs.openSync(wavPath, "r");
        const buf = Buffer.alloc(readLen);
        try {
            fs.readSync(fd, buf, 0, readLen, 0);
        } finally {
            fs.closeSync(fd);
        }

        if (buf.toString("ascii", 0, 4) !== "RIFF" || buf.toString("ascii", 8, 12) !== "WAVE") {
            return { ok: false, reason: "Missing RIFF/WAVE magic header." };
        }

        let offset = 12;
        let fmtFound = false;
        let audioFormat = 0;
        let channels = 0;
        let sampleRate = 0;
        let byteRate = 0;
        let bitsPerSample = 0;
        let dataFound = false;
        let dataSize = 0;

        while (offset + 8 <= buf.length) {
            const chunkId = buf.toString("ascii", offset, offset + 4);
            const chunkSize = buf.readUInt32LE(offset + 4);
            const payloadStart = offset + 8;

            if (chunkId === "fmt ") {
                if (payloadStart + 16 > buf.length) {
                    return { ok: false, reason: "Truncated fmt chunk in WAV header." };
                }
                fmtFound = true;
                audioFormat = buf.readUInt16LE(payloadStart);
                channels = buf.readUInt16LE(payloadStart + 2);
                sampleRate = buf.readUInt32LE(payloadStart + 4);
                byteRate = buf.readUInt32LE(payloadStart + 8);
                bitsPerSample = buf.readUInt16LE(payloadStart + 14);
            } else if (chunkId === "data") {
                dataFound = true;
                // Handle streaming WAVs where chunkSize might be 0xFFFFFFFF by falling back to remaining file bytes
                const remainingBytes = Math.max(0, stat.size - payloadStart);
                dataSize = (chunkSize > 0 && chunkSize <= remainingBytes) ? chunkSize : remainingBytes;
                break;
            }

            const paddedSize = chunkSize + (chunkSize % 2);
            if (paddedSize < 0 || payloadStart + paddedSize <= offset) {
                break;
            }
            offset = payloadStart + paddedSize;
        }

        if (!fmtFound) {
            return { ok: false, reason: "WAV fmt chunk not found." };
        }
        if (audioFormat !== 1) {
            return { ok: false, reason: "WAV audioFormat is " + audioFormat + " (expected 1 for uncompressed PCM)." };
        }
        if (channels !== 1) {
            return { ok: false, reason: "WAV channel count is " + channels + " (expected 1 mono)." };
        }
        if (sampleRate !== 16000) {
            return { ok: false, reason: "WAV sampleRate is " + sampleRate + " Hz (expected 16000 Hz)." };
        }
        if (bitsPerSample !== 16) {
            return { ok: false, reason: "WAV bitsPerSample is " + bitsPerSample + " (expected 16-bit PCM)." };
        }
        if (!dataFound || dataSize <= 0) {
            return { ok: false, reason: "WAV data chunk is missing or contains 0 audio bytes." };
        }

        const bytesPerSecond = sampleRate * channels * (bitsPerSample / 8);
        const durationSec = bytesPerSecond > 0 ? (dataSize / bytesPerSecond) : 0;
        if (durationSec <= 0) {
            return { ok: false, reason: "WAV calculated audio duration is 0 seconds." };
        }

        return {
            ok: true,
            fileSize: stat.size,
            audioFormat: audioFormat,
            codecName: "pcm_s16le",
            channels: channels,
            sampleRate: sampleRate,
            bitsPerSample: bitsPerSample,
            byteRate: byteRate,
            dataSize: dataSize,
            durationSec: Math.round(durationSec * 1000) / 1000
        };
    }

    /**
     * Probe media streams and codecs using ffprobe (when available) or binary inspection.
     * Detects audio streams, video streams, codecs, sample rate, channels, and duration.
     */
    function probeMediaStreams(inputPath, opts) {
        opts = opts || {};
        const req = getNodeRequire();
        if (!req) {
            return Promise.reject(new Error("Node.js runtime unavailable."));
        }
        const fs = req("fs");
        const path = req("path");
        const cp = req("child_process");

        if (!inputPath || !fs.existsSync(inputPath)) {
            return Promise.reject(createPipelineError("UNSUPPORTED_OR_CORRUPTED_MEDIA", null, {
                stage: "probe",
                inputPath: inputPath,
                reason: "Input file does not exist."
            }));
        }

        const st = fs.statSync(inputPath);
        if (!st || st.size === 0) {
            return Promise.reject(createPipelineError("UNSUPPORTED_OR_CORRUPTED_MEDIA", null, {
                stage: "probe",
                inputPath: inputPath,
                fileSize: 0,
                reason: "Input media file is 0 bytes."
            }));
        }

        const ffBin = resolveFFmpegBinaries(opts.extRoot, opts);
        if (!ffBin.ffprobePath) {
            // If ffprobe is unavailable, check if it's already a valid WAV header
            const wavCheck = parseWavHeaderSync(inputPath);
            if (wavCheck.ok) {
                return Promise.resolve({
                    ok: true,
                    hasAudio: true,
                    hasVideo: false,
                    audioStreams: [{
                        codec_name: "pcm_s16le",
                        sample_rate: String(wavCheck.sampleRate),
                        channels: wavCheck.channels,
                        bits_per_sample: wavCheck.bitsPerSample,
                        duration: String(wavCheck.durationSec)
                    }],
                    videoStreams: [],
                    durationSec: wavCheck.durationSec
                });
            }
            return Promise.resolve({
                ok: true,
                probedBy: "fallback-unprobed",
                hasAudio: true,
                hasVideo: false,
                audioStreams: [],
                videoStreams: [],
                durationSec: 0
            });
        }

        if (opts.cancelToken && opts.cancelToken.isCancelled) {
            return Promise.reject(createPipelineError("CANCELLED", "Operasi ekstraksi audio dibatalkan.", { stage: "ffprobe-pre" }));
        }

        return new Promise(function (resolve, reject) {
            let cancelled = false;
            let unregisterCancel = null;
            const args = [
                "-v", "error",
                "-show_format",
                "-show_streams",
                "-of", "json",
                inputPath
            ];
            const proc = cp.spawn(ffBin.ffprobePath, args, {
                cwd: ffBin.binDir,
                windowsHide: true,
                shell: false
            });

            if (opts.cancelToken && typeof opts.cancelToken.register === "function") {
                unregisterCancel = opts.cancelToken.register(function () {
                    cancelled = true;
                    try { proc.kill("SIGKILL"); } catch (e) {}
                    reject(createPipelineError("CANCELLED", "Operasi ekstraksi audio dibatalkan.", { stage: "ffprobe" }));
                });
            } else if (typeof opts.onCancelRegister === "function") {
                opts.onCancelRegister(function () {
                    cancelled = true;
                    try { proc.kill("SIGKILL"); } catch (e) {}
                    reject(createPipelineError("CANCELLED", "Operasi ekstraksi audio dibatalkan.", { stage: "ffprobe" }));
                });
            }

            let stdout = "";
            let stderr = "";
            proc.stdout.on("data", function (d) { stdout += String(d); });
            proc.stderr.on("data", function (d) { stderr += String(d); });

            proc.on("error", function (err) {
                if (unregisterCancel) unregisterCancel();
                if (cancelled) return;
                reject(createPipelineError("MEDIA_CONVERSION_FAILED", null, {
                    stage: "ffprobe-spawn",
                    inputPath: inputPath,
                    stderr: err.message
                }));
            });

            proc.on("close", function (code) {
                if (unregisterCancel) unregisterCancel();
                if (cancelled) return;
                if (code !== 0) {
                    reject(createPipelineError("UNSUPPORTED_OR_CORRUPTED_MEDIA", null, {
                        stage: "ffprobe",
                        exitCode: code,
                        inputPath: inputPath,
                        stderr: stderr || stdout
                    }));
                    return;
                }
                try {
                    const parsed = JSON.parse(stdout || "{}");
                    const streams = Array.isArray(parsed.streams) ? parsed.streams : [];
                    const audioStreams = streams.filter(function (s) { return s && s.codec_type === "audio"; });
                    const videoStreams = streams.filter(function (s) { return s && s.codec_type === "video"; });
                    const fmtDur = parsed.format && parsed.format.duration ? parseFloat(parsed.format.duration) : 0;
                    const streamDur = (audioStreams[0] && audioStreams[0].duration) ? parseFloat(audioStreams[0].duration) : 0;
                    const dur = fmtDur || streamDur || 0;

                    if (streams.length === 0) {
                        reject(createPipelineError("UNSUPPORTED_OR_CORRUPTED_MEDIA", null, {
                            stage: "ffprobe-streams",
                            inputPath: inputPath,
                            stderr: stderr || "No media streams found in container."
                        }));
                        return;
                    }

                    if (audioStreams.length === 0) {
                        reject(createPipelineError("NO_AUDIO_STREAM", null, {
                            stage: "ffprobe-audio-check",
                            inputPath: inputPath,
                            videoStreamsCount: videoStreams.length,
                            reason: "Container has " + videoStreams.length + " video stream(s) and 0 audio streams."
                        }));
                        return;
                    }

                    resolve({
                        ok: true,
                        probedBy: "ffprobe",
                        hasAudio: true,
                        hasVideo: videoStreams.length > 0,
                        audioStreams: audioStreams,
                        videoStreams: videoStreams,
                        formatName: (parsed.format && parsed.format.format_name) || "",
                        durationSec: dur
                    });
                } catch (eJson) {
                    reject(createPipelineError("UNSUPPORTED_OR_CORRUPTED_MEDIA", null, {
                        stage: "ffprobe-parse",
                        inputPath: inputPath,
                        stderr: eJson.message
                    }));
                }
            });
        });
    }

    /**
     * Validate converted WAV output file using both binary RIFF/WAVE header inspection
     * and FFprobe stream verification (when available).
     */
    async function validateConvertedWav(wavPath, opts) {
        opts = opts || {};
        const headerCheck = parseWavHeaderSync(wavPath);
        if (!headerCheck.ok) {
            throw createPipelineError("INVALID_OUTPUT_WAV_FORMAT", null, {
                stage: "wav-header-validation",
                outputWavPath: wavPath,
                reason: headerCheck.reason
            });
        }

        const ffBin = resolveFFmpegBinaries(opts.extRoot, opts);
        if (ffBin.ffprobePath) {
            const probeRes = await probeMediaStreams(wavPath, opts);
            const a0 = probeRes.audioStreams && probeRes.audioStreams[0];
            if (!a0) {
                throw createPipelineError("INVALID_OUTPUT_WAV_FORMAT", null, {
                    stage: "wav-ffprobe-validation",
                    outputWavPath: wavPath,
                    reason: "FFprobe found no audio stream in converted WAV."
                });
            }
            const codec = String(a0.codec_name || "").toLowerCase();
            const sr = parseInt(a0.sample_rate || "0", 10);
            const ch = parseInt(a0.channels || "0", 10);
            const dur = Math.max(headerCheck.durationSec, Number(probeRes.durationSec) || 0);

            if (codec !== "pcm_s16le" || sr !== 16000 || ch !== 1 || dur <= 0) {
                throw createPipelineError("INVALID_OUTPUT_WAV_FORMAT", null, {
                    stage: "wav-ffprobe-validation",
                    outputWavPath: wavPath,
                    codec: codec,
                    sampleRate: sr,
                    channels: ch,
                    durationSec: dur,
                    reason: "FFprobe stream mismatch (expected pcm_s16le, 16000 Hz, 1 channel, duration > 0)."
                });
            }
        }

        return headerCheck;
    }

    /**
     * Check if the directory for outputWavPath exists and is writable.
     */
    function verifyWritableOutputDirectory(outputWavPath) {
        const req = getNodeRequire();
        const fs = req("fs");
        const path = req("path");
        const outDir = path.dirname(outputWavPath);

        try {
            if (!fs.existsSync(outDir)) {
                fs.mkdirSync(outDir, { recursive: true });
            }
            const probeFile = path.join(outDir, ".santype_write_check_" + Date.now() + "_" + Math.floor(Math.random() * 10000) + ".tmp");
            fs.writeFileSync(probeFile, Buffer.from([0x00]));
            fs.unlinkSync(probeFile);
        } catch (err) {
            throw createPipelineError("CANNOT_WRITE_TEMP_WAV", null, {
                stage: "check-output-dir-writable",
                outputWavPath: outputWavPath,
                stderr: err.message
            });
        }
    }

    /**
     * Fallback WinRT MediaTranscoder execution via convert-media-to-wav.ps1.
     * Invoked ONLY when FFmpeg binary is unavailable and fallback is permitted.
     */
    function runWinRtFallbackConverter(inputPath, outputWavPath, offsetSec, durationSec, binDir, primaryErrorDiag) {
        const req = getNodeRequire();
        const cp = req("child_process");
        const path = req("path");
        const psScript = path.join(binDir, "convert-media-to-wav.ps1");

        return new Promise(function (resolve, reject) {
            const args = [
                "-NoProfile",
                "-ExecutionPolicy", "Bypass",
                "-File", psScript,
                "-InputPath", inputPath,
                "-OutputWavPath", outputWavPath,
                "-OffsetSec", String(Number(offsetSec) || 0),
                "-DurationSec", String(Number(durationSec) || 0)
            ];
            const proc = cp.spawn("powershell.exe", args, {
                windowsHide: true,
                shell: false
            });

            let stdout = "";
            let stderr = "";
            proc.stdout.on("data", function (d) { stdout += String(d); });
            proc.stderr.on("data", function (d) { stderr += String(d); });

            proc.on("error", function (err) {
                reject(createPipelineError(
                    primaryErrorDiag && primaryErrorDiag.errorCode === "FFMPEG_MISSING" ? "FFMPEG_MISSING" : "MEDIA_CONVERSION_FAILED",
                    null,
                    Object.assign({}, primaryErrorDiag || {}, {
                        stage: "winrt-fallback-spawn",
                        fallbackError: err.message
                    })
                ));
            });

            proc.on("close", function (code) {
                if (code !== 0) {
                    const combinedErrCode = (primaryErrorDiag && primaryErrorDiag.errorCode === "FFMPEG_MISSING")
                        ? "FFMPEG_MISSING"
                        : "MEDIA_CONVERSION_FAILED";
                    reject(createPipelineError(combinedErrCode, null, Object.assign({}, primaryErrorDiag || {}, {
                        stage: "winrt-fallback",
                        fallbackExitCode: code,
                        fallbackError: (stderr || stdout || ("PowerShell exited with code " + code)).trim()
                    })));
                    return;
                }
                resolve({ ok: true, method: "winrt", outputWavPath: outputWavPath });
            });
        });
    }

    /**
     * Unified CancellationToken helper for pipeline stages
     */
    function createCancellationToken() {
        let isCancelled = false;
        let cancelReason = "Operasi dibatalkan oleh pengguna.";
        const listeners = new Set();
        return {
            get isCancelled() { return isCancelled; },
            cancel: function (reason) {
                if (isCancelled) return;
                isCancelled = true;
                if (reason) cancelReason = reason;
                listeners.forEach(function (fn) {
                    try { fn(cancelReason); } catch (e) {}
                });
                listeners.clear();
            },
            register: function (fn) {
                if (typeof fn !== "function") return function () {};
                if (isCancelled) {
                    try { fn(cancelReason); } catch (e) {}
                    return function () {};
                }
                listeners.add(fn);
                return function () { listeners.delete(fn); };
            },
            throwIfCancelled: function (stage) {
                if (isCancelled) {
                    throw createPipelineError("CANCELLED", cancelReason, { stage: stage || "pipeline" });
                }
            }
        };
    }

    const MAX_AUDIO_CACHE_SIZE_BYTES = 50 * 1024 * 1024; // 50 MB limit (optimized from 500 MB)
    const MAX_AUDIO_CACHE_AGE_MS = 24 * 60 * 60 * 1000; // 24 hours TTL (optimized from 7 days)
    const activeAudioExtractions = new Map(); // cacheKey -> in-flight extraction Promise
    const activeTranscriptCache = new Map(); // transcriptKey -> cached transcription payload

    /**
     * Format byte count into human-readable string (KB / MB / GB)
     */
    function formatBytes(bytes) {
        if (!bytes || bytes <= 0) return "0 KB";
        if (bytes < 1024 * 1024) {
            return (bytes / 1024).toFixed(1) + " KB";
        }
        return (bytes / (1024 * 1024)).toFixed(1) + " MB";
    }

    /**
     * Sweep stale orphaned santype temporary files across os.tmpdir()
     */
    function autoSweepStaleTempFiles(maxAgeMs) {
        maxAgeMs = (maxAgeMs !== undefined) ? maxAgeMs : (30 * 60 * 1000); // 30 minutes default
        const req = getNodeRequire();
        if (!req) return 0;
        const fs = req("fs");
        const path = req("path");
        const os = req("os");

        const now = Date.now();
        const osTmp = os.tmpdir();
        let sweptCount = 0;
        try {
            if (fs.existsSync(osTmp)) {
                const entries = fs.readdirSync(osTmp);
                for (let i = 0; i < entries.length; i++) {
                    const name = entries[i];
                    const isStaleTarget = (
                        name.startsWith("santype_whisper_") ||
                        name.startsWith("santype_multi_") ||
                        name.startsWith("santype_ae_workarea_") ||
                        name.startsWith("santype_ppro_") ||
                        (name.includes(".tmp.wav") && name.length > 20)
                    );
                    if (isStaleTarget) {
                        try {
                            const fp = path.join(osTmp, name);
                            const st = fs.statSync(fp);
                            if (now - st.mtimeMs > maxAgeMs) {
                                fs.unlinkSync(fp);
                                sweptCount++;
                            }
                        } catch (e) {}
                    }
                }
            }
        } catch (eTmp) {}
        return sweptCount;
    }

    /**
     * Get aggregate statistics on disk storage consumed by audio cache & temp files
     */
    function getAudioCacheStorageStats(customCacheDir) {
        const req = getNodeRequire();
        if (!req) return { fileCount: 0, totalBytes: 0, formattedSize: "0 KB", files: [] };
        const fs = req("fs");
        const path = req("path");
        const os = req("os");

        const cacheDir = customCacheDir || path.join(os.tmpdir(), "santype_audio_cache");
        const osTmp = os.tmpdir();
        let totalBytes = 0;
        let fileCount = 0;
        const fileList = [];

        // 1. Scan santype_audio_cache directory
        try {
            if (fs.existsSync(cacheDir)) {
                const entries = fs.readdirSync(cacheDir);
                for (let i = 0; i < entries.length; i++) {
                    const name = entries[i];
                    if ((name.startsWith("cache_") || name.startsWith("tmp_")) && name.endsWith(".wav")) {
                        try {
                            const fp = path.join(cacheDir, name);
                            const st = fs.statSync(fp);
                            totalBytes += st.size;
                            fileCount++;
                            fileList.push({ path: fp, name: name, size: st.size, mtimeMs: st.mtimeMs, location: "cache" });
                        } catch (e) {}
                    }
                }
            }
        } catch (eCache) {}

        // 2. Scan os.tmpdir() for lingering santype temp audio/render files
        try {
            if (fs.existsSync(osTmp)) {
                const tmpEntries = fs.readdirSync(osTmp);
                for (let j = 0; j < tmpEntries.length; j++) {
                    const tName = tmpEntries[j];
                    const isSantypeTmp = (
                        tName.startsWith("santype_whisper_") ||
                        tName.startsWith("santype_multi_") ||
                        tName.startsWith("santype_ae_workarea_") ||
                        tName.startsWith("santype_ppro_") ||
                        (tName.includes(".tmp.wav") && tName.length > 20)
                    );
                    if (isSantypeTmp) {
                        try {
                            const tfp = path.join(osTmp, tName);
                            const tst = fs.statSync(tfp);
                            totalBytes += tst.size;
                            fileCount++;
                            fileList.push({ path: tfp, name: tName, size: tst.size, mtimeMs: tst.mtimeMs, location: "os_temp" });
                        } catch (e) {}
                    }
                }
            }
        } catch (eTmp) {}

        return {
            cacheDir: cacheDir,
            fileCount: fileCount,
            totalBytes: totalBytes,
            formattedSize: formatBytes(totalBytes),
            files: fileList
        };
    }

    /**
     * Purge all cached audio WAV files and orphaned temp files immediately
     */
    function purgeAudioCacheAndTempFiles(options) {
        options = options || {};
        const req = getNodeRequire();
        if (!req) return { ok: false, deletedCount: 0, freedBytes: 0, formattedFreed: "0 KB" };
        const fs = req("fs");
        const path = req("path");
        const os = req("os");

        const cacheDir = options.cacheDir || path.join(os.tmpdir(), "santype_audio_cache");
        const osTmp = os.tmpdir();
        let freedBytes = 0;
        let deletedCount = 0;

        // 1. Purge all files in santype_audio_cache
        try {
            if (fs.existsSync(cacheDir)) {
                const entries = fs.readdirSync(cacheDir);
                for (let i = 0; i < entries.length; i++) {
                    const name = entries[i];
                    if ((name.startsWith("cache_") || name.startsWith("tmp_")) && name.endsWith(".wav")) {
                        const fp = path.join(cacheDir, name);
                        try {
                            const st = fs.statSync(fp);
                            fs.unlinkSync(fp);
                            freedBytes += st.size;
                            deletedCount++;
                        } catch (eUnl) {}
                    }
                }
            }
        } catch (eCache) {}

        // 2. Purge orphaned santype temp files in os.tmpdir()
        try {
            if (fs.existsSync(osTmp)) {
                const tmpEntries = fs.readdirSync(osTmp);
                for (let j = 0; j < tmpEntries.length; j++) {
                    const tName = tmpEntries[j];
                    const isSantypeTmp = (
                        tName.startsWith("santype_whisper_") ||
                        tName.startsWith("santype_multi_") ||
                        tName.startsWith("santype_ae_workarea_") ||
                        tName.startsWith("santype_ppro_") ||
                        (tName.includes(".tmp.wav") && tName.length > 20)
                    );
                    if (isSantypeTmp) {
                        const tfp = path.join(osTmp, tName);
                        try {
                            const tst = fs.statSync(tfp);
                            fs.unlinkSync(tfp);
                            freedBytes += tst.size;
                            deletedCount++;
                        } catch (eUnlTmp) {}
                    }
                }
            }
        } catch (eTmp) {}

        return {
            ok: true,
            deletedCount: deletedCount,
            freedBytes: freedBytes,
            formattedFreed: formatBytes(freedBytes)
        };
    }

    /**
     * Clean up expired or over-budget cached audio WAV files (LRU + TTL eviction)
     */
    function cleanAudioCache(cacheDir, maxSizeBytes, maxAgeMs) {
        const req = getNodeRequire();
        if (!req) return;
        const fs = req("fs");
        const path = req("path");
        maxSizeBytes = maxSizeBytes || MAX_AUDIO_CACHE_SIZE_BYTES;
        maxAgeMs = maxAgeMs || MAX_AUDIO_CACHE_AGE_MS;

        try {
            if (!fs.existsSync(cacheDir)) return;
            const entries = fs.readdirSync(cacheDir);
            const now = Date.now();
            const files = [];

            for (let i = 0; i < entries.length; i++) {
                const name = entries[i];
                const filePath = path.join(cacheDir, name);
                if (name.startsWith("tmp_") && name.endsWith(".wav")) {
                    try {
                        const stTmp = fs.statSync(filePath);
                        if (now - stTmp.mtimeMs > 3600000) { fs.unlinkSync(filePath); }
                    } catch (e) {}
                    continue;
                }
                if (!name.startsWith("cache_") || !name.endsWith(".wav")) {
                    continue;
                }
                try {
                    const stat = fs.statSync(filePath);
                    if (now - stat.mtimeMs > maxAgeMs) {
                        fs.unlinkSync(filePath);
                        continue;
                    }
                    files.push({ path: filePath, size: stat.size, mtimeMs: stat.mtimeMs });
                } catch (eStat) {}
            }

            let totalBytes = files.reduce(function (sum, f) { return sum + f.size; }, 0);
            if (totalBytes > maxSizeBytes) {
                files.sort(function (a, b) { return a.mtimeMs - b.mtimeMs; });
                const targetBytes = Math.floor(maxSizeBytes * 0.8);
                for (let j = 0; j < files.length && totalBytes > targetBytes; j++) {
                    try {
                        fs.unlinkSync(files[j].path);
                        totalBytes -= files[j].size;
                    } catch (eDel) {}
                }
            }

            // Also sweep any stale orphaned temp files in os.tmpdir()
            try { autoSweepStaleTempFiles(3600000); } catch (eSwp) {}
        } catch (eClean) {}
    }

    /**
     * Primary FFmpeg-based audio extraction pipeline with stream probing,
     * secure child_process.spawn execution, cancellation, fallback control,
     * and strict 16kHz mono 16-bit PCM WAV output verification.
     */
    async function extractAudioToWav(inputPath, outputWavPath, opts) {
        opts = opts || {};
        const req = getNodeRequire();
        if (!req) {
            throw new Error("Node.js runtime tidak aktif. Jalankan di dalam Adobe After Effects CEP.");
        }
        const fs = req("fs");
        const path = req("path");
        const cp = req("child_process");

        if (!inputPath || !fs.existsSync(inputPath)) {
            throw createPipelineError("UNSUPPORTED_OR_CORRUPTED_MEDIA", null, {
                stage: "input-check",
                inputPath: inputPath,
                reason: "Input media file not found."
            });
        }

        // 1. Verify target directory is writable before starting conversion
        verifyWritableOutputDirectory(outputWavPath);

        const offsetSec = Math.max(0, Number(opts.offsetSec) || 0);
        const durationSec = Math.max(0, Number(opts.durationSec) || 0);
        const resolvedIn = path.resolve(inputPath);
        const resolvedOut = path.resolve(outputWavPath);

        // Guard against self-overwrite
        if (resolvedIn === resolvedOut) {
            const selfInfo = parseWavHeaderSync(inputPath);
            if (selfInfo && selfInfo.ok && offsetSec === 0 && durationSec === 0) {
                return {
                    ok: true,
                    converter: "direct-wav-copy",
                    outputWavPath: outputWavPath,
                    wavInfo: selfInfo
                };
            }
            throw createPipelineError("MEDIA_CONVERSION_FAILED", "Input dan output audio path tidak boleh identik saat memerlukan konversi FFmpeg.");
        }

        // 1. Resolve FFmpeg binary first to validate dependencies (and respect forceMissingFFmpeg)
        const ffBin = resolveFFmpegBinaries(opts.extRoot, opts);

        // 2. If FFmpeg is missing, report FFMPEG_MISSING (or attempt WinRT fallback if enabled)
        if (!ffBin.ok || !ffBin.ffmpegPath) {
            const primaryDiag = {
                errorCode: "FFMPEG_MISSING",
                stage: "resolve-ffmpeg",
                inputPath: inputPath,
                outputWavPath: outputWavPath,
                ffmpegPath: ffBin.ffmpegPath,
                reason: ffBin.reason
            };
            if (opts.allowWinRtFallback === true && ffBin.binDir) {
                await runWinRtFallbackConverter(inputPath, outputWavPath, offsetSec, durationSec, ffBin.binDir, primaryDiag);
                const valCheck = await validateConvertedWav(outputWavPath, opts);
                return {
                    ok: true,
                    converter: "winrt-fallback",
                    outputWavPath: outputWavPath,
                    wavInfo: valCheck
                };
            }
            throw createPipelineError("FFMPEG_MISSING", null, primaryDiag);
        }

        // 3. Setup unified cancelToken
        const cancelToken = (opts.cancelToken && typeof opts.cancelToken.register === "function")
            ? opts.cancelToken
            : createCancellationToken();

        if (typeof opts.onCancelRegister === "function") {
            opts.onCancelRegister(function (reason) {
                cancelToken.cancel(reason);
            });
        }

        cancelToken.throwIfCancelled("extract-init");

        // 3A. Direct WAV pass-through: if input is already 16kHz mono 16-bit PCM WAV with 0 offset and 0 duration, copy directly!
        const ext = path.extname(inputPath).toLowerCase();
        if (offsetSec === 0 && durationSec === 0 && ext === ".wav") {
            const inputWavInfo = parseWavHeaderSync(inputPath);
            if (inputWavInfo && inputWavInfo.ok) {
                cancelToken.throwIfCancelled("direct-wav");
                if (resolvedIn !== resolvedOut) {
                    fs.copyFileSync(inputPath, outputWavPath);
                }
                return {
                    ok: true,
                    converter: "direct-wav-copy",
                    outputWavPath: outputWavPath,
                    wavInfo: inputWavInfo
                };
            }
        }

        // 3B. Audio Extraction Cache: check if an identical chunk was previously converted
        const osMod = req("os");
        const cacheDir = path.join(opts.cacheDir || osMod.tmpdir(), "santype_audio_cache");
        let cacheKey = null;
        let cachedFilePath = null;
        if (opts.noCache !== true) {
            try {
                const stat = fs.statSync(inputPath);
                const crypto = req("crypto");
                const hashRaw = [
                    resolvedIn,
                    offsetSec.toFixed(3),
                    durationSec.toFixed(3),
                    stat.mtimeMs,
                    stat.size,
                    opts.sampleRate || 16000,
                    opts.channels || 1,
                    opts.stretch !== undefined ? Number(opts.stretch).toFixed(3) : "1.000",
                    "ffmpeg"
                ].join("::");
                cacheKey = crypto.createHash("sha1").update(hashRaw).digest("hex");
                cachedFilePath = path.join(cacheDir, "cache_" + cacheKey + ".wav");

                if (fs.existsSync(cachedFilePath)) {
                    const cachedWavInfo = parseWavHeaderSync(cachedFilePath);
                    if (cachedWavInfo && cachedWavInfo.ok && cachedWavInfo.durationSec > 0) {
                        cancelToken.throwIfCancelled("cache-hit");
                        if (path.resolve(cachedFilePath) !== resolvedOut) {
                            fs.copyFileSync(cachedFilePath, outputWavPath);
                        }
                        return {
                            ok: true,
                            converter: "ffmpeg",
                            cacheHit: true,
                            outputWavPath: outputWavPath,
                            wavInfo: cachedWavInfo,
                            cacheKey: cacheKey
                        };
                    } else {
                        // Evict corrupted/truncated cache file
                        try { fs.unlinkSync(cachedFilePath); } catch (eUnl) {}
                    }
                }
            } catch (eCacheCheck) {
                if (eCacheCheck && eCacheCheck.code === "CANCELLED") throw eCacheCheck;
            }
        }

        // 3C. In-flight deduplication: if identical extraction is already running, await it
        if (cacheKey && activeAudioExtractions.has(cacheKey)) {
            const inFlight = activeAudioExtractions.get(cacheKey);
            let callerCancelled = false;
            const unreg = cancelToken.register(function () {
                callerCancelled = true;
                if (inFlight.removeCaller) inFlight.removeCaller();
            });
            if (inFlight.addCaller) inFlight.addCaller();

            try {
                await inFlight.promise;
                if (callerCancelled || cancelToken.isCancelled) {
                    throw createPipelineError("CANCELLED", "Operasi ekstraksi audio dibatalkan.", { stage: "in-flight" });
                }
                if (fs.existsSync(cachedFilePath)) {
                    const cachedWavInfo = parseWavHeaderSync(cachedFilePath);
                    if (cachedWavInfo && cachedWavInfo.ok && cachedWavInfo.durationSec > 0) {
                        if (path.resolve(cachedFilePath) !== resolvedOut) {
                            fs.copyFileSync(cachedFilePath, outputWavPath);
                        }
                        return {
                            ok: true,
                            converter: "ffmpeg",
                            cacheHit: true,
                            outputWavPath: outputWavPath,
                            wavInfo: cachedWavInfo,
                            cacheKey: cacheKey
                        };
                    }
                }
            } catch (eInFlight) {
                if (callerCancelled || cancelToken.isCancelled || (eInFlight && eInFlight.code === "CANCELLED")) {
                    throw eInFlight;
                }
            } finally {
                unreg();
            }
        }

        // 4. Primary Extraction Worker covering probe, spawn, validation, and cache commit
        let activeProcess = null;
        let callerCount = 1;
        const addCaller = function () { callerCount++; };
        const removeCaller = function () {
            callerCount--;
            if (callerCount <= 0 && activeProcess) {
                try { activeProcess.kill("SIGKILL"); } catch (e) {}
            }
        };

        const doExtraction = async function () {
            cancelToken.throwIfCancelled("pre-probe");
            const probeInfo = await probeMediaStreams(inputPath, {
                extRoot: opts.extRoot,
                cancelToken: cancelToken
            });
            cancelToken.throwIfCancelled("post-probe");

            // Build secure child_process.spawn argument array (shell: false)
            const args = [
                "-y",
                "-nostdin",
                "-hide_banner",
                "-loglevel", "error"
            ];
            if (offsetSec > 0) {
                args.push("-ss", String(offsetSec));
            }
            args.push("-i", inputPath);
            if (durationSec > 0) {
                args.push("-t", String(durationSec));
            }
            args.push(
                "-map", "0:a:0",
                "-vn",
                "-ac", "1",
                "-ar", "16000",
                "-c:a", "pcm_s16le",
                "-f", "wav",
                outputWavPath
            );

            await new Promise(function (resolve, reject) {
                cancelToken.throwIfCancelled("pre-spawn");
                const proc = cp.spawn(ffBin.ffmpegPath, args, {
                    cwd: ffBin.binDir,
                    windowsHide: true,
                    shell: false
                });
                activeProcess = proc;

                const unregProc = cancelToken.register(function () {
                    try { proc.kill("SIGKILL"); } catch (eK) {}
                    try {
                        if (fs.existsSync(outputWavPath)) {
                            fs.unlinkSync(outputWavPath);
                        }
                    } catch (eU) {}
                    reject(createPipelineError("CANCELLED", "Operasi ekstraksi audio dibatalkan.", {
                        stage: "ffmpeg-conversion",
                        inputPath: inputPath
                    }));
                });

                let stdoutBuf = "";
                let stderrBuf = "";
                proc.stdout.on("data", function (chunk) { stdoutBuf += String(chunk); });
                proc.stderr.on("data", function (chunk) { stderrBuf += String(chunk); });

                proc.on("error", function (err) {
                    unregProc();
                    activeProcess = null;
                    if (cancelToken.isCancelled) { return; }
                    reject(createPipelineError("MEDIA_CONVERSION_FAILED", null, {
                        stage: "ffmpeg-spawn",
                        ffmpegPath: ffBin.ffmpegPath,
                        inputPath: inputPath,
                        outputWavPath: outputWavPath,
                        stderr: err.message
                    }));
                });

                proc.on("close", function (code) {
                    unregProc();
                    activeProcess = null;
                    if (cancelToken.isCancelled) { return; }
                    if (code !== 0) {
                        const errText = (stderrBuf || stdoutBuf || "").trim();
                        let errCode = "MEDIA_CONVERSION_FAILED";
                        if (/matches no streams|does not contain any stream/i.test(errText)) {
                            errCode = "NO_AUDIO_STREAM";
                        } else if (/Invalid data found|moov atom not found|EBML header parsing failed|Header missing/i.test(errText)) {
                            errCode = "UNSUPPORTED_OR_CORRUPTED_MEDIA";
                        } else if (/Permission denied|Read-only file system|No space left/i.test(errText)) {
                            errCode = "CANNOT_WRITE_TEMP_WAV";
                        }
                        reject(createPipelineError(errCode, null, {
                            stage: "ffmpeg-convert",
                            exitCode: code,
                            ffmpegPath: ffBin.ffmpegPath,
                            args: args.map(sanitizePathForDiag),
                            inputPath: inputPath,
                            outputWavPath: outputWavPath,
                            stderr: errText
                        }));
                        return;
                    }
                    resolve();
                });
            });

            cancelToken.throwIfCancelled("post-spawn");

            // 5. Strictly validate the output WAV file before returning
            const wavValidation = await validateConvertedWav(outputWavPath, opts);
            cancelToken.throwIfCancelled("post-validate");

            // 6. Save to audio extraction cache atomically for future instant reuse
            if (cachedFilePath && opts.noCache !== true && wavValidation && wavValidation.ok) {
                try {
                    if (!fs.existsSync(cacheDir)) {
                        fs.mkdirSync(cacheDir, { recursive: true });
                    }
                    const tmpCachePath = path.join(cacheDir, "tmp_" + cacheKey + "_" + Date.now() + ".wav");
                    fs.copyFileSync(outputWavPath, tmpCachePath);
                    const tmpInfo = parseWavHeaderSync(tmpCachePath);
                    if (tmpInfo && tmpInfo.ok && tmpInfo.durationSec > 0) {
                        try { if (fs.existsSync(cachedFilePath)) fs.unlinkSync(cachedFilePath); } catch (eU) {}
                        fs.renameSync(tmpCachePath, cachedFilePath);
                        cleanAudioCache(cacheDir, MAX_AUDIO_CACHE_SIZE_BYTES, MAX_AUDIO_CACHE_AGE_MS);
                    } else {
                        try { fs.unlinkSync(tmpCachePath); } catch (eU2) {}
                    }
                } catch (eSaveCache) {}
            }

            return {
                ok: true,
                converter: "ffmpeg",
                outputWavPath: outputWavPath,
                wavInfo: wavValidation,
                cacheKey: cacheKey
            };
        };

        const inFlightPromise = doExtraction();
        if (cacheKey) {
            activeAudioExtractions.set(cacheKey, {
                promise: inFlightPromise,
                addCaller: addCaller,
                removeCaller: removeCaller
            });
        }

        try {
            return await inFlightPromise;
        } finally {
            if (cacheKey) {
                activeAudioExtractions.delete(cacheKey);
            }
        }

        return {
            ok: true,
            converter: "ffmpeg",
            probeInfo: probeInfo,
            outputWavPath: outputWavPath,
            wavInfo: wavValidation
        };
    }

    /**
     * Mix multiple audio WAV files into a single synchronized 16kHz mono 16-bit PCM WAV.
     * Uses FFmpeg adelay filter to offset each track in time, and amix to merge them.
     */
    async function mixAudioWavFiles(wavItems, outputWavPath, opts) {
        opts = opts || {};
        const req = getNodeRequire();
        if (!req) {
            throw new Error("Node.js runtime tidak aktif. Jalankan di dalam Adobe After Effects CEP.");
        }
        const fs = req("fs");
        const path = req("path");
        const cp = req("child_process");

        const cancelToken = (opts.cancelToken && typeof opts.cancelToken.register === "function")
            ? opts.cancelToken
            : createCancellationToken();
        if (typeof opts.onCancelRegister === "function") {
            opts.onCancelRegister(function () {
                cancelToken.cancel("Operasi mix audio dibatalkan oleh pengguna.");
            });
        }
        cancelToken.throwIfCancelled("audio-mixing", "mix-init");

        if (!Array.isArray(wavItems) || wavItems.length === 0) {
            throw createPipelineError("MEDIA_CONVERSION_FAILED", "Tidak ada file audio untuk di-mix.", {
                stage: "mix-inputs-check"
            });
        }

        verifyWritableOutputDirectory(outputWavPath);

        const ffBin = resolveFFmpegBinaries(opts.extRoot, opts);
        if (!ffBin.ok || !ffBin.ffmpegPath) {
            throw createPipelineError("FFMPEG_MISSING", null, {
                stage: "mix-resolve-ffmpeg",
                ffmpegPath: ffBin.ffmpegPath,
                reason: ffBin.reason
            });
        }

        if (wavItems.length === 1) {
            const item = wavItems[0];
            const delayMs = Math.max(0, Math.round(Number(item.delayMs || (Number(item.delaySec) * 1000)) || 0));
            if (delayMs === 0) {
                const checkInfo = parseWavHeaderSync(item.wavPath);
                if (checkInfo && checkInfo.ok) {
                    if (path.resolve(item.wavPath) !== path.resolve(outputWavPath)) {
                        fs.copyFileSync(item.wavPath, outputWavPath);
                    }
                    return {
                        ok: true,
                        converter: "direct-wav-copy",
                        outputWavPath: outputWavPath,
                        wavInfo: checkInfo
                    };
                }
            }
            const args = [
                "-y", "-nostdin", "-hide_banner", "-loglevel", "error",
                "-i", item.wavPath
            ];
            if (delayMs > 0) {
                args.push("-af", "adelay=" + delayMs + "|" + delayMs);
            }
            args.push("-vn", "-ac", "1", "-ar", "16000", "-c:a", "pcm_s16le", "-f", "wav", outputWavPath);

            await new Promise(function (resolve, reject) {
                let cancelled = false;
                const proc = cp.spawn(ffBin.ffmpegPath, args, { cwd: ffBin.binDir, windowsHide: true, shell: false });
                const unreg = cancelToken.register(function () {
                    cancelled = true;
                    try { proc.kill("SIGKILL"); } catch (e) {}
                    try { if (fs.existsSync(outputWavPath)) fs.unlinkSync(outputWavPath); } catch (e2) {}
                    reject(createPipelineError("CANCELLED", null, { stage: "single-adelay-spawn" }));
                });

                let stderrBuf = "";
                proc.stderr.on("data", function (d) { stderrBuf += String(d); });
                proc.on("error", function (err) {
                    unreg();
                    if (!cancelled) {
                        reject(err);
                    }
                });
                proc.on("close", function (code) {
                    unreg();
                    if (cancelled) return;
                    if (code !== 0) {
                        reject(createPipelineError("MEDIA_CONVERSION_FAILED", "Gagal memproses file audio tunggal.", {
                            stage: "single-adelay", exitCode: code, stderr: stderrBuf
                        }));
                    } else {
                        resolve();
                    }
                });
            });

            cancelToken.throwIfCancelled("audio-mixing", "single-adelay-validate");
            return await validateConvertedWav(outputWavPath, Object.assign({}, opts, { cancelToken: cancelToken }));
        }

        const args = ["-y", "-nostdin", "-hide_banner", "-loglevel", "error"];
        for (let i = 0; i < wavItems.length; i++) {
            args.push("-i", wavItems[i].wavPath);
        }

        const filterParts = [];
        const mixInputs = [];
        for (let i = 0; i < wavItems.length; i++) {
            const dMs = Math.max(0, Math.round(Number(wavItems[i].delayMs || (Number(wavItems[i].delaySec) * 1000)) || 0));
            if (dMs > 0) {
                filterParts.push("[" + i + ":a]adelay=" + dMs + "|" + dMs + "[a" + i + "]");
            } else {
                filterParts.push("[" + i + ":a]anull[a" + i + "]");
            }
            mixInputs.push("[a" + i + "]");
        }
        filterParts.push(mixInputs.join("") + "amix=inputs=" + wavItems.length + ":duration=longest:dropout_transition=0[outa]");

        args.push(
            "-filter_complex", filterParts.join(";"),
            "-map", "[outa]",
            "-vn",
            "-ac", "1",
            "-ar", "16000",
            "-c:a", "pcm_s16le",
            "-f", "wav",
            outputWavPath
        );

        await new Promise(function (resolve, reject) {
            let cancelled = false;
            const proc = cp.spawn(ffBin.ffmpegPath, args, { cwd: ffBin.binDir, windowsHide: true, shell: false });

            const unreg = cancelToken.register(function () {
                cancelled = true;
                try { proc.kill("SIGKILL"); } catch (e) {}
                try { if (fs.existsSync(outputWavPath)) fs.unlinkSync(outputWavPath); } catch (e2) {}
                reject(createPipelineError("CANCELLED", null, { stage: "mix-spawn" }));
            });

            let stderrBuf = "";
            proc.stderr.on("data", function (d) { stderrBuf += String(d); });
            proc.on("error", function (err) {
                unreg();
                if (!cancelled) {
                    reject(createPipelineError("MEDIA_CONVERSION_FAILED", "Gagal menjalankan proses mix audio FFmpeg.", {
                        stage: "mix-spawn", stderr: err.message
                    }));
                }
            });
            proc.on("close", function (code) {
                unreg();
                if (cancelled) return;
                if (code !== 0) {
                    reject(createPipelineError("MEDIA_CONVERSION_FAILED", "Gagal menggabungkan multi-layer audio dengan FFmpeg amix.", {
                        stage: "mix-close", exitCode: code, stderr: stderrBuf
                    }));
                } else {
                    resolve();
                }
            });
        });

        cancelToken.throwIfCancelled("audio-mixing", "post-amix-validate");
        return await validateConvertedWav(outputWavPath, Object.assign({}, opts, { cancelToken: cancelToken }));
    }

    /**
     * Unified formatter that formats cues, words, and SRT text from audio-local raw coords
     */
    function formatTranscriptOutput(rawPayload, timelineOffsetSec, wantWordTimestamps, isCacheHit, C) {
        const clonedCues = JSON.parse(JSON.stringify(rawPayload.rawCues || rawPayload.cues || []));
        const clonedWords = JSON.parse(JSON.stringify(rawPayload.rawWords || rawPayload.words || []));

        clonedCues.forEach(function (c, idx) {
            c.index = idx + 1;
            c.cueNum = idx + 1;
            if (!wantWordTimestamps) {
                c.words = [];
            }
            if (timelineOffsetSec > 0) {
                c.start = Math.round((Number(c.start || 0) + timelineOffsetSec) * 1000) / 1000;
                c.end = Math.round((Number(c.end || 0) + timelineOffsetSec) * 1000) / 1000;
                c.startMs = Math.round(c.start * 1000);
                c.endMs = Math.round(c.end * 1000);
                if (Array.isArray(c.words)) {
                    c.words.forEach(function (w) {
                        w.start = Math.round((Number(w.start || 0) + timelineOffsetSec) * 1000) / 1000;
                        w.end = Math.round((Number(w.end || 0) + timelineOffsetSec) * 1000) / 1000;
                        w.startMs = Math.round(w.start * 1000);
                        w.endMs = Math.round(w.end * 1000);
                    });
                }
            }
        });

        if (timelineOffsetSec > 0 && Array.isArray(clonedWords)) {
            clonedWords.forEach(function (w) {
                w.start = Math.round((Number(w.start || 0) + timelineOffsetSec) * 1000) / 1000;
                w.end = Math.round((Number(w.end || 0) + timelineOffsetSec) * 1000) / 1000;
                w.startMs = Math.round(w.start * 1000);
                w.endMs = Math.round(w.end * 1000);
            });
        }

        let srtOutput = "";
        if (C && typeof C.generateSRT === "function") {
            srtOutput = C.generateSRT(clonedCues);
        } else if (C && typeof C.formatSrtTime === "function") {
            srtOutput = clonedCues.map(function (c) {
                return c.index + "\n" + C.formatSrtTime(c.start) + " --> " + C.formatSrtTime(c.end) + "\n" + c.text;
            }).join("\n\n");
        } else {
            srtOutput = rawPayload.rawSrtText || rawPayload.srtText || "";
        }

        return {
            ok: true,
            converterUsed: rawPayload.converterUsed,
            wavInfo: rawPayload.wavInfo,
            modelUsed: rawPayload.modelUsed,
            detectedLanguage: rawPayload.detectedLanguage,
            detectedLanguageProb: rawPayload.detectedLanguageProb,
            cues: clonedCues,
            words: wantWordTimestamps ? clonedWords : [],
            srtText: srtOutput,
            cacheHit: !!isCacheHit
        };
    }

    /**
     * Adaptive CPU Core Governor for Whisper
     * Allocates (Available Cores - 2) threads so After Effects UI stays 100% responsive.
     */
    function getWhisperThreads(overrideThreads) {
        if (overrideThreads !== undefined && overrideThreads !== null && !isNaN(Number(overrideThreads))) {
            return Math.max(1, Math.min(16, Math.round(Number(overrideThreads))));
        }
        let availableCores = 4;
        try {
            const req = getNodeRequire();
            const os = req ? req("os") : (typeof require === "function" ? require("os") : null);
            if (os && os.cpus) {
                availableCores = (os.cpus() || []).length || 4;
            }
        } catch (eCores) {}
        return Math.max(1, Math.min(8, availableCores > 4 ? (availableCores - 2) : Math.max(1, availableCores - 1)));
    }

    async function transcribeLocalMedia(params) {
        params = params || {};
        const req = getNodeRequire();
        if (!req) {
            throw new Error("Node.js runtime tidak aktif. Jalankan di dalam Adobe After Effects CEP.");
        }
        const fs = req("fs");
        const path = req("path");
        const os = req("os");
        const cp = req("child_process");
        const C = global.TACore || (typeof require === "function" ? require("../host/animcore.js") : null);

        const cancelToken = (params.cancelToken && typeof params.cancelToken.register === "function")
            ? params.cancelToken
            : createCancellationToken();

        if (typeof params.onCancelRegister === "function") {
            params.onCancelRegister(function (reason) {
                cancelToken.cancel(reason);
            });
        }

        cancelToken.throwIfCancelled("transcribe-init");

        const binInfo = resolveWhisperBinary(params.extRoot);
        if (!binInfo.ok) {
            throw createPipelineError("WHISPER_BINARY_MISSING", null, {
                stage: "resolve-whisper",
                reason: binInfo.reason
            });
        }

        const models = listModelsStatus(params.extRoot);
        let chosenModel = models.find(function (m) { return m.id === params.modelId && m.installed; });
        if (!chosenModel) {
            chosenModel = models.find(function (m) { return m.installed; });
        }
        if (!chosenModel && params.customModelPath && fs.existsSync(params.customModelPath)) {
            chosenModel = {
                id: "custom",
                fileName: path.basename(params.customModelPath),
                filePath: params.customModelPath,
                installed: true
            };
        }
        if (!chosenModel || !chosenModel.filePath) {
            throw createPipelineError("MODEL_MISSING", null, {
                stage: "resolve-model",
                requestedModelId: params.modelId
            });
        }

        const inputPath = String(params.inputPath || "").trim();
        if (!inputPath || !fs.existsSync(inputPath)) {
            throw createPipelineError("UNSUPPORTED_OR_CORRUPTED_MEDIA", null, {
                stage: "check-input-path",
                inputPath: inputPath,
                reason: "File audio/video tidak ditemukan."
            });
        }

        const lang = String(params.language || "auto");
        const useGpu = (params.useGpu === undefined) ? true : !!params.useGpu;
        const threads = getWhisperThreads(params.threads);
        const maxWordsPerCue = Math.max(1, Math.min(25, Math.round(Number(params.maxWordsPerCue) || 7)));
        const maxCharsPerCue = Math.max(12, Math.min(140, Math.round(Number(params.maxCharsPerCue) || 42)));
        const clipOffsetSec = Math.max(0, Number(params.clipOffsetSec) || 0);
        const clipDurationSec = Math.max(0, Number(params.clipDurationSec) || 0);
        const timelineStartSec = Math.max(0, Number(params.timelineStartSec) || 0);
        const translateToEn = !!params.translate;
        const includeWordTimestamps = params.wordTimestamps !== false;

        const tempDir = params.tempDir || os.tmpdir();
        const tmpPrefix = path.join(tempDir, "santype_whisper_" + Date.now() + "_" + Math.floor(Math.random() * 10000));
        const extractedWavPath = tmpPrefix + "_input.wav";

        let chosenWavPath = null;
        let didConvert = false;
        let extractionResult = null;

        const vadInfo = resolveVadModel(params.extRoot);
        const enableVad = (params.enableVad !== false) && vadInfo.ok;

        let transcriptCacheKey = null;
        if (params.noCache !== true) {
            try {
                const stat = fs.statSync(inputPath);
                const crypto = req("crypto");
                const hashRaw = [
                    path.resolve(inputPath),
                    stat.mtimeMs,
                    stat.size,
                    clipOffsetSec.toFixed(3),
                    clipDurationSec.toFixed(3),
                    chosenModel.id || chosenModel.filePath,
                    lang,
                    enableVad ? "vad1" : "vad0",
                    includeWordTimestamps ? "wt1" : "wt0",
                    maxWordsPerCue,
                    maxCharsPerCue,
                    translateToEn ? "tr1" : "tr0"
                ].join("::");
                transcriptCacheKey = crypto.createHash("sha1").update(hashRaw).digest("hex");
                if (activeTranscriptCache.has(transcriptCacheKey)) {
                    cancelToken.throwIfCancelled("cache-hit");
                    const cachedResult = activeTranscriptCache.get(transcriptCacheKey);
                    if (typeof params.onProgress === "function") {
                        params.onProgress({
                            stage: "done",
                            percent: 100,
                            message: "Transkripsi dimuat instan dari cache (" + (cachedResult.rawCues ? cachedResult.rawCues.length : 0) + " segmen)."
                        });
                    }
                    return formatTranscriptOutput(cachedResult, timelineStartSec, includeWordTimestamps, true, C);
                }
            } catch (eCacheKey) {
                if (eCacheKey && eCacheKey.code === "CANCELLED") throw eCacheKey;
            }
        }

        try {
            const isPreConverted = !!(params.isPreConverted || params.skipConversion);

            if (isPreConverted) {
                // Audio is already pre-converted 16kHz mono 16-bit PCM WAV (e.g. from layer extraction or mixing).
                // Bypass FFmpeg entirely to prevent duplicate conversion overhead!
                chosenWavPath = inputPath;
                if (typeof params.onProgress === "function") {
                    params.onProgress({
                        stage: "extract",
                        percent: 15,
                        message: "Audio sudah dalam format WAV 16kHz PCM terverifikasi. Melewati konversi FFmpeg..."
                    });
                }
                extractionResult = {
                    ok: true,
                    converter: "pre-converted-pass-through",
                    outputWavPath: chosenWavPath,
                    wavInfo: parseWavHeaderSync(chosenWavPath)
                };
            } else if (clipOffsetSec === 0 && clipDurationSec === 0 && path.extname(inputPath).toLowerCase() === ".wav") {
                const headerCheck = parseWavHeaderSync(inputPath);
                if (headerCheck && headerCheck.ok) {
                    // Perfect 16kHz mono 16-bit PCM WAV provided directly. Zero FFmpeg overhead!
                    chosenWavPath = inputPath;
                    if (typeof params.onProgress === "function") {
                        params.onProgress({
                            stage: "extract",
                            percent: 15,
                            message: "Audio WAV 16kHz PCM terverifikasi. Transkripsi langsung tanpa FFmpeg..."
                        });
                    }
                    extractionResult = {
                        ok: true,
                        converter: "direct-wav-pass-through",
                        outputWavPath: chosenWavPath,
                        wavInfo: headerCheck
                    };
                }
            }

            if (!chosenWavPath) {
                didConvert = true;
                if (typeof params.onProgress === "function") {
                    params.onProgress({
                        stage: "extract",
                        percent: 8,
                        message: "Mengekstrak & memvalidasi audio WAV 16kHz PCM dengan FFmpeg..."
                    });
                }
                extractionResult = await extractAudioToWav(inputPath, extractedWavPath, {
                    extRoot: params.extRoot,
                    offsetSec: clipOffsetSec,
                    durationSec: clipDurationSec,
                    forceMissingFFmpeg: params.forceMissingFFmpeg,
                    customFFmpegPath: params.customFFmpegPath,
                    allowWinRtFallback: params.allowWinRtFallback,
                    cancelToken: cancelToken,
                    noCache: (params.noCache === true || params.keepAudioCache === false || params.autoCleanTempAudio !== false)
                });
                chosenWavPath = extractionResult.outputWavPath;
            }

            cancelToken.throwIfCancelled("post-extraction");

            // Stage 1: Build canonical transcription arguments with Silero VAD speech gating
            const cliArgs = [
                "-m", chosenModel.filePath,
                "-f", chosenWavPath,
                "-l", lang,
                "-t", String(threads),
                "-bo", "5",
                "-bs", "5",
                "-tp", "0.00",
                "--suppress-nst",
                "-osrt",
                "-ojf",
                "-of", tmpPrefix
            ];

            if (enableVad) {
                cliArgs.push(
                    "--vad",
                    "-vm", vadInfo.filePath,
                    "-vt", String(params.vadThreshold || "0.50"),
                    "-vspd", String(params.vadMinSpeechDurationMs || "250"),
                    "-vsd", String(params.vadMinSilenceDurationMs || "100"),
                    "-vp", String(params.vadSpeechPadMs || "100")
                );
            }

            if (!useGpu) {
                cliArgs.push("-ng");
            }
            if (translateToEn) {
                cliArgs.push("-tr");
            }

            // Context Prompt: Natural linguistic bias without forcing domain-specific vocabulary into transcripts
            const customPrompt = params.initialPrompt ? String(params.initialPrompt).trim() : "";
            if (customPrompt) {
                cliArgs.push("--prompt", customPrompt);
            } else if (!params.disablePrompt) {
                if (lang === "id") {
                    cliArgs.push("--prompt", "Transkripsi subtitle rapi, ejaan baku bahasa Indonesia, tanda baca koma dan titik.");
                } else if (lang === "en") {
                    cliArgs.push("--prompt", "Clean subtitle transcription with correct punctuation and capitalization.");
                }
                // Notice: for 'auto', no prompt is injected to prevent biasing acoustic language classification
            }

            if (typeof params.onProgress === "function") {
                params.onProgress({
                    stage: "transcribe",
                    percent: 18,
                    message: "Menjalankan Whisper.cpp lokal (" + chosenModel.fileName + (enableVad ? " + Silero VAD" : "") + ")..."
                });
            }

            let detectedLangFromStderr = null;
            let detectedLangProbFromStderr = 1.0;
            const vadSegments = [];
            let vadDetectedSpeechSegments = -1;
            let vadSpeechDurationSec = 0;

            cancelToken.throwIfCancelled("pre-whisper");

            await new Promise(function (resolve, reject) {
                const proc = cp.spawn(binInfo.exePath, cliArgs, {
                    cwd: binInfo.binDir,
                    windowsHide: true,
                    shell: false
                });

                const unregWhisper = cancelToken.register(function () {
                    try { proc.kill("SIGKILL"); } catch (eK) {}
                    reject(createPipelineError("CANCELLED", "Operasi transkripsi dibatalkan.", {
                        stage: "whisper-inference",
                        inputPath: inputPath
                    }));
                });

                let stderrBuf = "";
                let stdoutBuf = "";
                let segCount = 0;

                proc.stdout.on("data", function (chunk) {
                    const s = String(chunk);
                    stdoutBuf += s;
                    const lines = s.split(/\r?\n/);
                    lines.forEach(function (ln) {
                        const trimmed = ln.trim();
                        if (trimmed.startsWith("[")) {
                            segCount++;
                            const pct = Math.min(92, 22 + segCount * 6);
                            if (typeof params.onProgress === "function") {
                                params.onProgress({
                                    stage: "transcribe",
                                    percent: pct,
                                    message: trimmed
                                });
                            }
                        }
                    });
                });

                proc.stderr.on("data", function (chunk) {
                    const s = String(chunk);
                    stderrBuf += s;

                    // Parse auto-detected language and calibrated probability from Whisper
                    const langMatch = /auto-detected language:\s*([a-z]{2,3})\s*\(p\s*=\s*([0-9.]+)\)/i.exec(s);
                    if (langMatch) {
                        detectedLangFromStderr = langMatch[1].toLowerCase();
                        detectedLangProbFromStderr = parseFloat(langMatch[2]);
                    }

                    // Parse VAD speech segment coordinates to reconstruct accurate original audio timestamps
                    const vadMatch = /whisper_vad:\s*vad_segment_info:\s*orig_start:\s*([0-9.]+),\s*orig_end:\s*([0-9.]+),\s*vad_start:\s*([0-9.]+),\s*vad_end:\s*([0-9.]+)/i.exec(s);
                    if (vadMatch) {
                        vadSegments.push({
                            origStart: parseFloat(vadMatch[1]),
                            origEnd: parseFloat(vadMatch[2]),
                            vadStart: parseFloat(vadMatch[3]),
                            vadEnd: parseFloat(vadMatch[4])
                        });
                    }

                    // Parse detected speech segment count and duration
                    const segCountMatch = /whisper_vad:\s*(?:detected|Final speech segments after filtering:)\s*(\d+)/i.exec(s);
                    if (segCountMatch) {
                        vadDetectedSpeechSegments = parseInt(segCountMatch[1], 10);
                    }
                    const durMatch = /whisper_vad:\s*total duration of speech segments:\s*([0-9.]+)\s*seconds/i.exec(s);
                    if (durMatch) {
                        vadSpeechDurationSec = parseFloat(durMatch[1]);
                    }

                    const progMatch = /progress\s*=\s*(\d+)%/i.exec(s);
                    if (progMatch && typeof params.onProgress === "function") {
                        const rawPct = parseInt(progMatch[1], 10);
                        params.onProgress({
                            stage: "transcribe",
                            percent: Math.min(95, Math.max(18, rawPct)),
                            message: "Transkripsi lokal: " + rawPct + "%"
                        });
                    }
                });

                proc.on("error", function (err) {
                    unregWhisper();
                    if (cancelToken.isCancelled) { return; }
                    reject(createPipelineError("WHISPER_READ_WAV_FAILED", null, {
                        stage: "whisper-spawn",
                        stderr: err.message
                    }));
                });

                proc.on("close", function (code) {
                    unregWhisper();
                    if (cancelToken.isCancelled) { return; }
                    if (code !== 0) {
                        reject(createPipelineError("WHISPER_READ_WAV_FAILED", null, {
                            stage: "whisper-close",
                            exitCode: code,
                            outputWavPath: extractionResult.outputWavPath,
                            stderr: stderrBuf || stdoutBuf
                        }));
                        return;
                    }
                    resolve();
                });
            });

            cancelToken.throwIfCancelled("post-whisper");

            // If VAD detected 0 speech segments (pure silence, non-vocal music, noise), return clean zero-speech result
            if (enableVad && (vadDetectedSpeechSegments === 0 || (vadSegments.length === 0 && vadDetectedSpeechSegments !== -1))) {
                if (typeof params.onProgress === "function") {
                    params.onProgress({
                        stage: "done",
                        percent: 100,
                        message: "Tidak ada percakapan terdeteksi pada audio ini."
                    });
                }
                return {
                    ok: true,
                    noSpeechDetected: true,
                    speechSegmentsCount: 0,
                    speechDurationSec: 0,
                    message: "Tidak ada percakapan terdeteksi pada audio ini.",
                    converterUsed: extractionResult.converter,
                    wavInfo: extractionResult.wavInfo,
                    modelUsed: chosenModel.fileName,
                    vadUsed: true,
                    vadSegments: [],
                    detectedLanguage: "none",
                    detectedLanguageProb: 0,
                    cues: [],
                    words: [],
                    srtText: ""
                };
            }

            const jsonOutPath = tmpPrefix + ".json";
            const srtOutPath = tmpPrefix + ".srt";

            let parsedTranscript = null;
            if (fs.existsSync(jsonOutPath) && C && typeof C.parseWhisperJsonToTranscript === "function") {
                const rawJson = fs.readFileSync(jsonOutPath, "utf8");
                parsedTranscript = C.parseWhisperJsonToTranscript(rawJson, {
                    maxWordsPerCue: maxWordsPerCue,
                    maxCharsPerCue: maxCharsPerCue,
                    vadSegments: vadSegments.length > 0 ? vadSegments : null,
                    globalOffsetMs: Number(params.globalOffsetMs) || 0,
                    detectedLanguage: detectedLangFromStderr || lang,
                    detectedLanguageProb: detectedLangProbFromStderr
                });
            }

            if ((!parsedTranscript || !parsedTranscript.ok || !parsedTranscript.cues.length) && fs.existsSync(srtOutPath) && C) {
                const rawSrt = fs.readFileSync(srtOutPath, "utf8");
                const parsedSrt = C.parseSRT(rawSrt);
                const cues = (parsedSrt.entries || []).map(function (e, idx) {
                    const kSched = C.buildKaraokeSchedule({
                        text: e.text,
                        start: e.start,
                        end: e.end
                    }, {});
                    return {
                        id: "cue-" + String(idx + 1).padStart(3, "0"),
                        index: idx + 1,
                        cueNum: idx + 1,
                        start: e.start,
                        end: e.end,
                        startMs: Math.round(e.start * 1000),
                        endMs: Math.round(e.end * 1000),
                        sourceText: e.text,
                        text: e.text,
                        enabled: true,
                        words: kSched.words
                    };
                });
                parsedTranscript = {
                    ok: true,
                    detectedLanguage: lang,
                    cues: cues,
                    words: [],
                    srtText: rawSrt
                };
            }

            // If parsed cues is still empty after processing (e.g. silence or non-speech suppressed by decoder)
            if (parsedTranscript && parsedTranscript.ok && (!parsedTranscript.cues || parsedTranscript.cues.length === 0)) {
                return {
                    ok: true,
                    noSpeechDetected: true,
                    speechSegmentsCount: 0,
                    speechDurationSec: 0,
                    message: "Tidak ada percakapan terdeteksi pada audio ini.",
                    converterUsed: extractionResult.converter,
                    wavInfo: extractionResult.wavInfo,
                    modelUsed: chosenModel.fileName,
                    vadUsed: enableVad,
                    vadSegments: vadSegments,
                    detectedLanguage: "none",
                    detectedLanguageProb: 0,
                    cues: [],
                    words: [],
                    srtText: ""
                };
            }

            if (!parsedTranscript || !parsedTranscript.ok) {
                throw createPipelineError("WHISPER_READ_WAV_FAILED", "Whisper selesai berjalan tetapi tidak menghasilkan segmen transkrip.", {
                    stage: "whisper-parse-output",
                    inputPath: inputPath
                });
            }

            if (typeof params.onProgress === "function") {
                params.onProgress({
                    stage: "done",
                    percent: 100,
                    message: "Transkripsi selesai (" + parsedTranscript.cues.length + " segmen)."
                });
            }

            // Cache raw unshifted transcript
            if (transcriptCacheKey && params.noCache !== true && parsedTranscript && parsedTranscript.ok) {
                activeTranscriptCache.set(transcriptCacheKey, {
                    ok: true,
                    converterUsed: extractionResult.converter,
                    wavInfo: extractionResult.wavInfo,
                    modelUsed: chosenModel.fileName,
                    detectedLanguage: parsedTranscript.detectedLanguage || lang,
                    detectedLanguageProb: parsedTranscript.detectedLanguageProb || 1.0,
                    rawCues: JSON.parse(JSON.stringify(parsedTranscript.cues || [])),
                    rawWords: JSON.parse(JSON.stringify(parsedTranscript.words || [])),
                    rawSrtText: parsedTranscript.srtText || ""
                });
            }

            return formatTranscriptOutput({
                ok: true,
                converterUsed: extractionResult.converter,
                wavInfo: extractionResult.wavInfo,
                modelUsed: chosenModel.fileName,
                detectedLanguage: parsedTranscript.detectedLanguage || lang,
                detectedLanguageProb: parsedTranscript.detectedLanguageProb || 1.0,
                rawCues: parsedTranscript.cues,
                rawWords: parsedTranscript.words || [],
                rawSrtText: parsedTranscript.srtText || ""
            }, timelineStartSec, includeWordTimestamps, false, C);
        } finally {
            // Cleanup temp files
            const cleanupList = [tmpPrefix + ".json", tmpPrefix + ".srt"];
            if (didConvert) {
                cleanupList.push(extractedWavPath);
            }
            if (params.isTempRenderedMix && params.inputPath) {
                cleanupList.push(params.inputPath);
            }
            cleanupList.forEach(function (f) {
                try { if (f && fs.existsSync(f)) { fs.unlinkSync(f); } } catch (eCl) {}
            });

            // Storage optimization: purge intermediate cached audio file if autoCleanTempAudio is active
            if (params.autoCleanTempAudio !== false) {
                try {
                    if (extractionResult && extractionResult.cacheKey) {
                        const cDir = path.join(params.cacheDir || os.tmpdir(), "santype_audio_cache");
                        const cFile = path.join(cDir, "cache_" + extractionResult.cacheKey + ".wav");
                        if (fs.existsSync(cFile)) { fs.unlinkSync(cFile); }
                    }
                } catch (eCleanCache) {}
            }
        }
    }

    /**
     * Complete multi-layer transcription engine supporting:
     * - Direct FFmpeg extraction from source files without AE rendering
     * - Strategy A: Transcribe each layer separately + chronological cue merge
     * - Strategy B: Mix selected layers with adelay & amix + single transcription pass
     * - Selective AE audio-only fallback for precomps / time-remapped / heavy FX
     * - Transparent cancellation, progress callbacks, and timestamp normalization
     */
    async function transcribeMultiLayerMedia(params) {
        params = params || {};
        const req = getNodeRequire();
        if (!req) {
            throw new Error("Node.js runtime tidak aktif. Jalankan di dalam Adobe After Effects CEP.");
        }
        const fs = req("fs");
        const path = req("path");
        const os = req("os");
        const C = global.TACore || (typeof require === "function" ? require("../host/animcore.js") : null);

        const cancelToken = (params.cancelToken && typeof params.cancelToken.register === "function")
            ? params.cancelToken
            : createCancellationToken();
        if (typeof params.onCancelRegister === "function") {
            params.onCancelRegister(function () {
                cancelToken.cancel("Operasi transkripsi multi-layer dibatalkan oleh pengguna.");
            });
        }
        cancelToken.throwIfCancelled("transcription", "multi-layer-init");

        let layers = Array.isArray(params.layers) ? params.layers.slice() : [];
        if (layers.length === 0 && params.inputPath) {
            return await transcribeLocalMedia(Object.assign({}, params, { cancelToken: cancelToken }));
        }

        const processingMethod = params.processingMethod || "direct-strict"; // "direct-strict", "direct-manual-fallback", "fallback-only"
        const strategy = params.strategy || "separate"; // "separate" (Strategy A) or "mix" (Strategy B)

        // Filter layers based on processingMethod and eligibility
        const skippedLayers = [];
        let activeLayers = [];
        for (let i = 0; i < layers.length; i++) {
            const lyr = layers[i];
            if (!lyr || lyr.hasAudio === false || lyr.audioEnabled === false) continue;
            if (processingMethod === "direct-strict" || processingMethod === "direct-only") {
                if (!lyr.canDirectExtract) {
                    skippedLayers.push({
                        index: lyr.index,
                        name: lyr.name,
                        reason: lyr.fallbackReason || "UNSUPPORTED_DIRECT_LAYER"
                    });
                    continue;
                }
            }
            activeLayers.push(lyr);
        }

        if (activeLayers.length === 0) {
            if (skippedLayers.length > 0) {
                throw createPipelineError("ALL_LAYERS_SKIPPED", "Semua " + skippedLayers.length + " layer audio yang dipilih memerlukan render After Effects (precomp/FX/stretch), tetapi mode saat ini adalah 'Fast Direct — No AE Render'. Aktifkan mode 'Direct With Manual AE Fallback' atau 'AE Audio Render' untuk merender layer tersebut.", {
                    stage: "layer-filtering",
                    processingMethod: processingMethod,
                    skippedLayers: skippedLayers,
                    totalProvided: layers.length
                });
            }
            throw createPipelineError("NO_AUDIO_STREAM", "Tidak ada layer audio aktif yang memenuhi kriteria pemrosesan yang dipilih.", {
                stage: "layer-filtering",
                processingMethod: processingMethod,
                totalProvided: layers.length
            });
        }

        const tempDir = params.tempDir || os.tmpdir();
        const sessionPrefix = path.join(tempDir, "santype_multi_" + Date.now() + "_" + Math.floor(Math.random() * 10000));
        const tempFilesToClean = [];

        try {
            cancelToken.throwIfCancelled("transcription", "multi-layer-start");
            if (typeof params.onProgress === "function") {
                params.onProgress({
                    stage: "inspect",
                    percent: 5,
                    message: "Memeriksa " + activeLayers.length + " layer audio (" + (strategy === "separate" ? "Mode Pisah per Layer" : "Mode Mix Semua Layer") + ")..."
                });
            }

            // Stage 2: Extract audio for each active layer
            const extractedLayerAudios = [];
            const isStrictDirect = (processingMethod === "direct-strict" || processingMethod === "direct-only");

            for (let i = 0; i < activeLayers.length; i++) {
                cancelToken.throwIfCancelled("audio-extraction", "layer-" + (activeLayers[i].index || i));
                const lyr = activeLayers[i];
                const lyrWavPath = sessionPrefix + "_layer" + (lyr.index || (i + 1)) + ".wav";
                tempFilesToClean.push(lyrWavPath);

                const useFallback = !isStrictDirect && ((processingMethod === "fallback-only" || processingMethod === "ae-render") || (!lyr.canDirectExtract));

                if (typeof params.onProgress === "function") {
                    const pct = Math.round(10 + (i / activeLayers.length) * 20);
                    params.onProgress({
                        stage: "extract",
                        percent: pct,
                        message: (useFallback ? "⏳ Render audio-only AE: " : "⚡ Ekstraksi FFmpeg langsung: ") + lyr.name,
                        layerIndex: lyr.index,
                        layerName: lyr.name
                    });
                }

                if (useFallback) {
                    if (typeof params.callHostFallback !== "function") {
                        throw createPipelineError("MEDIA_CONVERSION_FAILED", "Render fallback After Effects diperlukan untuk layer \"" + lyr.name + "\" tetapi bridge handler tidak tersedia.", {
                            stage: "fallback-check", layer: lyr.name
                        });
                    }
                    const fbRes = await params.callHostFallback(lyr);
                    cancelToken.throwIfCancelled("audio-extraction", "layer-" + (lyr.index || i) + "-post-fallback");
                    if (!fbRes || !fbRes.audioSourcePath) {
                        throw createPipelineError("MEDIA_CONVERSION_FAILED", "Gagal merender audio fallback After Effects untuk layer: " + lyr.name, {
                            stage: "fallback-render", layer: lyr.name
                        });
                    }
                    tempFilesToClean.push(fbRes.audioSourcePath);
                    await extractAudioToWav(fbRes.audioSourcePath, lyrWavPath, {
                        extRoot: params.extRoot,
                        noCache: true, // Multi-layer extraction is temporary; do NOT duplicate into cache!
                        cancelToken: cancelToken,
                        onCancelRegister: params.onCancelRegister
                    });
                } else {
                    // Direct FFmpeg extraction from footage file on disk: 0 AE Render Queue overhead!
                    await extractAudioToWav(lyr.sourcePath, lyrWavPath, {
                        extRoot: params.extRoot,
                        offsetSec: lyr.clipOffsetSec || 0,
                        durationSec: lyr.clipDurationSec || 0,
                        noCache: true, // Multi-layer extraction is temporary; do NOT duplicate into cache!
                        cancelToken: cancelToken,
                        onCancelRegister: params.onCancelRegister
                    });
                }

                extractedLayerAudios.push({
                    layer: lyr,
                    wavPath: lyrWavPath,
                    timelineStartSec: Number(lyr.timelineStartSec) || Number(lyr.inPoint) || 0,
                    durationSec: Number(lyr.duration) || Number(lyr.clipDurationSec) || 0
                });
            }

            cancelToken.throwIfCancelled("transcription", "post-layer-extractions");

            // Strategy A: Transcribe Each Layer Separately
            if (strategy === "separate") {
                const allCues = [];
                let detectedLanguage = params.language || "auto";

                for (let i = 0; i < extractedLayerAudios.length; i++) {
                    cancelToken.throwIfCancelled("transcription", "layer-" + (extractedLayerAudios[i].layer.index || i));
                    const item = extractedLayerAudios[i];
                    const lyr = item.layer;

                    if (typeof params.onProgress === "function") {
                        const pct = Math.round(30 + (i / extractedLayerAudios.length) * 55);
                        params.onProgress({
                            stage: "transcribe",
                            percent: pct,
                            message: "Transkripsi layer " + (i + 1) + "/" + extractedLayerAudios.length + ": \"" + lyr.name + "\"...",
                            layerIndex: lyr.index,
                            layerName: lyr.name
                        });
                    }

                    const subParams = Object.assign({}, params, {
                        inputPath: item.wavPath,
                        isPreConverted: true,
                        skipConversion: true,
                        clipOffsetSec: 0,
                        clipDurationSec: 0,
                        timelineStartSec: 0,
                        autoCleanTempAudio: (params.autoCleanTempAudio !== false),
                        cancelToken: cancelToken,
                        onProgress: function (p) {
                            if (typeof params.onProgress === "function" && p.percent) {
                                const scaledPct = Math.round(30 + ((i + (p.percent / 100)) / extractedLayerAudios.length) * 55);
                                params.onProgress({
                                    stage: p.stage || "transcribe",
                                    percent: scaledPct,
                                    message: "[" + lyr.name + "] " + (p.message || ""),
                                    layerIndex: lyr.index,
                                    layerName: lyr.name
                                });
                            }
                        }
                    });

                    const lyrResult = await transcribeLocalMedia(subParams);
                    cancelToken.throwIfCancelled("transcription", "layer-" + (lyr.index || i) + "-post-transcribe");

                    if (lyrResult && lyrResult.detectedLanguage && lyrResult.detectedLanguage !== "none") {
                        detectedLanguage = lyrResult.detectedLanguage;
                    }

                    if (lyrResult && Array.isArray(lyrResult.cues)) {
                        lyrResult.cues.forEach(function (c) {
                            const offset = item.timelineStartSec;
                            const shiftedCue = {
                                id: c.id,
                                start: Math.round((c.start + offset) * 1000) / 1000,
                                end: Math.round((c.end + offset) * 1000) / 1000,
                                startMs: Math.round((c.start + offset) * 1000),
                                endMs: Math.round((c.end + offset) * 1000),
                                text: c.text,
                                sourceText: c.sourceText || c.text,
                                sourceLayer: lyr.name,
                                layerIndex: lyr.index,
                                enabled: true,
                                words: Array.isArray(c.words) ? c.words.map(function (w) {
                                    return {
                                        wordIndex: w.wordIndex,
                                        word: w.word,
                                        start: Math.round((w.start + offset) * 1000) / 1000,
                                        end: Math.round((w.end + offset) * 1000) / 1000,
                                        startMs: Math.round((w.start + offset) * 1000),
                                        endMs: Math.round((w.end + offset) * 1000),
                                        confidence: w.confidence
                                    };
                                }) : []
                            };
                            allCues.push(shiftedCue);
                        });
                    }
                }

                cancelToken.throwIfCancelled("transcription", "pre-align");

                if (typeof params.onProgress === "function") {
                    params.onProgress({
                        stage: "align",
                        percent: 92,
                        message: "Menyusun segmen transkrip secara kronologis..."
                    });
                }

                const merged = (C && typeof C.mergeMultiLayerCues === "function")
                    ? C.mergeMultiLayerCues(allCues, { includeLayerTag: true, tagInText: false })
                    : { ok: true, cues: allCues, srtText: "" };

                if (typeof params.onProgress === "function") {
                    params.onProgress({
                        stage: "done",
                        percent: 100,
                        message: "Transkripsi multi-layer selesai (" + merged.cues.length + " segmen)."
                    });
                }

                return {
                    ok: true,
                    strategy: "separate",
                    layersProcessed: activeLayers.length,
                    skippedLayers: skippedLayers,
                    skippedCount: skippedLayers.length,
                    processingMethod: processingMethod,
                    detectedLanguage: detectedLanguage,
                    detectedLanguageProb: 1.0,
                    cues: merged.cues,
                    words: merged.words || [],
                    srtText: merged.srtText
                };
            }

            // Strategy B: Mix Selected Layers (Single Combined Audio)
            if (strategy === "mix") {
                cancelToken.throwIfCancelled("mixing", "pre-mix");
                if (typeof params.onProgress === "function") {
                    params.onProgress({
                        stage: "mix",
                        percent: 32,
                        message: "Menggabungkan " + extractedLayerAudios.length + " track audio dengan FFmpeg amix..."
                    });
                }

                let minTime = Infinity;
                extractedLayerAudios.forEach(function (it) {
                    if (it.timelineStartSec < minTime) minTime = it.timelineStartSec;
                });
                if (minTime === Infinity) minTime = 0;

                const mixItems = extractedLayerAudios.map(function (it) {
                    return {
                        wavPath: it.wavPath,
                        delaySec: Math.max(0, it.timelineStartSec - minTime)
                    };
                });

                const masterMixedWav = sessionPrefix + "_master_mix.wav";
                tempFilesToClean.push(masterMixedWav);

                await mixAudioWavFiles(mixItems, masterMixedWav, {
                    extRoot: params.extRoot,
                    cancelToken: cancelToken,
                    onCancelRegister: params.onCancelRegister
                });

                cancelToken.throwIfCancelled("transcription", "post-mix");

                if (typeof params.onProgress === "function") {
                    params.onProgress({
                        stage: "transcribe",
                        percent: 45,
                        message: "Menjalankan Whisper pada mix audio gabungan..."
                    });
                }

                const mixParams = Object.assign({}, params, {
                    inputPath: masterMixedWav,
                    isPreConverted: true,
                    skipConversion: true,
                    isTempRenderedMix: true,
                    clipOffsetSec: 0,
                    clipDurationSec: 0,
                    timelineStartSec: minTime,
                    autoCleanTempAudio: (params.autoCleanTempAudio !== false),
                    cancelToken: cancelToken,
                    onProgress: function (p) {
                        if (typeof params.onProgress === "function" && p.percent) {
                            const scaledPct = Math.round(45 + (p.percent / 100) * 50);
                            params.onProgress({
                                stage: p.stage || "transcribe",
                                percent: scaledPct,
                                message: p.message || ""
                            });
                        }
                    }
                });

                const mixResult = await transcribeLocalMedia(mixParams);
                return Object.assign({}, mixResult, {
                    strategy: "mix",
                    layersProcessed: activeLayers.length,
                    skippedLayers: skippedLayers,
                    skippedCount: skippedLayers.length,
                    processingMethod: processingMethod
                });
            }
        } finally {
            tempFilesToClean.forEach(function (fp) {
                try { if (fp && fs.existsSync(fp)) fs.unlinkSync(fp); } catch (eCl) {}
            });
            // If autoCleanTempAudio is active, sweep any stray temporary files immediately
            if (params.autoCleanTempAudio !== false) {
                try { autoSweepStaleTempFiles(0); } catch (eSwp) {}
            }
        }
    }

    const API = {
        MODEL_CATALOG: MODEL_CATALOG,
        LANGUAGE_CATALOG: LANGUAGE_CATALOG,
        ERROR_MESSAGES: ERROR_MESSAGES,
        MAX_AUDIO_CACHE_SIZE_BYTES: MAX_AUDIO_CACHE_SIZE_BYTES,
        MAX_AUDIO_CACHE_AGE_MS: MAX_AUDIO_CACHE_AGE_MS,
        formatBytes: formatBytes,
        getAudioCacheStorageStats: getAudioCacheStorageStats,
        purgeAudioCacheAndTempFiles: purgeAudioCacheAndTempFiles,
        autoSweepStaleTempFiles: autoSweepStaleTempFiles,
        cleanAudioCache: cleanAudioCache,
        resolveWhisperBinary: resolveWhisperBinary,
        resolveFFmpegBinaries: resolveFFmpegBinaries,
        listModelsStatus: listModelsStatus,
        downloadModel: downloadModel,
        parseWavHeaderSync: parseWavHeaderSync,
        probeMediaStreams: probeMediaStreams,
        validateConvertedWav: validateConvertedWav,
        extractAudioToWav: extractAudioToWav,
        mixAudioWavFiles: mixAudioWavFiles,
        transcribeMultiLayerMedia: transcribeMultiLayerMedia,
        resolveVadModel: resolveVadModel,
        formatSanitizedTechnicalError: formatSanitizedTechnicalError,
        getWhisperThreads: getWhisperThreads,
        transcribeLocalMedia: transcribeLocalMedia,
        clearTranscriptCache: function () { activeTranscriptCache.clear(); },
        getTranscriptCacheSize: function () { return activeTranscriptCache.size; }
    };

    global.SantypeSpeechToText = API;
    if (typeof module === "object" && module.exports) {
        module.exports = API;
    }
})(typeof window !== "undefined" ? window : this);
