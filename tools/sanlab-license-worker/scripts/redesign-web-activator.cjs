const fs = require('fs');
const path = require('path');

const workerPath = 'C:/Users/ADMIN/.gemini/antigravity/scratch/SANTYPE-RC2/tools/sanlab-license-worker/worker.js';
const claimViewPath = 'C:/Users/ADMIN/.gemini/antigravity/scratch/SANTYPE-RC2/tools/sanlab-license-worker/src/claimView.js';
const adminViewPath = 'C:/Users/ADMIN/.gemini/antigravity/scratch/SANTYPE-RC2/tools/sanlab-license-worker/src/adminView.js';

console.log('Beginning Web Activator Redesign & English-Only Enforcement...');

// ----------------------------------------------------------------------------
// 1. GENERATE MODERN PREMIUM CUSTOMER PORTAL HTML
// ----------------------------------------------------------------------------
function generateCustomerPortalCode() {
  return `// ====================================================================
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

  const storesHtml = marketplaces.map(m => \`
    <a href="\${escapeHtml(m.url)}" target="_blank" rel="noopener" class="store-badge-card">
      <div class="store-badge-icon">\${ICONS.shoppingBag}</div>
      <div class="store-badge-info">
        <span class="store-badge-name">\${escapeHtml(m.name)}</span>
        <span class="store-badge-tag">\${escapeHtml(m.badge || 'Official Store')}</span>
      </div>
      <div class="store-badge-arrow">\${ICONS.externalLink}</div>
    </a>
  \`).join('');

  const formattedVideoUrl = formatVideoUrl(settings.guide_video_url);
  const showVideo = settings.show_guide_video === '1' && formattedVideoUrl;
  const showImage = settings.show_guide_image === '1' && settings.guide_image_url;

  const html = \`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>SANTYPE — License Activation Portal | Sanlab Studio</title>
  <link rel="icon" type="image/svg+xml" href="\${FAVICON_SVG}">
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
      \${ICONS.logo}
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
      <a href="\${escapeHtml(settings.support_instagram_url)}" target="_blank" rel="noopener" class="nav-support-link" aria-label="Support on Instagram">
        \${ICONS.instagram}
        <span>\${escapeHtml(settings.support_instagram_handle)}</span>
      </a>
    </div>
  </header>

  <!-- 2-COLUMN MAIN PORTAL GRID -->
  <main class="portal-grid">

    <!-- LEFT COLUMN: ACTIVATION FORM & STORES -->
    <div style="display:flex;flex-direction:column;gap:20px;">
      <section class="card">
        <div class="card-badge">Offline Capable</div>
        <h1 class="card-title">\${ICONS.key} Activate License</h1>
        <p class="card-subtitle">Generate an official offline unlock certificate for Adobe After Effects and Premiere Pro. 100% operational in air-gapped or firewall-restricted studios.</p>

        <form id="claimForm">
          <div class="form-group">
            <div class="form-label-row">
              <label class="form-label" for="inpLicenseKey">\${ICONS.key} License Key or Order ID</label>
              <button type="button" class="btn-quick-paste" onclick="pasteToInput('inpLicenseKey')">\${ICONS.paste} <span>Paste</span></button>
            </div>
            <div class="input-wrap">
              <input type="text" id="inpLicenseKey" class="form-input" placeholder="e.g. SAN-XXXX-XXXX or Gumroad License Key" required autocomplete="off" spellcheck="false">
            </div>
            <div class="form-help">Enter the license key received in your purchase confirmation email.</div>
          </div>

          <div class="form-group">
            <div class="form-label-row">
              <label class="form-label" for="inpMachineId">\${ICONS.monitor} Machine Request Code (From Panel)</label>
              <button type="button" class="btn-quick-paste" onclick="pasteToInput('inpMachineId')">\${ICONS.paste} <span>Paste</span></button>
            </div>
            <div class="input-wrap">
              <input type="text" id="inpMachineId" class="form-input" placeholder="e.g. SAN-HWID-9723A433-A5E95C3F" required autocomplete="off" spellcheck="false">
            </div>
            <div class="form-help">Found in the SANTYPE panel inside After Effects or Premiere Pro under Settings &gt; Request Code.</div>
          </div>

          <button type="submit" id="btnSubmit" class="btn-submit">
            \${ICONS.key}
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
                \${ICONS.copy}
                <span id="copyLabel">Copy Code</span>
              </button>
              <button type="button" id="btnDownloadLic" class="btn-download-lic">
                \${ICONS.download}
                <span>Download .lic File</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      <!-- OFFICIAL STORES (BOTTOM LEFT) -->
      \${marketplaces.length > 0 ? \`
      <section class="card" style="padding:22px;">
        <div class="stores-title">Official Verified Channels</div>
        <div class="stores-grid">
          \${storesHtml}
        </div>
      </section>
      \` : ''}
    </div>

    <!-- RIGHT COLUMN: STEP-BY-STEP SETUP GUIDE & MEDIA MOCKUP -->
    <div style="display:flex;flex-direction:column;gap:20px;">
      <section class="card">
        <h2 class="card-title">\${ICONS.shield} <span>\${escapeHtml(settings.guide_title)}</span></h2>
        <p class="card-subtitle" style="margin-bottom:16px;">Follow these simple steps to activate SANTYPE on your workstation without an active internet connection:</p>
        
        <div class="timeline">
          <div class="timeline-item">
            <div class="timeline-badge">1</div>
            <div class="timeline-content">
              <div class="timeline-title">\${escapeHtml(settings.step_1_title)}</div>
              <div class="timeline-desc">\${escapeHtml(settings.step_1_desc)}</div>
            </div>
          </div>
          <div class="timeline-item">
            <div class="timeline-badge">2</div>
            <div class="timeline-content">
              <div class="timeline-title">\${escapeHtml(settings.step_2_title)}</div>
              <div class="timeline-desc">\${escapeHtml(settings.step_2_desc)}</div>
            </div>
          </div>
          <div class="timeline-item">
            <div class="timeline-badge">3</div>
            <div class="timeline-content">
              <div class="timeline-title">\${escapeHtml(settings.step_3_title)}</div>
              <div class="timeline-desc">\${escapeHtml(settings.step_3_desc)}</div>
            </div>
          </div>
          <div class="timeline-item">
            <div class="timeline-badge">4</div>
            <div class="timeline-content">
              <div class="timeline-title">\${escapeHtml(settings.step_4_title)}</div>
              <div class="timeline-desc">\${escapeHtml(settings.step_4_desc)}</div>
            </div>
          </div>
        </div>

        <!-- DYNAMIC MEDIA (SHOWN ONLY IF CONFIGURED BY ADMIN) -->
        \${showVideo ? \`
        <div class="mockup-frame">
          <div class="mockup-header">
            <div class="mockup-dot"></div><div class="mockup-dot"></div><div class="mockup-dot"></div>
          </div>
          <div class="mockup-body mockup-video-wrap">
            <iframe src="\${escapeHtml(formattedVideoUrl)}" title="Activation Walkthrough Video" allowfullscreen></iframe>
          </div>
        </div>
        \` : ''}

        \${showImage ? \`
        <div class="mockup-frame">
          <div class="mockup-header">
            <div class="mockup-dot"></div><div class="mockup-dot"></div><div class="mockup-dot"></div>
          </div>
          <div class="mockup-body">
            <img src="\${escapeHtml(settings.guide_image_url)}" alt="Visual Activation Walkthrough" class="mockup-img" onerror="this.parentElement.parentElement.style.display='none'">
          </div>
        </div>
        \` : ''}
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
      btnSubmit.innerHTML = '\${ICONS.refresh} <span>Verifying License...</span>';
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
          resultHead.innerHTML = '\${ICONS.check} License Verified &amp; Active';
          resultBody.innerHTML = 'Your official offline unlock certificate has been generated. Copy the code below and paste it into the After Effects panel, or click <strong>Download .lic File</strong> to import the certificate file directly.';
          outUnlockCode.value = data.unlock_code;
          codeWrap.style.display = 'flex';
        } else {
          resultBox.className = 'result-box error';
          resultHead.innerHTML = '\${ICONS.alertTriangle} Activation Failed';
          resultBody.innerHTML = data.error || 'The entered License Key or Machine Request Code could not be verified. Please double-check your credentials or contact @sanlab.studio on Instagram.';
        }
      } catch (err) {
        resultBox.style.display = 'block';
        resultBox.className = 'result-box error';
        resultHead.innerHTML = '\${ICONS.alertTriangle} Connection Error';
        resultBody.innerHTML = 'Unable to connect to the licensing server. Please check your internet connection and try again.';
      } finally {
        btnSubmit.disabled = false;
        btnSubmit.innerHTML = '\${ICONS.key} <span>Generate Unlock Code</span>';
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
</html>\`;

  return htmlResponse(html);
}
`;
}

// ----------------------------------------------------------------------------
// 2. READ & UPDATE WORKER.JS
// ----------------------------------------------------------------------------
let workerContent = fs.readFileSync(workerPath, 'utf8');

// Replace handleCustomerPage section
const startMarker = '// ====================================================================\n// SECTION A: CUSTOMER ACTIVATOR';
const endMarker = '// ====================================================================\n// SECTION B: CLIENT & WEB ACTIVATION API';

const startIndex = workerContent.indexOf('// SECTION A: CUSTOMER ACTIVATOR');
const sectionAStart = workerContent.lastIndexOf('// =====', startIndex);
const sectionBIndex = workerContent.indexOf('// SECTION B: CLIENT & WEB ACTIVATION API');
const sectionBStart = workerContent.lastIndexOf('// =====', sectionBIndex);

if (sectionAStart === -1 || sectionBStart === -1) {
  throw new Error('Could not find SECTION A or SECTION B markers in worker.js');
}

const newSectionA = generateCustomerPortalCode();
workerContent = workerContent.slice(0, sectionAStart) + newSectionA + '\n' + workerContent.slice(sectionBStart);

// Now update API error strings in SECTION B to English
workerContent = workerContent.replace(
  "error: 'License key dan Machine ID wajib diisi.'",
  "error: 'License Key and Machine Request Code are required.'"
);
workerContent = workerContent.replace(
  "error: 'License Key tidak ditemukan. Pastikan Anda memasukkan kode yang benar dari email pembelian.'",
  "error: 'License Key not found. Please verify your purchase key from your order confirmation email.'"
);
workerContent = workerContent.replace(
  "error: 'Lisensi ini telah dinonaktifkan (BANNED). Silakan hubungi support @sanlab.studio jika ini adalah kesalahan.'",
  "error: 'This license has been suspended. Please contact @sanlab.studio support for assistance.'"
);
workerContent = workerContent.replace(
  "VALUES ('SECURITY_ALERT', 'Batas Perangkat Terlampaui', ?, ?)",
  "VALUES ('SECURITY_ALERT', 'Device Limit Exceeded', ?, ?)"
);
workerContent = workerContent.replace(
  "VALUES ('NEW_DEVICE', 'Perangkat Baru Terikat', ?, ?)",
  "VALUES ('NEW_DEVICE', 'New Device Bound', ?, ?)"
);
workerContent = workerContent.replace(
  "error: `Batas maksimal ${license.max_devices} perangkat telah tercapai. Hubungi @sanlab.studio di Instagram jika Anda berganti komputer.`",
  "error: `Maximum device limit of ${license.max_devices} reached. Contact @sanlab.studio on Instagram if you upgraded your machine.`"
);

// Update Admin Login strings to English
workerContent = workerContent.replace(
  '<p class="login-sub">Masukkan password master untuk membuka dashboard lisensi.</p>',
  '<p class="login-sub">Enter your master administrator password to access the licensing console.</p>'
);
workerContent = workerContent.replace(
  '<button type="submit" class="btn-login">${ICONS.lock} <span>Buka Dashboard</span></button>',
  '<button type="submit" class="btn-login">${ICONS.lock} <span>Sign In to Dashboard</span></button>'
);

// Update Admin Navigation & Headers to English
workerContent = workerContent.replace(
  '<button class="nav-btn active" data-tab="tab-licenses">${ICONS.key} <span>Manajemen Lisensi</span></button>',
  '<button class="nav-btn active" data-tab="tab-licenses">${ICONS.key} <span>License Management</span></button>'
);
workerContent = workerContent.replace(
  '<button class="nav-btn" data-tab="tab-cms">${ICONS.sliders} <span>CMS &amp; Toko</span></button>',
  '<button class="nav-btn" data-tab="tab-cms">${ICONS.sliders} <span>CMS &amp; Storefronts</span></button>'
);
workerContent = workerContent.replace(
  '<div class="topbar-title" id="pageHeading">Manajemen Lisensi</div>',
  '<div class="topbar-title" id="pageHeading">License Management</div>'
);
workerContent = workerContent.replace(
  '<!-- TAB: MANAJEMEN LISENSI -->',
  '<!-- TAB: LICENSE MANAGEMENT -->'
);
workerContent = workerContent.replace(
  '<h2 class="panel-title">${ICONS.plus} Buat Lisensi Baru / Batch Stok Lynk.id</h2>',
  '<h2 class="panel-title">${ICONS.plus} Generate New Licenses / Batch Stock</h2>'
);
workerContent = workerContent.replace(
  '<option value="1">Buat 1 Lisensi</option>',
  '<option value="1">Generate 1 License</option>'
);
workerContent = workerContent.replace(
  '<option value="10">Batch: 10 Lisensi</option>',
  '<option value="10">Batch: 10 Licenses</option>'
);
workerContent = workerContent.replace(
  '<option value="50">Batch: 50 Lisensi</option>',
  '<option value="50">Batch: 50 Licenses</option>'
);
workerContent = workerContent.replace(
  '<option value="100">Batch: 100 Lisensi</option>',
  '<option value="100">Batch: 100 Licenses</option>'
);
workerContent = workerContent.replace(
  '<button type="submit" class="btn-primary">${ICONS.key} <span>Generate Lisensi</span></button>',
  '<button type="submit" class="btn-primary">${ICONS.key} <span>Generate Licenses</span></button>'
);
workerContent = workerContent.replace(
  '<button type="button" class="btn-action" onclick="copyBatchKeys()">${ICONS.copy} Salin Semua Key</button>',
  '<button type="button" class="btn-action" onclick="copyBatchKeys()">${ICONS.copy} Copy All Keys</button>'
);
workerContent = workerContent.replace(
  '<h2 class="panel-title">${ICONS.layers} Daftar Lisensi</h2>',
  '<h2 class="panel-title">${ICONS.layers} License Directory</h2>'
);
workerContent = workerContent.replace(
  '<option value="ALL">Toko: Semua</option>',
  '<option value="ALL">Store: All</option>'
);
workerContent = workerContent.replace(
  '<button type="button" class="btn-action" onclick="copyVisibleKeys()">${ICONS.copy} Salin Key</button>',
  '<button type="button" class="btn-action" onclick="copyVisibleKeys()">${ICONS.copy} Copy Keys</button>'
);
workerContent = workerContent.replace(
  '<span id="bulkCountLabel">0 lisensi dipilih</span>',
  '<span id="bulkCountLabel">0 licenses selected</span>'
);
workerContent = workerContent.replace(
  '<th>Asal Toko</th>',
  '<th>Store Source</th>'
);
workerContent = workerContent.replace(
  '<tbody id="tblLicenses"><tr><td colspan="8" style="text-align:center;">Memuat lisensi...</td></tr></tbody>',
  '<tbody id="tblLicenses"><tr><td colspan="8" style="text-align:center;">Loading licenses...</td></tr></tbody>'
);
workerContent = workerContent.replace(
  '<div class="metric-card"><div class="metric-label">Lisensi Aktif</div>',
  '<div class="metric-card"><div class="metric-label">Active Licenses</div>'
);
workerContent = workerContent.replace(
  '<div class="metric-card"><div class="metric-label">Perangkat Terikat</div>',
  '<div class="metric-card"><div class="metric-label">Bound Devices</div>'
);
workerContent = workerContent.replace(
  '<div class="metric-card"><div class="metric-label">Lisensi Diblokir (Banned)</div>',
  '<div class="metric-card"><div class="metric-label">Suspended Licenses</div>'
);
workerContent = workerContent.replace(
  '<button type="button" class="btn-primary" onclick="copyDmCode()">${ICONS.copy} Salin</button>',
  '<button type="button" class="btn-primary" onclick="copyDmCode()">${ICONS.copy} Copy</button>'
);
workerContent = workerContent.replace(
  '<!-- TAB: CMS & TOKO -->',
  '<!-- TAB: CMS & STOREFRONTS -->'
);
workerContent = workerContent.replace(
  '<h2 class="panel-title">${ICONS.sliders} Editor Langkah Panduan &amp; Media (Halaman Customer)</h2>',
  '<h2 class="panel-title">${ICONS.sliders} Guide Steps &amp; Media Editor (Customer Portal)</h2>'
);
workerContent = workerContent.replace(
  '<label style="display:block;margin-bottom:6px;font-size:11.5px;color:var(--text-muted);">Judul Panduan:</label>',
  '<label style="display:block;margin-bottom:6px;font-size:11.5px;color:var(--text-muted);">Guide Title:</label>'
);
workerContent = workerContent.replace(
  '<label for="cmsShowImage" style="font-size:11.5px;font-weight:600;">Tampilkan Gambar Panduan</label>',
  '<label for="cmsShowImage" style="font-size:11.5px;font-weight:600;">Display Guide Image</label>'
);
workerContent = workerContent.replace(
  '<input type="text" id="cmsImgUrl" class="inp-field" placeholder="URL Gambar Panduan">',
  '<input type="text" id="cmsImgUrl" class="inp-field" placeholder="Guide Image URL">'
);
workerContent = workerContent.replace(
  '<h2 class="panel-title">${ICONS.shoppingBag} Daftar Tombol Toko (Marketplaces)</h2>',
  '<h2 class="panel-title">${ICONS.shoppingBag} Verified Storefronts &amp; Marketplaces</h2>'
);
workerContent = workerContent.replace(
  '<input type="text" id="storeName" class="inp-field" placeholder="Nama Toko (e.g. Lynk.id)" required>',
  '<input type="text" id="storeName" class="inp-field" placeholder="Store Name (e.g. Gumroad, Lynk.id)" required>'
);
workerContent = workerContent.replace(
  '<input type="url" id="storeUrl" class="inp-field" placeholder="URL Toko (https://...)" required>',
  '<input type="url" id="storeUrl" class="inp-field" placeholder="Storefront URL (https://...)" required>'
);
workerContent = workerContent.replace(
  '<button type="submit" class="btn-primary">${ICONS.plus} <span>Tambah Toko</span></button>',
  '<button type="submit" class="btn-primary">${ICONS.plus} <span>Add Storefront</span></button>'
);
workerContent = workerContent.replace(
  '<th>Nama Toko</th>',
  '<th>Storefront Name</th>'
);
workerContent = workerContent.replace(
  '<tbody id="tblStores"><tr><td colspan="5" style="text-align:center;">Memuat toko...</td></tr></tbody>',
  '<tbody id="tblStores"><tr><td colspan="5" style="text-align:center;">Loading storefronts...</td></tr></tbody>'
);
workerContent = workerContent.replace(
  'Pasang endpoint URL ini di dashboard marketplace Anda agar lisensi otomatis terdaftar saat ada transaksi baru:',
  'Configure this webhook URL in your marketplace dashboard to automatically register licenses upon purchase:'
);
workerContent = workerContent.replace(
  '<h3 class="modal-title" id="modalLicKey">Detail Lisensi</h3>',
  '<h3 class="modal-title" id="modalLicKey">License Details</h3>'
);
workerContent = workerContent.replace(
  '<label style="display:block;margin-bottom:4px;font-size:11.5px;color:var(--text-muted);">Asal Toko (Source):</label>',
  '<label style="display:block;margin-bottom:4px;font-size:11.5px;color:var(--text-muted);">Store Source:</label>'
);
workerContent = workerContent.replace(
  '<label style="display:block;margin-bottom:8px;font-size:12px;font-weight:600;">Daftar Perangkat Terikat (Bound Devices):</label>',
  '<label style="display:block;margin-bottom:8px;font-size:12px;font-weight:600;">Bound Hardware Devices:</label>'
);
workerContent = workerContent.replace(
  '<button type="button" class="btn-action danger" onclick="deleteModalLicense()">${ICONS.trash} Hapus Lisensi</button>',
  '<button type="button" class="btn-action danger" onclick="deleteModalLicense()">${ICONS.trash} Delete License</button>'
);

// Admin JS Alerts & Table text
workerContent = workerContent.replace(
  "tbody.innerHTML = '<tr><td colspan=\"8\" style=\"text-align:center;\">Belum ada data lisensi</td></tr>';",
  "tbody.innerHTML = '<tr><td colspan=\"8\" style=\"text-align:center;\">No license records found</td></tr>';"
);
workerContent = workerContent.replace(
  "countLabel.textContent = `${selectedLicIds.size} lisensi dipilih`;",
  "countLabel.textContent = `${selectedLicIds.size} licenses selected`;"
);
workerContent = workerContent.replace(
  "document.getElementById('modalLicKey').textContent = 'Detail Lisensi: ' + lic.license_key;",
  "document.getElementById('modalLicKey').textContent = 'License Details: ' + lic.license_key;"
);
workerContent = workerContent.replace(
  'devList.innerHTML = \'<div style="font-size:11.5px;color:var(--text-muted);padding:8px;background:rgba(255,255,255,0.02);border-radius:6px;">Belum ada perangkat yang terikat.</div>\';',
  'devList.innerHTML = \'<div style="font-size:11.5px;color:var(--text-muted);padding:8px;background:rgba(255,255,255,0.02);border-radius:6px;">No devices bound to this license yet.</div>\';'
);
workerContent = workerContent.replace(
  "if (!confirm('Yakin ingin melepas perangkat ini dari lisensi?')) return;",
  "if (!confirm('Are you sure you want to unbind this device from the license?')) return;"
);
workerContent = workerContent.replace(
  "if (!confirm('Hapus permanen lisensi ini dari database?')) return;",
  "if (!confirm('Permanently delete this license from the database?')) return;"
);
workerContent = workerContent.replace(
  "if (!confirm(`Hapus permanen ${selectedLicIds.size} lisensi terpilih?`)) return;",
  "if (!confirm(`Permanently delete ${selectedLicIds.size} selected licenses?`)) return;"
);
workerContent = workerContent.replace(
  "if (!confirm(`Blokir (Ban) ${selectedLicIds.size} lisensi terpilih?`)) return;",
  "if (!confirm(`Suspend (Ban) ${selectedLicIds.size} selected licenses?`)) return;"
);
workerContent = workerContent.replace(
  "if (!confirm(`Yakin ingin ${action} lisensi ini?`)) return;",
  "if (!confirm(`Are you sure you want to ${action} this license?`)) return;"
);
workerContent = workerContent.replace(
  "if (keys.length === 0) return alert('Tidak ada lisensi.');",
  "if (keys.length === 0) return alert('No licenses found.');"
);
workerContent = workerContent.replace(
  "alert(`${keys.length} License Key berhasil disalin ke clipboard!`);",
  "alert(`${keys.length} License Keys copied to clipboard!`);"
);
workerContent = workerContent.replace(
  "if (list.length === 0) return alert('Tidak ada data lisensi.');",
  "if (list.length === 0) return alert('No license data available.');"
);
workerContent = workerContent.replace(
  "tbody.innerHTML = '<tr><td colspan=\"5\" style=\"text-align:center;\">Belum ada toko</td></tr>';",
  "tbody.innerHTML = '<tr><td colspan=\"5\" style=\"text-align:center;\">No storefronts registered</td></tr>';"
);
workerContent = workerContent.replace(
  "if (!confirm('Hapus toko ini?')) return;",
  "if (!confirm('Delete this storefront?')) return;"
);
workerContent = workerContent.replace(
  "alert('Traffic Log berhasil dibersihkan.');",
  "alert('Traffic logs cleared successfully.');"
);
workerContent = workerContent.replace(
  "alert(`Berhasil membuat ${res.keys.length} lisensi!`);",
  "alert(`Successfully created ${res.keys.length} licenses!`);"
);
workerContent = workerContent.replace(
  "alert('Batch Keys berhasil disalin!');",
  "alert('Batch keys copied to clipboard!');"
);
workerContent = workerContent.replace(
  "alert('Unlock Code berhasil disalin!');",
  "alert('Unlock code copied to clipboard!');"
);
workerContent = workerContent.replace(
  "alert('Pengaturan CMS berhasil disimpan!');",
  "alert('CMS settings saved successfully!');"
);

fs.writeFileSync(workerPath, workerContent, 'utf8');
console.log('✓ worker.js updated with redesigned English-only customer portal & admin views.');

// ----------------------------------------------------------------------------
// 3. SYNCHRONIZE MODULAR SRC/CLAIMVIEW.JS & SRC/ADMINVIEW.JS
// ----------------------------------------------------------------------------
if (fs.existsSync(claimViewPath)) {
  const claimViewModule = `// ============================================================================
// SANTYPE & SANSHAPE LICENSE ENGINE — PUBLIC CLAIM PORTAL (GET /claim)
// Mobile-Friendly, High-Converting Dark-Mode Interface for AE & PPro Users
// Allows direct license claiming & offline .lic downloading outside AE firewall
// ============================================================================

export function renderClaimPortalHtml(env = {}) {
  // Directly export matching English-only portal HTML
  const FAVICON_SVG = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1080 1080'%3E%3Crect width='1080' height='1080' rx='220' fill='%230a0d14'/%3E%3Cpath d='M756 220H378c-88 0-159 68-159 155 0 82 58 143 143 160l307 61c24 3 41 23 41 48 0 27-20 48-51 48H287v173h415c88 0 159-68 159-156 0-82-58-143-143-159L411 489c-24-3-41-23-41-48 0-27 20-48 51-48h335V220z' fill='%233b82f6'/%3E%3C/svg%3E";
  const ICONS = {
    key: \`<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="7.5" cy="15.5" r="5.5"/><path d="m21 2-9.6 9.6"/><path d="m15.5 7.5 3 3L22 7l-3-3"/></svg>\`,
    copy: \`<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>\`,
    paste: \`<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect width="8" height="4" x="8" y="2" rx="1" ry="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/></svg>\`,
    check: \`<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>\`,
    shield: \`<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.5 3.8 17 5 19 5a1 1 0 0 1 1 1z"/></svg>\`,
    refresh: \`<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16"/><path d="M16 21h5v-5"/></svg>\`,
    alertTriangle: \`<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>\`,
    download: \`<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>\`,
    instagram: \`<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect width="20" height="20" x="2" y="2" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/></svg>\`,
    monitor: \`<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect width="20" height="14" x="2" y="3" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg>\`
  };

  return \`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>SANTYPE — License Claim Portal | Sanlab Studio</title>
  <link rel="icon" type="image/svg+xml" href="\${FAVICON_SVG}">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@500;600;700&display=swap" rel="stylesheet">
  <style>
    :root {
      --bg-base: #08090d;
      --bg-surface: rgba(15, 18, 26, 0.78);
      --bg-input: #090c13;
      --border-subtle: rgba(255, 255, 255, 0.08);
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
      --font-mono: 'JetBrains Mono', 'SF Mono', monospace;
      --radius-sm: 6px;
      --radius-md: 10px;
      --radius-lg: 16px;
      --shadow-card: 0 24px 48px -12px rgba(0, 0, 0, 0.65), 0 0 0 1px rgba(255, 255, 255, 0.05);
    }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      background-color: var(--bg-base);
      background-image: radial-gradient(circle at 50% 0%, rgba(56, 189, 248, 0.07) 0%, transparent 55%);
      color: var(--text-primary);
      font-family: var(--font-sans);
      min-height: 100vh;
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 24px 20px 60px;
      line-height: 1.5;
    }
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
    }
    .brand-titles { display: flex; flex-direction: column; }
    .brand-name { font-size: 15px; font-weight: 700; letter-spacing: 0.5px; }
    .brand-sub { font-size: 11.5px; color: var(--text-muted); }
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
    }
    .status-dot {
      width: 6px;
      height: 6px;
      background: #10b981;
      border-radius: 50%;
      box-shadow: 0 0 8px #10b981;
    }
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
    .form-group { margin-bottom: 20px; }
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
    }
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
      transition: border-color 150ms ease, box-shadow 150ms ease;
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
    .btn-submit {
      width: 100%;
      background: linear-gradient(135deg, #0284c7 0%, #2563eb 100%);
      color: #ffffff;
      border: 1px solid rgba(255, 255, 255, 0.12);
      border-radius: var(--radius-md);
      padding: 14px;
      font-size: 14px;
      font-weight: 600;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      box-shadow: 0 6px 18px rgba(2, 132, 199, 0.35);
      margin-top: 10px;
    }
    .btn-submit:active { transform: scale(0.985); }
    .btn-submit:disabled { opacity: 0.65; cursor: not-allowed; }
    .result-box {
      margin-top: 24px;
      padding: 22px;
      border-radius: var(--radius-md);
      background: var(--success-bg);
      border: 1px solid var(--success-border);
      display: none;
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
    }
    .btn-action-primary:hover {
      background: var(--primary);
      color: #ffffff;
    }
    .timeline {
      display: flex;
      flex-direction: column;
      gap: 18px;
      margin-top: 18px;
    }
    .timeline-item {
      display: flex;
      align-items: flex-start;
      gap: 14px;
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
    .footer-bar {
      margin-top: 48px;
      text-align: center;
      font-size: 12px;
      color: var(--text-muted);
    }
  </style>
</head>
<body>
  <header class="header-nav">
    <a href="/claim" class="brand-group">
      <div class="brand-titles">
        <span class="brand-name">SANTYPE EDITION</span>
        <span class="brand-sub">License Claim &amp; Device Gateway</span>
      </div>
    </a>
    <div class="status-pill">
      <span class="status-dot"></span>
      <span>System Operational • Offline Generator</span>
    </div>
  </header>

  <main class="portal-grid">
    <section class="card">
      <div class="card-badge">Offline Capable</div>
      <h1 class="card-title">\${ICONS.key} Activate License</h1>
      <p class="card-subtitle">Generate an official offline unlock certificate for Adobe After Effects and Premiere Pro. 100% operational in air-gapped or firewall-restricted studios.</p>

      <form id="claimForm">
        <div class="form-group">
          <div class="form-label-row">
            <label class="form-label" for="inpLicenseKey">\${ICONS.key} License Key or Order ID</label>
            <button type="button" class="btn-quick-paste" onclick="pasteToInput('inpLicenseKey')">\${ICONS.paste} <span>Paste</span></button>
          </div>
          <input type="text" id="inpLicenseKey" class="form-input" placeholder="e.g. SAN-XXXX-XXXX or Gumroad License Key" required autocomplete="off" spellcheck="false">
        </div>

        <div class="form-group">
          <div class="form-label-row">
            <label class="form-label" for="inpMachineId">\${ICONS.monitor} Machine Request Code (From Panel)</label>
            <button type="button" class="btn-quick-paste" onclick="pasteToInput('inpMachineId')">\${ICONS.paste} <span>Paste</span></button>
          </div>
          <input type="text" id="inpMachineId" class="form-input" placeholder="e.g. SAN-HWID-9723A433-A5E95C3F" required autocomplete="off" spellcheck="false">
        </div>

        <button type="submit" id="btnSubmit" class="btn-submit">
          \${ICONS.key}
          <span id="lblBtnSubmit">Generate Unlock Code</span>
        </button>
      </form>

      <div id="resultBox" class="result-box" role="status" aria-live="polite">
        <div id="resultHead" class="result-head"></div>
        <div id="resultBody" class="result-body"></div>
        <div id="codeWrap" class="result-code-wrap" style="display:none;">
          <input type="text" id="outUnlockCode" class="result-code" readonly aria-label="Unlock Code">
          <button type="button" id="btnCopyCode" class="btn-action-primary">
            \${ICONS.copy}
            <span id="copyLabel">Copy Code</span>
          </button>
        </div>
      </div>
    </section>

    <section class="card">
      <h2 class="card-title">\${ICONS.shield} <span>Adobe After Effects &amp; Premiere Pro Activation Guide</span></h2>
      <p class="card-subtitle" style="margin-bottom:16px;">Quick walkthrough for activating your extension offline:</p>
      
      <div class="timeline">
        <div class="timeline-item">
          <div class="timeline-badge">1</div>
          <div class="timeline-content">
            <div class="timeline-title">Open Extension Panel</div>
            <div class="timeline-desc">Launch Adobe After Effects or Premiere Pro, then open Window &gt; Extensions &gt; SANTYPE.</div>
          </div>
        </div>
        <div class="timeline-item">
          <div class="timeline-badge">2</div>
          <div class="timeline-content">
            <div class="timeline-title">Copy Machine Request Code</div>
            <div class="timeline-desc">In the SANTYPE Activator dialog or panel Settings, click [Copy] next to your Request Code (format: SAN-HWID-XXXX-XXXX).</div>
          </div>
        </div>
        <div class="timeline-item">
          <div class="timeline-badge">3</div>
          <div class="timeline-content">
            <div class="timeline-title">Generate Offline Unlock Certificate</div>
            <div class="timeline-desc">Enter your License Key and Machine Request Code in the console on the left, then click Generate Unlock Code.</div>
          </div>
        </div>
        <div class="timeline-item">
          <div class="timeline-badge">4</div>
          <div class="timeline-content">
            <div class="timeline-title">Activate Panel Permanently</div>
            <div class="timeline-desc">Copy the generated UNLK-XXXX-XXXX-XXXX code and paste it into the panel. Your extension activates permanently without requiring an active internet connection.</div>
          </div>
        </div>
      </div>
    </section>
  </main>

  <footer class="footer-bar">
    <p>&copy; 2026 Sanlab Studio. High-performance creative software engineering.</p>
  </footer>

  <script>
    try {
      localStorage.removeItem('santype_portal_lang');
      sessionStorage.removeItem('santype_portal_lang');
    } catch(e) {}

    const form = document.getElementById('claimForm');
    const btnSubmit = document.getElementById('btnSubmit');
    const resultBox = document.getElementById('resultBox');
    const resultHead = document.getElementById('resultHead');
    const resultBody = document.getElementById('resultBody');
    const codeWrap = document.getElementById('codeWrap');
    const outUnlockCode = document.getElementById('outUnlockCode');
    const btnCopyCode = document.getElementById('btnCopyCode');
    const copyLabel = document.getElementById('copyLabel');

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

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const licenseKey = document.getElementById('inpLicenseKey').value.trim();
      const machineId = document.getElementById('inpMachineId').value.trim().toUpperCase();

      if (!licenseKey || !machineId) return;

      btnSubmit.disabled = true;
      btnSubmit.innerHTML = '\${ICONS.refresh} <span>Verifying License...</span>';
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
          resultBox.className = 'result-box';
          resultHead.innerHTML = '\${ICONS.check} License Verified &amp; Active';
          resultBody.innerHTML = 'Your official offline unlock certificate has been generated. Copy the code below and paste it into the After Effects panel.';
          outUnlockCode.value = data.unlock_code;
          codeWrap.style.display = 'flex';
        } else {
          resultBox.className = 'result-box error';
          resultHead.innerHTML = '\${ICONS.alertTriangle} Activation Failed';
          resultBody.innerHTML = data.error || 'The entered License Key or Machine Request Code could not be verified.';
        }
      } catch (err) {
        resultBox.style.display = 'block';
        resultBox.className = 'result-box error';
        resultHead.innerHTML = '\${ICONS.alertTriangle} Connection Error';
        resultBody.innerHTML = 'Unable to connect to the licensing server. Please check your internet connection and try again.';
      } finally {
        btnSubmit.disabled = false;
        btnSubmit.innerHTML = '\${ICONS.key} <span>Generate Unlock Code</span>';
      }
    });

    btnCopyCode.addEventListener('click', () => {
      outUnlockCode.select();
      navigator.clipboard.writeText(outUnlockCode.value);
      copyLabel.textContent = 'Copied!';
      setTimeout(() => { copyLabel.textContent = 'Copy Code'; }, 2000);
    });
  </script>
</body>
</html>\`;
}
`;
  fs.writeFileSync(claimViewPath, claimViewModule, 'utf8');
  console.log('✓ src/claimView.js synchronized to English-only premium portal.');
}

// ----------------------------------------------------------------------------
// 4. UPDATE SRC/ADMINVIEW.JS LANG & TITLES
// ----------------------------------------------------------------------------
if (fs.existsSync(adminViewPath)) {
  let adminViewContent = fs.readFileSync(adminViewPath, 'utf8');
  adminViewContent = adminViewContent.replace('<html lang="id">', '<html lang="en">');
  adminViewContent = adminViewContent.replace(
    '<title>SANTYPE HQ — License &amp; Security Control Center</title>',
    '<title>SANTYPE HQ — License &amp; Security Control Center</title>'
  );
  // Update Indonesian text in adminView.js if any
  adminViewContent = adminViewContent.replace(/Manajemen Lisensi/g, 'License Management');
  adminViewContent = adminViewContent.replace(/Daftar Lisensi/g, 'License Directory');
  adminViewContent = adminViewContent.replace(/Buat Lisensi Baru/g, 'Generate New License');
  adminViewContent = adminViewContent.replace(/Lisensi Aktif/g, 'Active Licenses');
  adminViewContent = adminViewContent.replace(/Perangkat Terikat/g, 'Bound Devices');
  adminViewContent = adminViewContent.replace(/Lisensi Diblokir/g, 'Suspended Licenses');
  fs.writeFileSync(adminViewPath, adminViewContent, 'utf8');
  console.log('✓ src/adminView.js language set to English.');
}

console.log('ALL UPDATES COMPLETE!');
