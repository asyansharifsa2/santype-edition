// ============================================================================
// SANTYPE & SANSHAPE LICENSE ENGINE — CRYPTOGRAPHIC SERVICES
// Algorithm: ECDSA P-256 (ES256) & Secure License Key Generator
// Compatible with: Cloudflare Workers (Web Crypto) & Node.js 18+
// ============================================================================

const subtle = (globalThis.crypto && globalThis.crypto.subtle)
    ? globalThis.crypto.subtle
    : null;

if (!subtle) {
    throw new Error("[Sanlab Crypto] Web Crypto API (crypto.subtle) is not available in this environment.");
}

// Unambiguous Alphanumeric Alphabet for License Keys (excludes 0, O, 1, I to avoid human transcription errors)
const LICENSE_KEY_CHARS = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";

/**
 * Generate a cryptographically secure license key in the format:
 * SAN-XXXX-XXXX-XXXX
 */
export function generateLicenseKey() {
    const bytes = new Uint8Array(12);
    globalThis.crypto.getRandomValues(bytes);
    let parts = [];
    let current = "";
    for (let i = 0; i < bytes.length; i++) {
        current += LICENSE_KEY_CHARS[bytes[i] % LICENSE_KEY_CHARS.length];
        if (current.length === 4) {
            parts.push(current);
            current = "";
        }
    }
    return `SAN-${parts.join("-")}`;
}

/**
 * Base64URL string encoder
 */
export function base64UrlEncode(data) {
    let binary = "";
    if (typeof data === "string") {
        const bytes = new TextEncoder().encode(data);
        for (let i = 0; i < bytes.length; i++) {
            binary += String.fromCharCode(bytes[i]);
        }
    } else if (data instanceof Uint8Array || data instanceof ArrayBuffer) {
        const bytes = new Uint8Array(data);
        for (let i = 0; i < bytes.length; i++) {
            binary += String.fromCharCode(bytes[i]);
        }
    }
    return btoa(binary)
        .replace(/\+/g, "-")
        .replace(/\//g, "_")
        .replace(/=+$/, "");
}

/**
 * Base64URL string decoder
 */
export function base64UrlDecode(str) {
    let b64 = str.replace(/-/g, "+").replace(/_/g, "/");
    while (b64.length % 4 !== 0) {
        b64 += "=";
    }
    const binary = atob(b64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
        bytes[i] = binary.charCodeAt(i);
    }
    return bytes;
}

// In-Memory Key Cache for Worker performance
let cachedKeyPair = null;

// Built-in Default Keypair (Deterministic Fallback for Local/Development)
// Can be overridden in production via env.ECDSA_PRIVATE_KEY_JWK
const DEFAULT_JWK_PRIVATE = {
    kty: "EC",
    crv: "P-256",
    x: "MKBCTNIcKUSDii11ySs3526iDZ8AiTo7Tu6KPAqv7D4",
    y: "4Etl6SRW2YiLUrN5vfvVHuhp7x8PxltmWWlbbM4IFyM",
    d: "870MB6gfuTJ4HtUnUvYMyJpr5eUZNP4Bk43bVdj3eAE",
    alg: "ES256",
    ext: true
};

const DEFAULT_JWK_PUBLIC = {
    kty: "EC",
    crv: "P-256",
    x: "MKBCTNIcKUSDii11ySs3526iDZ8AiTo7Tu6KPAqv7D4",
    y: "4Etl6SRW2YiLUrN5vfvVHuhp7x8PxltmWWlbbM4IFyM",
    alg: "ES256",
    ext: true
};

/**
 * Load or initialize the ECDSA P-256 Keypair
 */
export async function getSigningKeys(env = {}) {
    if (cachedKeyPair) {
        return cachedKeyPair;
    }

    let privJwk = DEFAULT_JWK_PRIVATE;
    let pubJwk = DEFAULT_JWK_PUBLIC;

    if (env.ECDSA_PRIVATE_KEY_JWK) {
        try {
            privJwk = typeof env.ECDSA_PRIVATE_KEY_JWK === "string"
                ? JSON.parse(env.ECDSA_PRIVATE_KEY_JWK)
                : env.ECDSA_PRIVATE_KEY_JWK;
            pubJwk = {
                kty: privJwk.kty,
                crv: privJwk.crv,
                x: privJwk.x,
                y: privJwk.y,
                alg: "ES256",
                ext: true
            };
        } catch (err) {
            console.error("[Sanlab Crypto] Failed to parse env.ECDSA_PRIVATE_KEY_JWK, using default keypair.", err);
        }
    }

    const privateKey = await subtle.importKey(
        "jwk",
        privJwk,
        { name: "ECDSA", namedCurve: "P-256" },
        false,
        ["sign"]
    );

    const publicKey = await subtle.importKey(
        "jwk",
        pubJwk,
        { name: "ECDSA", namedCurve: "P-256" },
        true,
        ["verify"]
    );

    cachedKeyPair = { privateKey, publicKey, publicJwk: pubJwk };
    return cachedKeyPair;
}

/**
 * Create an ECDSA P-256 Signed Activation Token (Standard ES256 Compact JWT format)
 * Header: {"alg":"ES256","typ":"JWT"}
 * Payload: license metadata, HWID, expiration, issued timestamp
 */
export async function createSignedToken(payload, env = {}) {
    const { privateKey } = await getSigningKeys(env);

    const header = {
        alg: "ES256",
        typ: "JWT",
        iss: env.ISSUER || "sanlab-licensing-engine"
    };

    const encodedHeader = base64UrlEncode(JSON.stringify(header));
    const encodedPayload = base64UrlEncode(JSON.stringify(payload));
    const signingInput = `${encodedHeader}.${encodedPayload}`;

    const signatureBuffer = await subtle.sign(
        { name: "ECDSA", hash: { name: "SHA-256" } },
        privateKey,
        new TextEncoder().encode(signingInput)
    );

    const encodedSignature = base64UrlEncode(signatureBuffer);
    return `${signingInput}.${encodedSignature}`;
}

/**
 * Verify an ECDSA P-256 Signed Activation Token
 */
export async function verifySignedToken(token, env = {}) {
    if (!token || typeof token !== "string") {
        return { valid: false, error: "Empty or invalid token string" };
    }

    const parts = token.split(".");
    if (parts.length !== 3) {
        return { valid: false, error: "Malformed JWT token structure" };
    }

    const [encodedHeader, encodedPayload, encodedSignature] = parts;

    try {
        const { publicKey } = await getSigningKeys(env);
        const signingInput = `${encodedHeader}.${encodedPayload}`;
        const signatureBytes = base64UrlDecode(encodedSignature);

        const isValid = await subtle.verify(
            { name: "ECDSA", hash: { name: "SHA-256" } },
            publicKey,
            signatureBytes,
            new TextEncoder().encode(signingInput)
        );

        if (!isValid) {
            return { valid: false, error: "Cryptographic signature verification failed" };
        }

        const payloadJson = new TextDecoder().decode(base64UrlDecode(encodedPayload));
        const payload = JSON.parse(payloadJson);

        // Check expiration if present
        if (payload.exp && typeof payload.exp === "number") {
            const nowSeconds = Math.floor(Date.now() / 1000);
            if (nowSeconds > payload.exp) {
                return { valid: false, error: "Token has expired", expired: true };
            }
        }

        return { valid: true, payload };
    } catch (err) {
        return { valid: false, error: err.message };
    }
}
