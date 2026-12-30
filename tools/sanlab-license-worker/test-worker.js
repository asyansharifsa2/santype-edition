// ============================================================================
// SANTYPE & SANSHAPE LICENSE ENGINE — AUTOMATED LOCAL TEST SUITE
// Tests: ECDSA Signing, Quota 2-PC, Device Reset, Toggle BAN, Webhooks & Admin
// ============================================================================

import { DatabaseSync } from "node:sqlite";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import worker from "./src/index.js";
import { verifySignedToken } from "./src/crypto.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// ============================================================================
// 1. IN-MEMORY D1 DATABASE EMULATION (Built on Node.js 26 native DatabaseSync)
// ============================================================================

class MockD1Database {
    constructor() {
        this.rawDb = new DatabaseSync(":memory:");
        // Load and execute schema.sql
        const schemaPath = path.join(__dirname, "schema.sql");
        const schemaSql = fs.readFileSync(schemaPath, "utf-8");
        this.rawDb.exec(schemaSql);
    }

    prepare(sql) {
        const rawDb = this.rawDb;
        return {
            _params: [],
            bind(...args) {
                this._params = args;
                return this;
            },
            async first() {
                try {
                    const stmt = rawDb.prepare(sql);
                    const row = stmt.get(...this._params);
                    return row || null;
                } catch (err) {
                    console.error("[MockD1 first() Error]", sql, this._params, err);
                    throw err;
                }
            },
            async all() {
                try {
                    const stmt = rawDb.prepare(sql);
                    const results = stmt.all(...this._params);
                    return { results };
                } catch (err) {
                    console.error("[MockD1 all() Error]", sql, this._params, err);
                    throw err;
                }
            },
            async run() {
                try {
                    const stmt = rawDb.prepare(sql);
                    const info = stmt.run(...this._params);
                    return {
                        success: true,
                        meta: {
                            changes: info.changes,
                            last_row_id: Number(info.lastInsertRowid)
                        },
                        changes: info.changes,
                        lastRowId: Number(info.lastInsertRowid)
                    };
                } catch (err) {
                    console.error("[MockD1 run() Error]", sql, this._params, err);
                    throw err;
                }
            }
        };
    }
}

// ============================================================================
// 2. TEST HARNESS & ASSERTIONS
// ============================================================================

let totalTests = 0;
let passedTests = 0;
let failedTests = 0;

function assert(condition, message) {
    totalTests++;
    if (!condition) {
        failedTests++;
        console.error(`  [FAIL] ${message}`);
        throw new Error(`Assertion failed: ${message}`);
    } else {
        passedTests++;
        console.log(`  [PASS] ${message}`);
    }
}

async function requestWorker(worker, method, urlPath, body = null, headers = {}, env = {}) {
    const url = `http://localhost${urlPath}`;
    const reqHeaders = new Headers(headers);
    let reqBody = null;

    if (body) {
        if (typeof body === "object") {
            reqHeaders.set("Content-Type", "application/json");
            reqBody = JSON.stringify(body);
        } else {
            reqBody = body;
        }
    }

    const req = new Request(url, {
        method,
        headers: reqHeaders,
        body: reqBody
    });

    const res = await worker.fetch(req, env);
    let data = null;
    const contentType = res.headers.get("content-type") || "";
    if (contentType.includes("application/json")) {
        data = await res.json();
    } else {
        data = await res.text();
    }

    return {
        status: res.status,
        headers: res.headers,
        data
    };
}

// ============================================================================
// 3. EXECUTE TEST SUITE
// ============================================================================

async function runTests() {
    console.log("==================================================================");
    console.log("  SANTYPE LICENSE ENGINE & ADMIN — LOCAL TEST SUITE");
    console.log("==================================================================");

    const d1 = new MockD1Database();
    const env = {
        sanlab_licenses_db: d1,
        ADMIN_SECRET: "test-admin-secret-2026",
        ISSUER: "sanlab-test-issuer"
    };

    // ------------------------------------------------------------------------
    // TEST 1: Admin Create Manual License
    // ------------------------------------------------------------------------
    console.log("\n[Group 1: Admin License Creation & Schema]");
    let createdKey = null;
    let createdLicenseId = null;

    {
        const res = await requestWorker(worker, "POST", "/api/admin/create-license", {
            buyer_name: "Budi Studio",
            buyer_email: "budi@sanlab.id",
            tier: "STANDARD",
            max_devices: 2,
            notes: "Test License Initial"
        }, { "x-admin-secret": env.ADMIN_SECRET }, env);

        assert(res.status === 200, "Admin create-license returns 200 OK");
        assert(res.data.ok === true, "Response ok is true");
        assert(/^SAN-[2-9A-Z]{4}-[2-9A-Z]{4}-[2-9A-Z]{4}$/.test(res.data.license.license_key), `License key matches format SAN-XXXX-XXXX-XXXX (got: ${res.data.license.license_key})`);
        assert(res.data.license.status === "ACTIVE", "New license status is ACTIVE");
        assert(res.data.license.max_devices === 2, "Max devices defaults to 2");

        createdKey = res.data.license.license_key;
        createdLicenseId = res.data.license.id;
    }

    // ------------------------------------------------------------------------
    // TEST 2: Device 1 Activation (Slot 1/2) + ECDSA Token Verification
    // ------------------------------------------------------------------------
    console.log("\n[Group 2: Activation & Device Quota Enforcement]");
    let device1Token = null;

    {
        const res = await requestWorker(worker, "POST", "/api/activate", {
            license_key: createdKey,
            hwid: "HWID-PC-01-MACBOOK",
            device_name: "MacBook Pro M2"
        }, {}, env);

        assert(res.status === 200, "Device 1 activation returns 200 OK");
        assert(res.data.ok === true, "Activation ok is true");
        assert(res.data.slot === 1, "Assigned slot is 1");
        assert(res.data.max_devices === 2, "Max devices is 2");
        assert(typeof res.data.token === "string" && res.data.token.split(".").length === 3, "Returns standard 3-part ECDSA JWT token");

        device1Token = res.data.token;

        // Verify token cryptographically
        const verifyRes = await verifySignedToken(device1Token, env);
        assert(verifyRes.valid === true, "ECDSA P-256 cryptographic signature is valid");
        assert(verifyRes.payload.license_key === createdKey, "Token payload contains correct license_key");
        assert(verifyRes.payload.hwid === "HWID-PC-01-MACBOOK", "Token payload contains correct HWID");
    }

    // ------------------------------------------------------------------------
    // TEST 3: Idempotent Re-activation for Same Device (Should not consume slot 2)
    // ------------------------------------------------------------------------
    {
        const res = await requestWorker(worker, "POST", "/api/activate", {
            license_key: createdKey,
            hwid: "HWID-PC-01-MACBOOK",
            device_name: "MacBook Pro M2 (Updated)"
        }, {}, env);

        assert(res.status === 200, "Re-activation of same HWID returns 200 OK");
        assert(res.data.slot === 1, "Slot remains 1 (idempotent, does not consume slot 2)");
    }

    // ------------------------------------------------------------------------
    // TEST 4: Device 2 Activation (Slot 2/2)
    // ------------------------------------------------------------------------
    {
        const res = await requestWorker(worker, "POST", "/api/activate", {
            license_key: createdKey,
            hwid: "HWID-PC-02-RYZEN",
            device_name: "Ryzen 9 Workstation"
        }, {}, env);

        assert(res.status === 200, "Device 2 activation returns 200 OK");
        assert(res.data.slot === 2, "Assigned slot is 2");
        assert(res.data.max_devices === 2, "Max devices is 2");
    }

    // ------------------------------------------------------------------------
    // TEST 5: Device 3 Activation Attempt (Must be Blocked / Device Limit Reached)
    // ------------------------------------------------------------------------
    {
        const res = await requestWorker(worker, "POST", "/api/activate", {
            license_key: createdKey,
            hwid: "HWID-PC-03-LAPTOP",
            device_name: "Asus ROG Laptop"
        }, {}, env);

        assert(res.status === 409, "Device 3 activation rejected with 409 Conflict");
        assert(res.data.ok === false, "Response ok is false");
        assert(res.data.status === "DEVICE_LIMIT_REACHED", "Status indicates DEVICE_LIMIT_REACHED");
        assert(res.data.current_devices === 2, "Current active devices reported as 2");
        assert(res.data.max_devices === 2, "Max devices reported as 2");
    }

    // ------------------------------------------------------------------------
    // TEST 6: Heartbeat Endpoint
    // ------------------------------------------------------------------------
    console.log("\n[Group 3: Heartbeat & Status Checking]");
    {
        // Valid registered device
        const res = await requestWorker(worker, "POST", "/api/heartbeat", {
            license_key: createdKey,
            hwid: "HWID-PC-01-MACBOOK"
        }, {}, env);

        assert(res.status === 200, "Heartbeat for registered device returns 200 OK");
        assert(res.data.status === "ACTIVE", "Status is ACTIVE");
        assert(typeof res.data.last_heartbeat === "string", "Updated last_heartbeat timestamp returned");

        // Unregistered device heartbeat
        const unregRes = await requestWorker(worker, "POST", "/api/heartbeat", {
            license_key: createdKey,
            hwid: "HWID-PC-UNREGISTERED"
        }, {}, env);

        assert(unregRes.status === 403, "Heartbeat for unregistered device rejected with 403 Forbidden");
        assert(unregRes.data.status === "UNREGISTERED_DEVICE", "Status indicates UNREGISTERED_DEVICE");
    }

    // ------------------------------------------------------------------------
    // TEST 7: Ban Toggle & Enforcement
    // ------------------------------------------------------------------------
    console.log("\n[Group 4: Admin Ban Toggle & Security Revocation]");
    {
        // Ban the license
        const banRes = await requestWorker(worker, "POST", "/api/admin/toggle-ban", {
            license_id: createdLicenseId,
            status: "BANNED"
        }, { "x-admin-secret": env.ADMIN_SECRET }, env);

        assert(banRes.status === 200, "Toggle ban API returns 200 OK");
        assert(banRes.data.status === "BANNED", "Status updated to BANNED");

        // Heartbeat should now be blocked
        const hbRes = await requestWorker(worker, "POST", "/api/heartbeat", {
            license_key: createdKey,
            hwid: "HWID-PC-01-MACBOOK"
        }, {}, env);

        assert(hbRes.status === 403, "Heartbeat on banned license returns 403 Forbidden");
        assert(hbRes.data.status === "BANNED", "Heartbeat status is BANNED");

        // Activation should now be blocked
        const actRes = await requestWorker(worker, "POST", "/api/activate", {
            license_key: createdKey,
            hwid: "HWID-PC-01-MACBOOK"
        }, {}, env);

        assert(actRes.status === 403, "Activation on banned license returns 403 Forbidden");
        assert(actRes.data.status === "BANNED", "Activation status is BANNED");

        // Unban the license
        const unbanRes = await requestWorker(worker, "POST", "/api/admin/toggle-ban", {
            license_id: createdLicenseId,
            status: "ACTIVE"
        }, { "x-admin-secret": env.ADMIN_SECRET }, env);

        assert(unbanRes.status === 200, "Unban returns 200 OK");
        assert(unbanRes.data.status === "ACTIVE", "Status restored to ACTIVE");

        // Heartbeat should work again
        const hbAfter = await requestWorker(worker, "POST", "/api/heartbeat", {
            license_key: createdKey,
            hwid: "HWID-PC-01-MACBOOK"
        }, {}, env);
        assert(hbAfter.data.status === "ACTIVE", "Heartbeat functions normally after unban");
    }

    // ------------------------------------------------------------------------
    // TEST 8: Admin Reset Device Slots (Customer migration to new PC)
    // ------------------------------------------------------------------------
    console.log("\n[Group 5: Admin Device Reset & Slot Migration]");
    {
        const resetRes = await requestWorker(worker, "POST", "/api/admin/reset-devices", {
            license_id: createdLicenseId
        }, { "x-admin-secret": env.ADMIN_SECRET }, env);

        assert(resetRes.status === 200, "Reset devices returns 200 OK");
        assert(resetRes.data.cleared_devices === 2, "Reported 2 cleared devices");

        // Previously rejected PC 3 should now activate cleanly into Slot 1
        const pc3Res = await requestWorker(worker, "POST", "/api/activate", {
            license_key: createdKey,
            hwid: "HWID-PC-03-LAPTOP",
            device_name: "Asus ROG Laptop"
        }, {}, env);

        assert(pc3Res.status === 200, "Device 3 now activates successfully after reset");
        assert(pc3Res.data.slot === 1, "Assigned slot is 1/2");
    }

    // ------------------------------------------------------------------------
    // TEST 9: Mayar.id Payment Webhook
    // ------------------------------------------------------------------------
    console.log("\n[Group 6: Payment Webhooks (Mayar & Gumroad)]");
    let mayarKey = null;

    {
        const mayarPayload = {
            event: "payment.received",
            data: {
                customer: {
                    name: "Dewi Motion",
                    email: "dewi@studio-jogja.com"
                },
                product_name: "SANTYPE PRO OFFLINE AI EDITION",
                amount: 499000,
                status: "SUCCESS"
            }
        };

        const res = await requestWorker(worker, "POST", "/webhook/mayar", mayarPayload, {}, env);
        assert(res.status === 200, "Mayar webhook returns 200 OK");
        assert(res.data.ok === true, "Mayar webhook ok is true");
        assert(res.data.tier === "PRO_OFFLINE_AI", "Tier automatically inferred as PRO_OFFLINE_AI");
        assert(res.data.buyer_email === "dewi@studio-jogja.com", "Buyer email correctly parsed");
        assert(/^SAN-[2-9A-Z]{4}-[2-9A-Z]{4}-[2-9A-Z]{4}$/.test(res.data.license_key), "Valid SAN key generated for Mayar buyer");

        mayarKey = res.data.license_key;

        // Activate immediately using the Mayar generated key
        const actRes = await requestWorker(worker, "POST", "/api/activate", {
            license_key: mayarKey,
            hwid: "HWID-DEWI-PC",
            device_name: "Dewi Studio PC"
        }, {}, env);

        assert(actRes.status === 200, "Mayar license activates immediately");
        assert(actRes.data.tier === "PRO_OFFLINE_AI", "Activated license tier matches Pro Offline AI");
    }

    // ------------------------------------------------------------------------
    // TEST 10: Gumroad Payment Webhook
    // ------------------------------------------------------------------------
    {
        const gumroadPayload = {
            email: "sarah@nycmotion.com",
            full_name: "Sarah Jenkins",
            product_name: "SANTYPE STUDIO MULTI-USER",
            sale_id: "GUMROAD_SALE_9981"
        };

        const res = await requestWorker(worker, "POST", "/webhook/gumroad", gumroadPayload, {}, env);
        assert(res.status === 200, "Gumroad webhook returns 200 OK");
        assert(res.data.tier === "STUDIO", "Tier correctly inferred as STUDIO");
        assert(res.data.max_devices === 5, "Studio tier granted 5 max device slots");
    }

    // ------------------------------------------------------------------------
    // TEST 11: Admin Metrics & Public Key Endpoint
    // ------------------------------------------------------------------------
    console.log("\n[Group 7: Metrics, Admin Dashboard & Public Key]");
    {
        const metricsRes = await requestWorker(worker, "GET", "/api/admin/metrics", null, {
            "x-admin-secret": env.ADMIN_SECRET
        }, env);

        assert(metricsRes.status === 200, "Admin metrics returns 200 OK");
        assert(metricsRes.data.total_licenses === 3, "Total licenses count is 3 (1 manual + 1 mayar + 1 gumroad)");
        assert(metricsRes.data.active_devices === 2, "Active devices count is 2 (1 on license 1 + 1 on Mayar license)");
        assert(metricsRes.data.banned_licenses === 0, "Banned licenses count is 0");

        // Public Key endpoint
        const pubKeyRes = await requestWorker(worker, "GET", "/api/public-key", null, {}, env);
        assert(pubKeyRes.status === 200, "Public key endpoint returns 200 OK");
        assert(pubKeyRes.data.jwk && pubKeyRes.data.jwk.kty === "EC", "Returns valid EC JWK public key");

        // Admin Dashboard HTML
        const adminHtmlRes = await requestWorker(worker, "GET", "/admin", null, {}, env);
        assert(adminHtmlRes.status === 200, "GET /admin returns 200 OK HTML");
        assert(typeof adminHtmlRes.data === "string" && adminHtmlRes.data.includes("Sanlab License Admin"), "Dashboard HTML contains expected Sanlab title");
    }

    // ------------------------------------------------------------------------
    // SUMMARY
    // ------------------------------------------------------------------------
    console.log("\n==================================================================");
    console.log(`  ALL TESTS COMPLETED: ${passedTests} / ${totalTests} PASSED (0 FAILED)`);
    console.log("==================================================================\n");
}

runTests().catch((err) => {
    console.error("\nTest suite crashed with unexpected error:", err);
    process.exit(1);
});
