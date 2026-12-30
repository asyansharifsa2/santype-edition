const fs = require('fs');
const path = require('path');

const WORKER_PATH = 'C:/Users/ADMIN/.gemini/antigravity/scratch/SANTYPE-RC2/tools/sanlab-license-worker/worker.js';
let content = fs.readFileSync(WORKER_PATH, 'utf8');

console.log('=== Patching worker.js for Hardened Multi-User Session Security & RBAC ===');

// 1. Ensure import at top
if (!content.includes("import { renderAdminDashboardHtml }")) {
  content = `import { renderAdminDashboardHtml } from './src/adminView.js';\n` + content;
  console.log('✓ Added renderAdminDashboardHtml import at top.');
}

// 2. Update routing calls in fetch handler
content = content.replace(
  "return await handleAdminLogout(adminPath);",
  "return await handleAdminLogout(request, adminPath);"
);

content = content.replace(
  "if (!isAdminAuthorized(request, env)) return jsonResponse({ error: 'Unauthorized' }, 401);\n        return await handleAdminGetData(request, env);",
  "return await handleAdminGetData(request, env);"
);

content = content.replace(
  "if (!isAdminAuthorized(request, env)) return jsonResponse({ error: 'Unauthorized' }, 401);\n        return await handleAdminAction(request, env);",
  "return await handleAdminAction(request, env);"
);

// 3. Cut off old Section E and Section F
const sectionEIndex = content.indexOf('// SECTION E: SECRET ADMIN DASHBOARD');
if (sectionEIndex === -1) {
  console.error('FATAL: Could not find SECTION E marker!');
  process.exit(1);
}

// Keep everything before SECTION E (including the preceding comment bar)
const beforeSectionE = content.slice(0, sectionEIndex - 73); // Remove preceding // ===

const newSectionsCode = `// ====================================================================
// SECTION E: SECRET ADMIN DASHBOARD & MULTI-USER RBAC AUTH
// ====================================================================

/**
 * Hash a plain password using SHA-256 (Web Crypto API)
 */
async function hashPassword(plainPassword) {
  const encoder = new TextEncoder();
  const data = encoder.encode(plainPassword);
  const hashBuf = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(hashBuf)).map(b => b.toString(16).padStart(2, '0')).join('');
}

/**
 * Cryptographically sign a session payload with HMAC-SHA256
 */
async function signSessionPayload(payloadObj, env) {
  const secretKey = env.HMAC_SECRET || env.ADMIN_SECRET || 'SanlabSecretSalt#Santype2026!OfflineUnlock';
  const payloadStr = JSON.stringify(payloadObj);
  const payloadB64 = btoa(unescape(encodeURIComponent(payloadStr)));

  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(secretKey),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const sigBuf = await crypto.subtle.sign('HMAC', key, encoder.encode(payloadB64));
  const sigHex = Array.from(new Uint8Array(sigBuf)).map(b => b.toString(16).padStart(2, '0')).join('');
  return 'SANLAB_' + payloadB64 + '_' + sigHex;
}

/**
 * Verify and decode a signed session token
 */
async function verifySessionToken(token, env) {
  if (!token || typeof token !== 'string' || !token.startsWith('SANLAB_')) return null;
  const parts = token.split('_');
  if (parts.length !== 3) return null;
  const payloadB64 = parts[1];
  const sigHex = parts[2];
  if (!payloadB64 || !sigHex || sigHex.length !== 64) return null;

  const secretKey = env.HMAC_SECRET || env.ADMIN_SECRET || 'SanlabSecretSalt#Santype2026!OfflineUnlock';
  const encoder = new TextEncoder();
  try {
    const key = await crypto.subtle.importKey(
      'raw',
      encoder.encode(secretKey),
      { name: 'HMAC', hash: 'SHA-256' },
      false,
      ['verify']
    );

    const sigBytes = new Uint8Array(sigHex.match(/.{1,2}/g).map(byte => parseInt(byte, 16)));
    const valid = await crypto.subtle.verify('HMAC', key, sigBytes, encoder.encode(payloadB64));
    if (!valid) return null;

    const payloadStr = decodeURIComponent(escape(atob(payloadB64)));
    const payload = JSON.parse(payloadStr);
    if (!payload.exp || payload.exp < Date.now()) {
      return null; // Expired session
    }
    return payload; // { id, username, role, name, exp }
  } catch (err) {
    return null;
  }
}

/**
 * Extract authenticated admin user from Authorization header or Cookie
 */
async function getAdminUserFromRequest(request, env) {
  const secret = env.ADMIN_SECRET || 'SanlabAdmin#2026!Santype';

  // 1. Authorization: Bearer <token> (Automated tests, CLI, external webhooks)
  const authHeader = request.headers.get('authorization') || '';
  if (authHeader.startsWith('Bearer ')) {
    const token = authHeader.slice(7).trim();
    if (token === secret) {
      return { id: 1, username: 'admin', role: 'SUPER_ADMIN', name: 'Admin Utama (Founder)' };
    }
    const session = await verifySessionToken(token, env);
    if (session) return session;
  }

  // 2. Cookie sanlab_admin_token
  const cookie = request.headers.get('cookie') || '';
  const match = cookie.match(/sanlab_admin_token=([^;]+)/);
  if (!match) return null;

  const cookieVal = decodeURIComponent(match[1].trim());

  // Backward-compatibility: Exact secret match
  if (cookieVal === secret) {
    return { id: 1, username: 'admin', role: 'SUPER_ADMIN', name: 'Admin Utama (Founder)' };
  }

  // Signed session verification
  return await verifySessionToken(cookieVal, env);
}

/**
 * Boolean helper for legacy callers
 */
async function isAdminAuthorized(request, env) {
  const user = await getAdminUserFromRequest(request, env);
  return !!user;
}

/**
 * Handler: POST /sanlab-hq-ctrl-9x7k/login
 */
async function handleAdminLogin(request, env, adminPath) {
  let username = '';
  let password = '';

  try {
    const formData = await request.formData();
    username = String(formData.get('username') || '').trim();
    password = String(formData.get('password') || '').trim();
  } catch {
    return htmlResponse(renderAdminLoginForm(adminPath, 'Invalid form submission.'), 400);
  }

  if (!username || !password) {
    return htmlResponse(renderAdminLoginForm(adminPath, 'Username and password are required.'), 400);
  }

  const secret = env.ADMIN_SECRET || 'SanlabAdmin#2026!Santype';
  const db = env.sanlab_licenses_db;
  let authenticatedUser = null;

  // 1. Check against D1 admin_users table
  if (db) {
    try {
      const user = await db.prepare('SELECT * FROM admin_users WHERE LOWER(username) = LOWER(?)').bind(username).first();
      if (user) {
        if (!user.is_active) {
          return htmlResponse(renderAdminLoginForm(adminPath, 'Account is disabled. Please contact the Primary Administrator.'), 403);
        }

        const inputHash = await hashPassword(password);
        if (user.password_hash === inputHash || user.password_hash === password) {
          authenticatedUser = {
            id: user.id,
            username: user.username,
            role: user.role || 'STAFF',
            name: user.name || user.username
          };
          // Update last_login timestamp
          await db.prepare('UPDATE admin_users SET last_login = CURRENT_TIMESTAMP WHERE id = ?').bind(user.id).run().catch(() => {});
        }
      }
    } catch (dbErr) {
      console.warn('admin_users table lookup error:', dbErr.message);
    }
  }

  // 2. Fallback check for Founder / Super Admin via ADMIN_SECRET
  if (!authenticatedUser && username.toLowerCase() === 'admin' && password === secret) {
    authenticatedUser = {
      id: 1,
      username: 'admin',
      role: 'SUPER_ADMIN',
      name: 'Admin Utama (Founder)'
    };
  }

  if (!authenticatedUser) {
    return htmlResponse(renderAdminLoginForm(adminPath, 'Invalid username or password. Please verify credentials.'), 401);
  }

  // Issue signed session token valid for 2 hours (7200 seconds)
  const sessionPayload = {
    id: authenticatedUser.id,
    username: authenticatedUser.username,
    role: authenticatedUser.role,
    name: authenticatedUser.name,
    exp: Date.now() + (2 * 3600 * 1000)
  };

  const sessionToken = await signSessionPayload(sessionPayload, env);

  return new Response(null, {
    status: 302,
    headers: {
      'Location': adminPath,
      'Set-Cookie': 'sanlab_admin_token=' + encodeURIComponent(sessionToken) + '; Path=/; HttpOnly; SameSite=Lax; Max-Age=7200'
    }
  });
}

/**
 * Handler: GET /sanlab-hq-ctrl-9x7k/logout
 */
function handleAdminLogout(request, adminPath) {
  let reason = '';
  try {
    const url = new URL(request.url);
    reason = url.searchParams.get('reason') || '';
  } catch {}

  const redirectLocation = adminPath + (reason ? '?reason=' + encodeURIComponent(reason) : '');

  return new Response(null, {
    status: 302,
    headers: {
      'Location': redirectLocation,
      'Set-Cookie': 'sanlab_admin_token=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0'
    }
  });
}

/**
 * Render sleek dark-mode administrator login page
 */
function renderAdminLoginForm(adminPath, errorMsg = '', reason = '') {
  let alertBanner = '';
  if (reason === 'timeout') {
    alertBanner = '<div class="alert-banner alert-warning">' + ICONS.alertTriangle + '<span>Your session expired due to 15 minutes of inactivity. Please sign in again.</span></div>';
  } else if (reason === 'manual') {
    alertBanner = '<div class="alert-banner alert-info">' + ICONS.check + '<span>You have been signed out securely.</span></div>';
  }

  if (errorMsg) {
    alertBanner += '<div class="alert-banner alert-danger">' + ICONS.alertTriangle + '<span>' + escapeHtml(errorMsg) + '</span></div>';
  }

  return '<!DOCTYPE html>' +
'<html lang="en">' +
'<head>' +
'  <meta charset="UTF-8">' +
'  <meta name="viewport" content="width=device-width, initial-scale=1.0">' +
'  <title>SANLAB HQ &mdash; Enterprise Control Center Login</title>' +
'  <link rel="icon" type="image/svg+xml" href="data:image/svg+xml,%3Csvg xmlns=\\'http://www.w3.org/2000/svg\\' viewBox=\\'0 0 24 24\\' fill=\\'%2338bdf8\\'%3E%3Cpath d=\\'M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5\\'/%3E%3C/svg%3E">' +
'  <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=JetBrains+Mono:wght@500;600&display=swap" rel="stylesheet">' +
'  <style>' +
'    :root {' +
'      --bg: #07090e;' +
'      --card-bg: rgba(14, 19, 31, 0.95);' +
'      --card-border: rgba(255, 255, 255, 0.08);' +
'      --primary: #38bdf8;' +
'      --primary-hover: #0284c7;' +
'      --text: #f8fafc;' +
'      --text-muted: #8b99b0;' +
'      --text-dim: #64748b;' +
'      --danger: #ef4444;' +
'      --warning: #f59e0b;' +
'      --info: #38bdf8;' +
'      --font: \\'Plus Jakarta Sans\\', -apple-system, sans-serif;' +
'    }' +
'    * { box-sizing: border-box; margin: 0; padding: 0; }' +
'    body {' +
'      background: var(--bg);' +
'      background-image: radial-gradient(circle at 50% 0%, rgba(56, 189, 248, 0.12) 0%, transparent 60%), radial-gradient(circle at 80% 80%, rgba(168, 85, 247, 0.06) 0%, transparent 50%);' +
'      color: var(--text);' +
'      font-family: var(--font);' +
'      min-height: 100vh;' +
'      display: flex;' +
'      align-items: center;' +
'      justify-content: center;' +
'      padding: 24px;' +
'    }' +
'    .login-container {' +
'      width: 100%;' +
'      max-width: 400px;' +
'      background: var(--card-bg);' +
'      border: 1px solid var(--card-border);' +
'      border-radius: 16px;' +
'      padding: 36px 32px;' +
'      box-shadow: 0 24px 48px -12px rgba(0, 0, 0, 0.7), 0 0 0 1px rgba(255, 255, 255, 0.04);' +
'      backdrop-filter: blur(16px);' +
'    }' +
'    .brand-header {' +
'      display: flex;' +
'      flex-direction: column;' +
'      align-items: center;' +
'      text-align: center;' +
'      margin-bottom: 24px;' +
'    }' +
'    .brand-logo-wrap {' +
'      width: 48px;' +
'      height: 48px;' +
'      border-radius: 12px;' +
'      background: rgba(56, 189, 248, 0.1);' +
'      border: 1px solid rgba(56, 189, 248, 0.25);' +
'      display: flex;' +
'      align-items: center;' +
'      justify-content: center;' +
'      margin-bottom: 14px;' +
'    }' +
'    .login-title { font-size: 19px; font-weight: 800; letter-spacing: -0.02em; color: #fff; margin-bottom: 6px; }' +
'    .login-sub { font-size: 13px; color: var(--text-muted); line-height: 1.5; }' +
'    .alert-banner {' +
'      display: flex;' +
'      align-items: center;' +
'      gap: 10px;' +
'      padding: 10px 14px;' +
'      border-radius: 8px;' +
'      font-size: 12.5px;' +
'      font-weight: 500;' +
'      margin-bottom: 18px;' +
'      line-height: 1.4;' +
'    }' +
'    .alert-warning { background: rgba(245, 158, 11, 0.12); border: 1px solid rgba(245, 158, 11, 0.35); color: #fbbf24; }' +
'    .alert-danger { background: rgba(239, 68, 68, 0.12); border: 1px solid rgba(239, 68, 68, 0.35); color: #f87171; }' +
'    .alert-info { background: rgba(56, 189, 248, 0.12); border: 1px solid rgba(56, 189, 248, 0.35); color: #38bdf8; }' +
'    .form-group {' +
'      margin-bottom: 18px;' +
'    }' +
'    .form-label {' +
'      display: block;' +
'      font-size: 11.5px;' +
'      font-weight: 700;' +
'      text-transform: uppercase;' +
'      letter-spacing: 0.05em;' +
'      color: var(--text-muted);' +
'      margin-bottom: 7px;' +
'    }' +
'    .form-input {' +
'      width: 100%;' +
'      background: #090c13;' +
'      border: 1px solid rgba(255, 255, 255, 0.1);' +
'      border-radius: 8px;' +
'      padding: 12px 14px;' +
'      color: #fff;' +
'      font-family: var(--font);' +
'      font-size: 14px;' +
'      outline: none;' +
'      transition: all 0.15s ease;' +
'    }' +
'    .form-input:focus {' +
'      border-color: var(--primary);' +
'      box-shadow: 0 0 0 3px rgba(56, 189, 248, 0.15);' +
'    }' +
'    .btn-login {' +
'      width: 100%;' +
'      background: linear-gradient(135deg, #0284c7 0%, #2563eb 100%);' +
'      color: #fff;' +
'      border: none;' +
'      border-radius: 8px;' +
'      padding: 13px;' +
'      font-family: var(--font);' +
'      font-size: 13.5px;' +
'      font-weight: 700;' +
'      letter-spacing: 0.01em;' +
'      cursor: pointer;' +
'      display: flex;' +
'      align-items: center;' +
'      justify-content: center;' +
'      gap: 8px;' +
'      transition: opacity 0.15s ease, transform 0.05s ease;' +
'      margin-top: 22px;' +
'    }' +
'    .btn-login:hover { opacity: 0.95; }' +
'    .btn-login:active { transform: scale(0.99); }' +
'    .login-footer {' +
'      margin-top: 24px;' +
'      padding-top: 18px;' +
'      border-top: 1px solid rgba(255, 255, 255, 0.05);' +
'      text-align: center;' +
'      font-size: 11px;' +
'      color: var(--text-dim);' +
'      line-height: 1.5;' +
'    }' +
'  </style>' +
'</head>' +
'<body>' +
'  <div class="login-container">' +
'    <div class="brand-header">' +
'      <div class="brand-logo-wrap">' + ICONS.shield + '</div>' +
'      <h1 class="login-title">SANLAB HQ Control Center</h1>' +
'      <p class="login-sub">Enter your staff credentials to access the licensing console.</p>' +
'    </div>' +
'    ' + alertBanner +
'    <form method="POST" action="' + adminPath + '/login">' +
'      <div class="form-group">' +
'        <label class="form-label">Username</label>' +
'        <input type="text" name="username" class="form-input" placeholder="e.g. admin" value="admin" required autofocus>' +
'      </div>' +
'      <div class="form-group">' +
'        <label class="form-label">Password</label>' +
'        <input type="password" name="password" class="form-input" placeholder="Admin Secret Password" required>' +
'      </div>' +
'      <button type="submit" class="btn-login">' + ICONS.lock + '<span>Sign In to Dashboard</span></button>' +
'    </form>' +
'    <div class="login-footer">' +
'      Protected by Cloudflare Enterprise Gateway<br>SANTYPE &amp; SANSHAPE Global Licensing' +
'    </div>' +
'  </div>' +
'</body>' +
'</html>';
}

/**
 * Handler: GET /sanlab-hq-ctrl-9x7k (Admin Dashboard View)
 */
async function handleAdminPage(request, env, adminPath) {
  const user = await getAdminUserFromRequest(request, env);
  if (!user) {
    let reason = '';
    try {
      const url = new URL(request.url);
      reason = url.searchParams.get('reason') || '';
    } catch {}
    return htmlResponse(renderAdminLoginForm(adminPath, '', reason));
  }

  // Render modern high-converting multi-user dashboard
  const html = renderAdminDashboardHtml(env, adminPath, user);
  return htmlResponse(html);
}

// ====================================================================
// SECTION F: ADMIN API BACKEND (/api/admin/data & /api/admin/action)
// ====================================================================

/**
 * Handler: GET /api/admin/data
 */
async function handleAdminGetData(request, env) {
  const user = await getAdminUserFromRequest(request, env);
  if (!user) return jsonResponse({ error: 'Unauthorized' }, 401);

  const db = env.sanlab_licenses_db;
  if (!db) return jsonResponse({ error: 'Database unavailable' }, 500);

  const pageviews = (await db.prepare("SELECT COUNT(*) as c FROM traffic_logs WHERE action = 'PAGE_VIEW'").first())?.c || 0;
  const activeLicenses = (await db.prepare("SELECT COUNT(*) as c FROM licenses WHERE status = 'ACTIVE'").first())?.c || 0;
  const boundDevices = (await db.prepare("SELECT COUNT(*) as c FROM activations").first())?.c || 0;
  const deniedAttempts = (await db.prepare("SELECT COUNT(*) as c FROM traffic_logs WHERE action IN ('OVER_LIMIT_DENIED', 'KILL_SWITCH_TRIGGERED')").first())?.c || 0;
  const bannedLicenses = (await db.prepare("SELECT COUNT(*) as c FROM licenses WHERE status = 'BANNED'").first())?.c || 0;

  const { results: notifications } = await db.prepare("SELECT * FROM notifications ORDER BY id DESC LIMIT 50").all();
  const { results: logs } = await db.prepare("SELECT * FROM traffic_logs ORDER BY id DESC LIMIT 80").all();
  const { results: activations } = await db.prepare("SELECT * FROM activations ORDER BY id DESC").all();

  const { results: licenses } = await db.prepare(\`
    SELECT l.*, COUNT(a.id) as devices_count
    FROM licenses l
    LEFT JOIN activations a ON l.id = a.license_id
    GROUP BY l.id
    ORDER BY l.id DESC LIMIT 200
  \`).all();

  const { results: marketplaces } = await db.prepare("SELECT * FROM marketplaces ORDER BY sort_order ASC, id ASC").all();

  const { results: sRows } = await db.prepare("SELECT key, value FROM site_settings").all();
  const settings = {};
  if (sRows) {
    for (const r of sRows) settings[r.key] = r.value;
  }

  // Multi-User RBAC: Return team users if role is SUPER_ADMIN
  let users = [];
  try {
    if (user.role === 'SUPER_ADMIN') {
      const { results: uList } = await db.prepare("SELECT id, username, name, role, is_active, created_at, last_login FROM admin_users ORDER BY id ASC").all();
      users = uList || [];
    }
  } catch (err) {
    console.warn('admin_users query error:', err.message);
  }

  return jsonResponse({
    currentUser: {
      id: user.id || 1,
      username: user.username || 'admin',
      role: user.role || 'SUPER_ADMIN',
      name: user.name || 'Admin Utama'
    },
    metrics: { pageviews, activeLicenses, boundDevices, deniedAttempts, bannedLicenses },
    notifications: notifications || [],
    logs: logs || [],
    licenses: licenses || [],
    activations: activations || [],
    marketplaces: marketplaces || [],
    users: users,
    settings
  });
}

/**
 * Handler: POST /api/admin/action
 */
async function handleAdminAction(request, env) {
  const user = await getAdminUserFromRequest(request, env);
  if (!user) return jsonResponse({ error: 'Unauthorized' }, 401);

  const db = env.sanlab_licenses_db;
  if (!db) return jsonResponse({ error: 'Database unavailable' }, 500);

  let body;
  try { body = await request.json(); } catch { return jsonResponse({ error: 'Invalid payload' }, 400); }

  const type = body.type;

  // RBAC Permission Policy:
  // SUPPORT role is strictly READ-ONLY!
  if (user.role === 'SUPPORT') {
    return jsonResponse({ error: 'Support role is read-only. Action forbidden.' }, 403);
  }

  // SALES_DM can only generate keys, update buyer contact, or mark notifications read
  if (user.role === 'SALES_DM') {
    const allowedForSales = ['CREATE_LICENSE', 'MANUAL_DM_KEYGEN', 'UPDATE_LICENSE', 'MARK_NOTIF_READ'];
    if (!allowedForSales.includes(type)) {
      return jsonResponse({ error: 'Access denied: Sales role cannot perform destructive or administrative operations.' }, 403);
    }
  }

  // --- SUPER_ADMIN ONLY: TEAM & USER MANAGEMENT ---
  if (type === 'CREATE_USER') {
    if (user.role !== 'SUPER_ADMIN') return jsonResponse({ error: 'Admin Utama privilege required.' }, 403);
    const uName = String(body.username || '').trim().toLowerCase();
    const fullName = String(body.name || '').trim();
    const rawPass = String(body.password || '').trim();
    const userRole = ['SUPER_ADMIN', 'SALES_DM', 'SUPPORT'].includes(body.role) ? body.role : 'SUPPORT';

    if (!uName || !rawPass || !fullName) {
      return jsonResponse({ error: 'Username, Name, and Password are required.' }, 400);
    }

    try {
      const passwordHash = await hashPassword(rawPass);
      await db.prepare(\`
        INSERT INTO admin_users (username, password_hash, name, role, is_active)
        VALUES (?, ?, ?, ?, 1)
      \`).bind(uName, passwordHash, fullName, userRole).run();
      return jsonResponse({ success: true });
    } catch (err) {
      if (err.message && err.message.includes('UNIQUE')) {
        return jsonResponse({ error: 'Username "' + uName + '" is already taken.' }, 400);
      }
      return jsonResponse({ error: err.message }, 500);
    }
  }

  if (type === 'TOGGLE_USER_STATUS') {
    if (user.role !== 'SUPER_ADMIN') return jsonResponse({ error: 'Admin Utama privilege required.' }, 403);
    const targetId = parseInt(body.userId, 10);
    if (targetId === 1) {
      return jsonResponse({ error: 'Cannot disable the primary founder account.' }, 400);
    }
    await db.prepare('UPDATE admin_users SET is_active = CASE WHEN is_active = 1 THEN 0 ELSE 1 END WHERE id = ?').bind(targetId).run();
    return jsonResponse({ success: true });
  }

  if (type === 'DELETE_USER') {
    if (user.role !== 'SUPER_ADMIN') return jsonResponse({ error: 'Admin Utama privilege required.' }, 403);
    const targetId = parseInt(body.userId, 10);
    if (targetId === 1 || targetId === user.id) {
      return jsonResponse({ error: 'Cannot delete the primary founder or current account.' }, 400);
    }
    await db.prepare('DELETE FROM admin_users WHERE id = ?').bind(targetId).run();
    return jsonResponse({ success: true });
  }

  // --- CORE LICENSE MANAGEMENT ---
  if (type === 'TOGGLE_BAN') {
    const status = body.action === 'BAN' ? 'BANNED' : 'ACTIVE';
    await db.prepare('UPDATE licenses SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?')
      .bind(status, body.licenseId).run();
    return jsonResponse({ success: true, status });
  }

  if (type === 'BULK_BAN_LICENSES') {
    const ids = body.licenseIds || [];
    for (const id of ids) {
      await db.prepare("UPDATE licenses SET status = 'BANNED', updated_at = CURRENT_TIMESTAMP WHERE id = ?").bind(id).run();
    }
    return jsonResponse({ success: true });
  }

  if (type === 'UPDATE_LICENSE') {
    await db.prepare(\`
      UPDATE licenses SET
        customer_name = ?,
        customer_email = ?,
        source = ?,
        max_devices = ?,
        notes = ?,
        updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    \`).bind(
      body.customer_name || 'Customer',
      body.customer_email || '',
      body.source || 'Manual',
      parseInt(body.max_devices, 10) || 2,
      body.notes || '',
      body.licenseId
    ).run();
    return jsonResponse({ success: true });
  }

  if (type === 'DELETE_LICENSE') {
    await db.prepare('DELETE FROM activations WHERE license_id = ?').bind(body.licenseId).run();
    await db.prepare('DELETE FROM licenses WHERE id = ?').bind(body.licenseId).run();
    return jsonResponse({ success: true });
  }

  if (type === 'BULK_DELETE_LICENSES') {
    const ids = body.licenseIds || [];
    for (const id of ids) {
      await db.prepare('DELETE FROM activations WHERE license_id = ?').bind(id).run();
      await db.prepare('DELETE FROM licenses WHERE id = ?').bind(id).run();
    }
    return jsonResponse({ success: true });
  }

  if (type === 'UNBIND_DEVICE') {
    await db.prepare('DELETE FROM activations WHERE id = ?').bind(body.activationId).run();
    return jsonResponse({ success: true });
  }

  if (type === 'RESET_SLOTS') {
    await db.prepare('DELETE FROM activations WHERE license_id = ?').bind(body.licenseId).run();
    return jsonResponse({ success: true });
  }

  if (type === 'CLEAR_LOGS') {
    await db.prepare('DELETE FROM traffic_logs').run();
    return jsonResponse({ success: true });
  }

  if (type === 'CLEAR_NOTIFICATIONS') {
    await db.prepare('DELETE FROM notifications').run();
    return jsonResponse({ success: true });
  }

  if (type === 'MARK_NOTIF_READ') {
    await db.prepare('UPDATE notifications SET is_read = 1 WHERE is_read = 0').run();
    return jsonResponse({ success: true });
  }

  if (type === 'CREATE_LICENSE') {
    const count = Math.min(Math.max(parseInt(body.count, 10) || 1, 1), 100);
    const source = body.source || 'Manual';
    const name = body.customer_name || 'Voucher Stock';
    const email = body.customer_email || '';
    const prefix = source.toLowerCase().includes('lynk') ? 'SAN-LYNK' : 'SAN';

    const generatedKeys = [];
    for (let i = 0; i < count; i++) {
      const key = generateLicenseKey(prefix);
      generatedKeys.push(key);
      await db.prepare(\`
        INSERT INTO licenses (license_key, customer_name, customer_email, source, status, max_devices)
        VALUES (?, ?, ?, ?, 'ACTIVE', 2)
      \`).bind(key, name, email, source).run();
    }
    return jsonResponse({ success: true, keys: generatedKeys });
  }

  if (type === 'MANUAL_DM_KEYGEN') {
    const rawHwid = String(body.hwid || '').trim().toUpperCase();
    const note = String(body.note || 'Direct DM Customer').trim();
    if (!rawHwid) return jsonResponse({ error: 'HWID is required' }, 400);

    const unlockCode = await generateUnlockCode(rawHwid, env.HMAC_SECRET);
    const dmKey = generateLicenseKey('SAN-DM');

    const ins = await db.prepare(\`
      INSERT INTO licenses (license_key, customer_name, source, status, max_devices, notes)
      VALUES (?, ?, 'Direct DM', 'ACTIVE', 2, ?)
    \`).bind(dmKey, note, 'Manual DM Unlock generated for ' + rawHwid).run();

    await db.prepare(\`
      INSERT INTO activations (license_id, machine_id, device_label, unlock_code)
      VALUES (?, ?, 'DM Workstation', ?)
    \`).bind(ins.meta.last_row_id, rawHwid, unlockCode).run();

    await db.prepare('INSERT INTO traffic_logs (action, license_key, machine_id, details) VALUES (?, ?, ?, ?)')
      .bind('ACTIVATE_OK', dmKey, rawHwid, 'Manual DM keygen: ' + note)
      .run().catch(() => {});

    return jsonResponse({ success: true, unlock_code: unlockCode, license_key: dmKey });
  }

  if (type === 'SAVE_CMS') {
    const s = body.settings || {};
    for (const [key, val] of Object.entries(s)) {
      await db.prepare('INSERT INTO site_settings (key, value, updated_at) VALUES (?, ?, CURRENT_TIMESTAMP) ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = CURRENT_TIMESTAMP')
        .bind(key, String(val)).run();
    }
    return jsonResponse({ success: true });
  }

  if (type === 'ADD_STORE') {
    await db.prepare('INSERT INTO marketplaces (name, url, badge) VALUES (?, ?, ?)')
      .bind(body.name, body.url, body.badge || 'Official Store').run();
    return jsonResponse({ success: true });
  }

  if (type === 'TOGGLE_STORE') {
    await db.prepare('UPDATE marketplaces SET is_active = CASE WHEN is_active = 1 THEN 0 ELSE 1 END WHERE id = ?')
      .bind(body.storeId).run();
    return jsonResponse({ success: true });
  }

  if (type === 'DELETE_STORE') {
    await db.prepare('DELETE FROM marketplaces WHERE id = ?').bind(body.storeId).run();
    return jsonResponse({ success: true });
  }

  return jsonResponse({ error: 'Unknown action' }, 400);
}

function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
`;

const finalWorkerCode = beforeSectionE.trimEnd() + '\n\n' + newSectionsCode;
fs.writeFileSync(WORKER_PATH, finalWorkerCode, 'utf8');
console.log('✓ worker.js successfully patched with hardened Section E and Section F.');
console.log('Final worker.js line count:', finalWorkerCode.split('\n').length);
