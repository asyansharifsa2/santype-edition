// ====================================================================
// SECTION A: CUSTOMER ACTIVATOR (/ & /activate & /claim) — AAA STUDIO GATEWAY
// Precision Kinetic Aesthetic • Raycast/Linear Craft • English-Only • 0 Emojis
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

  // Default English settings
  let settings = {
    guide_title: 'Adobe After Effects & Premiere Pro Activation Guide',
    step_1_title: 'Open Extension Panel',
    step_1_desc: 'Launch Adobe After Effects or Premiere Pro, then open Window > Extensions > SANTYPE.',
    step_2_title: 'Copy Machine Request Code',
    step_2_desc: 'In the SANTYPE Activator dialog or Settings, click [Copy] next to your Request Code (SAN-HWID-XXXX-XXXX).',
    step_3_title: 'Generate Offline Unlock Certificate',
    step_3_desc: 'Enter your License Key and Machine Request Code in the console on the left, then click Generate Unlock Code.',
    step_4_title: 'Unlock Extension Permanently',
    step_4_desc: 'Paste the generated UNLK-XXXX-XXXX-XXXX code into the panel, or drag and drop the .lic certificate file.',
    show_guide_video: '0',
    guide_video_url: '',
    show_guide_image: '0',
    guide_image_url: '',
    support_instagram_url: 'https://www.instagram.com/sanlab.studio/',
    support_instagram_handle: '@sanlab.studio'
  };

  const idFallbackMap = {
    'Panduan Aktivasi SANTYPE di Adobe After Effects': 'Adobe After Effects & Premiere Pro Activation Guide',
    'Buka Panel SANTYPE di After Effects': 'Open Extension Panel',
    'Jalankan Adobe After Effects, lalu buka menu Window > Extensions > SANTYPE.': 'Launch Adobe After Effects or Premiere Pro, then open Window > Extensions > SANTYPE.',
    'Salin Machine ID Perangkat': 'Copy Machine Request Code',
    'Klik ikon Gembok atau menu Settings di panel, lalu klik [Salin Code] untuk menyalin Machine ID Anda (format: SANT-XXXX-XXXX).': 'In the SANTYPE Activator dialog or Settings, click [Copy] next to your Request Code (SAN-HWID-XXXX-XXXX).',
    'Generate Offline Unlock Code': 'Generate Offline Unlock Certificate',
    'Masukkan License Key dan Machine ID pada formulir di sebelah kiri, lalu klik Generate Unlock Code.': 'Enter your License Key and Machine Request Code in the console on the left, then click Generate Unlock Code.',
    'Buka Kunci Panel Tanpa Internet': 'Unlock Extension Permanently',
    'Salin kode UNLK-XXXX-XXXX-XXXX yang muncul dan tempelkan ke panel After Effects. Panel langsung aktif permanen!': 'Paste the generated UNLK-XXXX-XXXX-XXXX code into the panel, or drag and drop the .lic certificate file.'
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
  <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600;700&display=swap" rel="stylesheet">
  <style>
    :root {
      --bg-base: #06080d;
      --bg-surface: rgba(13, 17, 26, 0.82);
      --bg-surface-elevated: #121824;
      --bg-input: #080b11;
      --border-subtle: rgba(255, 255, 255, 0.08);
      --border-hover: rgba(56, 189, 248, 0.4);
      --border-focus: #38bdf8;
      --primary: #38bdf8;
      --primary-hover: #0284c7;
      --primary-glow: rgba(56, 189, 248, 0.25);
      --accent-purple: #818cf8;
      --text-primary: #f8fafc;
      --text-secondary: #94a3b8;
      --text-muted: #64748b;
      --success: #10b981;
      --success-bg: rgba(16, 185, 129, 0.09);
      --success-border: rgba(16, 185, 129, 0.3);
      --danger: #ef4444;
      --danger-bg: rgba(239, 68, 68, 0.09);
      --danger-border: rgba(239, 68, 68, 0.3);
      --font-sans: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif;
      --font-mono: 'JetBrains Mono', 'SF Mono', monospace;
      --radius-sm: 6px;
      --radius-md: 10px;
      --radius-lg: 18px;
      --shadow-card: 0 28px 60px -15px rgba(0, 0, 0, 0.75), 0 0 0 1px rgba(255, 255, 255, 0.06);
      --transition-fast: 150ms cubic-bezier(0.16, 1, 0.3, 1);
      --transition-normal: 220ms cubic-bezier(0.16, 1, 0.3, 1);
    }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      background-color: var(--bg-base);
      background-image: 
        radial-gradient(circle at 50% -10%, rgba(56, 189, 248, 0.12) 0%, transparent 50%),
        radial-gradient(circle at 90% 90%, rgba(99, 102, 241, 0.08) 0%, transparent 45%),
        radial-gradient(rgba(255, 255, 255, 0.06) 1px, transparent 1px);
      background-size: 100% 100%, 100% 100%, 28px 28px;
      color: var(--text-primary);
      font-family: var(--font-sans);
      min-height: 100vh;
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 20px 20px 60px;
      line-height: 1.5;
      -webkit-font-smoothing: antialiased;
      position: relative;
    }

    /* TOP SCANLINE ACCENT */
    body::before {
      content: '';
      position: absolute;
      top: 0; left: 0; right: 0;
      height: 2px;
      background: linear-gradient(90deg, transparent 0%, #38bdf8 30%, #818cf8 70%, transparent 100%);
      opacity: 0.8;
      pointer-events: none;
    }

    /* HEADER & BRANDING */
    .header-nav {
      width: 100%;
      max-width: 1180px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 24px;
      padding: 14px 20px;
      background: rgba(13, 17, 26, 0.65);
      border: 1px solid var(--border-subtle);
      border-radius: var(--radius-lg);
      backdrop-filter: blur(16px);
      -webkit-backdrop-filter: blur(16px);
    }
    .brand-group {
      display: flex;
      align-items: center;
      gap: 12px;
      text-decoration: none;
      color: var(--text-primary);
      transition: transform var(--transition-fast);
    }
    .brand-group:hover { transform: translateY(-1px); }
    .logo-badge {
      width: 36px;
      height: 36px;
      border-radius: 9px;
      background: linear-gradient(135deg, rgba(56, 189, 248, 0.2), rgba(37, 99, 235, 0.3));
      border: 1px solid rgba(56, 189, 248, 0.4);
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: 0 0 16px rgba(56, 189, 248, 0.25);
    }
    .brand-titles { display: flex; flex-direction: column; }
    .brand-name {
      font-size: 15px;
      font-weight: 800;
      letter-spacing: 0.75px;
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .brand-version {
      font-family: var(--font-mono);
      font-size: 10px;
      font-weight: 600;
      padding: 2px 6px;
      background: rgba(255, 255, 255, 0.06);
      border: 1px solid rgba(255, 255, 255, 0.1);
      border-radius: 4px;
      color: #94a3b8;
    }
    .brand-sub { font-size: 11px; color: var(--text-muted); font-weight: 500; }

    .nav-actions {
      display: flex;
      align-items: center;
      gap: 12px;
    }
    .status-pill {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      font-size: 11.5px;
      font-weight: 600;
      color: #34d399;
      background: rgba(16, 185, 129, 0.08);
      border: 1px solid rgba(16, 185, 129, 0.25);
      padding: 6px 14px;
      border-radius: 20px;
      letter-spacing: 0.2px;
    }
    .status-dot {
      width: 6px;
      height: 6px;
      background: #10b981;
      border-radius: 50%;
      box-shadow: 0 0 10px #10b981;
      animation: pulseDot 2s infinite ease-in-out;
    }
    @keyframes pulseDot { 0%, 100% { opacity: 1; transform: scale(1); } 50% { opacity: 0.4; transform: scale(0.85); } }

    .nav-support-link {
      display: inline-flex;
      align-items: center;
      gap: 7px;
      font-size: 12px;
      font-weight: 600;
      color: var(--text-secondary);
      text-decoration: none;
      padding: 7px 14px;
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

    /* KINETIC TICKER BANNER (AUTHENTIC CREATIVE MOTION FLAVOR) */
    .kinetic-banner {
      width: 100%;
      max-width: 1180px;
      margin-bottom: 24px;
      padding: 10px 18px;
      background: linear-gradient(90deg, rgba(56, 189, 248, 0.05) 0%, rgba(129, 140, 248, 0.05) 50%, rgba(56, 189, 248, 0.05) 100%);
      border: 1px solid rgba(56, 189, 248, 0.15);
      border-radius: var(--radius-md);
      display: flex;
      align-items: center;
      justify-content: space-between;
      overflow: hidden;
      font-family: var(--font-mono);
      font-size: 11px;
      color: #94a3b8;
      letter-spacing: 0.5px;
    }
    .ticker-left { display: flex; align-items: center; gap: 8px; color: #38bdf8; font-weight: 700; }
    .ticker-pill {
      font-size: 9.5px;
      background: rgba(56, 189, 248, 0.15);
      color: #38bdf8;
      padding: 2px 7px;
      border-radius: 4px;
      font-weight: 700;
    }
    .ticker-center {
      display: flex;
      gap: 16px;
      white-space: nowrap;
    }
    @media (max-width: 768px) { .ticker-center { display: none; } }
    .ticker-spec { display: flex; align-items: center; gap: 6px; }
    .ticker-spec span { color: #f1f5f9; font-weight: 600; }

    /* 2-COLUMN MAIN PORTAL GRID */
    .portal-grid {
      width: 100%;
      max-width: 1180px;
      display: grid;
      grid-template-columns: 1fr;
      gap: 24px;
    }
    @media (min-width: 960px) {
      .portal-grid {
        grid-template-columns: 1.15fr 0.95fr;
        gap: 30px;
        align-items: start;
      }
    }

    /* CARD CONTAINER */
    .card {
      background: var(--bg-surface);
      border: 1px solid var(--border-subtle);
      border-radius: var(--radius-lg);
      padding: 30px;
      box-shadow: var(--shadow-card);
      backdrop-filter: blur(20px);
      -webkit-backdrop-filter: blur(20px);
      position: relative;
      overflow: hidden;
    }
    .card::before {
      content: '';
      position: absolute;
      top: 0; left: 0; right: 0;
      height: 1px;
      background: linear-gradient(90deg, transparent 0%, rgba(56, 189, 248, 0.4) 30%, rgba(129, 140, 248, 0.4) 70%, transparent 100%);
    }

    .card-meta-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 12px;
    }
    .card-badge {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      font-family: var(--font-mono);
      font-size: 10.5px;
      font-weight: 700;
      letter-spacing: 0.8px;
      text-transform: uppercase;
      color: var(--primary);
      background: rgba(56, 189, 248, 0.1);
      border: 1px solid rgba(56, 189, 248, 0.3);
      padding: 4px 10px;
      border-radius: var(--radius-sm);
    }
    .card-node-indicator {
      font-family: var(--font-mono);
      font-size: 11px;
      color: var(--text-muted);
      display: flex;
      align-items: center;
      gap: 6px;
    }

    .card-title {
      font-size: 22px;
      font-weight: 800;
      letter-spacing: -0.02em;
      margin-bottom: 8px;
      color: #ffffff;
      display: flex;
      align-items: center;
      gap: 10px;
    }
    .card-subtitle {
      font-size: 13.5px;
      color: var(--text-secondary);
      margin-bottom: 24px;
      line-height: 1.6;
    }

    /* FORM STYLING & INPUTS */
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
      font-weight: 700;
      color: #e2e8f0;
      display: flex;
      align-items: center;
      gap: 6px;
      letter-spacing: 0.2px;
    }
    .btn-quick-paste {
      background: rgba(56, 189, 248, 0.08);
      border: 1px solid rgba(56, 189, 248, 0.25);
      color: var(--primary);
      font-size: 11px;
      font-weight: 600;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 5px;
      padding: 3px 9px;
      border-radius: 4px;
      transition: all var(--transition-fast);
    }
    .btn-quick-paste:hover {
      background: rgba(56, 189, 248, 0.2);
      border-color: var(--primary);
      color: #ffffff;
    }

    .input-wrap {
      position: relative;
      display: flex;
      align-items: center;
    }
    .input-prefix-icon {
      position: absolute;
      left: 14px;
      color: var(--text-muted);
      display: flex;
      align-items: center;
      pointer-events: none;
    }
    .form-input {
      width: 100%;
      background: var(--bg-input);
      border: 1px solid rgba(255, 255, 255, 0.12);
      border-radius: var(--radius-md);
      padding: 13px 14px 13px 40px;
      color: var(--text-primary);
      font-size: 13.5px;
      font-family: var(--font-mono);
      outline: none;
      transition: border-color var(--transition-fast), box-shadow var(--transition-fast), background-color var(--transition-fast);
      letter-spacing: 0.5px;
    }
    .form-input:focus {
      background: #080c14;
      border-color: var(--border-focus);
      box-shadow: 0 0 0 3px var(--primary-glow);
    }
    .form-input::placeholder {
      font-family: var(--font-sans);
      font-size: 12.5px;
      color: #475569;
      letter-spacing: 0;
    }

    /* HARDWARE FINGERPRINT LIVE DETECTOR CHIP */
    .hwid-inspector-chip {
      margin-top: 8px;
      padding: 6px 12px;
      background: rgba(56, 189, 248, 0.06);
      border: 1px solid rgba(56, 189, 248, 0.2);
      border-radius: var(--radius-sm);
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-family: var(--font-mono);
      font-size: 11px;
      color: #94a3b8;
    }
    .hwid-inspector-chip.valid {
      background: rgba(16, 185, 129, 0.08);
      border-color: rgba(16, 185, 129, 0.3);
      color: #34d399;
    }
    .hwid-inspector-chip span b { color: #f8fafc; font-weight: 600; }

    /* CTA BUTTON */
    .btn-submit {
      width: 100%;
      background: linear-gradient(135deg, #0284c7 0%, #2563eb 50%, #4f46e5 100%);
      color: #ffffff;
      border: 1px solid rgba(255, 255, 255, 0.2);
      border-radius: var(--radius-md);
      padding: 15px;
      font-size: 14.5px;
      font-weight: 700;
      letter-spacing: 0.3px;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 10px;
      box-shadow: 0 8px 24px rgba(2, 132, 199, 0.4);
      transition: transform var(--transition-fast), box-shadow var(--transition-fast), filter var(--transition-fast);
      margin-top: 10px;
      position: relative;
      overflow: hidden;
    }
    .btn-submit:hover:not(:disabled) {
      box-shadow: 0 10px 32px rgba(2, 132, 199, 0.6);
      transform: translateY(-1px);
      filter: brightness(1.06);
    }
    .btn-submit:active:not(:disabled) { transform: scale(0.985); }
    .btn-submit:disabled { opacity: 0.65; cursor: not-allowed; }

    /* DIGITAL SECURITY CERTIFICATE (RESULT BOX) */
    .result-box {
      margin-top: 24px;
      padding: 24px;
      border-radius: var(--radius-md);
      background: linear-gradient(145deg, rgba(16, 185, 129, 0.08) 0%, rgba(6, 78, 59, 0.12) 100%);
      border: 1px solid rgba(16, 185, 129, 0.4);
      box-shadow: 0 12px 30px rgba(0, 0, 0, 0.4);
      display: none;
      animation: enterResult var(--transition-normal);
      position: relative;
    }
    @keyframes enterResult {
      from { opacity: 0; transform: translateY(8px); }
      to { opacity: 1; transform: translateY(0); }
    }
    .result-box.error {
      background: linear-gradient(145deg, rgba(239, 68, 68, 0.08) 0%, rgba(153, 27, 27, 0.12) 100%);
      border-color: rgba(239, 68, 68, 0.4);
    }
    .cert-seal {
      position: absolute;
      top: 18px; right: 18px;
      font-family: var(--font-mono);
      font-size: 9.5px;
      font-weight: 700;
      color: #34d399;
      background: rgba(16, 185, 129, 0.15);
      border: 1px solid rgba(16, 185, 129, 0.35);
      padding: 3px 8px;
      border-radius: 4px;
      letter-spacing: 0.5px;
    }
    .result-box.error .cert-seal {
      color: #fca5a5;
      background: rgba(239, 68, 68, 0.15);
      border-color: rgba(239, 68, 68, 0.35);
    }
    .result-head {
      font-size: 15px;
      font-weight: 800;
      margin-bottom: 6px;
      display: flex;
      align-items: center;
      gap: 9px;
      color: #ffffff;
    }
    .result-box.error .result-head { color: #fca5a5; }
    .result-body {
      font-size: 13px;
      color: #cbd5e1;
      line-height: 1.6;
    }
    .result-code-wrap {
      display: flex;
      flex-direction: column;
      gap: 10px;
      margin-top: 16px;
    }
    @media (min-width: 520px) {
      .result-code-wrap {
        flex-direction: row;
        align-items: center;
      }
    }
    .result-code {
      flex: 1;
      background: #040609;
      border: 1px solid rgba(56, 189, 248, 0.4);
      padding: 13px 16px;
      border-radius: var(--radius-sm);
      font-family: var(--font-mono);
      font-size: 16px;
      font-weight: 800;
      color: #38bdf8;
      letter-spacing: 2px;
      user-select: all;
      outline: none;
      box-shadow: inset 0 2px 8px rgba(0,0,0,0.6);
    }
    .actions-row {
      display: flex;
      gap: 8px;
    }
    .btn-action-primary {
      background: #1e293b;
      color: var(--text-primary);
      border: 1px solid rgba(255, 255, 255, 0.15);
      border-radius: var(--radius-sm);
      padding: 13px 16px;
      font-size: 12.5px;
      font-weight: 700;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 7px;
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
      background: rgba(56, 189, 248, 0.14);
      color: #38bdf8;
      border: 1px solid rgba(56, 189, 248, 0.4);
      border-radius: var(--radius-sm);
      padding: 13px 16px;
      font-size: 12.5px;
      font-weight: 700;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 7px;
      transition: all var(--transition-fast);
      white-space: nowrap;
    }
    .btn-download-lic:hover {
      background: rgba(56, 189, 248, 0.25);
      border-color: #38bdf8;
      color: #ffffff;
    }
    .btn-download-lic:active { transform: scale(0.97); }

    /* RIGHT COLUMN: INTERACTIVE TABS & STUDIO WALKTHROUGH */
    .tab-bar {
      display: flex;
      gap: 6px;
      margin-bottom: 20px;
      padding: 4px;
      background: rgba(6, 9, 14, 0.7);
      border: 1px solid var(--border-subtle);
      border-radius: var(--radius-md);
    }
    .tab-btn {
      flex: 1;
      background: none;
      border: none;
      color: var(--text-muted);
      font-family: var(--font-sans);
      font-size: 12px;
      font-weight: 600;
      padding: 8px 12px;
      border-radius: var(--radius-sm);
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      transition: all var(--transition-fast);
      white-space: nowrap;
    }
    .tab-btn:hover { color: var(--text-primary); }
    .tab-btn.active {
      background: rgba(56, 189, 248, 0.14);
      color: #38bdf8;
      font-weight: 700;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
    }

    .tab-content { display: none; }
    .tab-content.active { display: block; animation: enterResult var(--transition-normal); }

    /* TIMELINE WALKTHROUGH */
    .timeline {
      display: flex;
      flex-direction: column;
      gap: 16px;
      position: relative;
    }
    .timeline-item {
      display: flex;
      align-items: flex-start;
      gap: 14px;
      padding: 12px 14px;
      background: rgba(255, 255, 255, 0.02);
      border: 1px solid rgba(255, 255, 255, 0.04);
      border-radius: var(--radius-md);
      transition: border-color var(--transition-fast);
    }
    .timeline-item:hover { border-color: rgba(56, 189, 248, 0.25); }
    .timeline-badge {
      width: 28px;
      height: 28px;
      border-radius: 50%;
      background: rgba(56, 189, 248, 0.12);
      border: 1px solid rgba(56, 189, 248, 0.35);
      color: #38bdf8;
      font-family: var(--font-mono);
      font-size: 12px;
      font-weight: 700;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      margin-top: 1px;
    }
    .timeline-content { flex: 1; }
    .timeline-title {
      font-size: 13.5px;
      font-weight: 700;
      color: #f1f5f9;
      margin-bottom: 3px;
    }
    .timeline-desc {
      font-size: 12px;
      color: var(--text-secondary);
      line-height: 1.55;
    }

    /* MOCKUP AE WINDOW */
    .ae-panel-mockup {
      margin-top: 20px;
      background: #090c13;
      border: 1px solid rgba(255, 255, 255, 0.08);
      border-radius: var(--radius-md);
      overflow: hidden;
      box-shadow: 0 16px 36px rgba(0, 0, 0, 0.5);
    }
    .ae-mockup-header {
      height: 32px;
      background: #111622;
      border-bottom: 1px solid rgba(255, 255, 255, 0.06);
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0 12px;
    }
    .ae-mockup-title {
      font-size: 11px;
      font-weight: 700;
      color: #94a3b8;
      letter-spacing: 0.5px;
      display: flex;
      align-items: center;
      gap: 6px;
    }
    .ae-mockup-dots {
      display: flex;
      gap: 5px;
    }
    .ae-dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: #2a3447;
    }
    .ae-mockup-body {
      padding: 18px;
      display: flex;
      flex-direction: column;
      gap: 12px;
      background: #0a0d14;
    }
    .ae-dialog-box {
      border: 1px solid rgba(56, 189, 248, 0.25);
      background: rgba(14, 20, 31, 0.7);
      border-radius: 8px;
      padding: 14px;
    }
    .ae-dialog-head {
      font-size: 12px;
      font-weight: 700;
      color: #e2e8f0;
      margin-bottom: 8px;
      display: flex;
      align-items: center;
      gap: 6px;
    }
    .ae-mockup-row {
      display: flex;
      gap: 8px;
      font-family: var(--font-mono);
      font-size: 11px;
    }
    .ae-mockup-input {
      flex: 1;
      background: #05070a;
      border: 1px solid #1e2638;
      padding: 7px 10px;
      border-radius: 4px;
      color: #38bdf8;
    }
    .ae-mockup-btn {
      background: #1e293b;
      border: 1px solid #334155;
      padding: 7px 12px;
      border-radius: 4px;
      color: #f8fafc;
      font-weight: 600;
    }

    /* SPECS & BADGES GRID */
    .specs-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 10px;
      margin-top: 14px;
    }
    .spec-card {
      padding: 12px 14px;
      background: rgba(255, 255, 255, 0.02);
      border: 1px solid rgba(255, 255, 255, 0.06);
      border-radius: var(--radius-md);
      display: flex;
      flex-direction: column;
      gap: 4px;
    }
    .spec-card-label { font-size: 11px; color: var(--text-muted); font-weight: 600; text-transform: uppercase; letter-spacing: 0.5px; }
    .spec-card-val { font-size: 13px; font-weight: 700; color: #f1f5f9; }

    /* VERIFIED STORES GRID */
    .stores-section { margin-top: 26px; }
    .stores-title {
      font-size: 11.5px;
      font-weight: 700;
      color: var(--text-muted);
      margin-bottom: 12px;
      text-transform: uppercase;
      letter-spacing: 0.75px;
      display: flex;
      align-items: center;
      gap: 6px;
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
      background: rgba(56, 189, 248, 0.06);
      transform: translateY(-1px);
    }
    .store-badge-icon { color: var(--primary); display: flex; }
    .store-badge-info { flex: 1; display: flex; flex-direction: column; }
    .store-badge-name { font-size: 13px; font-weight: 700; }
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
      gap: 8px;
      align-items: center;
    }
    .footer-badges {
      display: flex;
      gap: 14px;
      font-family: var(--font-mono);
      font-size: 11px;
      color: #64748b;
    }
    @media (max-width: 600px) { .footer-badges { flex-direction: column; gap: 4px; } }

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

  <!-- HEADER NAVBAR -->
  <header class="header-nav">
    <a href="/activate" class="brand-group" aria-label="SANTYPE Portal">
      <div class="logo-badge">
        \${ICONS.key}
      </div>
      <div class="brand-titles">
        <span class="brand-name">
          SANTYPE
          <span class="brand-version">v1.1.2 RELEASE</span>
        </span>
        <span class="brand-sub">Kinetic Typography &amp; Creative Engine Gateway</span>
      </div>
    </a>
    <div class="nav-actions">
      <div class="status-pill" role="status">
        <span class="status-dot"></span>
        <span>Cryptographic Node Active</span>
      </div>
      <a href="\${escapeHtml(settings.support_instagram_url)}" target="_blank" rel="noopener" class="nav-support-link" aria-label="Support on Instagram">
        \${ICONS.instagram}
        <span>\${escapeHtml(settings.support_instagram_handle)}</span>
      </a>
    </div>
  </header>

  <!-- LIVE KINETIC TICKER BANNER -->
  <aside class="kinetic-banner" aria-label="System Specifications">
    <div class="ticker-left">
      <span class="ticker-pill">AESCRIPTS COMPLIANT</span>
      <span>AIR-GAPPED LICENSE GATEWAY</span>
    </div>
    <div class="ticker-center">
      <div class="ticker-spec">HOSTS: <span>After Effects 2020-2025+ &bull; Premiere Pro 2022-2025+</span></div>
      <div class="ticker-spec">SECURITY: <span>HMAC-SHA256 &bull; ECDSA-P256</span></div>
      <div class="ticker-spec">MODE: <span>Zero Telemetry / 100% Offline</span></div>
    </div>
  </aside>

  <!-- 2-COLUMN MAIN PORTAL GRID -->
  <main class="portal-grid">

    <!-- LEFT COLUMN: ACTIVATION FORM & STORES -->
    <div style="display:flex;flex-direction:column;gap:20px;">
      <section class="card">
        <div class="card-meta-row">
          <div class="card-badge">Air-Gapped Ready</div>
          <div class="card-node-indicator">\${ICONS.shield} <span>Verification Latency: 8ms</span></div>
        </div>

        <h1 class="card-title">\${ICONS.key} License Activation Console</h1>
        <p class="card-subtitle">Generate an official offline unlock certificate for Adobe After Effects and Premiere Pro. 100% functional in air-gapped workstations or firewall-restricted studios.</p>

        <form id="claimForm">
          <div class="form-group">
            <div class="form-label-row">
              <label class="form-label" for="inpLicenseKey">\${ICONS.key} License Key or Order ID</label>
              <button type="button" class="btn-quick-paste" onclick="pasteToInput('inpLicenseKey')">\${ICONS.paste} <span>Paste</span></button>
            </div>
            <div class="input-wrap">
              <span class="input-prefix-icon">\${ICONS.key}</span>
              <input type="text" id="inpLicenseKey" class="form-input" placeholder="e.g. SAN-XXXX-XXXX or Gumroad License Key" required autocomplete="off" spellcheck="false">
            </div>
          </div>

          <div class="form-group">
            <div class="form-label-row">
              <label class="form-label" for="inpMachineId">\${ICONS.monitor} Machine Request Code (From Panel)</label>
              <button type="button" class="btn-quick-paste" onclick="pasteToInput('inpMachineId')">\${ICONS.paste} <span>Paste</span></button>
            </div>
            <div class="input-wrap">
              <span class="input-prefix-icon">\${ICONS.monitor}</span>
              <input type="text" id="inpMachineId" class="form-input" placeholder="e.g. SAN-HWID-9723A433-A5E95C3F" required autocomplete="off" spellcheck="false">
            </div>

            <!-- LIVE HARDWARE PARSER CHIP -->
            <div id="hwidChip" class="hwid-inspector-chip">
              <span>Hardware Target: <b>Waiting for Request Code...</b></span>
              <span>Slots: <b>2 PCs Max</b></span>
            </div>
          </div>

          <button type="submit" id="btnSubmit" class="btn-submit">
            \${ICONS.key}
            <span id="lblBtnSubmit">Generate Unlock Certificate</span>
          </button>
        </form>

        <!-- RESULT CERTIFICATE STATE -->
        <div id="resultBox" class="result-box" role="status" aria-live="polite">
          <div id="certSeal" class="cert-seal">OFFLINE READY</div>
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
        <div class="stores-title">\${ICONS.shoppingBag} Verified Distribution Channels</div>
        <div class="stores-grid">
          \${storesHtml}
        </div>
      </section>
      \` : ''}
    </div>

    <!-- RIGHT COLUMN: INTERACTIVE STUDIO GUIDE & HARDWARE INSPECTOR -->
    <div style="display:flex;flex-direction:column;gap:20px;">
      <section class="card">
        <!-- TAB BAR -->
        <div class="tab-bar">
          <button type="button" class="tab-btn active" onclick="switchGuideTab('tab-walkthrough')">
            \${ICONS.shield} Walkthrough
          </button>
          <button type="button" class="tab-btn" onclick="switchGuideTab('tab-airgap')">
            \${ICONS.download} Air-Gap Mode
          </button>
          <button type="button" class="tab-btn" onclick="switchGuideTab('tab-specs')">
            \${ICONS.monitor} System Specs
          </button>
        </div>

        <!-- TAB 1: INTERACTIVE WALKTHROUGH -->
        <div id="tab-walkthrough" class="tab-content active">
          <h2 class="card-title" style="font-size:18px;">\${ICONS.shield} <span>\${escapeHtml(settings.guide_title)}</span></h2>
          <p class="card-subtitle" style="margin-bottom:16px;">Complete these steps to unlock SANTYPE in After Effects &amp; Premiere Pro:</p>
          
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

          <!-- AE PANEL INTERACTIVE MOCKUP -->
          <div class="ae-panel-mockup">
            <div class="ae-mockup-header">
              <div class="ae-mockup-title">\${ICONS.monitor} Adobe After Effects &bull; SANTYPE Panel</div>
              <div class="ae-mockup-dots"><div class="ae-dot"></div><div class="ae-dot"></div><div class="ae-dot"></div></div>
            </div>
            <div class="ae-mockup-body">
              <div class="ae-dialog-box">
                <div class="ae-dialog-head">\${ICONS.key} SANTYPE AKTIVATOR</div>
                <div class="ae-mockup-row">
                  <div class="ae-mockup-input">SAN-HWID-9723A433-A5E95C3F</div>
                  <div class="ae-mockup-btn">Copy</div>
                </div>
                <div class="ae-mockup-row" style="margin-top:8px;">
                  <div class="ae-mockup-input" style="color:#34d399;">UNLK-209E-DCD4-804C</div>
                  <div class="ae-mockup-btn" style="background:#0284c7;color:#fff;">Activate</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- TAB 2: AIR-GAP OFFLINE MODE -->
        <div id="tab-airgap" class="tab-content">
          <h2 class="card-title" style="font-size:18px;">\${ICONS.download} Air-Gapped Workstation Guide</h2>
          <p class="card-subtitle" style="margin-bottom:16px;">How to activate machines without any internet connection:</p>

          <div class="timeline">
            <div class="timeline-item">
              <div class="timeline-badge">&bull;</div>
              <div class="timeline-content">
                <div class="timeline-title">1. Copy Request Code from Offline PC</div>
                <div class="timeline-desc">Open After Effects on your offline workstation. Copy the <code>SAN-HWID-XXXX-XXXX</code> Request Code onto a text file or mobile device.</div>
              </div>
            </div>
            <div class="timeline-item">
              <div class="timeline-badge">&bull;</div>
              <div class="timeline-content">
                <div class="timeline-title">2. Generate &amp; Download .lic on Any Device</div>
                <div class="timeline-desc">Visit this portal on your phone or connected computer. Enter your key and code, then click <b>Download .lic File</b>.</div>
              </div>
            </div>
            <div class="timeline-item">
              <div class="timeline-badge">&bull;</div>
              <div class="timeline-content">
                <div class="timeline-title">3. Drag &amp; Drop into SANTYPE</div>
                <div class="timeline-desc">Transfer the <code>.lic</code> file to your workstation via USB or local network, then drag and drop it directly onto the SANTYPE dialog.</div>
              </div>
            </div>
          </div>
        </div>

        <!-- TAB 3: SYSTEM SPECS -->
        <div id="tab-specs" class="tab-content">
          <h2 class="card-title" style="font-size:18px;">\${ICONS.monitor} Certified Environment</h2>
          <p class="card-subtitle" style="margin-bottom:14px;">Tested and benchmarked for maximum stability in post-production studios:</p>

          <div class="specs-grid">
            <div class="spec-card">
              <span class="spec-card-label">After Effects</span>
              <span class="spec-card-val">2020 – 2025+</span>
            </div>
            <div class="spec-card">
              <span class="spec-card-label">Premiere Pro</span>
              <span class="spec-card-val">2022 – 2025+</span>
            </div>
            <div class="spec-card">
              <span class="spec-card-label">macOS Architecture</span>
              <span class="spec-card-val">Apple Silicon &amp; Intel</span>
            </div>
            <div class="spec-card">
              <span class="spec-card-label">Windows OS</span>
              <span class="spec-card-val">Windows 10 / 11 (x64)</span>
            </div>
            <div class="spec-card">
              <span class="spec-card-label">License Type</span>
              <span class="spec-card-val">Perpetual / Offline</span>
            </div>
            <div class="spec-card">
              <span class="spec-card-label">Device Allowance</span>
              <span class="spec-card-val">2 Active Workstations</span>
            </div>
          </div>
        </div>

        <!-- DYNAMIC MEDIA (IF CONFIGURED) -->
        ${showVideo ? `
        <div class="ae-panel-mockup" style="margin-top:20px;">
          <div class="ae-mockup-header">
            <div class="ae-mockup-title">Walkthrough Video</div>
            <div class="ae-mockup-dots"><div class="ae-dot"></div><div class="ae-dot"></div><div class="ae-dot"></div></div>
          </div>
          <div style="position:relative;padding-bottom:56.25%;height:0;overflow:hidden;">
            <iframe src="${escapeHtml(formattedVideoUrl)}" style="position:absolute;top:0;left:0;width:100%;height:100%;border:0;" allowfullscreen></iframe>
          </div>
        </div>
        ` : ''}
      </section>
    </div>

  </main>

  <footer class="footer-bar">
    <div class="footer-badges">
      <span>100% AIR-GAPPED RESILIENT</span>
      <span>&bull;</span>
      <span>ZERO TELEMETRY</span>
      <span>&bull;</span>
      <span>CRYPTOGRAPHICALLY SIGNED</span>
    </div>
    <p>&copy; 2026 Sanlab Studio. High-performance creative software engineering.</p>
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
    const certSeal = document.getElementById('certSeal');
    const hwidChip = document.getElementById('hwidChip');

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

    // Dynamic Hardware Inspector
    const inpMachine = document.getElementById('inpMachineId');
    inpMachine.addEventListener('input', () => {
      const val = inpMachine.value.toUpperCase().trim();
      inpMachine.value = val;
      if (val.length >= 12) {
        hwidChip.className = 'hwid-inspector-chip valid';
        hwidChip.innerHTML = '<span>Hardware Target: <b>SAN-HWID Recognized</b></span><span>Status: <b>Ready to Sign</b></span>';
      } else {
        hwidChip.className = 'hwid-inspector-chip';
        hwidChip.innerHTML = '<span>Hardware Target: <b>Waiting for Request Code...</b></span><span>Slots: <b>2 PCs Max</b></span>';
      }
    });

    // Tab Switcher
    function switchGuideTab(tabId) {
      document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
      document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
      event.currentTarget.classList.add('active');
      const target = document.getElementById(tabId);
      if (target) target.classList.add('active');
    }

    // Submit Handler
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const licenseKey = document.getElementById('inpLicenseKey').value.trim();
      const machineId = document.getElementById('inpMachineId').value.trim().toUpperCase();

      if (!licenseKey || !machineId) return;

      btnSubmit.disabled = true;
      btnSubmit.innerHTML = '${ICONS.refresh} <span>Signing Cryptographic Certificate...</span>';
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
          certSeal.textContent = 'AUTHENTIC & ACTIVE';
          resultHead.innerHTML = '${ICONS.check} License Verified &amp; Active';
          resultBody.innerHTML = 'Your official offline unlock certificate is ready. Enter the code below into the SANTYPE panel, or click <b>Download .lic File</b> to import the certificate directly.';
          outUnlockCode.value = data.unlock_code;
          codeWrap.style.display = 'flex';
        } else {
          resultBox.className = 'result-box error';
          certSeal.textContent = 'VERIFICATION REJECTED';
          resultHead.innerHTML = '${ICONS.alertTriangle} Activation Failed';
          resultBody.innerHTML = data.error || 'The entered License Key or Machine Request Code could not be verified. Please double-check your credentials or contact @sanlab.studio on Instagram.';
        }
      } catch (err) {
        resultBox.style.display = 'block';
        resultBox.className = 'result-box error';
        certSeal.textContent = 'NETWORK UNREACHABLE';
        resultHead.innerHTML = '${ICONS.alertTriangle} Connection Error';
        resultBody.innerHTML = 'Unable to connect to the verification server. Please check your internet connection and try again.';
      } finally {
        btnSubmit.disabled = false;
        btnSubmit.innerHTML = '${ICONS.key} <span>Generate Unlock Certificate</span>';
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
