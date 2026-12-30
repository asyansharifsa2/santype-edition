// ============================================================================
// SANTYPE & SANSHAPE LICENSE ENGINE — PUBLIC CLAIM PORTAL (GET /claim)
// Mobile-Friendly, High-Converting Dark-Mode Interface for AE & PPro Users
// Allows direct license claiming & offline .lic downloading outside AE firewall
// ============================================================================

export function renderClaimPortalHtml(env = {}) {
  // Directly export matching English-only portal HTML
  const FAVICON_SVG = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1080 1080'%3E%3Crect width='1080' height='1080' rx='220' fill='%230a0d14'/%3E%3Cpath d='M756 220H378c-88 0-159 68-159 155 0 82 58 143 143 160l307 61c24 3 41 23 41 48 0 27-20 48-51 48H287v173h415c88 0 159-68 159-156 0-82-58-143-143-159L411 489c-24-3-41-23-41-48 0-27 20-48 51-48h335V220z' fill='%233b82f6'/%3E%3C/svg%3E";
  const ICONS = {
    key: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="7.5" cy="15.5" r="5.5"/><path d="m21 2-9.6 9.6"/><path d="m15.5 7.5 3 3L22 7l-3-3"/></svg>`,
    copy: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>`,
    paste: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect width="8" height="4" x="8" y="2" rx="1" ry="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/></svg>`,
    check: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>`,
    shield: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.5 3.8 17 5 19 5a1 1 0 0 1 1 1z"/></svg>`,
    refresh: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16"/><path d="M16 21h5v-5"/></svg>`,
    alertTriangle: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>`,
    download: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>`,
    instagram: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect width="20" height="20" x="2" y="2" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/></svg>`,
    monitor: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect width="20" height="14" x="2" y="3" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg>`
  };

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>SANTYPE — License Claim Portal | Sanlab Studio</title>
  <link rel="icon" type="image/svg+xml" href="${FAVICON_SVG}">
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
      <h1 class="card-title">${ICONS.key} Activate License</h1>
      <p class="card-subtitle">Generate an official offline unlock certificate for Adobe After Effects and Premiere Pro. 100% operational in air-gapped or firewall-restricted studios.</p>

      <form id="claimForm">
        <div class="form-group">
          <div class="form-label-row">
            <label class="form-label" for="inpLicenseKey">${ICONS.key} License Key or Order ID</label>
            <button type="button" class="btn-quick-paste" onclick="pasteToInput('inpLicenseKey')">${ICONS.paste} <span>Paste</span></button>
          </div>
          <input type="text" id="inpLicenseKey" class="form-input" placeholder="e.g. SAN-XXXX-XXXX or Gumroad License Key" required autocomplete="off" spellcheck="false">
        </div>

        <div class="form-group">
          <div class="form-label-row">
            <label class="form-label" for="inpMachineId">${ICONS.monitor} Machine Request Code (From Panel)</label>
            <button type="button" class="btn-quick-paste" onclick="pasteToInput('inpMachineId')">${ICONS.paste} <span>Paste</span></button>
          </div>
          <input type="text" id="inpMachineId" class="form-input" placeholder="e.g. SAN-HWID-9723A433-A5E95C3F" required autocomplete="off" spellcheck="false">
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
          <button type="button" id="btnCopyCode" class="btn-action-primary">
            ${ICONS.copy}
            <span id="copyLabel">Copy Code</span>
          </button>
        </div>
      </div>
    </section>

    <section class="card">
      <h2 class="card-title">${ICONS.shield} <span>Adobe After Effects &amp; Premiere Pro Activation Guide</span></h2>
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
          resultBox.className = 'result-box';
          resultHead.innerHTML = '${ICONS.check} License Verified &amp; Active';
          resultBody.innerHTML = 'Your official offline unlock certificate has been generated. Copy the code below and paste it into the After Effects panel.';
          outUnlockCode.value = data.unlock_code;
          codeWrap.style.display = 'flex';
        } else {
          resultBox.className = 'result-box error';
          resultHead.innerHTML = '${ICONS.alertTriangle} Activation Failed';
          resultBody.innerHTML = data.error || 'The entered License Key or Machine Request Code could not be verified.';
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

    btnCopyCode.addEventListener('click', () => {
      outUnlockCode.select();
      navigator.clipboard.writeText(outUnlockCode.value);
      copyLabel.textContent = 'Copied!';
      setTimeout(() => { copyLabel.textContent = 'Copy Code'; }, 2000);
    });
  </script>
</body>
</html>`;
}
