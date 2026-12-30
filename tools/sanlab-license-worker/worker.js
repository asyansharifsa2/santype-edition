import { renderAdminDashboardHtml } from './src/adminView.js';
/**
 * ====================================================================
 * SANLAB STUDIO — MASTER LICENSE & ACTIVATION ENGINE
 * Cloudflare Worker + D1 Database
 * Version: 2.1.0 (Enterprise SaaS Edition)
 *
 * Design Standards:
 * - Linear / Vercel / Stripe Aesthetic
 * - 0% Emoji, 100% Monochrome Inline SVG Icons
 * - Embedded Official Favicon & Header Vector Logo
 * - Desktop 2-Column Split Layout (> 900px)
 * - Multi-language Switcher (ID / EN)
 * - Comprehensive Admin Controls: Edit Modal, Delete, Bulk Actions,
 *   Individual PC Unbind, Clear Logs & Structured Step Editor
 * ====================================================================
 */

// --- SVG ICONS (Feather / Lucide Style: stroke="currentColor", stroke-width="1.8", fill="none") ---
const ICONS = {
  logo: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1080" width="28" height="28" style="vertical-align:middle;flex-shrink:0;">
    <defs>
      <radialGradient id="slbBg" cx="50%" cy="50%" r="65%"><stop offset="0%" stop-color="#1e293b"/><stop offset="100%" stop-color="#090d16"/></radialGradient>
      <linearGradient id="slbS" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#60a5fa"/><stop offset="50%" stop-color="#3b82f6"/><stop offset="100%" stop-color="#2563eb"/></linearGradient>
    </defs>
    <rect width="1080" height="1080" rx="220" fill="url(#slbBg)"/>
    <g transform="translate(540, 540) scale(26) translate(-16, -16)">
      <path d="M23.5 6.5H11.2C8.6 6.5 6.5 8.5 6.5 11.1C6.5 13.5 8.2 15.3 10.7 15.8L19.8 17.6C20.5 17.7 21 18.3 21 19C21 19.8 20.4 20.4 19.5 20.4H8.5V25.5H20.8C23.4 25.5 25.5 23.5 25.5 20.9C25.5 18.5 23.8 16.7 21.3 16.2L12.2 14.4C11.5 14.3 11 13.7 11 13C11 12.2 11.6 11.6 12.5 11.6H23.5V6.5Z" fill="url(#slbS)"/>
      <path d="M11.2 6.5H23.5" stroke="#93c5fd" stroke-width="0.8" stroke-linecap="round"/>
    </g>
  </svg>`,
  key: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="7.5" cy="15.5" r="5.5"/><path d="m21 2-9.6 9.6"/><path d="m15.5 7.5 3 3L22 7l-3-3"/></svg>`,
  copy: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>`,
  paste: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect width="8" height="4" x="8" y="2" rx="1" ry="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/></svg>`,
  check: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>`,
  bell: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>`,
  shield: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.5 3.8 17 5 19 5a1 1 0 0 1 1 1z"/></svg>`,
  ban: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="m4.9 4.9 14.2 14.2"/></svg>`,
  refresh: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16"/><path d="M16 21h5v-5"/></svg>`,
  plus: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>`,
  trash: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>`,
  monitor: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect width="20" height="14" x="2" y="3" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg>`,
  shoppingBag: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>`,
  externalLink: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>`,
  instagram: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect width="20" height="20" x="2" y="2" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/></svg>`,
  activity: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>`,
  layers: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>`,
  sliders: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><line x1="4" y1="21" x2="4" y2="14"/><line x1="4" y1="10" x2="4" y2="3"/><line x1="12" y1="21" x2="12" y2="12"/><line x1="12" y1="8" x2="12" y2="3"/><line x1="20" y1="21" x2="20" y2="16"/><line x1="20" y1="12" x2="20" y2="3"/><line x1="1" y1="14" x2="7" y2="14"/><line x1="9" y1="8" x2="15" y2="8"/><line x1="17" y1="16" x2="23" y2="16"/></svg>`,
  send: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>`,
  alertTriangle: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>`,
  lock: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>`,
  logOut: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>`,
  code: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>`,
  edit: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>`,
  download: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>`,
  close: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`
};

const FAVICON_SVG = `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1080 1080'%3E%3Crect width='1080' height='1080' rx='220' fill='%230a0d14'/%3E%3Cpath d='M756 220H378c-88 0-159 68-159 155 0 82 58 143 143 160l307 61c24 3 41 23 41 48 0 27-20 48-51 48H287v173h415c88 0 159-68 159-156 0-82-58-143-143-159L411 489c-24-3-41-23-41-48 0-27 20-48 51-48h335V220z' fill='%233b82f6'/%3E%3C/svg%3E`;

// --- CRYPTOGRAPHIC ENGINE (HMAC-SHA256 DETERMINISTIC UNLOCK CODE) ---
async function generateUnlockCode(machineId, hmacSecret) {
  const cleanId = String(machineId || '').trim().toUpperCase();
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(hmacSecret || 'SanlabSecretSalt#Santype2026!OfflineUnlock'),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const signature = await crypto.subtle.sign('HMAC', key, encoder.encode(cleanId));
  const hex = Array.from(new Uint8Array(signature))
    .map(b => b.toString(16).padStart(2, '0'))
    .join('')
    .toUpperCase();
  return `UNLK-${hex.slice(0, 4)}-${hex.slice(4, 8)}-${hex.slice(8, 12)}`;
}

function generateLicenseKey(prefix = 'SAN') {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let p1 = '', p2 = '', p3 = '';
  for (let i = 0; i < 4; i++) p1 += chars.charAt(Math.floor(Math.random() * chars.length));
  for (let i = 0; i < 4; i++) p2 += chars.charAt(Math.floor(Math.random() * chars.length));
  for (let i = 0; i < 4; i++) p3 += chars.charAt(Math.floor(Math.random() * chars.length));
  return `${prefix}-${p1}-${p2}-${p3}`;
}

// Convert standard YouTube watch/share URLs to clean embed URLs
function formatVideoUrl(url) {
  if (!url) return '';
  const trimmed = url.trim();
  const watchMatch = trimmed.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([a-zA-Z0-9_-]{11})/);
  if (watchMatch) {
    return `https://www.youtube.com/embed/${watchMatch[1]}`;
  }
  return trimmed;
}

function jsonResponse(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Requested-With'
    }
  });
}

function htmlResponse(html, status = 200, extraHeaders = {}) {
  return new Response(html, {
    status,
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'X-Content-Type-Options': 'nosniff',
      'X-Frame-Options': 'SAMEORIGIN',
      ...extraHeaders
    }
  });
}

// --- CLOUDFLARE WORKER MAIN DISPATCHER ---
export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const path = url.pathname.replace(/\/+$/, '') || '/';
    const method = request.method;
    const adminPath = (env.ADMIN_PATH || '/sanlab-hq-ctrl-9x7k').replace(/\/+$/, '');

    if (method === 'OPTIONS') {
      return new Response(null, {
        headers: {
          'Access-Control-Allow-Origin': '*',
          'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
          'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Requested-With',
          'Access-Control-Max-Age': '86400'
        }
      });
    }

    // STEALTH SECURITY: Decoy scanner traps
    if (['/admin', '/wp-admin', '/login', '/dashboard', '/administrator', '/cpanel'].includes(path.toLowerCase())) {
      return new Response('404 Not Found', {
        status: 404,
        headers: { 'Content-Type': 'text/plain' }
      });
    }

    try {
      // 1. PUBLIC CUSTOMER ACTIVATOR PAGES
      if (path === '/' || path === '/activate' || path === '/claim') {
        return await handleCustomerPage(request, env);
      }

      // 2. CLIENT & WEB ACTIVATION API
      if (path === '/api/activate' || path === '/api/claim') {
        if (method !== 'POST') return jsonResponse({ error: 'Method not allowed' }, 405);
        return await handleApiActivate(request, env);
      }

      // 3. HEARTBEAT & SILENT KILL-SWITCH API (FOR AFTER EFFECTS)
      if (path === '/api/heartbeat') {
        if (method !== 'POST') return jsonResponse({ error: 'Method not allowed' }, 405);
        return await handleApiHeartbeat(request, env);
      }

      // 4. WEBHOOKS (GUMROAD & GENERIC MARKETPLACE)
      if (path === '/webhook/gumroad') {
        if (method !== 'POST') return jsonResponse({ error: 'Method not allowed' }, 405);
        return await handleWebhookGumroad(request, env);
      }
      if (path === '/webhook/marketplace') {
        if (method !== 'POST') return jsonResponse({ error: 'Method not allowed' }, 405);
        return await handleWebhookMarketplace(request, env);
      }

      // 5. SECRET ADMIN DASHBOARD & ACTIONS (STEALTH ENDPOINT)
      if (path === adminPath) {
        return await handleAdminPage(request, env, adminPath);
      }
      if (path === `${adminPath}/login` && method === 'POST') {
        return await handleAdminLogin(request, env, adminPath);
      }
      if (path === `${adminPath}/logout`) {
        return await handleAdminLogout(request, adminPath);
      }
      if (path === '/api/admin/data') {
        return await handleAdminGetData(request, env);
      }
      if (path === '/api/admin/action') {
        return await handleAdminAction(request, env);
      }

      // 404 For anything else
      return new Response('404 Not Found', { status: 404, headers: { 'Content-Type': 'text/plain' } });

    } catch (err) {
      console.error('Unhandled Worker Exception:', err);
      return jsonResponse({ error: 'Internal Server Error', message: err.message }, 500);
    }
  }
};

// ====================================================================
// SECTION A: CUSTOMER ACTIVATOR (/ & /activate & /claim) — PREMIUM SAAS PORTAL
// Linear / Vercel / Stripe aesthetic • English-Only • Zero Emojis
// ====================================================================
async function handleCustomerPage(request, env) {
  const db = env.sanlab_licenses_db;
  const ip = request.headers.get('cf-connecting-ip') || '127.0.0.1';
  const country = request.headers.get('cf-ipcountry') || 'US';
  const ua = request.headers.get('user-agent') || '';

  if (db) {
    db.prepare('INSERT INTO traffic_logs (action, ip_address, country, user_agent, details) VALUES (?, ?, ?, ?, ?)')
      .bind('PAGE_VIEW', ip, country, ua, 'Customer Activator Pageview')
      .run()
      .catch(e => console.error('Traffic log error:', e));
  }

  // Default English site settings
  let settings = {
    guide_title: 'Adobe After Effects & Premiere Pro Activation Guide',
    step_1_title: 'Open Extension Panel in After Effects / Premiere Pro',
    step_1_desc: 'Launch Adobe After Effects or Premiere Pro, then open Window > Extensions > SANTYPE.',
    step_2_title: 'Copy Machine Request Code',
    step_2_desc: 'In the SANTYPE Activator dialog or panel Settings, click [Copy] next to your Request Code (format: SAN-HWID-XXXX-XXXX).',
    step_3_title: 'Generate Offline Unlock Certificate',
    step_3_desc: 'Enter your License Key and Machine Request Code in the console on the left, then click Generate Unlock Code.',
    step_4_title: 'Activate Panel Permanently',
    step_4_desc: 'Copy the generated UNLK-XXXX-XXXX-XXXX code and paste it into the panel, or drag and drop the .lic file. Your extension activates permanently without requiring an active internet connection.',
    show_guide_video: '0',
    guide_video_url: '',
    show_guide_image: '0',
    guide_image_url: '',
    support_instagram_url: 'https://www.instagram.com/sanlab.studio/',
    support_instagram_handle: '@sanlab.studio'
  };

  const idFallbackMap = {
    'Panduan Aktivasi SANTYPE di Adobe After Effects': 'Adobe After Effects & Premiere Pro Activation Guide',
    'Buka Panel SANTYPE di After Effects': 'Open Extension Panel in After Effects / Premiere Pro',
    'Jalankan Adobe After Effects, lalu buka menu Window > Extensions > SANTYPE.': 'Launch Adobe After Effects or Premiere Pro, then open Window > Extensions > SANTYPE.',
    'Salin Machine ID Perangkat': 'Copy Machine Request Code',
    'Klik ikon Gembok atau menu Settings di panel, lalu klik [Salin Code] untuk menyalin Machine ID Anda (format: SANT-XXXX-XXXX).': 'In the SANTYPE Activator dialog or panel Settings, click [Copy] next to your Request Code (format: SAN-HWID-XXXX-XXXX).',
    'Generate Offline Unlock Code': 'Generate Offline Unlock Certificate',
    'Masukkan License Key dan Machine ID pada formulir di sebelah kiri, lalu klik Generate Unlock Code.': 'Enter your License Key and Machine Request Code in the console on the left, then click Generate Unlock Code.',
    'Buka Kunci Panel Tanpa Internet': 'Activate Panel Permanently',
    'Salin kode UNLK-XXXX-XXXX-XXXX yang muncul dan tempelkan ke panel After Effects. Panel langsung aktif permanen!': 'Copy the generated UNLK-XXXX-XXXX-XXXX code and paste it into the panel, or drag and drop the .lic file. Your extension activates permanently without requiring an active internet connection.'
  };

  let marketplaces = [];

  if (db) {
    try {
      const { results: sRows } = await db.prepare('SELECT key, value FROM site_settings').all();
      if (sRows) {
        for (const row of sRows) {
          settings[row.key] = idFallbackMap[row.value] || row.value;
        }
      }
      const { results: mRows } = await db.prepare('SELECT name, url, badge FROM marketplaces WHERE is_active = 1 ORDER BY sort_order ASC, id ASC').all();
      if (mRows) marketplaces = mRows;
    } catch (e) {
      console.error('Settings load error:', e);
    }
  }

  const storesHtml = marketplaces.map(m => `
    <a href="${escapeHtml(m.url)}" target="_blank" rel="noopener" class="store-badge-card">
      <div class="store-badge-icon">${ICONS.shoppingBag}</div>
      <div class="store-badge-info">
        <span class="store-badge-name">${escapeHtml(m.name)}</span>
        <span class="store-badge-tag">${escapeHtml(m.badge || 'Official Store')}</span>
      </div>
      <div class="store-badge-arrow">${ICONS.externalLink}</div>
    </a>
  `).join('');

  const formattedVideoUrl = formatVideoUrl(settings.guide_video_url);
  const showVideo = settings.show_guide_video === '1' && formattedVideoUrl;
  const showImage = settings.show_guide_image === '1' && settings.guide_image_url;

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>SANTYPE — License Activation Portal | Sanlab Studio</title>
  <link rel="icon" type="image/svg+xml" href="${FAVICON_SVG}">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@500;600;700&display=swap" rel="stylesheet">
  <style>
    :root {
      --bg-base: #08090d;
      --bg-surface: rgba(15, 18, 26, 0.78);
      --bg-surface-solid: #0f121a;
      --bg-surface-elevated: #151924;
      --bg-input: #090c13;
      --border-subtle: rgba(255, 255, 255, 0.08);
      --border-strong: rgba(255, 255, 255, 0.16);
      --border-focus: #38bdf8;
      --primary: #38bdf8;
      --primary-hover: #0284c7;
      --primary-glow: rgba(56, 189, 248, 0.22);
      --text-primary: #f8fafc;
      --text-secondary: #94a3b8;
      --text-muted: #64748b;
      --success: #10b981;
      --success-bg: rgba(16, 185, 129, 0.08);
      --success-border: rgba(16, 185, 129, 0.26);
      --danger: #ef4444;
      --danger-bg: rgba(239, 68, 68, 0.08);
      --danger-border: rgba(239, 68, 68, 0.26);
      --font-sans: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      --font-mono: 'JetBrains Mono', 'SF Mono', 'Fira Code', monospace;
      --radius-sm: 6px;
      --radius-md: 10px;
      --radius-lg: 16px;
      --shadow-card: 0 24px 48px -12px rgba(0, 0, 0, 0.65), 0 0 0 1px rgba(255, 255, 255, 0.05);
      --transition-fast: 150ms cubic-bezier(0.16, 1, 0.3, 1);
      --transition-normal: 200ms cubic-bezier(0.16, 1, 0.3, 1);
    }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      background-color: var(--bg-base);
      background-image: 
        radial-gradient(circle at 50% 0%, rgba(56, 189, 248, 0.07) 0%, transparent 55%),
        radial-gradient(circle at 100% 100%, rgba(37, 99, 235, 0.04) 0%, transparent 40%);
      color: var(--text-primary);
      font-family: var(--font-sans);
      min-height: 100vh;
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 24px 20px 60px;
      line-height: 1.5;
      -webkit-font-smoothing: antialiased;
    }

    /* HEADER & BRANDING */
    .header-nav {
      width: 100%;
      max-width: 1140px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 32px;
      padding-bottom: 18px;
      border-bottom: 1px solid var(--border-subtle);
    }
    .brand-group {
      display: flex;
      align-items: center;
      gap: 12px;
      text-decoration: none;
      color: var(--text-primary);
      transition: opacity var(--transition-fast);
    }
    .brand-group:hover { opacity: 0.9; }
    .brand-titles { display: flex; flex-direction: column; }
    .brand-name {
      font-size: 15px;
      font-weight: 700;
      letter-spacing: 0.5px;
      display: flex;
      align-items: center;
      gap: 6px;
    }
    .brand-sub { font-size: 11.5px; color: var(--text-muted); }

    .nav-actions {
      display: flex;
      align-items: center;
      gap: 12px;
    }
    .status-pill {
      display: inline-flex;
      align-items: center;
      gap: 7px;
      font-size: 12px;
      font-weight: 500;
      color: #34d399;
      background: var(--success-bg);
      border: 1px solid var(--success-border);
      padding: 5px 12px;
      border-radius: 20px;
      white-space: nowrap;
    }
    .status-dot {
      width: 6px;
      height: 6px;
      background: #10b981;
      border-radius: 50%;
      box-shadow: 0 0 8px #10b981;
      animation: pulseDot 2.2s infinite ease-in-out;
    }
    @keyframes pulseDot { 0%, 100% { opacity: 1; } 50% { opacity: 0.35; } }

    .nav-support-link {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      font-size: 12px;
      color: var(--text-secondary);
      text-decoration: none;
      padding: 6px 13px;
      border-radius: var(--radius-sm);
      border: 1px solid var(--border-subtle);
      background: rgba(255, 255, 255, 0.02);
      transition: all var(--transition-fast);
    }
    .nav-support-link:hover {
      color: var(--text-primary);
      border-color: var(--primary);
      background: var(--primary-glow);
    }

    /* 2-COLUMN MAIN PORTAL GRID */
    .portal-grid {
      width: 100%;
      max-width: 1140px;
      display: grid;
      grid-template-columns: 1fr;
      gap: 24px;
    }
    @media (min-width: 920px) {
      .portal-grid {
        grid-template-columns: 1.15fr 0.95fr;
        gap: 32px;
        align-items: start;
      }
    }

    /* CARD CONTAINER */
    .card {
      background: var(--bg-surface);
      border: 1px solid var(--border-subtle);
      border-radius: var(--radius-lg);
      padding: 28px;
      box-shadow: var(--shadow-card);
      backdrop-filter: blur(16px);
      -webkit-backdrop-filter: blur(16px);
    }
    .card-badge {
      display: inline-block;
      font-size: 10.5px;
      font-weight: 700;
      letter-spacing: 0.75px;
      text-transform: uppercase;
      color: var(--primary);
      background: var(--primary-glow);
      border: 1px solid rgba(56, 189, 248, 0.3);
      padding: 3px 8px;
      border-radius: var(--radius-sm);
      margin-bottom: 10px;
    }
    .card-title {
      font-size: 20px;
      font-weight: 700;
      letter-spacing: -0.015em;
      margin-bottom: 6px;
      display: flex;
      align-items: center;
      gap: 9px;
      color: #ffffff;
    }
    .card-subtitle {
      font-size: 13.5px;
      color: var(--text-secondary);
      margin-bottom: 24px;
      line-height: 1.55;
    }

    /* FORM STYLING */
    .form-group {
      margin-bottom: 20px;
    }
    .form-label-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 8px;
    }
    .form-label {
      font-size: 12.5px;
      font-weight: 600;
      color: #e2e8f0;
      display: flex;
      align-items: center;
      gap: 6px;
    }
    .btn-quick-paste {
      background: none;
      border: none;
      color: var(--primary);
      font-size: 11.5px;
      font-weight: 500;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 4px;
      padding: 2px 4px;
      border-radius: 4px;
      transition: background-color var(--transition-fast);
    }
    .btn-quick-paste:hover {
      background: var(--primary-glow);
      text-decoration: none;
    }

    .input-wrap { position: relative; }
    .form-input {
      width: 100%;
      background: var(--bg-input);
      border: 1px solid rgba(255, 255, 255, 0.1);
      border-radius: var(--radius-md);
      padding: 13px 14px;
      color: var(--text-primary);
      font-size: 13.5px;
      font-family: var(--font-mono);
      outline: none;
      transition: border-color var(--transition-fast), box-shadow var(--transition-fast);
    }
    .form-input:focus {
      border-color: var(--border-focus);
      box-shadow: 0 0 0 3px var(--primary-glow);
    }
    .form-input::placeholder {
      font-family: var(--font-sans);
      font-size: 12.5px;
      color: #475569;
    }
    .form-help {
      font-size: 11.5px;
      color: var(--text-muted);
      margin-top: 5px;
      line-height: 1.4;
    }

    .btn-submit {
      width: 100%;
      background: linear-gradient(135deg, #0284c7 0%, #2563eb 100%);
      color: #ffffff;
      border: 1px solid rgba(255, 255, 255, 0.12);
      border-radius: var(--radius-md);
      padding: 14px;
      font-size: 14px;
      font-weight: 600;
      letter-spacing: 0.2px;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      box-shadow: 0 6px 18px rgba(2, 132, 199, 0.35);
      transition: transform var(--transition-fast), box-shadow var(--transition-fast), opacity var(--transition-fast);
      margin-top: 10px;
    }
    .btn-submit:hover:not(:disabled) {
      box-shadow: 0 8px 24px rgba(2, 132, 199, 0.5);
      transform: translateY(-1px);
    }
    .btn-submit:active:not(:disabled) { transform: scale(0.985); }
    .btn-submit:disabled { opacity: 0.65; cursor: not-allowed; }

    /* UNLOCK RESULT CARD */
    .result-box {
      margin-top: 24px;
      padding: 22px;
      border-radius: var(--radius-md);
      background: var(--success-bg);
      border: 1px solid var(--success-border);
      display: none;
      animation: enterResult var(--transition-normal);
    }
    @keyframes enterResult {
      from { opacity: 0; transform: translateY(6px); }
      to { opacity: 1; transform: translateY(0); }
    }
    .result-box.error {
      background: var(--danger-bg);
      border-color: var(--danger-border);
    }
    .result-head {
      font-size: 14px;
      font-weight: 700;
      margin-bottom: 6px;
      display: flex;
      align-items: center;
      gap: 8px;
      color: #ffffff;
    }
    .result-box.error .result-head { color: #fca5a5; }
    .result-body {
      font-size: 13px;
      color: #cbd5e1;
      line-height: 1.55;
    }
    .result-code-wrap {
      display: flex;
      flex-direction: column;
      gap: 10px;
      margin-top: 14px;
    }
    @media (min-width: 480px) {
      .result-code-wrap {
        flex-direction: row;
        align-items: center;
      }
    }
    .result-code {
      flex: 1;
      background: #05070a;
      border: 1px solid rgba(56, 189, 248, 0.35);
      padding: 12px 14px;
      border-radius: var(--radius-sm);
      font-family: var(--font-mono);
      font-size: 15px;
      font-weight: 700;
      color: #38bdf8;
      letter-spacing: 1.5px;
      user-select: all;
      outline: none;
    }
    .actions-row {
      display: flex;
      gap: 8px;
    }
    .btn-action-primary {
      background: #1e293b;
      color: var(--text-primary);
      border: 1px solid var(--border-subtle);
      border-radius: var(--radius-sm);
      padding: 12px 16px;
      font-size: 12.5px;
      font-weight: 600;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 6px;
      transition: all var(--transition-fast);
      white-space: nowrap;
    }
    .btn-action-primary:hover {
      background: var(--primary);
      border-color: var(--primary);
      color: #ffffff;
    }
    .btn-action-primary:active { transform: scale(0.97); }

    .btn-download-lic {
      background: rgba(56, 189, 248, 0.12);
      color: #38bdf8;
      border: 1px solid rgba(56, 189, 248, 0.3);
      border-radius: var(--radius-sm);
      padding: 12px 16px;
      font-size: 12.5px;
      font-weight: 600;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 6px;
      transition: all var(--transition-fast);
      white-space: nowrap;
    }
    .btn-download-lic:hover {
      background: rgba(56, 189, 248, 0.22);
      border-color: #38bdf8;
      color: #ffffff;
    }
    .btn-download-lic:active { transform: scale(0.97); }

    /* TIMELINE GUIDE (RIGHT COLUMN) */
    .timeline {
      display: flex;
      flex-direction: column;
      gap: 18px;
      margin-top: 18px;
      position: relative;
    }
    .timeline-item {
      display: flex;
      align-items: flex-start;
      gap: 14px;
      position: relative;
    }
    .timeline-badge {
      width: 28px;
      height: 28px;
      border-radius: 50%;
      background: rgba(56, 189, 248, 0.12);
      border: 1px solid rgba(56, 189, 248, 0.35);
      color: #38bdf8;
      font-size: 12px;
      font-weight: 700;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      margin-top: 2px;
    }
    .timeline-content { flex: 1; }
    .timeline-title {
      font-size: 14px;
      font-weight: 600;
      color: #f1f5f9;
      margin-bottom: 4px;
    }
    .timeline-desc {
      font-size: 12.5px;
      color: var(--text-secondary);
      line-height: 1.55;
    }

    /* MEDIA MOCKUP FRAME */
    .mockup-frame {
      margin-top: 24px;
      background: #090c13;
      border: 1px solid var(--border-subtle);
      border-radius: var(--radius-md);
      overflow: hidden;
    }
    .mockup-header {
      height: 30px;
      background: rgba(255, 255, 255, 0.03);
      border-bottom: 1px solid var(--border-subtle);
      display: flex;
      align-items: center;
      padding: 0 12px;
      gap: 6px;
    }
    .mockup-dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: #2a3447;
    }
    .mockup-body { padding: 0; }
    .mockup-img { width: 100%; display: block; }
    .mockup-video-wrap {
      position: relative;
      padding-bottom: 56.25%;
      height: 0;
      overflow: hidden;
    }
    .mockup-video-wrap iframe {
      position: absolute;
      top: 0; left: 0;
      width: 100%; height: 100%;
      border: 0;
    }

    /* VERIFIED STORES GRID */
    .stores-section { margin-top: 26px; }
    .stores-title {
      font-size: 12px;
      font-weight: 600;
      color: var(--text-muted);
      margin-bottom: 12px;
      text-transform: uppercase;
      letter-spacing: 0.75px;
    }
    .stores-grid {
      display: grid;
      grid-template-columns: 1fr;
      gap: 10px;
    }
    @media (min-width: 500px) {
      .stores-grid { grid-template-columns: 1fr 1fr; }
    }
    .store-badge-card {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 12px 14px;
      background: var(--bg-input);
      border: 1px solid var(--border-subtle);
      border-radius: var(--radius-md);
      text-decoration: none;
      color: var(--text-primary);
      transition: all var(--transition-fast);
    }
    .store-badge-card:hover {
      border-color: var(--primary);
      background: rgba(56, 189, 248, 0.05);
      transform: translateY(-1px);
    }
    .store-badge-icon { color: var(--primary); display: flex; }
    .store-badge-info { flex: 1; display: flex; flex-direction: column; }
    .store-badge-name { font-size: 13px; font-weight: 600; }
    .store-badge-tag { font-size: 11px; color: var(--text-muted); }
    .store-badge-arrow { color: var(--text-muted); display: flex; }

    /* FOOTER BAR */
    .footer-bar {
      margin-top: 48px;
      text-align: center;
      font-size: 12px;
      color: var(--text-muted);
      display: flex;
      flex-direction: column;
      gap: 6px;
      align-items: center;
    }

    /* REDUCED MOTION */
    @media (prefers-reduced-motion: reduce) {
      * {
        animation-duration: 0.001ms !important;
        transition-duration: 0.001ms !important;
      }
    }
  </style>
</head>
<body>

  <!-- NAVBAR -->
  <header class="header-nav">
    <a href="/activate" class="brand-group" aria-label="SANTYPE Home">
      ${ICONS.logo}
      <div class="brand-titles">
        <span class="brand-name">SANTYPE EDITION</span>
        <span class="brand-sub">License Verification &amp; Activation Gateway</span>
      </div>
    </a>
    <div class="nav-actions">
      <div class="status-pill" role="status">
        <span class="status-dot"></span>
        <span>System Operational • Offline Generator</span>
      </div>
      <a href="${escapeHtml(settings.support_instagram_url)}" target="_blank" rel="noopener" class="nav-support-link" aria-label="Support on Instagram">
        ${ICONS.instagram}
        <span>${escapeHtml(settings.support_instagram_handle)}</span>
      </a>
    </div>
  </header>

  <!-- 2-COLUMN MAIN PORTAL GRID -->
  <main class="portal-grid">

    <!-- LEFT COLUMN: ACTIVATION FORM & STORES -->
    <div style="display:flex;flex-direction:column;gap:20px;">
      <section class="card">
        <div class="card-badge">Offline Capable</div>
        <h1 class="card-title">${ICONS.key} Activate License</h1>
        <p class="card-subtitle">Generate an official offline unlock certificate for Adobe After Effects and Premiere Pro. 100% operational in air-gapped or firewall-restricted studios.</p>

        <form id="claimForm">
          <div class="form-group">
            <div class="form-label-row">
              <label class="form-label" for="inpLicenseKey">${ICONS.key} License Key or Order ID</label>
              <button type="button" class="btn-quick-paste" onclick="pasteToInput('inpLicenseKey')">${ICONS.paste} <span>Paste</span></button>
            </div>
            <div class="input-wrap">
              <input type="text" id="inpLicenseKey" class="form-input" placeholder="e.g. SAN-XXXX-XXXX or Gumroad License Key" required autocomplete="off" spellcheck="false">
            </div>
            <div class="form-help">Enter the license key received in your purchase confirmation email.</div>
          </div>

          <div class="form-group">
            <div class="form-label-row">
              <label class="form-label" for="inpMachineId">${ICONS.monitor} Machine Request Code (From Panel)</label>
              <button type="button" class="btn-quick-paste" onclick="pasteToInput('inpMachineId')">${ICONS.paste} <span>Paste</span></button>
            </div>
            <div class="input-wrap">
              <input type="text" id="inpMachineId" class="form-input" placeholder="e.g. SAN-HWID-9723A433-A5E95C3F" required autocomplete="off" spellcheck="false">
            </div>
            <div class="form-help">Found in the SANTYPE panel inside After Effects or Premiere Pro under Settings &gt; Request Code.</div>
          </div>

          <button type="submit" id="btnSubmit" class="btn-submit">
            ${ICONS.key}
            <span id="lblBtnSubmit">Generate Unlock Code</span>
          </button>
        </form>

        <div id="resultBox" class="result-box" role="status" aria-live="polite">
          <div id="resultHead" class="result-head"></div>
          <div id="resultBody" class="result-body"></div>
          <div id="codeWrap" class="result-code-wrap" style="display:none;">
            <input type="text" id="outUnlockCode" class="result-code" readonly aria-label="Unlock Code">
            <div class="actions-row">
              <button type="button" id="btnCopyCode" class="btn-action-primary">
                ${ICONS.copy}
                <span id="copyLabel">Copy Code</span>
              </button>
              <button type="button" id="btnDownloadLic" class="btn-download-lic">
                ${ICONS.download}
                <span>Download .lic File</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      <!-- OFFICIAL STORES (BOTTOM LEFT) -->
      ${marketplaces.length > 0 ? `
      <section class="card" style="padding:22px;">
        <div class="stores-title">Official Verified Channels</div>
        <div class="stores-grid">
          ${storesHtml}
        </div>
      </section>
      ` : ''}
    </div>

    <!-- RIGHT COLUMN: STEP-BY-STEP SETUP GUIDE & MEDIA MOCKUP -->
    <div style="display:flex;flex-direction:column;gap:20px;">
      <section class="card">
        <h2 class="card-title">${ICONS.shield} <span>${escapeHtml(settings.guide_title)}</span></h2>
        <p class="card-subtitle" style="margin-bottom:16px;">Follow these simple steps to activate SANTYPE on your workstation without an active internet connection:</p>
        
        <div class="timeline">
          <div class="timeline-item">
            <div class="timeline-badge">1</div>
            <div class="timeline-content">
              <div class="timeline-title">${escapeHtml(settings.step_1_title)}</div>
              <div class="timeline-desc">${escapeHtml(settings.step_1_desc)}</div>
            </div>
          </div>
          <div class="timeline-item">
            <div class="timeline-badge">2</div>
            <div class="timeline-content">
              <div class="timeline-title">${escapeHtml(settings.step_2_title)}</div>
              <div class="timeline-desc">${escapeHtml(settings.step_2_desc)}</div>
            </div>
          </div>
          <div class="timeline-item">
            <div class="timeline-badge">3</div>
            <div class="timeline-content">
              <div class="timeline-title">${escapeHtml(settings.step_3_title)}</div>
              <div class="timeline-desc">${escapeHtml(settings.step_3_desc)}</div>
            </div>
          </div>
          <div class="timeline-item">
            <div class="timeline-badge">4</div>
            <div class="timeline-content">
              <div class="timeline-title">${escapeHtml(settings.step_4_title)}</div>
              <div class="timeline-desc">${escapeHtml(settings.step_4_desc)}</div>
            </div>
          </div>
        </div>

        <!-- DYNAMIC MEDIA (SHOWN ONLY IF CONFIGURED BY ADMIN) -->
        ${showVideo ? `
        <div class="mockup-frame">
          <div class="mockup-header">
            <div class="mockup-dot"></div><div class="mockup-dot"></div><div class="mockup-dot"></div>
          </div>
          <div class="mockup-body mockup-video-wrap">
            <iframe src="${escapeHtml(formattedVideoUrl)}" title="Activation Walkthrough Video" allowfullscreen></iframe>
          </div>
        </div>
        ` : ''}

        ${showImage ? `
        <div class="mockup-frame">
          <div class="mockup-header">
            <div class="mockup-dot"></div><div class="mockup-dot"></div><div class="mockup-dot"></div>
          </div>
          <div class="mockup-body">
            <img src="${escapeHtml(settings.guide_image_url)}" alt="Visual Activation Walkthrough" class="mockup-img" onerror="this.parentElement.parentElement.style.display='none'">
          </div>
        </div>
        ` : ''}
      </section>
    </div>

  </main>

  <footer class="footer-bar">
    <p>&copy; 2026 Sanlab Studio. High-performance creative software engineering.</p>
    <p style="color:#475569;font-size:11px;">Adobe After Effects &amp; Premiere Pro are registered trademarks of Adobe Inc.</p>
  </footer>

  <script>
    // Enforce English-only policy: purge legacy language storage permanently
    try {
      localStorage.removeItem('santype_portal_lang');
      sessionStorage.removeItem('santype_portal_lang');
    } catch (e) {}

    const form = document.getElementById('claimForm');
    const btnSubmit = document.getElementById('btnSubmit');
    const resultBox = document.getElementById('resultBox');
    const resultHead = document.getElementById('resultHead');
    const resultBody = document.getElementById('resultBody');
    const codeWrap = document.getElementById('codeWrap');
    const outUnlockCode = document.getElementById('outUnlockCode');
    const btnCopyCode = document.getElementById('btnCopyCode');
    const btnDownloadLic = document.getElementById('btnDownloadLic');
    const copyLabel = document.getElementById('copyLabel');

    let lastGeneratedData = null;

    // Quick Paste Handler
    async function pasteToInput(inputId) {
      try {
        const text = await navigator.clipboard.readText();
        if (text) {
          const el = document.getElementById(inputId);
          el.value = text.trim();
          el.dispatchEvent(new Event('input', { bubbles: true }));
        }
      } catch (e) {
        alert('Clipboard access denied. Please paste manually using Ctrl+V or Cmd+V.');
      }
    }

    // Auto-uppercase HWID input
    const inpMachine = document.getElementById('inpMachineId');
    inpMachine.addEventListener('input', () => {
      inpMachine.value = inpMachine.value.toUpperCase().trim();
    });

    // Submit Handler
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const licenseKey = document.getElementById('inpLicenseKey').value.trim();
      const machineId = document.getElementById('inpMachineId').value.trim().toUpperCase();

      if (!licenseKey || !machineId) return;

      btnSubmit.disabled = true;
      btnSubmit.innerHTML = '${ICONS.refresh} <span>Verifying License...</span>';
      resultBox.style.display = 'none';
      codeWrap.style.display = 'none';

      try {
        const res = await fetch('/api/activate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ license_key: licenseKey, machine_id: machineId })
        });
        const data = await res.json();

        resultBox.style.display = 'block';

        if (res.ok && data.success && data.unlock_code) {
          lastGeneratedData = {
            licenseKey,
            machineId,
            unlockCode: data.unlock_code,
            tier: data.tier || 'STANDARD',
            timestamp: new Date().toISOString()
          };
          resultBox.className = 'result-box';
          resultHead.innerHTML = '${ICONS.check} License Verified &amp; Active';
          resultBody.innerHTML = 'Your official offline unlock certificate has been generated. Copy the code below and paste it into the After Effects panel, or click <strong>Download .lic File</strong> to import the certificate file directly.';
          outUnlockCode.value = data.unlock_code;
          codeWrap.style.display = 'flex';
        } else {
          resultBox.className = 'result-box error';
          resultHead.innerHTML = '${ICONS.alertTriangle} Activation Failed';
          resultBody.innerHTML = data.error || 'The entered License Key or Machine Request Code could not be verified. Please double-check your credentials or contact @sanlab.studio on Instagram.';
        }
      } catch (err) {
        resultBox.style.display = 'block';
        resultBox.className = 'result-box error';
        resultHead.innerHTML = '${ICONS.alertTriangle} Connection Error';
        resultBody.innerHTML = 'Unable to connect to the licensing server. Please check your internet connection and try again.';
      } finally {
        btnSubmit.disabled = false;
        btnSubmit.innerHTML = '${ICONS.key} <span>Generate Unlock Code</span>';
      }
    });

    // Copy Code Handler
    btnCopyCode.addEventListener('click', () => {
      outUnlockCode.select();
      navigator.clipboard.writeText(outUnlockCode.value);
      copyLabel.textContent = 'Copied!';
      btnCopyCode.style.background = '#10b981';
      btnCopyCode.style.borderColor = '#10b981';
      btnCopyCode.style.color = '#ffffff';
      setTimeout(() => {
        copyLabel.textContent = 'Copy Code';
        btnCopyCode.style.background = '';
        btnCopyCode.style.borderColor = '';
        btnCopyCode.style.color = '';
      }, 2000);
    });

    // Direct .lic File Download Handler
    btnDownloadLic.addEventListener('click', () => {
      if (!lastGeneratedData) return;
      const licPayload = {
        version: "1.0",
        type: "OFFLINE_UNLOCK",
        license_key: lastGeneratedData.licenseKey,
        machine_id: lastGeneratedData.machineId,
        unlock_code: lastGeneratedData.unlockCode,
        tier: lastGeneratedData.tier,
        status: "ACTIVE",
        issued_at: lastGeneratedData.timestamp,
        issuer: "sanlab-licensing-engine"
      };
      const blob = new Blob([JSON.stringify(licPayload, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'SANTYPE-LICENSE-' + lastGeneratedData.machineId + '.lic';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    });
  </script>
</body>
</html>`;

  return htmlResponse(html);
}

// ====================================================================
// SECTION B: CLIENT & WEB ACTIVATION API (/api/activate & /api/claim)
// ====================================================================
async function handleApiActivate(request, env) {
  const db = env.sanlab_licenses_db;
  const ip = request.headers.get('cf-connecting-ip') || '127.0.0.1';
  const country = request.headers.get('cf-ipcountry') || 'ID';
  const ua = request.headers.get('user-agent') || '';

  let body;
  try {
    body = await request.json();
  } catch {
    return jsonResponse({ success: false, error: 'Invalid JSON payload' }, 400);
  }

  const rawKey = String(body.license_key || body.key || body.identifier || '').trim();
  const rawMachineId = String(body.machine_id || body.hwid || '').trim().toUpperCase();
  const deviceLabel = String(body.device_label || '').trim() || 'Workstation';

  if (!rawKey || !rawMachineId) {
    return jsonResponse({ success: false, error: 'License Key and Machine ID are required.' }, 400);
  }

  if (!db) {
    return jsonResponse({ success: false, error: 'Database service unavailable.' }, 500);
  }

  let license = await db.prepare(
    'SELECT * FROM licenses WHERE license_key = ? OR order_id = ? LIMIT 1'
  ).bind(rawKey, rawKey).first();

  // Smart Tolerant Matching: Case-insensitive & Homoglyph Resolution (I vs l vs 1)
  // Prevents user rejection when Gumroad base64 characters (e.g. 'l' lowercase L vs 'I' uppercase i) are mistyped
  if (!license) {
    license = await db.prepare(
      'SELECT * FROM licenses WHERE LOWER(license_key) = LOWER(?) OR LOWER(order_id) = LOWER(?) LIMIT 1'
    ).bind(rawKey, rawKey).first();
  }

  if (!license) {
    const swapVariants = [
      rawKey.replace(/I/g, 'l'),
      rawKey.replace(/l/g, 'I'),
      rawKey.replace(/1/g, 'l'),
      rawKey.replace(/1/g, 'I'),
      rawKey.replace(/O/g, '0'),
      rawKey.replace(/0/g, 'O')
    ];
    for (const variant of swapVariants) {
      if (variant !== rawKey) {
        license = await db.prepare(
          'SELECT * FROM licenses WHERE license_key = ? OR order_id = ? OR LOWER(license_key) = LOWER(?) OR LOWER(order_id) = LOWER(?) LIMIT 1'
        ).bind(variant, variant, variant, variant).first();
        if (license) break;
      }
    }
  }

  // Fallback Gumroad verify
  if (!license && env.GUMROAD_PRODUCT_PERMALINK) {
    try {
      const gumroadRes = await fetch('https://api.gumroad.com/v2/licenses/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({
          product_permalink: env.GUMROAD_PRODUCT_PERMALINK,
          license_key: rawKey,
          increment_uses_count: 'false'
        })
      });

      if (gumroadRes.ok) {
        const gData = await gumroadRes.json();
        if (gData.success) {
          const purchase = gData.purchase || {};
          const customerName = purchase.full_name || purchase.email || 'Gumroad Customer';
          const customerEmail = purchase.email || '';
          const orderId = purchase.sale_id || '';

          const ins = await db.prepare(`
            INSERT INTO licenses (license_key, order_id, customer_name, customer_email, source, status, max_devices, notes)
            VALUES (?, ?, ?, ?, 'Gumroad', 'ACTIVE', 2, 'Auto-verified from Gumroad API')
          `).bind(rawKey, orderId, customerName, customerEmail).run();

          license = await db.prepare('SELECT * FROM licenses WHERE id = ?').bind(ins.meta.last_row_id).first();

          await db.prepare(`
            INSERT INTO notifications (type, title, message, metadata)
            VALUES ('NEW_SALE', 'Pembelian Baru (Gumroad Auto-Verify)', ?, ?)
          `).bind(
            `${customerName} (${customerEmail}) - Key: ${rawKey}`,
            JSON.stringify({ license_key: rawKey, source: 'Gumroad', email: customerEmail })
          ).run();
        }
      }
    } catch (gErr) {
      console.error('Gumroad verify fallback error:', gErr);
    }
  }

  if (!license) {
    await db.prepare('INSERT INTO traffic_logs (action, license_key, machine_id, ip_address, country, user_agent, details) VALUES (?, ?, ?, ?, ?, ?, ?)')
      .bind('OVER_LIMIT_DENIED', rawKey, rawMachineId, ip, country, ua, 'License Key Not Found')
      .run().catch(() => {});

    return jsonResponse({
      success: false,
      error: 'License Key not found. Please verify your purchase key from your order confirmation email.'
    }, 404);
  }

  if (license.status === 'BANNED') {
    await db.prepare('INSERT INTO traffic_logs (action, license_key, machine_id, ip_address, country, user_agent, details) VALUES (?, ?, ?, ?, ?, ?, ?)')
      .bind('KILL_SWITCH_TRIGGERED', license.license_key, rawMachineId, ip, country, ua, 'Activation attempted on BANNED license')
      .run().catch(() => {});

    return jsonResponse({
      success: false,
      error: 'This license has been suspended. Please contact @sanlab.studio support for assistance.'
    }, 403);
  }

  const { results: activations } = await db.prepare(
    'SELECT * FROM activations WHERE license_id = ?'
  ).bind(license.id).all();

  const boundDevices = activations || [];
  const existingActivation = boundDevices.find(a => a.machine_id === rawMachineId);
  const unlockCode = await generateUnlockCode(rawMachineId, env.HMAC_SECRET);

  if (existingActivation) {
    await db.prepare('INSERT INTO traffic_logs (action, license_key, machine_id, ip_address, country, user_agent, details) VALUES (?, ?, ?, ?, ?, ?, ?)')
      .bind('ACTIVATE_OK', license.license_key, rawMachineId, ip, country, ua, 'Re-issued code to existing machine')
      .run().catch(() => {});

    return jsonResponse({
      success: true,
      unlock_code: unlockCode,
      status: 'ACTIVE',
      devices_used: boundDevices.length,
      max_devices: license.max_devices,
      reissue: true
    });
  }

  if (boundDevices.length >= license.max_devices) {
    await db.prepare('INSERT INTO traffic_logs (action, license_key, machine_id, ip_address, country, user_agent, details) VALUES (?, ?, ?, ?, ?, ?, ?)')
      .bind('OVER_LIMIT_DENIED', license.license_key, rawMachineId, ip, country, ua, `Device limit reached (${boundDevices.length}/${license.max_devices})`)
      .run().catch(() => {});

    await db.prepare(`
      INSERT INTO notifications (type, title, message, metadata)
      VALUES ('SECURITY_ALERT', 'Device Limit Exceeded', ?, ?)
    `).bind(
      `Lisensi ${license.license_key} (${license.customer_name || 'Pembeli'}) mencoba aktivasi PC ke-${boundDevices.length + 1} dengan HWID ${rawMachineId}`,
      JSON.stringify({ license_key: license.license_key, machine_id: rawMachineId, bound_count: boundDevices.length })
    ).run().catch(() => {});

    return jsonResponse({
      success: false,
      error: `Maximum device limit of ${license.max_devices} reached. Contact @sanlab.studio on Instagram if you upgraded your machine.`
    }, 403);
  }

  await db.prepare(`
    INSERT INTO activations (license_id, machine_id, device_label, unlock_code, ip_address, country, user_agent)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).bind(license.id, rawMachineId, deviceLabel, unlockCode, ip, country, ua).run();

  await db.prepare('INSERT INTO traffic_logs (action, license_key, machine_id, ip_address, country, user_agent, details) VALUES (?, ?, ?, ?, ?, ?, ?)')
    .bind('ACTIVATE_OK', license.license_key, rawMachineId, ip, country, ua, `New device bound (${boundDevices.length + 1}/${license.max_devices})`)
    .run().catch(() => {});

  await db.prepare(`
    INSERT INTO notifications (type, title, message, metadata)
    VALUES ('NEW_DEVICE', 'New Device Bound', ?, ?)
  `).bind(
    `${license.customer_name || 'User'} (${license.license_key}) mengaktifkan PC slot ${boundDevices.length + 1}/${license.max_devices} (HWID: ${rawMachineId})`,
    JSON.stringify({ license_key: license.license_key, machine_id: rawMachineId, slot: boundDevices.length + 1 })
  ).run().catch(() => {});

  return jsonResponse({
    success: true,
    unlock_code: unlockCode,
    status: 'ACTIVE',
    devices_used: boundDevices.length + 1,
    max_devices: license.max_devices,
    reissue: false
  });
}

// ====================================================================
// SECTION C: HEARTBEAT & SILENT KILL-SWITCH (/api/heartbeat)
// ====================================================================
async function handleApiHeartbeat(request, env) {
  const db = env.sanlab_licenses_db;
  const ip = request.headers.get('cf-connecting-ip') || '127.0.0.1';
  const country = request.headers.get('cf-ipcountry') || 'ID';
  const ua = request.headers.get('user-agent') || '';

  let body;
  try {
    body = await request.json();
  } catch {
    return jsonResponse({ status: 'ACTIVE' });
  }

  const rawKey = String(body.license_key || '').trim();
  const rawMachineId = String(body.machine_id || '').trim().toUpperCase();

  if (!rawKey || !db) return jsonResponse({ status: 'ACTIVE' });

  const license = await db.prepare(
    'SELECT * FROM licenses WHERE license_key = ? LIMIT 1'
  ).bind(rawKey).first();

  if (!license) return jsonResponse({ status: 'ACTIVE' });

  await db.prepare('INSERT INTO traffic_logs (action, license_key, machine_id, ip_address, country, user_agent, details) VALUES (?, ?, ?, ?, ?, ?, ?)')
    .bind('HEARTBEAT_PING', rawKey, rawMachineId, ip, country, ua, `Status: ${license.status}`)
    .run().catch(() => {});

  if (license.status === 'BANNED') {
    return jsonResponse({
      status: 'BANNED',
      action: 'WIPE_LOCAL_LICENSE',
      message: 'License has been revoked.'
    });
  }

  return jsonResponse({ status: 'ACTIVE', server_time: new Date().toISOString() });
}

// ====================================================================
// SECTION D: STORE WEBHOOKS (GUMROAD & GENERIC MARKETPLACE)
// ====================================================================
async function handleWebhookGumroad(request, env) {
  const db = env.sanlab_licenses_db;
  if (!db) return jsonResponse({ error: 'DB Unavailable' }, 500);

  const rawBody = await request.text();
  const contentType = request.headers.get('content-type') || '';

  let data = {};
  if (contentType.includes('application/json')) {
    try { data = JSON.parse(rawBody); } catch {}
  } else {
    try {
      const params = new URLSearchParams(rawBody);
      for (const [key, val] of params.entries()) {
        data[key] = val;
      }
    } catch {}
  }

  const isTest = data.test === 'true' || data.is_test === 'true' || data.dummy === 'true';
  const orderId = data.sale_id || data.order_id || (isTest ? 'TEST-PING-GUMROAD' : '');
  const customerEmail = data.email || (isTest ? 'test@gumroad.com' : 'customer@gumroad.com');
  const customerName = data.full_name || data.name || (isTest ? 'Gumroad Test Ping' : 'Gumroad Buyer');
  const price = data.price ? `$${(data.price / 100).toFixed(2)}` : '$0';
  let licenseKey = data.license_key || data.key || '';

  if (isTest || !licenseKey) {
    if (!licenseKey) {
      licenseKey = isTest ? 'SAN-TEST-GUMROAD' : generateLicenseKey('SAN');
    }
  }

  if (isTest) {
    await db.prepare(`
      INSERT INTO notifications (type, title, message, metadata)
      VALUES ('NEW_SALE', 'Test Ping Received (Gumroad)', ?, ?)
    `).bind(
      `Gumroad webhook connected! Test ping received dari seller_id: ${data.seller_id || env.GUMROAD_SELLER_ID || 'Verified'}`,
      JSON.stringify({ test: true, order_id: orderId, seller_id: data.seller_id || env.GUMROAD_SELLER_ID })
    ).run().catch(() => {});

    await db.prepare('INSERT INTO traffic_logs (action, details) VALUES (?, ?)')
      .bind('NEW_SALE', `Gumroad Test Ping Verified (HTTP 200 OK)`)
      .run().catch(() => {});

    return jsonResponse({
      success: true,
      message: 'Gumroad test ping verified and accepted',
      test: true
    }, 200);
  }

  await db.prepare(`
    INSERT INTO licenses (license_key, order_id, customer_name, customer_email, source, status, max_devices, notes)
    VALUES (?, ?, ?, ?, 'Gumroad', 'ACTIVE', 2, ?)
    ON CONFLICT(license_key) DO UPDATE SET
      order_id = excluded.order_id,
      customer_name = excluded.customer_name,
      customer_email = excluded.customer_email,
      updated_at = CURRENT_TIMESTAMP
  `).bind(licenseKey, orderId, customerName, customerEmail, `Purchased at ${price}`).run();

  await db.prepare(`
    INSERT INTO notifications (type, title, message, metadata)
    VALUES ('NEW_SALE', 'Pembelian Baru (Gumroad)', ?, ?)
  `).bind(
    `${customerName} (${customerEmail}) membeli seharga ${price}. Key: ${licenseKey}`,
    JSON.stringify({ license_key: licenseKey, order_id: orderId, price, source: 'Gumroad' })
  ).run();

  await db.prepare('INSERT INTO traffic_logs (action, license_key, details) VALUES (?, ?, ?)')
    .bind('NEW_SALE', licenseKey, `Gumroad Sale: ${orderId} (${price})`)
    .run().catch(() => {});

  return jsonResponse({ success: true, message: 'Gumroad webhook processed', license_key: licenseKey });
}

async function handleWebhookMarketplace(request, env) {
  const db = env.sanlab_licenses_db;
  if (!db) return jsonResponse({ error: 'DB Unavailable' }, 500);

  let data;
  try { data = await request.json(); } catch { return jsonResponse({ error: 'Invalid JSON' }, 400); }

  const licenseKey = data.license_key || generateLicenseKey('SAN');
  const orderId = data.order_id || '';
  const customerEmail = data.customer_email || data.email || '';
  const customerName = data.customer_name || data.name || 'Marketplace Buyer';
  const source = data.source || 'Marketplace';
  const price = data.price || '-';

  await db.prepare(`
    INSERT INTO licenses (license_key, order_id, customer_name, customer_email, source, status, max_devices, notes)
    VALUES (?, ?, ?, ?, ?, 'ACTIVE', 2, ?)
    ON CONFLICT(license_key) DO UPDATE SET
      order_id = excluded.order_id,
      customer_name = excluded.customer_name,
      customer_email = excluded.customer_email,
      updated_at = CURRENT_TIMESTAMP
  `).bind(licenseKey, orderId, customerName, customerEmail, source, `Price: ${price}`).run();

  await db.prepare(`
    INSERT INTO notifications (type, title, message, metadata)
    VALUES ('NEW_SALE', ?, ?, ?)
  `).bind(
    `Pembelian Baru (${source})`,
    `${customerName} (${customerEmail}) - Key: ${licenseKey}`,
    JSON.stringify({ license_key: licenseKey, source, price })
  ).run();

  return jsonResponse({ success: true, license_key: licenseKey });
}

// ====================================================================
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
'  <link rel="icon" type="image/svg+xml" href="data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 24 24\' fill=\'%2338bdf8\'%3E%3Cpath d=\'M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5\'/%3E%3C/svg%3E">' +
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
'      --font: \'Plus Jakarta Sans\', -apple-system, sans-serif;' +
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

  const { results: licenses } = await db.prepare(`
    SELECT l.*, COUNT(a.id) as devices_count
    FROM licenses l
    LEFT JOIN activations a ON l.id = a.license_id
    GROUP BY l.id
    ORDER BY l.id DESC LIMIT 200
  `).all();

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
      await db.prepare(`
        INSERT INTO admin_users (username, password_hash, name, role, is_active)
        VALUES (?, ?, ?, ?, 1)
      `).bind(uName, passwordHash, fullName, userRole).run();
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
    await db.prepare(`
      UPDATE licenses SET
        customer_name = ?,
        customer_email = ?,
        source = ?,
        max_devices = ?,
        notes = ?,
        updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).bind(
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
      await db.prepare(`
        INSERT INTO licenses (license_key, customer_name, customer_email, source, status, max_devices)
        VALUES (?, ?, ?, ?, 'ACTIVE', 2)
      `).bind(key, name, email, source).run();
    }
    return jsonResponse({ success: true, keys: generatedKeys });
  }

  if (type === 'MANUAL_DM_KEYGEN') {
    const rawHwid = String(body.hwid || '').trim().toUpperCase();
    const note = String(body.note || 'Direct DM Customer').trim();
    if (!rawHwid) return jsonResponse({ error: 'HWID is required' }, 400);

    const unlockCode = await generateUnlockCode(rawHwid, env.HMAC_SECRET);
    const dmKey = generateLicenseKey('SAN-DM');

    const ins = await db.prepare(`
      INSERT INTO licenses (license_key, customer_name, source, status, max_devices, notes)
      VALUES (?, ?, 'Direct DM', 'ACTIVE', 2, ?)
    `).bind(dmKey, note, 'Manual DM Unlock generated for ' + rawHwid).run();

    await db.prepare(`
      INSERT INTO activations (license_id, machine_id, device_label, unlock_code)
      VALUES (?, ?, 'DM Workstation', ?)
    `).bind(ins.meta.last_row_id, rawHwid, unlockCode).run();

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
