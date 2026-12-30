// ============================================================================
// SANTYPE & SANSHAPE LICENSE ENGINE — DATABASE REPOSITORY (D1)
// Compatible with: Cloudflare D1 & Node.js SQLite Emulation
// Features: Order ID Verification, Auto-Freeze Security & Multi-Device Quota
// ============================================================================

/**
 * Execute D1 statement safely and normalize return format
 */
export async function getLicenseByKey(db, licenseKey) {
    if (!db || !licenseKey) return null;
    const cleanKey = String(licenseKey).trim().toUpperCase();
    const stmt = db.prepare("SELECT * FROM licenses WHERE license_key = ? LIMIT 1").bind(cleanKey);
    return await stmt.first();
}

export async function getLicenseByOrderId(db, orderId) {
    if (!db || !orderId) return null;
    const cleanOrder = String(orderId).trim();
    const stmt = db.prepare("SELECT * FROM licenses WHERE order_id = ? LIMIT 1").bind(cleanOrder);
    return await stmt.first();
}

/**
 * Universal lookup by either Order ID (Gumroad / Mayar) OR License Key (SAN-XXXX)
 */
export async function getLicenseByIdentifier(db, identifier) {
    if (!db || !identifier) return null;
    const clean = String(identifier).trim();
    const cleanUpper = clean.toUpperCase();

    // 1. Try exact match on order_id
    let row = await db.prepare("SELECT * FROM licenses WHERE order_id = ? LIMIT 1").bind(clean).first();
    if (row) return row;

    // 2. Try match on license_key
    row = await db.prepare("SELECT * FROM licenses WHERE license_key = ? LIMIT 1").bind(cleanUpper).first();
    if (row) return row;

    // 3. Try case-insensitive order_id fallback
    row = await db.prepare("SELECT * FROM licenses WHERE order_id = ? COLLATE NOCASE LIMIT 1").bind(clean).first();
    return row || null;
}

export async function getLicenseById(db, id) {
    if (!db || !id) return null;
    const stmt = db.prepare("SELECT * FROM licenses WHERE id = ? LIMIT 1").bind(id);
    return await stmt.first();
}

export async function getDevicesForLicense(db, licenseId) {
    if (!db || !licenseId) return [];
    const stmt = db.prepare(
        "SELECT id, license_id, hwid, device_name, activated_at, last_heartbeat FROM devices WHERE license_id = ? ORDER BY activated_at ASC"
    ).bind(licenseId);
    const res = await stmt.all();
    return res.results || res || [];
}

export async function countDevicesForLicense(db, licenseId) {
    if (!db || !licenseId) return 0;
    const stmt = db.prepare("SELECT COUNT(*) as count FROM devices WHERE license_id = ?").bind(licenseId);
    const row = await stmt.first();
    return row ? Number(row.count || 0) : 0;
}

export async function findDevice(db, licenseId, hwid) {
    if (!db || !licenseId || !hwid) return null;
    const stmt = db.prepare("SELECT * FROM devices WHERE license_id = ? AND hwid = ? LIMIT 1").bind(licenseId, hwid);
    return await stmt.first();
}

export async function registerDevice(db, licenseId, hwid, deviceName = "Unknown Device") {
    if (!db || !licenseId || !hwid) return null;
    const stmt = db.prepare(
        `INSERT INTO devices (license_id, hwid, device_name, activated_at, last_heartbeat)
         VALUES (?, ?, ?, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)`
    ).bind(licenseId, hwid, deviceName);
    return await stmt.run();
}

export async function touchDeviceHeartbeat(db, deviceId, deviceName = null) {
    if (!db || !deviceId) return null;
    if (deviceName) {
        const stmt = db.prepare(
            "UPDATE devices SET last_heartbeat = CURRENT_TIMESTAMP, device_name = ? WHERE id = ?"
        ).bind(deviceName, deviceId);
        return await stmt.run();
    } else {
        const stmt = db.prepare(
            "UPDATE devices SET last_heartbeat = CURRENT_TIMESTAMP WHERE id = ?"
        ).bind(deviceId);
        return await stmt.run();
    }
}

export async function resetDevicesForLicense(db, licenseId) {
    if (!db || !licenseId) return 0;
    const stmt = db.prepare("DELETE FROM devices WHERE license_id = ?").bind(licenseId);
    const res = await stmt.run();
    return res.meta ? res.meta.changes : (res.changes || 0);
}

export async function deleteDeviceById(db, deviceId) {
    if (!db || !deviceId) return null;
    const stmt = db.prepare("DELETE FROM devices WHERE id = ?").bind(deviceId);
    return await stmt.run();
}

export async function deleteLicenseById(db, licenseId) {
    if (!db || !licenseId) return null;
    // 1. Delete associated devices first
    await db.prepare("DELETE FROM devices WHERE license_id = ?").bind(licenseId).run();
    // 2. Delete license
    const stmt = db.prepare("DELETE FROM licenses WHERE id = ?").bind(licenseId);
    return await stmt.run();
}

export async function toggleBanLicense(db, licenseId, newStatus) {
    if (!db || !licenseId) return null;
    const valid = ["ACTIVE", "BANNED", "FROZEN_SUSPICIOUS"];
    const status = valid.includes(newStatus) ? newStatus : "ACTIVE";
    const stmt = db.prepare("UPDATE licenses SET status = ? WHERE id = ?").bind(status, licenseId);
    return await stmt.run();
}

export async function freezeLicense(db, licenseId, reason = "Suspicious claim activity (> 5 distinct HWIDs)") {
    if (!db || !licenseId) return null;
    const stmt = db.prepare(
        "UPDATE licenses SET status = 'FROZEN_SUSPICIOUS', notes = COALESCE(notes || ' | ', '') || ? WHERE id = ?"
    ).bind(`[AUTO-FROZEN: ${reason}]`, licenseId);
    return await stmt.run();
}

/**
 * Counts the number of distinct HWIDs associated with this license
 * (both registered in devices and recorded in activation/claim audit logs)
 */
export async function countDistinctAttemptedHwids(db, licenseId, licenseKey, orderId = null) {
    if (!db || !licenseId) return 0;
    const hwidSet = new Set();

    // 1. Gather all HWIDs currently in devices
    try {
        const devRows = await db.prepare("SELECT hwid FROM devices WHERE license_id = ?").bind(licenseId).all();
        for (const r of (devRows.results || devRows || [])) {
            if (r.hwid) hwidSet.add(r.hwid);
        }
    } catch (_) {}

    // 2. Gather distinct HWIDs recorded in audit_logs for this license
    try {
        const patterns = [`%${licenseKey}%`];
        if (orderId) patterns.push(`%${orderId}%`);

        for (const p of patterns) {
            const logRows = await db.prepare(
                `SELECT details FROM audit_logs 
                 WHERE (action LIKE '%ACTIVATE%' OR action LIKE '%CLAIM%') 
                   AND details LIKE ? 
                 ORDER BY timestamp DESC LIMIT 60`
            ).bind(p).all();

            for (const row of (logRows.results || logRows || [])) {
                try {
                    const parsed = JSON.parse(row.details);
                    if (parsed && parsed.hwid) {
                        hwidSet.add(parsed.hwid);
                    }
                } catch (_) {}
            }
        }
    } catch (_) {}

    return hwidSet.size;
}

export async function createLicense(db, {
    license_key,
    order_id = null,
    buyer_name,
    buyer_email,
    tier = "STANDARD",
    max_devices = 2,
    status = "ACTIVE",
    notes = ""
}) {
    if (!db || !license_key || !buyer_name || !buyer_email) {
        throw new Error("Missing mandatory license fields (license_key, buyer_name, buyer_email).");
    }

    const cleanKey = String(license_key).trim().toUpperCase();
    const cleanOrder = order_id ? String(order_id).trim() : null;
    const cleanEmail = String(buyer_email).trim().toLowerCase();
    const cleanTier = ["STANDARD", "PRO_OFFLINE_AI", "STUDIO"].includes(tier) ? tier : "STANDARD";
    const cleanMax = Math.max(1, Number(max_devices) || 2);
    const validStatuses = ["ACTIVE", "BANNED", "FROZEN_SUSPICIOUS"];
    const cleanStatus = validStatuses.includes(status) ? status : "ACTIVE";

    const stmt = db.prepare(
        `INSERT INTO licenses (license_key, order_id, buyer_name, buyer_email, tier, max_devices, status, notes, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)`
    ).bind(cleanKey, cleanOrder, buyer_name.trim(), cleanEmail, cleanTier, cleanMax, cleanStatus, notes || "");

    await stmt.run();
    return await getLicenseByKey(db, cleanKey);
}

export async function getMetrics(db) {
    if (!db) {
        return { total_licenses: 0, active_devices: 0, banned_licenses: 0, frozen_licenses: 0 };
    }

    const [totalRow, devRow, banRow, frozenRow] = await Promise.all([
        db.prepare("SELECT COUNT(*) as count FROM licenses").first(),
        db.prepare("SELECT COUNT(*) as count FROM devices").first(),
        db.prepare("SELECT COUNT(*) as count FROM licenses WHERE status = 'BANNED'").first(),
        db.prepare("SELECT COUNT(*) as count FROM licenses WHERE status = 'FROZEN_SUSPICIOUS'").first()
    ]);

    return {
        total_licenses: totalRow ? Number(totalRow.count || 0) : 0,
        active_devices: devRow ? Number(devRow.count || 0) : 0,
        banned_licenses: banRow ? Number(banRow.count || 0) : 0,
        frozen_licenses: frozenRow ? Number(frozenRow.count || 0) : 0
    };
}

export async function listLicensesWithDevices(db, { search = "", status = "ALL", limit = 100, offset = 0 } = {}) {
    if (!db) return [];

    let query = `
        SELECT l.id, l.license_key, l.order_id, l.buyer_name, l.buyer_email, l.tier, l.max_devices, l.status, l.created_at, l.notes,
               COUNT(d.id) AS active_devices_count,
               GROUP_CONCAT(COALESCE(d.device_name, 'PC') || '::' || SUBSTR(d.hwid, 1, 10) || '::' || d.last_heartbeat || '::' || d.id || '::' || d.hwid, '||') AS device_details
        FROM licenses l
        LEFT JOIN devices d ON l.id = d.license_id
    `;

    const whereClauses = [];
    const params = [];

    if (search && search.trim()) {
        const s = `%${search.trim()}%`;
        whereClauses.push("(l.license_key LIKE ? OR (l.order_id IS NOT NULL AND l.order_id LIKE ?) OR l.buyer_name LIKE ? OR l.buyer_email LIKE ?)");
        params.push(s, s, s, s);
    }

    if (status === "ACTIVE" || status === "BANNED" || status === "FROZEN_SUSPICIOUS") {
        whereClauses.push("l.status = ?");
        params.push(status);
    }

    if (whereClauses.length > 0) {
        query += " WHERE " + whereClauses.join(" AND ");
    }

    query += " GROUP BY l.id ORDER BY l.created_at DESC LIMIT ? OFFSET ?";
    params.push(Number(limit) || 100, Number(offset) || 0);

    const stmt = db.prepare(query).bind(...params);
    const res = await stmt.all();
    const rows = res.results || res || [];

    // Parse device details into structured list
    return rows.map((row) => {
        const parsedDevices = [];
        if (row.device_details) {
            const items = String(row.device_details).split("||");
            for (const it of items) {
                const parts = it.split("::");
                const dName = parts[0] || "PC";
                const dHwid = parts[1] || "";
                const dHeartbeat = parts[2] || "";
                const dId = parts[3] ? Number(parts[3]) : null;
                const dFullHwid = parts[4] || dHwid;
                if (dName || dHwid || dId) {
                    parsedDevices.push({
                        id: dId,
                        name: dName,
                        hwidSnippet: dHwid,
                        hwid: dFullHwid,
                        lastHeartbeat: dHeartbeat
                    });
                }
            }
        }
        return {
            ...row,
            active_devices_count: Number(row.active_devices_count || 0),
            devices: parsedDevices
        };
    });
}

export async function addAuditLog(db, action, details) {
    if (!db || !action) return;
    try {
        const detStr = typeof details === "object" ? JSON.stringify(details) : String(details || "");
        const stmt = db.prepare(
            "INSERT INTO audit_logs (action, details, timestamp) VALUES (?, ?, CURRENT_TIMESTAMP)"
        ).bind(action, detStr);
        await stmt.run();
    } catch (err) {
        console.error("[Sanlab Audit Log Error]", err);
    }
}
