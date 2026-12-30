// ============================================================================
// SANTYPE & SANSHAPE LICENSE ENGINE — CLOUDFLARE WORKER ROUTER & APIS
// High-Performance Licensing, Cryptographic Signing, Webhooks, Portal & Admin
// ============================================================================

import {
    generateLicenseKey,
    createSignedToken,
    getSigningKeys
} from "./crypto.js";

import {
    getLicenseByKey,
    getLicenseByOrderId,
    getLicenseByIdentifier,
    getLicenseById,
    countDevicesForLicense,
    findDevice,
    registerDevice,
    touchDeviceHeartbeat,
    resetDevicesForLicense,
    deleteDeviceById,
    deleteLicenseById,
    toggleBanLicense,
    freezeLicense,
    countDistinctAttemptedHwids,
    createLicense,
    getMetrics,
    listLicensesWithDevices,
    addAuditLog
} from "./db.js";

import { renderAdminDashboardHtml } from "./adminView.js";
import { renderClaimPortalHtml } from "./claimView.js";

/**
 * Standard CORS & JSON response helpers
 */
const CORS_HEADERS = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, x-admin-secret, Authorization",
    "Access-Control-Max-Age": "86400"
};

function jsonResponse(data, status = 200, extraHeaders = {}) {
    return new Response(JSON.stringify(data), {
        status,
        headers: {
            "Content-Type": "application/json; charset=utf-8",
            ...CORS_HEADERS,
            ...extraHeaders
        }
    });
}

function errorResponse(error, status = 400, extra = {}) {
    return jsonResponse({ ok: false, error, ...extra }, status);
}

/**
 * Parse JSON or URL-encoded body safely
 */
async function parseRequestBody(request) {
    const contentType = request.headers.get("content-type") || "";
    if (contentType.includes("application/json")) {
        try {
            return await request.json();
        } catch (_) {
            return {};
        }
    } else if (contentType.includes("application/x-www-form-urlencoded")) {
        const text = await request.text();
        const params = new URLSearchParams(text);
        const obj = {};
        for (const [k, v] of params.entries()) {
            obj[k] = v;
        }
        return obj;
    }
    return {};
}

/**
 * Admin Secret Header / Query Param Validator
 */
function isAuthorizedAdmin(request, env) {
    const headerSecret = request.headers.get("x-admin-secret");
    const configuredSecret = env.ADMIN_SECRET || "SanlabAdmin#2026!Santype";

    if (headerSecret && headerSecret === configuredSecret) {
        return true;
    }

    try {
        const url = new URL(request.url);
        const qSecret = url.searchParams.get("secret");
        if (qSecret && qSecret === configuredSecret) {
            return true;
        }
    } catch (_) {}

    return false;
}

export default {
    async fetch(request, env, ctx) {
        const url = new URL(request.url);
        const path = url.pathname;
        const method = request.method.toUpperCase();

        // 1. CORS Preflight
        if (method === "OPTIONS") {
            return new Response(null, { status: 204, headers: CORS_HEADERS });
        }

        const db = env.sanlab_licenses_db;
        if (!db) {
            return errorResponse("D1 database binding 'sanlab_licenses_db' is not configured.", 500);
        }

        try {
            // ================================================================
            // PUBLIC WEB CLAIM PORTAL (GET /claim)
            // ================================================================
            if (path === "/claim" && method === "GET") {
                const html = renderClaimPortalHtml(env);
                return new Response(html, {
                    status: 200,
                    headers: {
                        "Content-Type": "text/html; charset=utf-8",
                        "Cache-Control": "public, max-age=60"
                    }
                });
            }

            // ================================================================
            // PUBLIC LICENSING API: POST /api/claim
            // Allows users to claim a license using Order ID or License Key
            // Enforces 2-device quota & Auto-Freeze engine (> 5 distinct HWIDs)
            // ================================================================
            if (path === "/api/claim" && method === "POST") {
                const body = await parseRequestBody(request);
                const identifier = body.identifier || body.order_id || body.license_key;
                const hwid = body.hwid;
                const device_name = body.device_name || "Workstation";

                if (!identifier || !hwid) {
                    return errorResponse("Order ID / License Key dan HWID mesin wajib diisi.", 400);
                }

                const cleanId = String(identifier).trim();
                const cleanHwid = String(hwid).trim();

                const license = await getLicenseByIdentifier(db, cleanId);

                if (!license) {
                    await addAuditLog(db, "CLAIM_FAIL_NOT_FOUND", { identifier: cleanId, hwid: cleanHwid });
                    return errorResponse("Order ID atau License Key tidak ditemukan. Pastikan data yang Anda masukkan sesuai.", 404, {
                        status: "NOT_FOUND"
                    });
                }

                if (license.status === "BANNED") {
                    await addAuditLog(db, "CLAIM_BLOCKED_BANNED", { key: license.license_key, order_id: license.order_id, hwid: cleanHwid });
                    return errorResponse("Lisensi ini telah dinonaktifkan atau diblokir oleh administrator.", 403, {
                        status: "BANNED"
                    });
                }

                if (license.status === "FROZEN_SUSPICIOUS") {
                    await addAuditLog(db, "CLAIM_BLOCKED_FROZEN", { key: license.license_key, order_id: license.order_id, hwid: cleanHwid });
                    return errorResponse("Lisensi ini dibekukan sementara karena terdeteksi aktivitas mencurigakan. Hubungi @sanlab.studio.", 403, {
                        status: "FROZEN_SUSPICIOUS"
                    });
                }

                const existingDevice = await findDevice(db, license.id, cleanHwid);

                // Auto-Freeze Security Check: If new HWID and already attempted across > 5 HWIDs
                if (!existingDevice) {
                    const distinctCount = await countDistinctAttemptedHwids(db, license.id, license.license_key, license.order_id);
                    if (distinctCount >= 5) {
                        await freezeLicense(db, license.id, `Claim attempt from >5 distinct HWIDs (Attempted HWID: ${cleanHwid.substring(0, 15)}...)`);
                        await addAuditLog(db, "AUTO_FREEZE_TRIGGERED", {
                            key: license.license_key,
                            order_id: license.order_id,
                            hwid: cleanHwid,
                            distinct_count: distinctCount + 1
                        });
                        return errorResponse(
                            "Terdeteksi percobaan aktivasi dari lebih dari 5 perangkat berbeda. Lisensi ini telah otomatis dibekukan demi keamanan. Silakan hubungi @sanlab.studio.",
                            403,
                            { status: "FROZEN_SUSPICIOUS" }
                        );
                    }
                }

                if (existingDevice) {
                    // Idempotent reactivation & heartbeat update
                    await touchDeviceHeartbeat(db, existingDevice.id, device_name);
                    const currentCount = await countDevicesForLicense(db, license.id);

                    const token = await createSignedToken({
                        license_key: license.license_key,
                        order_id: license.order_id || null,
                        buyer_name: license.buyer_name,
                        buyer_email: license.buyer_email,
                        tier: license.tier,
                        hwid: cleanHwid,
                        device_name: device_name || existingDevice.device_name || "PC",
                        status: "ACTIVE",
                        slot: currentCount,
                        max_devices: license.max_devices,
                        iat: Math.floor(Date.now() / 1000),
                        exp: Math.floor(Date.now() / 1000) + (365 * 24 * 3600)
                    }, env);

                    await addAuditLog(db, "CLAIM_EXISTING_DEVICE", {
                        key: license.license_key,
                        order_id: license.order_id,
                        hwid: cleanHwid
                    });

                    return jsonResponse({
                        ok: true,
                        status: "ACTIVE",
                        message: "Lisensi berhasil dikonfirmasi ulang untuk perangkat ini.",
                        license_key: license.license_key,
                        order_id: license.order_id,
                        buyer_name: license.buyer_name,
                        buyer_email: license.buyer_email,
                        tier: license.tier,
                        hwid: cleanHwid,
                        slot: currentCount,
                        max_devices: license.max_devices,
                        token
                    });
                }

                // New Device Binding: Quota check
                const currentCount = await countDevicesForLicense(db, license.id);
                if (currentCount >= license.max_devices) {
                    await addAuditLog(db, "CLAIM_FAIL_QUOTA", {
                        key: license.license_key,
                        order_id: license.order_id,
                        hwid: cleanHwid,
                        current: currentCount,
                        max: license.max_devices
                    });

                    return errorResponse(
                        `Batas kuota perangkat tercapai (${currentCount}/${license.max_devices} PC). Hubungi @sanlab.studio jika Anda berganti komputer.`,
                        409,
                        {
                            status: "DEVICE_LIMIT_REACHED",
                            current_devices: currentCount,
                            max_devices: license.max_devices
                        }
                    );
                }

                // Register new device
                await registerDevice(db, license.id, cleanHwid, device_name || "Workstation");
                const newSlot = currentCount + 1;

                const token = await createSignedToken({
                    license_key: license.license_key,
                    order_id: license.order_id || null,
                    buyer_name: license.buyer_name,
                    buyer_email: license.buyer_email,
                    tier: license.tier,
                    hwid: cleanHwid,
                    device_name: device_name || "Workstation",
                    status: "ACTIVE",
                    slot: newSlot,
                    max_devices: license.max_devices,
                    iat: Math.floor(Date.now() / 1000),
                    exp: Math.floor(Date.now() / 1000) + (365 * 24 * 3600)
                }, env);

                await addAuditLog(db, "CLAIM_SUCCESS_NEW_DEVICE", {
                    key: license.license_key,
                    order_id: license.order_id,
                    hwid: cleanHwid,
                    slot: newSlot,
                    max: license.max_devices
                });

                return jsonResponse({
                    ok: true,
                    status: "ACTIVE",
                    message: "Lisensi berhasil diklaim dan perangkat terdaftar.",
                    license_key: license.license_key,
                    order_id: license.order_id,
                    buyer_name: license.buyer_name,
                    buyer_email: license.buyer_email,
                    tier: license.tier,
                    hwid: cleanHwid,
                    slot: newSlot,
                    max_devices: license.max_devices,
                    token
                });
            }

            // ================================================================
            // PUBLIC CLIENT API: POST /api/activate
            // Activated directly by CEP extension in After Effects
            // Accepts License Key (SAN-XXXX) OR Order ID (sale_xxxx / INV-xxxx)
            // ================================================================
            if (path === "/api/activate" && method === "POST") {
                const body = await parseRequestBody(request);
                const identifier = body.license_key || body.order_id || body.identifier;
                const hwid = body.hwid;
                const device_name = body.device_name;

                if (!identifier || !hwid) {
                    return errorResponse("Missing required parameters: 'license_key' (or 'order_id') and 'hwid'.", 400);
                }

                const cleanId = String(identifier).trim();
                const cleanHwid = String(hwid).trim();

                const license = await getLicenseByIdentifier(db, cleanId);

                if (!license) {
                    await addAuditLog(db, "ACTIVATE_FAIL_NOT_FOUND", { identifier: cleanId, hwid: cleanHwid });
                    return errorResponse("Lisensi tidak ditemukan. Periksa kembali license key atau Order ID Anda.", 404, {
                        status: "NOT_FOUND"
                    });
                }

                if (license.status === "BANNED") {
                    await addAuditLog(db, "ACTIVATE_BLOCKED_BANNED", { key: license.license_key, hwid: cleanHwid });
                    return errorResponse("Lisensi ini telah dinonaktifkan atau diblokir oleh administrator.", 403, {
                        status: "BANNED"
                    });
                }

                if (license.status === "FROZEN_SUSPICIOUS") {
                    await addAuditLog(db, "ACTIVATE_BLOCKED_FROZEN", { key: license.license_key, hwid: cleanHwid });
                    return errorResponse("Lisensi ini dibekukan sementara karena terdeteksi aktivitas mencurigakan. Hubungi @sanlab.studio.", 403, {
                        status: "FROZEN_SUSPICIOUS"
                    });
                }

                const existingDevice = await findDevice(db, license.id, cleanHwid);

                // Auto-Freeze Security Check
                if (!existingDevice) {
                    const distinctCount = await countDistinctAttemptedHwids(db, license.id, license.license_key, license.order_id);
                    if (distinctCount >= 5) {
                        await freezeLicense(db, license.id, `Activation attempt from >5 distinct HWIDs (HWID: ${cleanHwid.substring(0, 15)}...)`);
                        await addAuditLog(db, "AUTO_FREEZE_TRIGGERED", {
                            key: license.license_key,
                            order_id: license.order_id,
                            hwid: cleanHwid,
                            distinct_count: distinctCount + 1
                        });
                        return errorResponse(
                            "Terdeteksi percobaan aktivasi dari lebih dari 5 perangkat berbeda. Lisensi ini telah otomatis dibekukan demi keamanan. Silakan hubungi @sanlab.studio.",
                            403,
                            { status: "FROZEN_SUSPICIOUS" }
                        );
                    }
                }

                if (existingDevice) {
                    // Idempotent reactivation & heartbeat update
                    await touchDeviceHeartbeat(db, existingDevice.id, device_name);
                    const currentCount = await countDevicesForLicense(db, license.id);

                    const token = await createSignedToken({
                        license_key: license.license_key,
                        order_id: license.order_id || null,
                        buyer_name: license.buyer_name,
                        buyer_email: license.buyer_email,
                        tier: license.tier,
                        hwid: cleanHwid,
                        device_name: device_name || existingDevice.device_name || "PC",
                        status: "ACTIVE",
                        slot: currentCount,
                        max_devices: license.max_devices,
                        iat: Math.floor(Date.now() / 1000),
                        exp: Math.floor(Date.now() / 1000) + (365 * 24 * 3600)
                    }, env);

                    await addAuditLog(db, "ACTIVATE_EXISTING_DEVICE", {
                        key: license.license_key,
                        hwid: cleanHwid,
                        device_name: device_name || existingDevice.device_name
                    });

                    return jsonResponse({
                        ok: true,
                        status: "ACTIVE",
                        message: "Perangkat Anda berhasil diaktivasi ulang (slot terdaftar).",
                        license_key: license.license_key,
                        order_id: license.order_id,
                        tier: license.tier,
                        buyer_name: license.buyer_name,
                        slot: currentCount,
                        max_devices: license.max_devices,
                        token
                    });
                }

                // New Device Binding: Check quota limit
                const currentCount = await countDevicesForLicense(db, license.id);
                if (currentCount >= license.max_devices) {
                    await addAuditLog(db, "ACTIVATE_FAIL_QUOTA_REACHED", {
                        key: license.license_key,
                        hwid: cleanHwid,
                        current: currentCount,
                        max: license.max_devices
                    });

                    return errorResponse(
                        `Batas kuota perangkat tercapai (${currentCount}/${license.max_devices} PC). Silakan hubungi @sanlab.studio atau buka portal klaim untuk memindahkan lisensi.`,
                        409,
                        {
                            status: "DEVICE_LIMIT_REACHED",
                            current_devices: currentCount,
                            max_devices: license.max_devices
                        }
                    );
                }

                // Register new device
                await registerDevice(db, license.id, cleanHwid, device_name || "PC Workstation");
                const newSlot = currentCount + 1;

                const token = await createSignedToken({
                    license_key: license.license_key,
                    order_id: license.order_id || null,
                    buyer_name: license.buyer_name,
                    buyer_email: license.buyer_email,
                    tier: license.tier,
                    hwid: cleanHwid,
                    device_name: device_name || "PC Workstation",
                    status: "ACTIVE",
                    slot: newSlot,
                    max_devices: license.max_devices,
                    iat: Math.floor(Date.now() / 1000),
                    exp: Math.floor(Date.now() / 1000) + (365 * 24 * 3600)
                }, env);

                await addAuditLog(db, "ACTIVATE_NEW_DEVICE", {
                    key: license.license_key,
                    hwid: cleanHwid,
                    slot: newSlot,
                    max: license.max_devices
                });

                return jsonResponse({
                    ok: true,
                    status: "ACTIVE",
                    message: "Perangkat baru berhasil diaktivasi.",
                    license_key: license.license_key,
                    order_id: license.order_id,
                    tier: license.tier,
                    buyer_name: license.buyer_name,
                    slot: newSlot,
                    max_devices: license.max_devices,
                    token
                });
            }

            // --- B. POST /api/heartbeat ---
            if (path === "/api/heartbeat" && method === "POST") {
                const body = await parseRequestBody(request);
                const identifier = body.license_key || body.order_id || body.identifier;
                const hwid = body.hwid;
                const device_name = body.device_name;

                if (!identifier || !hwid) {
                    return errorResponse("Missing required parameters: 'license_key' and 'hwid'.", 400);
                }

                const cleanId = String(identifier).trim();
                const cleanHwid = String(hwid).trim();
                const license = await getLicenseByIdentifier(db, cleanId);

                if (!license) {
                    return jsonResponse({ ok: false, status: "NOT_FOUND", error: "Lisensi tidak ditemukan." }, 404);
                }

                if (license.status === "BANNED") {
                    return jsonResponse({
                        ok: false,
                        status: "BANNED",
                        error: "Lisensi ini telah dinonaktifkan atau diblokir oleh administrator."
                    }, 403);
                }

                if (license.status === "FROZEN_SUSPICIOUS") {
                    return jsonResponse({
                        ok: false,
                        status: "FROZEN_SUSPICIOUS",
                        error: "Lisensi ini dibekukan sementara karena terdeteksi aktivitas mencurigakan. Hubungi @sanlab.studio."
                    }, 403);
                }

                const device = await findDevice(db, license.id, cleanHwid);
                if (!device) {
                    return jsonResponse({
                        ok: false,
                        status: "UNREGISTERED_DEVICE",
                        error: "Perangkat belum terikat pada lisensi ini. Silakan jalankan aktivasi."
                    }, 403);
                }

                await touchDeviceHeartbeat(db, device.id, device_name);

                return jsonResponse({
                    ok: true,
                    status: "ACTIVE",
                    tier: license.tier,
                    max_devices: license.max_devices,
                    last_heartbeat: new Date().toISOString()
                });
            }

            // --- C. GET /api/public-key ---
            if (path === "/api/public-key" && method === "GET") {
                const { publicJwk } = await getSigningKeys(env);
                return jsonResponse({ ok: true, jwk: publicJwk });
            }

            // ================================================================
            // PAYMENT WEBHOOKS (Mayar.id & Gumroad)
            // ================================================================

            // --- D. POST /webhook/mayar ---
            if (path === "/webhook/mayar" && method === "POST") {
                const payload = await parseRequestBody(request);

                const dataObj = payload.data || payload;
                const customer = dataObj.customer || {};
                const buyerName = customer.name || dataObj.customer_name || payload.customer_name || "Mayar Buyer";
                const buyerEmail = customer.email || dataObj.customer_email || payload.customer_email || "buyer@mayar.id";
                const prodName = String(dataObj.product_name || payload.product_name || "").toLowerCase();

                const orderId = String(dataObj.transaction_id || dataObj.payment_id || dataObj.id || payload.transaction_id || `INV-${Date.now()}`).trim();

                let tier = "STANDARD";
                let maxDevices = 2;
                if (prodName.includes("studio") || prodName.includes("team")) {
                    tier = "STUDIO";
                    maxDevices = 5;
                } else if (prodName.includes("offline") || prodName.includes("ai") || prodName.includes("pro")) {
                    tier = "PRO_OFFLINE_AI";
                    maxDevices = 2;
                }

                const newKey = generateLicenseKey();
                const notes = `Mayar Payment Webhook [Amount: ${dataObj.amount || payload.amount || 'N/A'}] [Order: ${orderId}]`;

                const created = await createLicense(db, {
                    license_key: newKey,
                    order_id: orderId,
                    buyer_name: buyerName,
                    buyer_email: buyerEmail,
                    tier,
                    max_devices: maxDevices,
                    status: "ACTIVE",
                    notes
                });

                await addAuditLog(db, "WEBHOOK_MAYAR_ISSUED", {
                    key: newKey,
                    order_id: orderId,
                    email: buyerEmail,
                    tier,
                    amount: dataObj.amount
                });

                return jsonResponse({
                    ok: true,
                    message: "Lisensi SANTYPE berhasil dibuat dari pembayaran Mayar.id.",
                    license_key: created.license_key,
                    order_id: created.order_id,
                    buyer_name: created.buyer_name,
                    buyer_email: created.buyer_email,
                    tier: created.tier,
                    max_devices: created.max_devices
                });
            }

            // --- E. POST /webhook/gumroad ---
            if (path === "/webhook/gumroad" && method === "POST") {
                const payload = await parseRequestBody(request);

                const buyerEmail = payload.email || payload.buyer_email || "buyer@gumroad.com";
                const buyerName = payload.full_name || payload.buyer_name || payload.name || "Gumroad Customer";
                const prodName = String(payload.product_name || payload.variants || "").toLowerCase();
                const orderId = String(payload.sale_id || payload.order_number || payload.product_id || `sale_${Date.now()}`).trim();

                let tier = "STANDARD";
                let maxDevices = 2;
                if (prodName.includes("studio")) {
                    tier = "STUDIO";
                    maxDevices = 5;
                } else if (prodName.includes("offline") || prodName.includes("ai") || prodName.includes("pro")) {
                    tier = "PRO_OFFLINE_AI";
                    maxDevices = 2;
                }

                // Check if license already exists for this order_id
                const existingOrder = await getLicenseByOrderId(db, orderId);
                if (existingOrder) {
                    await addAuditLog(db, "WEBHOOK_GUMROAD_EXISTS", { order_id: orderId, key: existingOrder.license_key });
                    return jsonResponse({
                        ok: true,
                        message: "Lisensi untuk Order ID ini sudah ada.",
                        license_key: existingOrder.license_key,
                        order_id: existingOrder.order_id,
                        buyer_email: existingOrder.buyer_email,
                        tier: existingOrder.tier
                    });
                }

                const newKey = generateLicenseKey();
                const notes = `Gumroad Ping [Sale ID: ${orderId}]`;

                const created = await createLicense(db, {
                    license_key: newKey,
                    order_id: orderId,
                    buyer_name: buyerName,
                    buyer_email: buyerEmail,
                    tier,
                    max_devices: maxDevices,
                    status: "ACTIVE",
                    notes
                });

                await addAuditLog(db, "WEBHOOK_GUMROAD_ISSUED", {
                    key: newKey,
                    order_id: orderId,
                    email: buyerEmail,
                    tier
                });

                return jsonResponse({
                    ok: true,
                    message: "Lisensi SANTYPE berhasil dibuat dari Gumroad Ping.",
                    license_key: created.license_key,
                    order_id: created.order_id,
                    buyer_name: created.buyer_name,
                    buyer_email: created.buyer_email,
                    tier: created.tier,
                    max_devices: created.max_devices
                });
            }

            // ================================================================
            // WEB ADMIN DASHBOARD & SECURE ADMIN APIS
            // ================================================================

            // --- F. GET /admin ---
            if (path === "/admin" && method === "GET") {
                const html = renderAdminDashboardHtml(env);
                return new Response(html, {
                    status: 200,
                    headers: {
                        "Content-Type": "text/html; charset=utf-8",
                        "Cache-Control": "no-cache, no-store, must-revalidate"
                    }
                });
            }

            // --- G. ADMIN API: GET /api/admin/metrics ---
            if (path === "/api/admin/metrics" && method === "GET") {
                if (!isAuthorizedAdmin(request, env)) {
                    return errorResponse("Unauthorized: Admin Secret Key diperlukan.", 401);
                }
                const metrics = await getMetrics(db);
                return jsonResponse({ ok: true, ...metrics });
            }

            // --- H. ADMIN API: GET /api/admin/licenses ---
            if (path === "/api/admin/licenses" && method === "GET") {
                if (!isAuthorizedAdmin(request, env)) {
                    return errorResponse("Unauthorized: Admin Secret Key diperlukan.", 401);
                }
                const search = url.searchParams.get("search") || "";
                const status = url.searchParams.get("status") || "ALL";
                const limit = parseInt(url.searchParams.get("limit") || "200", 10);
                const offset = parseInt(url.searchParams.get("offset") || "0", 10);

                const licenses = await listLicensesWithDevices(db, { search, status, limit, offset });
                return jsonResponse({ ok: true, licenses });
            }

            // --- I. ADMIN API: POST /api/admin/create-license ---
            if (path === "/api/admin/create-license" && method === "POST") {
                if (!isAuthorizedAdmin(request, env)) {
                    return errorResponse("Unauthorized: Admin Secret Key diperlukan.", 401);
                }
                const body = await parseRequestBody(request);
                const { buyer_name, buyer_email, order_id, tier, max_devices, notes, license_key } = body;

                if (!buyer_name || !buyer_email) {
                    return errorResponse("Nama dan Email pembeli wajib diisi.", 400);
                }

                const keyToUse = license_key ? String(license_key).trim().toUpperCase() : generateLicenseKey();

                const created = await createLicense(db, {
                    license_key: keyToUse,
                    order_id: order_id ? String(order_id).trim() : null,
                    buyer_name,
                    buyer_email,
                    tier: tier || "STANDARD",
                    max_devices: max_devices || 2,
                    status: "ACTIVE",
                    notes: notes || "Manual Admin Creation"
                });

                await addAuditLog(db, "ADMIN_CREATE_LICENSE", {
                    key: created.license_key,
                    order_id: created.order_id,
                    email: created.buyer_email
                });
                return jsonResponse({ ok: true, license: created });
            }

            // --- J. ADMIN API: POST /api/admin/reset-devices ---
            if (path === "/api/admin/reset-devices" && method === "POST") {
                if (!isAuthorizedAdmin(request, env)) {
                    return errorResponse("Unauthorized: Admin Secret Key diperlukan.", 401);
                }
                const body = await parseRequestBody(request);
                const { license_id } = body;

                if (!license_id) {
                    return errorResponse("license_id wajib disertakan.", 400);
                }

                const clearedChanges = await resetDevicesForLicense(db, license_id);
                await addAuditLog(db, "ADMIN_RESET_DEVICES", { license_id, cleared_devices: clearedChanges });

                return jsonResponse({
                    ok: true,
                    message: "Slot perangkat PC berhasil di-reset menjadi 0.",
                    cleared_devices: clearedChanges
                });
            }

            // --- K. ADMIN API: POST /api/admin/toggle-ban ---
            if (path === "/api/admin/toggle-ban" && method === "POST") {
                if (!isAuthorizedAdmin(request, env)) {
                    return errorResponse("Unauthorized: Admin Secret Key diperlukan.", 401);
                }
                const body = await parseRequestBody(request);
                const { license_id, status } = body;

                if (!license_id || !status) {
                    return errorResponse("license_id dan status (ACTIVE / BANNED / FROZEN_SUSPICIOUS) wajib disertakan.", 400);
                }

                const validStatuses = ["ACTIVE", "BANNED", "FROZEN_SUSPICIOUS"];
                const newStatus = validStatuses.includes(status) ? status : "ACTIVE";

                await toggleBanLicense(db, license_id, newStatus);
                await addAuditLog(db, "ADMIN_TOGGLE_BAN", { license_id, new_status: newStatus });

                return jsonResponse({
                    ok: true,
                    message: `Status lisensi berhasil diubah menjadi ${newStatus}.`,
                    status: newStatus
                });
            }

            // --- L. ADMIN API: POST /api/admin/delete-device ---
            if (path === "/api/admin/delete-device" && method === "POST") {
                if (!isAuthorizedAdmin(request, env)) {
                    return errorResponse("Unauthorized: Admin Secret Key diperlukan.", 401);
                }
                const body = await parseRequestBody(request);
                const { device_id, license_id } = body;

                if (!device_id) {
                    return errorResponse("device_id wajib disertakan.", 400);
                }

                await deleteDeviceById(db, device_id);
                await addAuditLog(db, "ADMIN_DELETE_DEVICE", { device_id, license_id: license_id || null });

                return jsonResponse({
                    ok: true,
                    message: "Perangkat berhasil dihapus dari sistem."
                });
            }

            // --- M. ADMIN API: POST /api/admin/delete-license ---
            if (path === "/api/admin/delete-license" && method === "POST") {
                if (!isAuthorizedAdmin(request, env)) {
                    return errorResponse("Unauthorized: Admin Secret Key diperlukan.", 401);
                }
                const body = await parseRequestBody(request);
                const { license_id } = body;

                if (!license_id) {
                    return errorResponse("license_id wajib disertakan.", 400);
                }

                await deleteLicenseById(db, license_id);
                await addAuditLog(db, "ADMIN_DELETE_LICENSE", { license_id });

                return jsonResponse({
                    ok: true,
                    message: "Lisensi dan seluruh riwayat perangkat terikat berhasil dihapus permanen."
                });
            }

            // --- N. ADMIN API: POST /api/admin/test-webhook ---
            // Simulates Gumroad Ping or Mayar Webhook to test integration
            if (path === "/api/admin/test-webhook" && method === "POST") {
                if (!isAuthorizedAdmin(request, env)) {
                    return errorResponse("Unauthorized: Admin Secret Key diperlukan.", 401);
                }
                const body = await parseRequestBody(request);
                const platform = String(body.platform || "gumroad").toLowerCase();
                const randomId = Math.random().toString(36).substring(2, 7).toUpperCase();

                let testOrderId = "";
                let buyerName = "";
                let buyerEmail = "";
                let notes = "";

                if (platform === "mayar") {
                    testOrderId = `INV-TEST-${Date.now().toString().slice(-6)}`;
                    buyerName = body.buyer_name || "Pembeli Uji Coba Mayar";
                    buyerEmail = body.buyer_email || `mayar.tester_${randomId.toLowerCase()}@sanlab.test`;
                    notes = `[TEST SIMULASI MAYAR] Webhook ping test - Amount: Rp 249.000`;
                } else {
                    testOrderId = `sale_test_${randomId}`;
                    buyerName = body.buyer_name || "Gumroad Test Buyer";
                    buyerEmail = body.buyer_email || `gumroad.tester_${randomId.toLowerCase()}@sanlab.test`;
                    notes = `[TEST SIMULASI GUMROAD] Ping test - Sale ID: ${testOrderId}`;
                }

                const newKey = generateLicenseKey();
                const tier = body.tier || "PRO_OFFLINE_AI";
                const maxDevices = (tier === "STUDIO") ? 5 : 2;

                const created = await createLicense(db, {
                    license_key: newKey,
                    order_id: testOrderId,
                    buyer_name: buyerName,
                    buyer_email: buyerEmail,
                    tier,
                    max_devices: maxDevices,
                    status: "ACTIVE",
                    notes
                });

                await addAuditLog(db, "ADMIN_SIMULATE_WEBHOOK", {
                    platform,
                    order_id: testOrderId,
                    key: newKey,
                    email: buyerEmail
                });

                return jsonResponse({
                    ok: true,
                    platform,
                    message: `Simulasi webhook ${platform.toUpperCase()} berhasil! Order ID & Lisensi baru berhasil dibuat di D1.`,
                    license: created
                });
            }

            // Route Not Found
            return errorResponse(`Endpoint '${path}' tidak ditemukan.`, 404);

        } catch (err) {
            console.error("[Sanlab License Engine Unhandled Error]", err);
            return errorResponse(err.message || "Internal Server Error", 500);
        }
    }
};
