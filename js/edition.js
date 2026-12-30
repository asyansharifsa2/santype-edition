/**
 * SANTYPE EDITION — Canonical Edition Configuration
 * Controls edition-specific capabilities from a single shared codebase.
 */
(function (global) {
    "use strict";

    global.SANTYPE_EDITION = global.SANTYPE_EDITION || {
        name: "offline-ai",
        code: "OFFLINE_AI",
        labelId: "SANTYPE EDITION — Offline AI",
        labelEn: "SANTYPE EDITION — Offline AI",
        version: "1.1.2",
        offlineSpeech: true
    };
})(typeof window !== "undefined" ? window : this);
