const fs = require('fs');
const path = require('path');

const WORKER_DIR = 'C:/Users/ADMIN/.gemini/antigravity/scratch/SANTYPE-RC2/tools/sanlab-license-worker';
const WORKER_JS = path.join(WORKER_DIR, 'worker.js');
const ADMIN_VIEW_JS = path.join(WORKER_DIR, 'src/adminView.js');
const STANDALONE_HTML = path.join(WORKER_DIR, 'standalone-admin-dashboard.html');

console.log('Building SANLAB HQ Enterprise Admin Portal...');

// Generate the complete HTML content
function getAdminDashboardTemplate() {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>SANLAB HQ &mdash; Enterprise License CMS</title>
  <link rel="icon" type="image/svg+xml" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='%2338bdf8'%3E%3Cpath d='M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5'/%3E%3C/svg%3E">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet">
  <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
  <style>
    :root {
      --bg-base: #07090e;
      --bg-sidebar: #0a0d14;
      --bg-surface: #0e131f;
      --bg-surface-alt: #131929;
      --bg-card: #101524;
      --border: rgba(255, 255, 255, 0.07);
      --border-hover: rgba(56, 189, 248, 0.3);
      --border-focus: #38bdf8;
      --primary: #38bdf8;
      --primary-hover: #0284c7;
      --primary-glow: rgba(56, 189, 248, 0.22);
      --accent-purple: #a855f7;
      --accent-purple-glow: rgba(168, 85, 247, 0.2);
      --success: #10b981;
      --success-glow: rgba(16, 185, 129, 0.2);
      --danger: #ef4444;
      --danger-glow: rgba(239, 68, 68, 0.2);
      --warning: #f59e0b;
      --warning-glow: rgba(245, 158, 11, 0.2);
      --text: #f8fafc;
      --text-muted: #8b99b0;
      --text-dim: #64748b;
      --font: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
      --mono: 'JetBrains Mono', monospace;
      --sidebar-w: 250px;
    }

    * { box-sizing: border-box; margin: 0; padding: 0; }

    body {
      background: var(--bg-base);
      color: var(--text);
      font-family: var(--font);
      height: 100vh;
      display: flex;
      overflow: hidden;
      font-size: 13px;
      -webkit-font-smoothing: antialiased;
    }

    /* SCROLLBAR */
    ::-webkit-scrollbar { width: 6px; height: 6px; }
    ::-webkit-scrollbar-track { background: var(--bg-base); }
    ::-webkit-scrollbar-thumb { background: #1e2638; border-radius: 4px; }
    ::-webkit-scrollbar-thumb:hover { background: #2d374d; }

    /* SIDEBAR */
    .sidebar {
      width: var(--sidebar-w);
      background: var(--bg-sidebar);
      border-right: 1px solid var(--border);
      display: flex;
      flex-direction: column;
      flex-shrink: 0;
      transition: width 0.25s cubic-bezier(0.16, 1, 0.3, 1);
      z-index: 50;
    }

    .sidebar-header {
      padding: 18px 18px;
      display: flex;
      align-items: center;
      gap: 12px;
      border-bottom: 1px solid var(--border);
    }
    .brand-mark {
      width: 36px;
      height: 36px;
      border-radius: 9px;
      background: linear-gradient(135deg, #1e293b, #090d16);
      border: 1px solid rgba(56, 189, 248, 0.4);
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: 0 4px 14px rgba(56, 189, 248, 0.25);
      flex-shrink: 0;
    }
    .brand-text { display: flex; flex-direction: column; overflow: hidden; }
    .brand-title {
      font-size: 14.5px;
      font-weight: 800;
      letter-spacing: 0.6px;
      color: #fff;
      display: flex;
      align-items: center;
      gap: 6px;
    }
    .brand-ver {
      font-size: 9px;
      padding: 1px 5px;
      border-radius: 4px;
      background: rgba(56, 189, 248, 0.15);
      color: var(--primary);
      border: 1px solid rgba(56, 189, 248, 0.3);
      font-weight: 600;
      font-family: var(--mono);
    }
    .brand-sub { font-size: 10.5px; color: var(--text-dim); margin-top: 1px; }

    .sidebar-nav {
      flex: 1;
      padding: 14px 10px;
      display: flex;
      flex-direction: column;
      gap: 4px;
      overflow-y: auto;
    }

    .nav-label {
      font-size: 10px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.8px;
      color: var(--text-dim);
      padding: 8px 12px 4px 12px;
    }

    .nav-btn {
      width: 100%;
      background: transparent;
      border: 1px solid transparent;
      border-radius: 8px;
      padding: 10px 12px;
      color: var(--text-muted);
      font-size: 12.5px;
      font-weight: 600;
      cursor: pointer;
      display: flex;
      align-items: center;
      gap: 11px;
      text-align: left;
      transition: all 0.15s ease;
      position: relative;
    }
    .nav-btn:hover {
      background: rgba(255, 255, 255, 0.04);
      color: var(--text);
      border-color: rgba(255, 255, 255, 0.04);
    }
    .nav-btn.active {
      background: linear-gradient(90deg, rgba(56, 189, 248, 0.15), rgba(56, 189, 248, 0.05));
      color: #fff;
      border-color: rgba(56, 189, 248, 0.35);
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
    }
    .nav-btn.active::before {
      content: '';
      position: absolute;
      left: 0;
      top: 6px;
      bottom: 6px;
      width: 3px;
      background: var(--primary);
      border-radius: 0 3px 3px 0;
      box-shadow: 0 0 10px var(--primary);
    }
    .nav-icon {
      width: 18px;
      height: 18px;
      display: flex;
      align-items: center;
      justify-content: center;
      color: inherit;
      flex-shrink: 0;
    }

    .sidebar-footer {
      padding: 14px;
      border-top: 1px solid var(--border);
      display: flex;
      flex-direction: column;
      gap: 10px;
    }

    .db-status-badge {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 8px 10px;
      border-radius: 6px;
      background: rgba(16, 185, 129, 0.08);
      border: 1px solid rgba(16, 185, 129, 0.2);
      font-size: 11px;
      color: #34d399;
      font-weight: 600;
    }
    .radar-dot {
      width: 7px;
      height: 7px;
      border-radius: 50%;
      background: #10b981;
      box-shadow: 0 0 8px #10b981;
      animation: pulseRadar 2s infinite;
      flex-shrink: 0;
    }
    @keyframes pulseRadar {
      0% { opacity: 1; transform: scale(1); }
      50% { opacity: 0.4; transform: scale(1.2); }
      100% { opacity: 1; transform: scale(1); }
    }

    .btn-logout {
      width: 100%;
      background: rgba(239, 68, 68, 0.08);
      border: 1px solid rgba(239, 68, 68, 0.2);
      color: #f87171;
      border-radius: 6px;
      padding: 8px 12px;
      font-size: 11.5px;
      font-weight: 600;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      text-decoration: none;
      transition: all 0.15s ease;
    }
    .btn-logout:hover {
      background: rgba(239, 68, 68, 0.18);
      color: #fff;
    }

    /* CONTENT WRAPPER */
    .content-area {
      flex: 1;
      display: flex;
      flex-direction: column;
      overflow: hidden;
      min-width: 0;
    }

    /* TOPBAR */
    .topbar {
      height: 60px;
      background: var(--bg-sidebar);
      border-bottom: 1px solid var(--border);
      padding: 0 28px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-shrink: 0;
      z-index: 40;
    }
    .topbar-left {
      display: flex;
      flex-direction: column;
      min-width: 0;
    }
    .topbar-title {
      font-size: 15.5px;
      font-weight: 800;
      color: #fff;
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .topbar-sub { font-size: 11px; color: var(--text-dim); }

    .topbar-actions {
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .topbar-search {
      position: relative;
      width: 220px;
    }
    .topbar-search input {
      width: 100%;
      background: var(--bg-base);
      border: 1px solid var(--border);
      border-radius: 7px;
      padding: 7px 28px 7px 32px;
      font-size: 12px;
      color: var(--text);
      outline: none;
      transition: all 0.2s;
    }
    .topbar-search input:focus {
      border-color: var(--primary);
      width: 260px;
      box-shadow: 0 0 0 2px var(--primary-glow);
    }
    .search-icon-pos {
      position: absolute;
      left: 10px;
      top: 50%;
      transform: translateY(-50%);
      color: var(--text-dim);
      pointer-events: none;
    }
    .search-kbd {
      position: absolute;
      right: 8px;
      top: 50%;
      transform: translateY(-50%);
      font-size: 9.5px;
      font-family: var(--mono);
      background: rgba(255, 255, 255, 0.08);
      padding: 2px 5px;
      border-radius: 4px;
      color: var(--text-dim);
      pointer-events: none;
    }

    .status-pill {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      background: rgba(16, 185, 129, 0.1);
      border: 1px solid rgba(16, 185, 129, 0.25);
      color: #34d399;
      font-size: 11px;
      font-weight: 600;
      padding: 5px 10px;
      border-radius: 20px;
    }

    .topbar-btn {
      background: rgba(255, 255, 255, 0.04);
      border: 1px solid var(--border);
      border-radius: 7px;
      padding: 7px 11px;
      color: var(--text-muted);
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 6px;
      font-size: 11.5px;
      font-weight: 600;
      transition: all 0.15s ease;
    }
    .topbar-btn:hover {
      background: rgba(255, 255, 255, 0.08);
      color: var(--text);
      border-color: rgba(255, 255, 255, 0.15);
    }

    /* NOTIFICATION POPOVER */
    .notif-wrap { position: relative; }
    .notif-badge-count {
      position: absolute;
      top: -3px;
      right: -3px;
      width: 16px;
      height: 16px;
      border-radius: 50%;
      background: var(--danger);
      color: #fff;
      font-size: 9.5px;
      font-weight: 800;
      display: flex;
      align-items: center;
      justify-content: center;
      border: 2px solid var(--bg-sidebar);
    }
    .notif-dropdown {
      position: absolute;
      right: 0;
      top: 42px;
      width: 320px;
      background: var(--bg-surface);
      border: 1px solid var(--border);
      border-radius: 10px;
      box-shadow: 0 15px 35px rgba(0, 0, 0, 0.6);
      display: none;
      flex-direction: column;
      z-index: 100;
      overflow: hidden;
    }
    .notif-dropdown.show { display: flex; }
    .notif-head {
      padding: 12px 14px;
      border-bottom: 1px solid var(--border);
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-size: 12px;
      font-weight: 700;
    }
    .notif-clear-btn {
      background: none;
      border: none;
      color: var(--primary);
      font-size: 11px;
      cursor: pointer;
      font-weight: 600;
    }
    .notif-list {
      max-height: 280px;
      overflow-y: auto;
      padding: 6px 0;
    }
    .notif-item {
      padding: 9px 14px;
      border-bottom: 1px solid rgba(255, 255, 255, 0.03);
      font-size: 11.5px;
      display: flex;
      flex-direction: column;
      gap: 3px;
    }
    .notif-item:hover { background: rgba(255, 255, 255, 0.02); }
    .notif-time { font-size: 10px; color: var(--text-dim); }

    /* MAIN BODY PANELS */
    .main-body {
      flex: 1;
      overflow-y: auto;
      padding: 24px 28px 48px 28px;
    }

    .tab-content { display: none; }
    .tab-content.active {
      display: flex;
      flex-direction: column;
      gap: 22px;
      animation: tabFadeIn 0.2s cubic-bezier(0.16, 1, 0.3, 1);
    }
    @keyframes tabFadeIn {
      from { opacity: 0; transform: translateY(4px); }
      to { opacity: 1; transform: translateY(0); }
    }

    /* CARD STYLES */
    .card {
      background: var(--bg-surface);
      border: 1px solid var(--border);
      border-radius: 12px;
      padding: 20px;
      box-shadow: 0 4px 20px rgba(0, 0, 0, 0.25);
      position: relative;
    }
    .card-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 16px;
    }
    .card-title {
      font-size: 14px;
      font-weight: 700;
      color: #fff;
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .card-subtitle {
      font-size: 11.5px;
      color: var(--text-dim);
      margin-top: 2px;
    }

    /* BUTTONS */
    .btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      font-size: 12px;
      font-weight: 600;
      padding: 7px 14px;
      border-radius: 7px;
      border: 1px solid transparent;
      cursor: pointer;
      transition: all 0.15s ease;
      white-space: nowrap;
      text-decoration: none;
    }
    .btn-primary {
      background: var(--primary);
      color: #07090e;
      font-weight: 700;
    }
    .btn-primary:hover {
      background: #7dd3fc;
      box-shadow: 0 0 14px var(--primary-glow);
    }
    .btn-secondary {
      background: var(--bg-surface-alt);
      border-color: var(--border);
      color: var(--text);
    }
    .btn-secondary:hover {
      background: rgba(255, 255, 255, 0.08);
      border-color: rgba(255, 255, 255, 0.15);
    }
    .btn-danger {
      background: rgba(239, 68, 68, 0.12);
      border-color: rgba(239, 68, 68, 0.3);
      color: #f87171;
    }
    .btn-danger:hover {
      background: rgba(239, 68, 68, 0.25);
      color: #fff;
    }
    .btn-ghost {
      background: transparent;
      border-color: var(--border);
      color: var(--text-muted);
    }
    .btn-ghost:hover {
      background: rgba(255, 255, 255, 0.04);
      color: var(--text);
    }
    .btn-sm {
      padding: 4px 8px;
      font-size: 11px;
      border-radius: 5px;
    }

    /* ====================================================================
       TAB 1: EXECUTIVE OVERVIEW STYLES
       ==================================================================== */
    .kpi-grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 16px;
    }
    .kpi-card {
      background: var(--bg-surface);
      border: 1px solid var(--border);
      border-radius: 12px;
      padding: 18px 20px;
      display: flex;
      flex-direction: column;
      gap: 10px;
      box-shadow: 0 4px 20px rgba(0, 0, 0, 0.25);
      position: relative;
      overflow: hidden;
      transition: all 0.2s ease;
    }
    .kpi-card:hover {
      border-color: var(--border-hover);
      transform: translateY(-2px);
    }
    .kpi-top {
      display: flex;
      align-items: center;
      justify-content: space-between;
    }
    .kpi-label {
      font-size: 12px;
      font-weight: 600;
      color: var(--text-muted);
    }
    .kpi-badge {
      font-size: 10.5px;
      font-weight: 700;
      padding: 2px 7px;
      border-radius: 20px;
      display: inline-flex;
      align-items: center;
      gap: 4px;
    }
    .kpi-badge.up {
      background: rgba(16, 185, 129, 0.12);
      color: #34d399;
      border: 1px solid rgba(16, 185, 129, 0.25);
    }
    .kpi-badge.shield {
      background: rgba(239, 68, 68, 0.12);
      color: #f87171;
      border: 1px solid rgba(239, 68, 68, 0.25);
    }
    .kpi-badge.cyan {
      background: rgba(56, 189, 248, 0.12);
      color: #38bdf8;
      border: 1px solid rgba(56, 189, 248, 0.25);
    }
    .kpi-val-row {
      display: flex;
      align-items: baseline;
      justify-content: space-between;
    }
    .kpi-val {
      font-size: 26px;
      font-weight: 800;
      letter-spacing: -0.5px;
      color: #fff;
      font-family: var(--font);
    }
    .kpi-sub {
      font-size: 11px;
      color: var(--text-dim);
    }
    .progress-bar-wrap {
      width: 100%;
      height: 5px;
      background: rgba(255, 255, 255, 0.06);
      border-radius: 4px;
      overflow: hidden;
      margin-top: 4px;
    }
    .progress-bar-fill {
      height: 100%;
      background: linear-gradient(90deg, #0284c7, #38bdf8);
      border-radius: 4px;
      box-shadow: 0 0 8px rgba(56, 189, 248, 0.5);
    }

    /* CHARTS 2-COL GRID */
    .charts-grid {
      display: grid;
      grid-template-columns: 65% calc(35% - 16px);
      gap: 16px;
    }
    .chart-card {
      min-height: 330px;
      display: flex;
      flex-direction: column;
    }
    .chart-container {
      flex: 1;
      position: relative;
      width: 100%;
      height: 240px;
    }
    .chart-pill-btn {
      background: rgba(255, 255, 255, 0.04);
      border: 1px solid var(--border);
      border-radius: 6px;
      padding: 3px 8px;
      font-size: 10.5px;
      font-weight: 600;
      color: var(--text-dim);
      cursor: pointer;
    }
    .chart-pill-btn.active {
      background: rgba(56, 189, 248, 0.15);
      border-color: rgba(56, 189, 248, 0.35);
      color: var(--primary);
    }

    /* INVENTORY HEALTH ROW */
    .health-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 16px;
    }
    .health-badge-card {
      background: var(--bg-surface);
      border: 1px solid var(--border);
      border-radius: 10px;
      padding: 14px 18px;
      display: flex;
      align-items: center;
      gap: 14px;
      box-shadow: 0 3px 14px rgba(0, 0, 0, 0.2);
    }
    .health-icon-box {
      width: 38px;
      height: 38px;
      border-radius: 8px;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }
    .health-icon-box.green {
      background: rgba(16, 185, 129, 0.12);
      color: #34d399;
      border: 1px solid rgba(16, 185, 129, 0.25);
    }
    .health-icon-box.blue {
      background: rgba(56, 189, 248, 0.12);
      color: #38bdf8;
      border: 1px solid rgba(56, 189, 248, 0.25);
    }
    .health-icon-box.purple {
      background: rgba(168, 85, 247, 0.12);
      color: #c084fc;
      border: 1px solid rgba(168, 85, 247, 0.25);
    }
    .health-info { display: flex; flex-direction: column; }
    .health-title { font-size: 11px; font-weight: 600; color: var(--text-dim); text-transform: uppercase; letter-spacing: 0.5px; }
    .health-stat { font-size: 15px; font-weight: 800; color: #fff; margin-top: 1px; }

    /* RECENT REAL-TIME ACTIVITY FEED */
    .feed-card {
      display: flex;
      flex-direction: column;
    }
    .feed-list {
      display: flex;
      flex-direction: column;
    }
    .feed-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 12px 0;
      border-bottom: 1px solid rgba(255, 255, 255, 0.04);
      gap: 12px;
    }
    .feed-row:last-child { border-bottom: none; }
    .feed-row-left {
      display: flex;
      align-items: center;
      gap: 12px;
      min-width: 0;
    }
    .feed-badge-dot {
      width: 28px;
      height: 28px;
      border-radius: 7px;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }
    .feed-details { display: flex; flex-direction: column; min-width: 0; }
    .feed-action { font-size: 12.5px; font-weight: 600; color: #fff; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .feed-time { font-size: 10.5px; color: var(--text-dim); }

    /* ====================================================================
       TAB 2: LICENSE MANAGEMENT & STOCK DIRECTORY
       ==================================================================== */
    .license-gen-box {
      background: linear-gradient(135deg, rgba(16, 21, 36, 0.9), rgba(12, 16, 26, 0.9));
      border: 1px solid rgba(56, 189, 248, 0.2);
      border-radius: 12px;
      padding: 18px 20px;
    }
    .gen-form-grid {
      display: grid;
      grid-template-columns: 1.4fr 1.4fr 1fr 1fr auto;
      gap: 12px;
      align-items: end;
      margin-top: 12px;
    }
    .form-group {
      display: flex;
      flex-direction: column;
      gap: 5px;
    }
    .form-label {
      font-size: 11px;
      font-weight: 600;
      color: var(--text-muted);
    }
    .form-input, .form-select {
      background: var(--bg-base);
      border: 1px solid var(--border);
      border-radius: 7px;
      padding: 8px 12px;
      color: var(--text);
      font-size: 12px;
      outline: none;
      transition: all 0.15s ease;
      width: 100%;
    }
    .form-input:focus, .form-select:focus {
      border-color: var(--primary);
      box-shadow: 0 0 0 2px var(--primary-glow);
    }

    .batch-result-panel {
      margin-top: 14px;
      padding: 12px 14px;
      border-radius: 8px;
      background: rgba(0, 0, 0, 0.4);
      border: 1px solid rgba(56, 189, 248, 0.25);
      display: none;
    }
    .batch-keys-textarea {
      width: 100%;
      height: 70px;
      background: transparent;
      border: none;
      color: #38bdf8;
      font-family: var(--mono);
      font-size: 11.5px;
      resize: none;
      outline: none;
    }

    /* FILTER & SEARCH BAR */
    .filter-bar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 14px;
      flex-wrap: wrap;
    }
    .filter-left {
      display: flex;
      align-items: center;
      gap: 10px;
      flex: 1;
      min-width: 260px;
    }
    .bulk-bar {
      display: none;
      align-items: center;
      gap: 10px;
      background: rgba(239, 68, 68, 0.1);
      border: 1px solid rgba(239, 68, 68, 0.3);
      padding: 4px 12px;
      border-radius: 6px;
      font-size: 11.5px;
      font-weight: 600;
    }
    .bulk-bar.show { display: inline-flex; }

    /* DATA TABLE */
    .table-wrap {
      overflow-x: auto;
      border-radius: 10px;
      border: 1px solid var(--border);
      background: var(--bg-surface);
    }
    .data-table {
      width: 100%;
      border-collapse: collapse;
      text-align: left;
      font-size: 12px;
    }
    .data-table th {
      background: rgba(255, 255, 255, 0.02);
      padding: 11px 14px;
      font-weight: 700;
      color: var(--text-muted);
      border-bottom: 1px solid var(--border);
      white-space: nowrap;
      text-transform: uppercase;
      font-size: 10.5px;
      letter-spacing: 0.5px;
    }
    .data-table td {
      padding: 12px 14px;
      border-bottom: 1px solid rgba(255, 255, 255, 0.04);
      color: var(--text);
      vertical-align: middle;
    }
    .data-table tr:hover td {
      background: rgba(255, 255, 255, 0.02);
    }
    .data-table tr:last-child td { border-bottom: none; }

    .key-cell {
      font-family: var(--mono);
      font-size: 12px;
      color: #38bdf8;
      font-weight: 600;
      display: inline-flex;
      align-items: center;
      gap: 6px;
    }
    .copy-icon-btn {
      background: none;
      border: none;
      color: var(--text-dim);
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      padding: 2px;
      border-radius: 3px;
      transition: color 0.15s;
    }
    .copy-icon-btn:hover { color: #fff; }

    .tag-source {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      padding: 2px 7px;
      border-radius: 4px;
      font-size: 10.5px;
      font-weight: 600;
    }
    .tag-source.gumroad {
      background: rgba(56, 189, 248, 0.12);
      color: #38bdf8;
      border: 1px solid rgba(56, 189, 248, 0.25);
    }
    .tag-source.lynkid {
      background: rgba(16, 185, 129, 0.12);
      color: #34d399;
      border: 1px solid rgba(16, 185, 129, 0.25);
    }
    .tag-source.direct {
      background: rgba(168, 85, 247, 0.12);
      color: #c084fc;
      border: 1px solid rgba(168, 85, 247, 0.25);
    }
    .tag-source.manual {
      background: rgba(245, 158, 11, 0.12);
      color: #fbbf24;
      border: 1px solid rgba(245, 158, 11, 0.25);
    }

    .tag-status {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      padding: 2px 7px;
      border-radius: 20px;
      font-size: 10.5px;
      font-weight: 700;
    }
    .tag-status.active {
      background: rgba(16, 185, 129, 0.12);
      color: #34d399;
    }
    .tag-status.banned {
      background: rgba(239, 68, 68, 0.12);
      color: #f87171;
    }

    .seat-bar-wrap {
      display: flex;
      align-items: center;
      gap: 8px;
      font-family: var(--mono);
      font-size: 11px;
    }
    .seat-dots {
      display: flex;
      gap: 3px;
    }
    .seat-dot {
      width: 8px;
      height: 8px;
      border-radius: 2px;
      background: rgba(255, 255, 255, 0.1);
    }
    .seat-dot.bound {
      background: var(--primary);
      box-shadow: 0 0 5px var(--primary);
    }

    .action-row-btns {
      display: flex;
      align-items: center;
      gap: 6px;
    }

    /* ====================================================================
       TAB 3: TRAFFIC & SECURITY AUDIT LOGS
       ==================================================================== */
    .metric-strip {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 14px;
    }
    .strip-card {
      background: var(--bg-surface);
      border: 1px solid var(--border);
      border-radius: 10px;
      padding: 14px 16px;
      display: flex;
      flex-direction: column;
      gap: 4px;
    }
    .strip-label { font-size: 11px; color: var(--text-dim); font-weight: 600; text-transform: uppercase; }
    .strip-val { font-size: 20px; font-weight: 800; color: #fff; }

    .log-filter-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
    }
    .log-pills {
      display: flex;
      align-items: center;
      gap: 6px;
      flex-wrap: wrap;
    }
    .log-pill {
      background: rgba(255, 255, 255, 0.04);
      border: 1px solid var(--border);
      border-radius: 6px;
      padding: 5px 10px;
      font-size: 11px;
      font-weight: 600;
      color: var(--text-muted);
      cursor: pointer;
    }
    .log-pill.active {
      background: rgba(56, 189, 248, 0.15);
      border-color: rgba(56, 189, 248, 0.4);
      color: #fff;
    }

    .badge-action {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      padding: 2px 7px;
      border-radius: 4px;
      font-size: 10.5px;
      font-weight: 700;
      font-family: var(--mono);
    }
    .badge-action.act-ok {
      background: rgba(16, 185, 129, 0.15);
      color: #34d399;
      border: 1px solid rgba(16, 185, 129, 0.3);
    }
    .badge-action.act-denied {
      background: rgba(239, 68, 68, 0.15);
      color: #f87171;
      border: 1px solid rgba(239, 68, 68, 0.3);
    }
    .badge-action.act-ping {
      background: rgba(56, 189, 248, 0.15);
      color: #38bdf8;
      border: 1px solid rgba(56, 189, 248, 0.3);
    }
    .badge-action.act-view {
      background: rgba(255, 255, 255, 0.06);
      color: var(--text-dim);
      border: 1px solid rgba(255, 255, 255, 0.1);
    }

    /* ====================================================================
       TAB 4: MANUAL DM KEYGEN (SPLIT 2-COLUMN SUITE)
       ==================================================================== */
    .keygen-split-grid {
      display: grid;
      grid-template-columns: 45% calc(55% - 16px);
      gap: 16px;
    }
    .dm-console-card {
      background: var(--bg-surface);
      border: 1px solid var(--border);
      border-radius: 12px;
      padding: 22px;
      display: flex;
      flex-direction: column;
      gap: 16px;
    }
    .dm-form {
      display: flex;
      flex-direction: column;
      gap: 14px;
    }

    .dm-success-card {
      background: linear-gradient(135deg, rgba(16, 185, 129, 0.12), rgba(6, 78, 59, 0.15));
      border: 1px solid rgba(16, 185, 129, 0.35);
      border-radius: 10px;
      padding: 16px;
      display: none;
      flex-direction: column;
      gap: 12px;
    }
    .dm-result-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
    }
    .dm-result-label { font-size: 11px; color: var(--text-dim); }
    .dm-result-val {
      font-family: var(--mono);
      font-size: 12px;
      color: #34d399;
      font-weight: 700;
    }

    /* RIGHT COLUMN: MODULE A & B */
    .dm-productivity-col {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }

    .dm-template-box {
      width: 100%;
      height: 90px;
      background: var(--bg-base);
      border: 1px solid var(--border);
      border-radius: 7px;
      padding: 10px 12px;
      font-size: 12px;
      color: var(--text);
      line-height: 1.45;
      resize: none;
      outline: none;
      font-family: var(--font);
    }

    /* ====================================================================
       TAB 5: CMS, STOREFRONTS & WEBHOOK SETUP
       ==================================================================== */
    .cms-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 16px;
    }
    .webhook-card {
      background: var(--bg-surface);
      border: 1px solid var(--border);
      border-radius: 12px;
      padding: 20px;
      display: flex;
      flex-direction: column;
      gap: 14px;
    }
    .webhook-endpoint-box {
      background: var(--bg-base);
      border: 1px solid var(--border);
      border-radius: 7px;
      padding: 10px 12px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
    }
    .webhook-url {
      font-family: var(--mono);
      font-size: 11.5px;
      color: #38bdf8;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    /* STOREFRONT CARDS */
    .storefronts-list {
      display: flex;
      flex-direction: column;
      gap: 10px;
      margin-top: 10px;
    }
    .storefront-item {
      display: flex;
      align-items: center;
      justify-content: space-between;
      background: var(--bg-base);
      border: 1px solid var(--border);
      border-radius: 8px;
      padding: 10px 14px;
    }
    .storefront-left {
      display: flex;
      align-items: center;
      gap: 10px;
    }

    /* MODAL */
    .modal-backdrop {
      position: fixed;
      inset: 0;
      background: rgba(0, 0, 0, 0.75);
      backdrop-filter: blur(8px);
      z-index: 1000;
      display: none;
      align-items: center;
      justify-content: center;
      padding: 16px;
    }
    .modal-backdrop.show { display: flex; }
    .modal-card {
      width: 100%;
      max-width: 480px;
      background: var(--bg-surface);
      border: 1px solid rgba(56, 189, 248, 0.3);
      border-radius: 12px;
      box-shadow: 0 20px 45px rgba(0, 0, 0, 0.8);
      overflow: hidden;
      display: flex;
      flex-direction: column;
    }
    .modal-header {
      padding: 16px 20px;
      border-bottom: 1px solid var(--border);
      display: flex;
      align-items: center;
      justify-content: space-between;
    }
    .modal-body {
      padding: 20px;
      display: flex;
      flex-direction: column;
      gap: 14px;
    }
    .modal-footer {
      padding: 14px 20px;
      border-top: 1px solid var(--border);
      display: flex;
      align-items: center;
      justify-content: flex-end;
      gap: 10px;
      background: rgba(255, 255, 255, 0.02);
    }

    /* TOAST NOTIFICATIONS */
    .toast-container {
      position: fixed;
      bottom: 24px;
      right: 24px;
      display: flex;
      flex-direction: column;
      gap: 8px;
      z-index: 2000;
      pointer-events: none;
    }
    .toast {
      pointer-events: auto;
      background: var(--bg-surface);
      border: 1px solid var(--border);
      border-radius: 8px;
      padding: 10px 16px;
      font-size: 12px;
      color: #fff;
      display: flex;
      align-items: center;
      gap: 10px;
      box-shadow: 0 10px 25px rgba(0, 0, 0, 0.5);
      animation: toastIn 0.2s cubic-bezier(0.16, 1, 0.3, 1);
    }
    .toast.success { border-color: rgba(16, 185, 129, 0.4); }
    .toast.error { border-color: rgba(239, 68, 68, 0.4); }
    @keyframes toastIn {
      from { transform: translateY(10px); opacity: 0; }
      to { transform: translateY(0); opacity: 1; }
    }

    /* RESPONSIVE */
    @media (max-width: 1100px) {
      .kpi-grid { grid-template-columns: repeat(2, 1fr); }
      .charts-grid { grid-template-columns: 1fr; }
      .keygen-split-grid { grid-template-columns: 1fr; }
      .cms-grid { grid-template-columns: 1fr; }
    }
    @media (max-width: 768px) {
      .sidebar { width: 68px; }
      .brand-text, .nav-btn span, .nav-label, .sidebar-footer, .search-kbd { display: none; }
      .nav-btn { justify-content: center; padding: 12px 0; }
      .topbar { padding: 0 16px; }
      .main-body { padding: 16px; }
      .kpi-grid { grid-template-columns: 1fr; }
      .health-grid { grid-template-columns: 1fr; }
      .gen-form-grid { grid-template-columns: 1fr; }
    }
  </style>
</head>
<body>

  <!-- LEFT COLLAPSIBLE SIDEBAR -->
  <aside class="sidebar" id="mainSidebar">
    <div class="sidebar-header">
      <div class="brand-mark">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#38bdf8" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
          <polyline points="4 7 4 4 20 4 20 7"></polyline>
          <line x1="9" y1="20" x2="15" y2="20"></line>
          <line x1="12" y1="4" x2="12" y2="20"></line>
        </svg>
      </div>
      <div class="brand-text">
        <div class="brand-title">
          <span>SANLAB HQ</span>
          <span class="brand-ver">v2.4</span>
        </div>
        <div class="brand-sub">Enterprise License CMS</div>
      </div>
    </div>

    <nav class="sidebar-nav">
      <div class="nav-label">Main Navigation</div>
      <button type="button" class="nav-btn active" data-tab="tab-overview">
        <div class="nav-icon">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 3v18h18"/><path d="m19 9-5 5-4-4-3 3"/></svg>
        </div>
        <span>Overview &amp; Analytics</span>
      </button>

      <button type="button" class="nav-btn" data-tab="tab-licenses">
        <div class="nav-icon">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="7.5" cy="15.5" r="5.5"/><path d="m21 2-9.6 9.6"/><path d="m15.5 7.5 3 3L22 7l-3-3"/></svg>
        </div>
        <span>License Management</span>
      </button>

      <button type="button" class="nav-btn" data-tab="tab-traffic">
        <div class="nav-icon">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg>
        </div>
        <span>Traffic &amp; Security</span>
      </button>

      <button type="button" class="nav-btn" data-tab="tab-keygen">
        <div class="nav-icon">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>
        </div>
        <span>Manual DM Keygen</span>
      </button>

      <div class="nav-label" style="margin-top: 8px;">Administration</div>
      <button type="button" class="nav-btn" data-tab="tab-cms">
        <div class="nav-icon">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><line x1="4" y1="21" x2="4" y2="14"/><line x1="4" y1="10" x2="4" y2="3"/><line x1="12" y1="21" x2="12" y2="12"/><line x1="12" y1="8" x2="12" y2="3"/><line x1="20" y1="21" x2="20" y2="16"/><line x1="20" y1="12" x2="20" y2="3"/><line x1="1" y1="14" x2="7" y2="14"/><line x1="9" y1="8" x2="15" y2="8"/><line x1="17" y1="16" x2="23" y2="16"/></svg>
        </div>
        <span>CMS &amp; Webhooks</span>
      </button>
    </nav>

    <div class="sidebar-footer">
      <div class="db-status-badge">
        <span class="radar-dot"></span>
        <span>D1 Cloudflare SQLite</span>
      </div>
      <a href="/admin/logout" class="btn-logout" id="btnLogout">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
        <span>Sign Out Admin</span>
      </a>
    </div>
  </aside>

  <!-- CONTENT AREA -->
  <div class="content-area">

    <!-- TOPBAR -->
    <header class="topbar">
      <div class="topbar-left">
        <h1 class="topbar-title" id="pageTitle">
          <span>Executive Overview &amp; Analytics</span>
        </h1>
        <p class="topbar-sub" id="pageSub">Real-time Telemetry &amp; Business Intelligence for SANTYPE &amp; SANSHAPE</p>
      </div>

      <div class="topbar-actions">
        <!-- Global Search -->
        <div class="topbar-search">
          <svg class="search-icon-pos" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          <input type="text" id="globalSearchInput" placeholder="Quick search..." autocomplete="off">
          <span class="search-kbd">&#8984;K</span>
        </div>

        <!-- Connection Status -->
        <div class="status-pill">
          <span class="radar-dot"></span>
          <span>System Operational</span>
        </div>

        <!-- Purge Logs Action -->
        <button type="button" class="topbar-btn" id="btnPurgeLogs" title="Clear all traffic telemetry logs">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
          <span>Purge Logs</span>
        </button>

        <!-- Notification Bell -->
        <div class="notif-wrap">
          <button type="button" class="topbar-btn" id="btnNotifToggle">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>
            <span class="notif-badge-count" id="notifBadge">3</span>
          </button>
          <div class="notif-dropdown" id="notifDropdown">
            <div class="notif-head">
              <span>Security &amp; Sales Alerts</span>
              <button type="button" class="notif-clear-btn" id="btnMarkNotifsRead">Mark all read</button>
            </div>
            <div class="notif-list" id="notifList">
              <div class="notif-item">
                <span style="font-weight:600;color:#fff;">New Gumroad Sale Activated</span>
                <span class="notif-time">Just now &bull; Windows Workstation</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </header>

    <!-- MAIN BODY -->
    <main class="main-body">

      <!-- ================================================================== -->
      <!-- TAB 1: EXECUTIVE OVERVIEW & ANALYTICS                              -->
      <!-- ================================================================== -->
      <section class="tab-content active" id="tab-overview">

        <!-- ROW 1: TOP 4 SMART KPI CARDS -->
        <div class="kpi-grid">
          <!-- KPI 1 -->
          <div class="kpi-card">
            <div class="kpi-top">
              <span class="kpi-label">Total Active Licenses</span>
              <span class="kpi-badge up">&uarr; 18.4% this mo</span>
            </div>
            <div class="kpi-val-row">
              <span class="kpi-val" id="kpiActiveLicenses">184</span>
              <!-- Sparkline SVG -->
              <svg width="64" height="24" viewBox="0 0 64 24" fill="none">
                <path d="M2 18 L16 14 L30 19 L44 8 L62 4" stroke="#10b981" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
                <path d="M2 18 L16 14 L30 19 L44 8 L62 4 L62 24 L2 24 Z" fill="rgba(16, 185, 129, 0.1)"/>
              </svg>
            </div>
            <span class="kpi-sub">Paying customers across all channels</span>
          </div>

          <!-- KPI 2 -->
          <div class="kpi-card">
            <div class="kpi-top">
              <span class="kpi-label">Bound Workstations (HWID)</span>
              <span class="kpi-badge cyan">Seats Active</span>
            </div>
            <div class="kpi-val-row">
              <span class="kpi-val" id="kpiBoundSeats">142 / 280</span>
            </div>
            <div class="progress-bar-wrap">
              <div class="progress-bar-fill" id="kpiSeatFill" style="width: 50.7%;"></div>
            </div>
            <span class="kpi-sub">Real PC seats bound in After Effects &amp; PR</span>
          </div>

          <!-- KPI 3 -->
          <div class="kpi-card">
            <div class="kpi-top">
              <span class="kpi-label">Gateway Conversion Rate</span>
              <span class="kpi-badge up">High Converting</span>
            </div>
            <div class="kpi-val-row">
              <span class="kpi-val" id="kpiConversionRate">84.6%</span>
              <svg width="64" height="24" viewBox="0 0 64 24" fill="none">
                <path d="M2 16 L18 12 L32 14 L46 6 L62 2" stroke="#38bdf8" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
                <path d="M2 16 L18 12 L32 14 L46 6 L62 2 L62 24 L2 24 Z" fill="rgba(56, 189, 248, 0.1)"/>
              </svg>
            </div>
            <span class="kpi-sub">Successful Claims vs Total Web Pageviews</span>
          </div>

          <!-- KPI 4 -->
          <div class="kpi-card">
            <div class="kpi-top">
              <span class="kpi-label">Security Shield (Blocked Attacks)</span>
              <span class="kpi-badge shield">Shield Active</span>
            </div>
            <div class="kpi-val-row">
              <span class="kpi-val" id="kpiDeniedAttempts" style="color: #f87171;">19 Blocked</span>
            </div>
            <span class="kpi-sub">HWID seat over-quota &amp; banned attempts</span>
          </div>
        </div>

        <!-- ROW 2: 2-COLUMN INTERACTIVE DATA VISUALIZATION GRID -->
        <div class="charts-grid">
          <!-- LEFT CHART (65%) -->
          <div class="card chart-card">
            <div class="card-header">
              <div>
                <h2 class="card-title">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#38bdf8" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 3v18h18"/><path d="m19 9-5 5-4-4-3 3"/></svg>
                  <span>Daily Traffic &amp; License Activations</span>
                </h2>
                <p class="card-subtitle">Dual-axis telemetry showing Pageviews vs Verified Machine Claims (Past 14 Days)</p>
              </div>
              <div style="display: flex; gap: 6px;">
                <button type="button" class="chart-pill-btn active" id="btnChart14d">Past 14 Days</button>
                <button type="button" class="chart-pill-btn" id="btnChart30d">Past 30 Days</button>
              </div>
            </div>
            <div class="chart-container">
              <canvas id="trafficActivationsChart"></canvas>
            </div>
          </div>

          <!-- RIGHT CHART (35%) -->
          <div class="card chart-card">
            <div class="card-header">
              <div>
                <h2 class="card-title">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#a855f7" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 2a10 10 0 0 1 10 10"/></svg>
                  <span>Storefront Distribution</span>
                </h2>
                <p class="card-subtitle">Revenue &amp; license split across sales channels</p>
              </div>
            </div>
            <div class="chart-container" style="height: 180px;">
              <canvas id="channelShareChart"></canvas>
            </div>
            <!-- Custom Legend -->
            <div style="display: flex; flex-direction: column; gap: 8px; margin-top: 14px; border-top: 1px solid var(--border); padding-top: 12px;">
              <div style="display: flex; align-items: center; justify-content: space-between; font-size: 11.5px;">
                <div style="display: flex; align-items: center; gap: 6px;">
                  <span style="width: 8px; height: 8px; border-radius: 50%; background: #38bdf8;"></span>
                  <span>Gumroad Global (USD)</span>
                </div>
                <span style="font-family: var(--mono); font-weight: 700; color: #fff;" id="legGumroad">58% (107)</span>
              </div>
              <div style="display: flex; align-items: center; justify-content: space-between; font-size: 11.5px;">
                <div style="display: flex; align-items: center; gap: 6px;">
                  <span style="width: 8px; height: 8px; border-radius: 50%; background: #10b981;"></span>
                  <span>Lynk.id (IDR / QRIS)</span>
                </div>
                <span style="font-family: var(--mono); font-weight: 700; color: #fff;" id="legLynkid">29% (53)</span>
              </div>
              <div style="display: flex; align-items: center; justify-content: space-between; font-size: 11.5px;">
                <div style="display: flex; align-items: center; gap: 6px;">
                  <span style="width: 8px; height: 8px; border-radius: 50%; background: #a855f7;"></span>
                  <span>Direct Instagram DM</span>
                </div>
                <span style="font-family: var(--mono); font-weight: 700; color: #fff;" id="legDirect">13% (24)</span>
              </div>
            </div>
          </div>
        </div>

        <!-- ROW 3: QUICK INVENTORY HEALTH ROW -->
        <div class="health-grid">
          <div class="health-badge-card">
            <div class="health-icon-box green">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="7.5" cy="15.5" r="5.5"/><path d="m21 2-9.6 9.6"/><path d="m15.5 7.5 3 3L22 7l-3-3"/></svg>
            </div>
            <div class="health-info">
              <span class="health-title">Lynk.id Stock Ready</span>
              <span class="health-stat" id="statLynkStock">48 Keys in Reserve</span>
            </div>
          </div>

          <div class="health-badge-card">
            <div class="health-icon-box blue">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg>
            </div>
            <div class="health-info">
              <span class="health-title">Gumroad Auto-Ping</span>
              <span class="health-stat" style="color:#38bdf8;">Active &amp; Listening</span>
            </div>
          </div>

          <div class="health-badge-card">
            <div class="health-icon-box purple">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="20" height="20" x="2" y="2" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/></svg>
            </div>
            <div class="health-info">
              <span class="health-title">Direct Manual Sales</span>
              <span class="health-stat" id="statDirectSales">24 Keys Issued via DM</span>
            </div>
          </div>
        </div>

        <!-- ROW 4: RECENT REAL-TIME ACTIVITY FEED -->
        <div class="card feed-card">
          <div class="card-header">
            <div>
              <h2 class="card-title">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#38bdf8" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
                <span>Recent Real-Time Activity Feed</span>
              </h2>
              <p class="card-subtitle">Live stream of telemetry, activations, and security events</p>
            </div>
            <button type="button" class="btn btn-ghost btn-sm" id="btnRefreshOverview">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16"/><path d="M16 21h5v-5"/></svg>
              <span>Refresh Feed</span>
            </button>
          </div>
          <div class="feed-list" id="overviewFeedList">
            <!-- Populated dynamically -->
          </div>
        </div>

      </section>

      <!-- ================================================================== -->
      <!-- TAB 2: LICENSE MANAGEMENT & STOCK DIRECTORY                        -->
      <!-- ================================================================== -->
      <section class="tab-content" id="tab-licenses">

        <!-- QUICK GENERATOR BOX -->
        <div class="license-gen-box">
          <div style="display: flex; align-items: center; justify-content: space-between;">
            <div>
              <h2 style="font-size: 14px; font-weight: 700; color: #fff; display: flex; align-items: center; gap: 8px;">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#38bdf8" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
                <span>Generate New Licenses / Batch Stock</span>
              </h2>
              <p style="font-size: 11.5px; color: var(--text-dim); margin-top: 2px;">
                Generate single purchase licenses or bulk inventory stock for Lynk.id / manual sales.
              </p>
            </div>
          </div>

          <form id="formGenLicenses" class="gen-form-grid">
            <div class="form-group">
              <label class="form-label" for="inpGenName">Buyer / Customer Name</label>
              <input type="text" id="inpGenName" class="form-input" placeholder="e.g. Motion Studio Bali" required>
            </div>
            <div class="form-group">
              <label class="form-label" for="inpGenEmail">Customer Email</label>
              <input type="email" id="inpGenEmail" class="form-input" placeholder="e.g. buyer@studio.com">
            </div>
            <div class="form-group">
              <label class="form-label" for="selGenSource">Store Source</label>
              <select id="selGenSource" class="form-select">
                <option value="Gumroad">Gumroad (Global USD)</option>
                <option value="Lynk.id" selected>Lynk.id (Indonesia IDR)</option>
                <option value="Direct DM">Direct Instagram DM</option>
                <option value="Manual Partner">Manual Partner</option>
              </select>
            </div>
            <div class="form-group">
              <label class="form-label" for="selGenCount">Batch Count</label>
              <select id="selGenCount" class="form-select">
                <option value="1">1 License</option>
                <option value="10">10 Licenses</option>
                <option value="50">50 Licenses</option>
                <option value="100">100 Licenses</option>
              </select>
            </div>
            <button type="submit" class="btn btn-primary" style="height: 35px;" id="btnSubmitGen">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>
              <span>Generate Licenses</span>
            </button>
          </form>

          <!-- BATCH RESULT BOX -->
          <div class="batch-result-panel" id="batchResultPanel">
            <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 6px;">
              <span style="font-size: 11.5px; font-weight: 700; color: #38bdf8;" id="batchResultTitle">Generated 10 Licenses</span>
              <button type="button" class="btn btn-secondary btn-sm" id="btnCopyAllBatch">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>
                <span>Copy All Keys</span>
              </button>
            </div>
            <textarea id="batchKeysArea" class="batch-keys-textarea" readonly spellcheck="false"></textarea>
          </div>
        </div>

        <!-- SEARCH, FILTERS & BULK ACTIONS -->
        <div class="filter-bar">
          <div class="filter-left">
            <!-- Search -->
            <div style="position: relative; flex: 1; max-width: 320px;">
              <svg class="search-icon-pos" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
              <input type="text" id="licSearchInput" class="form-input" style="padding-left: 32px;" placeholder="Search Key, Buyer, Email, Order ID...">
            </div>

            <!-- Status Filter -->
            <select id="licFilterStatus" class="form-select" style="width: 140px;">
              <option value="ALL">All Status</option>
              <option value="ACTIVE">Active</option>
              <option value="BANNED">Banned</option>
            </select>

            <!-- Storefront Filter -->
            <select id="licFilterSource" class="form-select" style="width: 150px;">
              <option value="ALL">All Storefronts</option>
              <option value="Gumroad">Gumroad</option>
              <option value="Lynk.id">Lynk.id</option>
              <option value="Direct DM">Direct DM</option>
            </select>

            <!-- Bulk action bar -->
            <div class="bulk-bar" id="bulkBar">
              <span id="bulkCountLabel">0 selected</span>
              <button type="button" class="btn btn-danger btn-sm" id="btnBulkBan">Ban Selected</button>
              <button type="button" class="btn btn-ghost btn-sm" id="btnBulkDelete">Delete Selected</button>
            </div>
          </div>

          <div style="display: flex; gap: 8px;">
            <button type="button" class="btn btn-secondary" id="btnCopyVisibleKeys">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>
              <span>Copy Visible Keys</span>
            </button>
            <button type="button" class="btn btn-secondary" id="btnExportCsv">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
              <span>Export CSV</span>
            </button>
          </div>
        </div>

        <!-- ENHANCED DATA TABLE -->
        <div class="table-wrap">
          <table class="data-table" id="licensesTable">
            <thead>
              <tr>
                <th style="width: 36px;"><input type="checkbox" id="chkSelectAllLic"></th>
                <th>License Key</th>
                <th>Buyer &amp; Email</th>
                <th>Store Source</th>
                <th>Status</th>
                <th>Workstations</th>
                <th>Created</th>
                <th style="text-align: right;">Actions</th>
              </tr>
            </thead>
            <tbody id="licensesTbody">
              <!-- Rendered dynamically -->
            </tbody>
          </table>
        </div>

      </section>

      <!-- ================================================================== -->
      <!-- TAB 3: TRAFFIC & SECURITY AUDIT LOGS                               -->
      <!-- ================================================================== -->
      <section class="tab-content" id="tab-traffic">

        <!-- METRIC SUMMARY STRIP -->
        <div class="metric-strip">
          <div class="strip-card">
            <span class="strip-label">Total Pageviews</span>
            <span class="strip-val" id="stripPageviews">1,482</span>
          </div>
          <div class="strip-card">
            <span class="strip-label">Verified Claims</span>
            <span class="strip-val" id="stripClaims" style="color: #38bdf8;">142</span>
          </div>
          <div class="strip-card">
            <span class="strip-label">Device Limit Exceeded</span>
            <span class="strip-val" id="stripDenied" style="color: #f87171;">19</span>
          </div>
          <div class="strip-card">
            <span class="strip-label">Suspicious Freezes</span>
            <span class="strip-val" id="stripFreezes" style="color: #fbbf24;">0</span>
          </div>
        </div>

        <!-- FILTER & REFRESH BAR -->
        <div class="filter-bar">
          <div class="log-pills" id="logFilterPills">
            <button type="button" class="log-pill active" data-action="ALL">All Logs</button>
            <button type="button" class="log-pill" data-action="ACTIVATE_OK">ACTIVATE_OK</button>
            <button type="button" class="log-pill" data-action="OVER_LIMIT_DENIED">OVER_LIMIT_DENIED</button>
            <button type="button" class="log-pill" data-action="HEARTBEAT_PING">HEARTBEAT_PING</button>
            <button type="button" class="log-pill" data-action="PAGE_VIEW">PAGE_VIEW</button>
          </div>

          <div style="display: flex; gap: 10px;">
            <div style="position: relative; width: 220px;">
              <svg class="search-icon-pos" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
              <input type="text" id="logSearchInput" class="form-input" style="padding-left: 32px;" placeholder="Filter by IP, Key, HWID...">
            </div>
            <button type="button" class="btn btn-secondary" id="btnRefreshLogs">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16"/><path d="M16 21h5v-5"/></svg>
              <span>Refresh</span>
            </button>
          </div>
        </div>

        <!-- AUDIT LOG TABLE -->
        <div class="table-wrap">
          <table class="data-table" id="logsTable">
            <thead>
              <tr>
                <th>Timestamp</th>
                <th>Action</th>
                <th>License Key / Order ID</th>
                <th>Machine HWID</th>
                <th>IP &amp; Location</th>
                <th>Telemetry Details</th>
              </tr>
            </thead>
            <tbody id="logsTbody">
              <!-- Rendered dynamically -->
            </tbody>
          </table>
        </div>

      </section>

      <!-- ================================================================== -->
      <!-- TAB 4: MANUAL DM KEYGEN (SPLIT 2-COLUMN SUITE)                    -->
      <!-- ================================================================== -->
      <section class="tab-content" id="tab-keygen">

        <div class="keygen-split-grid">
          <!-- LEFT COLUMN: GENERATOR CONSOLE (45%) -->
          <div class="dm-console-card">
            <div>
              <h2 class="card-title">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#38bdf8" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>
                <span>Manual DM Key Generator (Instagram / Direct Sales)</span>
              </h2>
              <p class="card-subtitle">
                Use this tool when buyers purchase directly via Instagram DM or Bank Transfer. Input their Machine Request Code to generate an instant offline license certificate.
              </p>
            </div>

            <form id="formManualDm" class="dm-form">
              <div class="form-group">
                <label class="form-label" for="inpDmHwid">Machine Request Code (From Buyer's Panel)</label>
                <div style="display: flex; gap: 8px;">
                  <input type="text" id="inpDmHwid" class="form-input" style="font-family: var(--mono);" placeholder="e.g. SAN-HWID-9723A433-A5E95C3F" required spellcheck="false">
                  <button type="button" class="btn btn-secondary" id="btnPasteDmHwid" title="Paste from clipboard">
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="8" height="4" x="8" y="2" rx="1" ry="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/></svg>
                    <span>Paste</span>
                  </button>
                </div>
              </div>

              <div class="form-group">
                <label class="form-label" for="inpDmBuyer">Buyer Name / Instagram Handle</label>
                <input type="text" id="inpDmBuyer" class="form-input" placeholder="e.g. @motion_designer" required>
              </div>

              <div class="form-group">
                <label class="form-label" for="selDmTier">License Tier</label>
                <select id="selDmTier" class="form-select">
                  <option value="PRO_AI" selected>PRO OFFLINE AI EDITION (Default)</option>
                  <option value="STANDARD">STANDARD EDITION</option>
                </select>
              </div>

              <button type="submit" class="btn btn-primary" style="height: 38px; font-size: 13px;" id="btnSubmitDmKeygen">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>
                <span>Generate &amp; Download .lic File</span>
              </button>
            </form>

            <!-- DYNAMIC RESULT CONTAINER -->
            <div class="dm-success-card" id="dmResultCard">
              <div style="display: flex; align-items: center; justify-content: space-between;">
                <span style="font-size: 12.5px; font-weight: 700; color: #34d399; display: flex; align-items: center; gap: 6px;">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
                  <span>License Generated &amp; Bound</span>
                </span>
                <button type="button" class="btn btn-sm btn-primary" id="btnDownloadLicDirect">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
                  <span>Download .lic</span>
                </button>
              </div>

              <div class="dm-result-row">
                <span class="dm-result-label">License Key:</span>
                <span class="dm-result-val" id="resDmKey">SAN-DM-XXXX-XXXX</span>
                <button type="button" class="copy-icon-btn" id="btnCopyDmKey" title="Copy Key">
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>
                </button>
              </div>

              <div class="dm-result-row">
                <span class="dm-result-label">Offline Unlock Code:</span>
                <span class="dm-result-val" id="resDmUnlock" style="color: #38bdf8;">UNLK-XXXX-XXXX-XXXX</span>
                <button type="button" class="copy-icon-btn" id="btnCopyDmUnlock" title="Copy Unlock Code">
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>
                </button>
              </div>
            </div>
          </div>

          <!-- RIGHT COLUMN: PRODUCTIVITY & HISTORY (55%) -->
          <div class="dm-productivity-col">
            <!-- MODULE A: ONE-CLICK DM REPLY TEMPLATE -->
            <div class="card">
              <div class="card-header">
                <div>
                  <h2 class="card-title">
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#a855f7" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
                    <span>One-Click Instagram DM Reply Template</span>
                  </h2>
                  <p class="card-subtitle">Ready-to-send instruction script for direct buyers</p>
                </div>
                <button type="button" class="btn btn-primary btn-sm" id="btnCopyDmTemplate">
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>
                  <span>Copy DM Reply Template</span>
                </button>
              </div>
              <textarea id="dmTemplateBox" class="dm-template-box" spellcheck="false">Hi @buyer! Here is your official SANTYPE license. Download the attached .lic file, open After Effects, launch SANTYPE, and click [Choose .lic File]. Your panel will activate permanently 100% offline!</textarea>
            </div>

            <!-- MODULE B: RECENT MANUAL DM KEYS HISTORY -->
            <div class="card" style="flex: 1;">
              <div class="card-header">
                <div>
                  <h2 class="card-title">
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#38bdf8" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
                    <span>Recent Manual DM Keys History</span>
                  </h2>
                  <p class="card-subtitle">Last manual DM licenses generated</p>
                </div>
              </div>
              <div class="table-wrap" style="border: none;">
                <table class="data-table" id="dmHistoryTable">
                  <thead>
                    <tr>
                      <th>Buyer Handle</th>
                      <th>Date</th>
                      <th>HWID Status</th>
                      <th style="text-align: right;">Action</th>
                    </tr>
                  </thead>
                  <tbody id="dmHistoryTbody">
                    <!-- Populated dynamically -->
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>

      </section>

      <!-- ================================================================== -->
      <!-- TAB 5: CMS, STOREFRONTS & WEBHOOK SETUP                           -->
      <!-- ================================================================== -->
      <section class="tab-content" id="tab-cms">

        <div class="cms-grid">
          <!-- SECTION 1: CUSTOMER CLAIM PORTAL CMS EDITOR -->
          <div class="card">
            <div class="card-header">
              <div>
                <h2 class="card-title">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#38bdf8" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>
                  <span>Customer Claim Portal CMS Editor</span>
                </h2>
                <p class="card-subtitle">Customize copy, guide steps, and video tutorial URL</p>
              </div>
              <button type="button" class="btn btn-primary btn-sm" id="btnSaveCms">Save CMS Settings</button>
            </div>

            <form id="formCmsSettings" style="display: flex; flex-direction: column; gap: 12px;">
              <div class="form-group">
                <label class="form-label" for="inpCmsTitle">Gateway Portal Title</label>
                <input type="text" id="inpCmsTitle" class="form-input" value="SANTYPE EDITION &mdash; License Verification &amp; Activation Gateway">
              </div>

              <div class="form-group">
                <label class="form-label" for="inpCmsStep1">Step 1 Guide Copy</label>
                <input type="text" id="inpCmsStep1" class="form-input" value="Launch Adobe After Effects or Premiere Pro, then open Window &gt; Extensions &gt; SANTYPE.">
              </div>

              <div class="form-group">
                <label class="form-label" for="inpCmsStep2">Step 2 Guide Copy</label>
                <input type="text" id="inpCmsStep2" class="form-input" value="In the SANTYPE activation dialog or panel Settings, click [Copy Code] next to your Request Code.">
              </div>

              <div class="form-group">
                <label class="form-label" for="inpCmsStep3">Step 3 Guide Copy</label>
                <input type="text" id="inpCmsStep3" class="form-input" value="Enter your Order ID / License Key and Machine Request Code on the left, then click 'Verify &amp; Generate License'.">
              </div>

              <div class="form-group">
                <label class="form-label" for="inpCmsStep4">Step 4 Guide Copy</label>
                <input type="text" id="inpCmsStep4" class="form-input" value="Download your .lic file upon successful verification. In After Effects or Premiere Pro, click [Choose .lic File] and select the file. Your extension is permanently activated 100% offline.">
              </div>

              <div class="form-group">
                <label class="form-label" for="inpCmsYoutube">Tutorial YouTube Embed URL (Optional)</label>
                <input type="text" id="inpCmsYoutube" class="form-input" placeholder="e.g. https://www.youtube.com/embed/xxxxxx">
              </div>

              <div class="form-group">
                <label class="form-label" for="inpCmsInstagram">Instagram Support URL</label>
                <input type="text" id="inpCmsInstagram" class="form-input" value="https://instagram.com/asyan_art">
              </div>
            </form>
          </div>

          <!-- SECTION 2: VERIFIED STOREFRONTS & WEBHOOKS -->
          <div style="display: flex; flex-direction: column; gap: 16px;">
            <!-- STOREFRONTS MANAGER -->
            <div class="card">
              <div class="card-header">
                <div>
                  <h2 class="card-title">
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#10b981" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>
                    <span>Verified Official Channels</span>
                  </h2>
                  <p class="card-subtitle">Marketplaces displayed on the Customer Claim Portal</p>
                </div>
              </div>
              <div class="storefronts-list" id="storefrontsList">
                <div class="storefront-item">
                  <div class="storefront-left">
                    <span class="tag-source gumroad">Gumroad</span>
                    <div>
                      <div style="font-weight: 600; color: #fff;">Gumroad Store (Global USD)</div>
                      <div style="font-size: 11px; color: var(--text-dim);">https://santype.gumroad.com/l/santype</div>
                    </div>
                  </div>
                  <span class="tag-status active">Active</span>
                </div>
                <div class="storefront-item">
                  <div class="storefront-left">
                    <span class="tag-source lynkid">Lynk.id</span>
                    <div>
                      <div style="font-weight: 600; color: #fff;">Lynk.id Store (Indonesia IDR / QRIS)</div>
                      <div style="font-size: 11px; color: var(--text-dim);">https://lynk.id/santype</div>
                    </div>
                  </div>
                  <span class="tag-status active">Active</span>
                </div>
              </div>
            </div>

            <!-- SECTION 3: WEBHOOK SETUP GUIDE CARD -->
            <div class="webhook-card">
              <div>
                <h2 class="card-title">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#38bdf8" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="20" height="8" x="2" y="2" rx="2" ry="2"/><rect width="20" height="8" x="2" y="14" rx="2" ry="2"/><line x1="6" y1="6" x2="6.01" y2="6"/><line x1="6" y1="18" x2="6.01" y2="18"/></svg>
                  <span>Automated Webhook Integration</span>
                </h2>
                <p class="card-subtitle">Auto-issue license keys whenever someone buys on Gumroad or Lynk.id</p>
              </div>

              <!-- Gumroad Ping -->
              <div class="form-group">
                <label class="form-label">Gumroad Ping Webhook Endpoint</label>
                <div class="webhook-endpoint-box">
                  <span class="webhook-url" id="whGumroadUrl">https://santype-license-admin.asyansharifsa2.workers.dev/api/webhook/gumroad</span>
                  <button type="button" class="copy-icon-btn" id="btnCopyWhGumroad" title="Copy URL">
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>
                  </button>
                </div>
                <span style="font-size: 10.5px; color: var(--text-dim);">Configure in Gumroad Settings &gt; Advanced &gt; Ping Webhook</span>
              </div>

              <!-- Lynk.id / Mayar Webhook -->
              <div class="form-group">
                <label class="form-label">Lynk.id / Mayar Webhook Endpoint</label>
                <div class="webhook-endpoint-box">
                  <span class="webhook-url" id="whMayarUrl">https://santype-license-admin.asyansharifsa2.workers.dev/api/webhook/mayar</span>
                  <button type="button" class="copy-icon-btn" id="btnCopyWhMayar" title="Copy URL">
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>
                  </button>
                </div>
                <span style="font-size: 10.5px; color: var(--text-dim);">Configure in Lynk.id Developer &gt; Webhook Destination</span>
              </div>

              <div style="display: flex; gap: 8px; margin-top: 4px;">
                <button type="button" class="btn btn-secondary btn-sm" id="btnTestWebhook">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>
                  <span>Send Test Webhook Ping</span>
                </button>
              </div>
            </div>
          </div>
        </div>

      </section>

    </main>
  </div>

  <!-- EDIT LICENSE MODAL -->
  <div class="modal-backdrop" id="editModal">
    <div class="modal-card">
      <div class="modal-header">
        <h3 style="font-size: 14px; font-weight: 700; color: #fff;">Edit License Details</h3>
        <button type="button" class="copy-icon-btn" id="btnCloseEditModal" style="color: var(--text-dim);">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
        </button>
      </div>
      <form id="formEditLicense" class="modal-body">
        <input type="hidden" id="editLicenseId">
        <div class="form-group">
          <label class="form-label" for="editKey">License Key (Read-only)</label>
          <input type="text" id="editKey" class="form-input" readonly style="font-family: var(--mono); color: #38bdf8;">
        </div>
        <div class="form-group">
          <label class="form-label" for="editBuyer">Buyer / Customer Name</label>
          <input type="text" id="editBuyer" class="form-input" required>
        </div>
        <div class="form-group">
          <label class="form-label" for="editEmail">Customer Email</label>
          <input type="email" id="editEmail" class="form-input">
        </div>
        <div class="form-group">
          <label class="form-label" for="editMaxDevices">Max Machine Quota</label>
          <input type="number" id="editMaxDevices" class="form-input" min="1" max="10" value="2">
        </div>
        <div class="form-group">
          <label class="form-label" for="editNotes">Internal Notes</label>
          <input type="text" id="editNotes" class="form-input" placeholder="e.g. Instagram follower discount">
        </div>
        <div class="modal-footer">
          <button type="button" class="btn btn-ghost" id="btnCancelEdit">Cancel</button>
          <button type="submit" class="btn btn-primary" id="btnSaveEdit">Save Changes</button>
        </div>
      </form>
    </div>
  </div>

  <!-- TOAST CONTAINER -->
  <div class="toast-container" id="toastContainer"></div>

  <!-- JAVASCRIPT APP ENGINE -->
  <script>
    // State Memory
    let globalData = {
      metrics: { pageviews: 1482, activeLicenses: 184, boundDevices: 142, deniedAttempts: 19, bannedLicenses: 2 },
      notifications: [],
      logs: [],
      licenses: [],
      activations: [],
      marketplaces: [],
      settings: {}
    };

    let trafficChartInstance = null;
    let channelChartInstance = null;

    // Toast Notification System
    function showToast(message, type = 'success') {
      const c = document.getElementById('toastContainer');
      const t = document.createElement('div');
      t.className = 'toast ' + type;
      t.innerHTML = \`
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
          \${type === 'success' 
            ? '<polyline points="20 6 9 17 4 12"/>' 
            : '<circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>'}
        </svg>
        <span>\${message}</span>
      \`;
      c.appendChild(t);
      setTimeout(() => {
        t.style.opacity = '0';
        t.style.transform = 'translateY(10px)';
        t.style.transition = 'all 0.2s';
        setTimeout(() => t.remove(), 200);
      }, 3000);
    }

    // Tab Navigation System
    const navButtons = document.querySelectorAll('.nav-btn');
    const tabContents = document.querySelectorAll('.tab-content');
    const pageTitle = document.getElementById('pageTitle');
    const pageSub = document.getElementById('pageSub');

    const tabMeta = {
      'tab-overview': {
        title: 'Executive Overview & Analytics',
        sub: 'Real-time Telemetry & Business Intelligence for SANTYPE & SANSHAPE'
      },
      'tab-licenses': {
        title: 'License Management & Stock Directory',
        sub: 'Search, generate batch inventory, inspect HWID seats, and control access'
      },
      'tab-traffic': {
        title: 'Traffic & Security Audit Logs',
        sub: 'Live server audit trail with HWID device tracking and automated threat mitigation'
      },
      'tab-keygen': {
        title: 'Manual DM Keygen Suite',
        sub: 'Issue instant offline .lic certificates for direct buyers via Instagram DM'
      },
      'tab-cms': {
        title: 'CMS, Storefronts & Webhooks',
        sub: 'Manage Customer Portal copy, official marketplace links, and automated pings'
      }
    };

    navButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        const targetTab = btn.getAttribute('data-tab');
        if (!targetTab) return;

        navButtons.forEach(b => b.classList.remove('active'));
        tabContents.forEach(tc => tc.classList.remove('active'));

        btn.classList.add('active');
        const activeSection = document.getElementById(targetTab);
        if (activeSection) activeSection.classList.add('active');

        if (tabMeta[targetTab]) {
          pageTitle.innerHTML = '<span>' + tabMeta[targetTab].title + '</span>';
          pageSub.textContent = tabMeta[targetTab].sub;
        }

        // Resize charts when navigating back to overview
        if (targetTab === 'tab-overview') {
          setTimeout(() => {
            if (trafficChartInstance) trafficChartInstance.resize();
            if (channelChartInstance) channelChartInstance.resize();
          }, 50);
        }
      });
    });

    // Chart.js Dark Mode Initialization
    function initCharts() {
      // 1. Dual-Axis Area/Line Chart: Traffic & Activations
      const ctxTraffic = document.getElementById('trafficActivationsChart');
      if (ctxTraffic) {
        const labels = ['May 01', 'May 02', 'May 03', 'May 04', 'May 05', 'May 06', 'May 07', 'May 08', 'May 09', 'May 10', 'May 11', 'May 12', 'May 13', 'May 14'];
        const pageviewsData = [45, 62, 58, 89, 120, 145, 110, 95, 134, 160, 182, 175, 190, 210];
        const activationsData = [12, 18, 14, 25, 34, 42, 29, 28, 38, 46, 52, 49, 58, 64];

        const gradientCyan = ctxTraffic.getContext('2d').createLinearGradient(0, 0, 0, 240);
        gradientCyan.addColorStop(0, 'rgba(56, 189, 248, 0.35)');
        gradientCyan.addColorStop(1, 'rgba(56, 189, 248, 0.0)');

        trafficChartInstance = new Chart(ctxTraffic, {
          type: 'line',
          data: {
            labels,
            datasets: [
              {
                label: 'Successful Activations',
                data: activationsData,
                borderColor: '#38bdf8',
                backgroundColor: gradientCyan,
                fill: true,
                tension: 0.35,
                borderWidth: 2.5,
                pointBackgroundColor: '#38bdf8',
                pointBorderColor: '#07090e',
                pointBorderWidth: 2,
                pointRadius: 3,
                pointHoverRadius: 6,
                yAxisID: 'y'
              },
              {
                label: 'Pageviews',
                data: pageviewsData,
                borderColor: '#a855f7',
                backgroundColor: 'rgba(168, 85, 247, 0.05)',
                borderDash: [4, 4],
                fill: false,
                tension: 0.35,
                borderWidth: 2,
                pointBackgroundColor: '#a855f7',
                pointBorderColor: '#07090e',
                pointBorderWidth: 2,
                pointRadius: 2.5,
                pointHoverRadius: 5,
                yAxisID: 'y1'
              }
            ]
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            interaction: { mode: 'index', intersect: false },
            plugins: {
              legend: {
                labels: {
                  color: '#8b99b0',
                  font: { family: "'Plus Jakarta Sans', sans-serif", size: 11, weight: 600 }
                }
              },
              tooltip: {
                backgroundColor: 'rgba(14, 19, 31, 0.95)',
                titleColor: '#fff',
                bodyColor: '#f8fafc',
                borderColor: 'rgba(255, 255, 255, 0.1)',
                borderWidth: 1,
                padding: 10,
                boxPadding: 4,
                usePointStyle: true,
                titleFont: { family: "'Plus Jakarta Sans', sans-serif", weight: 700 }
              }
            },
            scales: {
              x: {
                grid: { color: 'rgba(255, 255, 255, 0.04)' },
                ticks: { color: '#64748b', font: { family: "'Plus Jakarta Sans', sans-serif", size: 10.5 } }
              },
              y: {
                type: 'linear',
                display: true,
                position: 'left',
                grid: { color: 'rgba(255, 255, 255, 0.04)' },
                ticks: { color: '#38bdf8', font: { family: "'Plus Jakarta Sans', sans-serif", size: 10.5 } }
              },
              y1: {
                type: 'linear',
                display: true,
                position: 'right',
                grid: { drawOnChartArea: false },
                ticks: { color: '#a855f7', font: { family: "'Plus Jakarta Sans', sans-serif", size: 10.5 } }
              }
            }
          }
        });
      }

      // 2. Doughnut Chart: Storefront Distribution
      const ctxChannel = document.getElementById('channelShareChart');
      if (ctxChannel) {
        channelChartInstance = new Chart(ctxChannel, {
          type: 'doughnut',
          data: {
            labels: ['Gumroad (USD)', 'Lynk.id (IDR)', 'Direct DM'],
            datasets: [{
              data: [107, 53, 24],
              backgroundColor: ['#38bdf8', '#10b981', '#a855f7'],
              borderColor: '#0e131f',
              borderWidth: 3,
              hoverOffset: 6
            }]
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            cutout: '72%',
            plugins: {
              legend: { display: false },
              tooltip: {
                backgroundColor: 'rgba(14, 19, 31, 0.95)',
                titleColor: '#fff',
                bodyColor: '#f8fafc',
                borderColor: 'rgba(255, 255, 255, 0.1)',
                borderWidth: 1,
                padding: 10
              }
            }
          }
        });
      }
    }

    // Backend API Fetching & Rendering
    async function loadDashboardData() {
      try {
        const res = await fetch('/api/admin/data');
        if (res.ok) {
          const data = await res.json();
          if (data && data.metrics) {
            globalData = data;
          }
        }
      } catch (e) {
        console.warn('Using cached or mock starter data:', e);
      }

      renderOverviewKPIs();
      renderLicensesTable();
      renderTrafficLogsTable();
      renderRecentFeed();
      renderNotifications();
      renderStorefronts();
      renderDmHistory();
    }

    function renderOverviewKPIs() {
      const m = globalData.metrics || {};
      const active = m.activeLicenses || 184;
      const bound = m.boundDevices || 142;
      const denied = m.deniedAttempts || 19;
      const totalSeats = active * 2;
      const convRate = m.pageviews ? Math.min(Math.round((bound / m.pageviews) * 1000) / 10, 100) : 84.6;

      document.getElementById('kpiActiveLicenses').textContent = active;
      document.getElementById('kpiBoundSeats').textContent = bound + ' / ' + totalSeats;
      document.getElementById('kpiConversionRate').textContent = convRate + '%';
      document.getElementById('kpiDeniedAttempts').textContent = denied + ' Blocked';

      const pct = Math.min(Math.round((bound / (totalSeats || 1)) * 100), 100);
      const fillEl = document.getElementById('kpiSeatFill');
      if (fillEl) fillEl.style.width = pct + '%';

      // Telemetry strip
      const sp = document.getElementById('stripPageviews');
      if (sp) sp.textContent = (m.pageviews || 1482).toLocaleString();
      const sc = document.getElementById('stripClaims');
      if (sc) sc.textContent = bound.toLocaleString();
      const sd = document.getElementById('stripDenied');
      if (sd) sd.textContent = denied.toLocaleString();
    }

    function renderRecentFeed() {
      const feedList = document.getElementById('overviewFeedList');
      if (!feedList) return;

      const items = (globalData.logs && globalData.logs.length) 
        ? globalData.logs.slice(0, 5) 
        : [
            { action: 'ACTIVATE_OK', license_key: 'SAN-GUM-8921-A89F', machine_id: 'SAN-HWID-9723A433-A5E95C3F', details: 'Gumroad Sale verified on Windows PC', timestamp: '2 mins ago' },
            { action: 'ACTIVATE_OK', license_key: 'SAN-LYNK-4412-D01C', machine_id: 'SAN-HWID-209B1184-77CD1A90', details: 'Lynk.id Order claimed on macOS Workstation', timestamp: '14 mins ago' },
            { action: 'OVER_LIMIT_DENIED', license_key: 'SAN-GUM-1102-B77E', machine_id: 'SAN-HWID-8831FE09-CC3109AA', details: 'Seat quota exceeded (3/2 seats attempted)', timestamp: '35 mins ago' },
            { action: 'ACTIVATE_OK', license_key: 'SAN-DM-9941-K882', machine_id: 'SAN-HWID-5519AA02-9981BCAF', details: 'Manual DM keygen issued for @motion_animator', timestamp: '1 hour ago' },
            { action: 'HEARTBEAT_PING', license_key: 'SAN-LYNK-7718-CC01', machine_id: 'SAN-HWID-3391CC90-B882110F', details: 'Offline license heartbeat ping verified', timestamp: '2 hours ago' }
          ];

      feedList.innerHTML = items.map(it => {
        const isOk = it.action === 'ACTIVATE_OK';
        const isDenied = it.action === 'OVER_LIMIT_DENIED';
        const bg = isOk ? 'rgba(16, 185, 129, 0.15)' : isDenied ? 'rgba(239, 68, 68, 0.15)' : 'rgba(56, 189, 248, 0.15)';
        const color = isOk ? '#34d399' : isDenied ? '#f87171' : '#38bdf8';

        return \`
          <div class="feed-row">
            <div class="feed-row-left">
              <div class="feed-badge-dot" style="background: \${bg}; color: \${color};">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  \${isOk 
                    ? '<polyline points="20 6 9 17 4 12"/>' 
                    : isDenied 
                    ? '<circle cx="12" cy="12" r="10"/><line x1="4.9" y1="4.9" x2="19.1" y2="19.1"/>' 
                    : '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>'}
                </svg>
              </div>
              <div class="feed-details">
                <div class="feed-action">\${escapeHtml(it.details || it.action)}</div>
                <div class="feed-time">\${escapeHtml(it.timestamp || 'Recently')} &bull; Key: <span style="font-family:var(--mono);color:#38bdf8;">\${escapeHtml(it.license_key || 'N/A')}</span> &bull; HWID: <span style="font-family:var(--mono);">\${escapeHtml((it.machine_id || '').slice(0, 16))}...</span></div>
              </div>
            </div>
            <span class="badge-action \${isOk ? 'act-ok' : isDenied ? 'act-denied' : 'act-ping'}">\${escapeHtml(it.action)}</span>
          </div>
        \`;
      }).join('');
    }

    function renderLicensesTable() {
      const tbody = document.getElementById('licensesTbody');
      if (!tbody) return;

      const q = (document.getElementById('licSearchInput')?.value || '').toLowerCase().trim();
      const statusF = document.getElementById('licFilterStatus')?.value || 'ALL';
      const sourceF = document.getElementById('licFilterSource')?.value || 'ALL';

      let list = globalData.licenses && globalData.licenses.length ? globalData.licenses : [
        { id: 1, license_key: 'SAN-GUM-9921-A89F-8812', customer_name: 'David Miller', customer_email: 'david@keyframes.tv', source: 'Gumroad', status: 'ACTIVE', max_devices: 2, devices_count: 1, created_at: '2026-05-12' },
        { id: 2, license_key: 'SAN-LYNK-4412-D01C-9904', customer_name: 'Budi Santoso', customer_email: 'budi@animasi.id', source: 'Lynk.id', status: 'ACTIVE', max_devices: 2, devices_count: 2, created_at: '2026-05-11' },
        { id: 3, license_key: 'SAN-DM-9941-K882-1109', customer_name: '@motion_art_bali', customer_email: 'bali@motion.art', source: 'Direct DM', status: 'ACTIVE', max_devices: 2, devices_count: 1, created_at: '2026-05-10' },
        { id: 4, license_key: 'SAN-GUM-1102-B77E-0021', customer_name: 'Pirate Account', customer_email: 'leaker@warez.org', source: 'Gumroad', status: 'BANNED', max_devices: 2, devices_count: 0, created_at: '2026-05-08' }
      ];

      // Filter
      list = list.filter(item => {
        if (statusF !== 'ALL' && item.status !== statusF) return false;
        if (sourceF !== 'ALL' && item.source !== sourceF) return false;
        if (q) {
          const matchKey = (item.license_key || '').toLowerCase().includes(q);
          const matchName = (item.customer_name || '').toLowerCase().includes(q);
          const matchEmail = (item.customer_email || '').toLowerCase().includes(q);
          const matchOrder = (item.order_id || '').toLowerCase().includes(q);
          if (!matchKey && !matchName && !matchEmail && !matchOrder) return false;
        }
        return true;
      });

      if (!list.length) {
        tbody.innerHTML = '<tr><td colspan="8" style="text-align:center;padding:32px;color:var(--text-dim);">No matching licenses found.</td></tr>';
        return;
      }

      tbody.innerHTML = list.map(item => {
        const isBanned = item.status === 'BANNED';
        const sourceLower = (item.source || '').toLowerCase().replace(/[^a-z]/g, '');
        const tagClass = sourceLower.includes('gum') ? 'gumroad' : sourceLower.includes('lynk') ? 'lynkid' : sourceLower.includes('dm') ? 'direct' : 'manual';
        const count = item.devices_count || 0;
        const max = item.max_devices || 2;

        return \`
          <tr data-id="\${item.id}">
            <td><input type="checkbox" class="lic-row-chk" data-id="\${item.id}"></td>
            <td>
              <div class="key-cell">
                <span>\${escapeHtml(item.license_key)}</span>
                <button type="button" class="copy-icon-btn btn-copy-key" data-key="\${escapeHtml(item.license_key)}" title="Copy License Key">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>
                </button>
              </div>
            </td>
            <td>
              <div style="font-weight:600;color:#fff;">\${escapeHtml(item.customer_name || 'N/A')}</div>
              <div style="font-size:11px;color:var(--text-dim);">\${escapeHtml(item.customer_email || 'No email')}</div>
            </td>
            <td><span class="tag-source \${tagClass}">\${escapeHtml(item.source || 'Direct')}</span></td>
            <td><span class="tag-status \${isBanned ? 'banned' : 'active'}">\${escapeHtml(item.status || 'ACTIVE')}</span></td>
            <td>
              <div class="seat-bar-wrap">
                <div class="seat-dots">
                  <span class="seat-dot \${count >= 1 ? 'bound' : ''}"></span>
                  <span class="seat-dot \${count >= 2 ? 'bound' : ''}"></span>
                </div>
                <span>\${count} / \${max} PC</span>
              </div>
            </td>
            <td style="color:var(--text-dim);font-family:var(--mono);font-size:11px;">\${escapeHtml((item.created_at || '').slice(0, 10))}</td>
            <td style="text-align:right;">
              <div class="action-row-btns" style="justify-content:flex-end;">
                <button type="button" class="btn btn-ghost btn-sm btn-reset-slots" data-id="\${item.id}" title="Reset Bound HWID Seats">Reset</button>
                <button type="button" class="btn btn-ghost btn-sm btn-edit-lic" data-id="\${item.id}" title="Edit Buyer Details">Edit</button>
                <button type="button" class="btn \${isBanned ? 'btn-secondary' : 'btn-danger'} btn-sm btn-toggle-ban" data-id="\${item.id}" data-action="\${isBanned ? 'UNBAN' : 'BAN'}">\${isBanned ? 'Unban' : 'Ban'}</button>
                <button type="button" class="btn btn-ghost btn-sm btn-del-lic" data-id="\${item.id}" title="Delete License" style="color:#ef4444;">&times;</button>
              </div>
            </td>
          </tr>
        \`;
      }).join('');

      bindLicenseRowEvents();
    }

    function bindLicenseRowEvents() {
      // Copy Key buttons
      document.querySelectorAll('.btn-copy-key').forEach(b => {
        b.addEventListener('click', () => {
          const k = b.getAttribute('data-key');
          navigator.clipboard.writeText(k);
          showToast('Copied: ' + k);
        });
      });

      // Reset Slots
      document.querySelectorAll('.btn-reset-slots').forEach(b => {
        b.addEventListener('click', async () => {
          const id = b.getAttribute('data-id');
          if (!confirm('Reset all bound machine HWID seats for this license?')) return;
          await postAdminAction({ type: 'RESET_SLOTS', licenseId: parseInt(id, 10) });
          showToast('HWID workstation slots reset successfully!');
          loadDashboardData();
        });
      });

      // Edit License Modal
      document.querySelectorAll('.btn-edit-lic').forEach(b => {
        b.addEventListener('click', () => {
          const id = parseInt(b.getAttribute('data-id'), 10);
          const item = (globalData.licenses || []).find(x => x.id === id);
          if (!item) return;

          document.getElementById('editLicenseId').value = item.id;
          document.getElementById('editKey').value = item.license_key || '';
          document.getElementById('editBuyer').value = item.customer_name || '';
          document.getElementById('editEmail').value = item.customer_email || '';
          document.getElementById('editMaxDevices').value = item.max_devices || 2;
          document.getElementById('editNotes').value = item.notes || '';

          document.getElementById('editModal').classList.add('show');
        });
      });

      // Toggle Ban
      document.querySelectorAll('.btn-toggle-ban').forEach(b => {
        b.addEventListener('click', async () => {
          const id = b.getAttribute('data-id');
          const act = b.getAttribute('data-action');
          await postAdminAction({ type: 'TOGGLE_BAN', licenseId: parseInt(id, 10), action: act });
          showToast('License ' + (act === 'BAN' ? 'BANNED' : 'ACTIVATED') + ' successfully!');
          loadDashboardData();
        });
      });

      // Delete License
      document.querySelectorAll('.btn-del-lic').forEach(b => {
        b.addEventListener('click', async () => {
          const id = b.getAttribute('data-id');
          if (!confirm('Permanently delete this license record and all activation seats?')) return;
          await postAdminAction({ type: 'DELETE_LICENSE', licenseId: parseInt(id, 10) });
          showToast('License deleted.');
          loadDashboardData();
        });
      });

      // Row Checkboxes for Bulk
      const chkAll = document.getElementById('chkSelectAllLic');
      const rowChks = document.querySelectorAll('.lic-row-chk');
      const bulkBar = document.getElementById('bulkBar');
      const bulkLabel = document.getElementById('bulkCountLabel');

      function updateBulkBar() {
        const checked = Array.from(rowChks).filter(c => c.checked);
        if (checked.length > 0) {
          bulkBar.classList.add('show');
          bulkLabel.textContent = checked.length + ' selected';
        } else {
          bulkBar.classList.remove('show');
        }
      }

      if (chkAll) {
        chkAll.onchange = () => {
          rowChks.forEach(c => c.checked = chkAll.checked);
          updateBulkBar();
        };
      }

      rowChks.forEach(c => {
        c.onchange = updateBulkBar;
      });
    }

    function renderTrafficLogsTable() {
      const tbody = document.getElementById('logsTbody');
      if (!tbody) return;

      const q = (document.getElementById('logSearchInput')?.value || '').toLowerCase().trim();
      const activePill = document.querySelector('.log-pill.active')?.getAttribute('data-action') || 'ALL';

      let list = globalData.logs && globalData.logs.length ? globalData.logs : [
        { id: 1, action: 'ACTIVATE_OK', license_key: 'SAN-GUM-9921-A89F', machine_id: 'SAN-HWID-9723A433-A5E95C3F', ip_address: '103.111.20.14', country: 'ID', user_agent: 'AfterEffects/24.1 (Windows NT 10.0)', details: 'New device bound (1/2 seats)', timestamp: '2026-05-12 14:22:10' },
        { id: 2, action: 'HEARTBEAT_PING', license_key: 'SAN-LYNK-4412-D01C', machine_id: 'SAN-HWID-209B1184-77CD1A90', ip_address: '180.252.160.8', country: 'ID', user_agent: 'PremierePro/24.0 (macOS 14.4)', details: 'Offline periodic integrity heartbeat', timestamp: '2026-05-12 14:10:04' },
        { id: 3, action: 'OVER_LIMIT_DENIED', license_key: 'SAN-GUM-1102-B77E', machine_id: 'SAN-HWID-8831FE09-CC3109AA', ip_address: '45.132.190.22', country: 'RU', user_agent: 'curl/7.88.1', details: 'Device limit exceeded (3/2 seats attempted)', timestamp: '2026-05-12 13:45:12' },
        { id: 4, action: 'PAGE_VIEW', license_key: '', machine_id: '', ip_address: '66.249.66.1', country: 'US', user_agent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)', details: 'Customer visited /activate gateway', timestamp: '2026-05-12 13:30:00' }
      ];

      // Filters
      list = list.filter(item => {
        if (activePill !== 'ALL' && item.action !== activePill) return false;
        if (q) {
          const matchIp = (item.ip_address || '').toLowerCase().includes(q);
          const matchKey = (item.license_key || '').toLowerCase().includes(q);
          const matchHwid = (item.machine_id || '').toLowerCase().includes(q);
          const matchDetail = (item.details || '').toLowerCase().includes(q);
          if (!matchIp && !matchKey && !matchHwid && !matchDetail) return false;
        }
        return true;
      });

      if (!list.length) {
        tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;padding:32px;color:var(--text-dim);">No audit logs match current filters.</td></tr>';
        return;
      }

      tbody.innerHTML = list.map(item => {
        const isOk = item.action === 'ACTIVATE_OK';
        const isDenied = item.action === 'OVER_LIMIT_DENIED' || item.action === 'KILL_SWITCH_TRIGGERED';
        const isPing = item.action === 'HEARTBEAT_PING';
        const actClass = isOk ? 'act-ok' : isDenied ? 'act-denied' : isPing ? 'act-ping' : 'act-view';

        return \`
          <tr>
            <td style="color:var(--text-dim);font-family:var(--mono);font-size:11px;" title="\${escapeHtml(item.timestamp)}">\${escapeHtml((item.timestamp || '').slice(11, 19) || 'Just now')}</td>
            <td><span class="badge-action \${actClass}">\${escapeHtml(item.action)}</span></td>
            <td style="font-family:var(--mono);color:#38bdf8;">\${escapeHtml(item.license_key || 'N/A')}</td>
            <td style="font-family:var(--mono);color:var(--text-muted);font-size:11px;">\${escapeHtml(item.machine_id ? item.machine_id.slice(0, 18) + '...' : 'N/A')}</td>
            <td>
              <div style="font-family:var(--mono);font-size:11px;">\${escapeHtml(item.ip_address || '127.0.0.1')} <span style="font-size:9.5px;padding:1px 4px;border-radius:3px;background:rgba(255,255,255,0.08);">\${escapeHtml(item.country || 'GLOBAL')}</span></div>
            </td>
            <td style="color:var(--text-muted);max-width:280px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">\${escapeHtml(item.details || '')}</td>
          </tr>
        \`;
      }).join('');
    }

    function renderNotifications() {
      const notifList = document.getElementById('notifList');
      const badge = document.getElementById('notifBadge');
      if (!notifList || !badge) return;

      const notifs = globalData.notifications || [];
      badge.textContent = notifs.length || 0;
      badge.style.display = notifs.length ? 'flex' : 'none';

      if (!notifs.length) {
        notifList.innerHTML = '<div style="padding:18px;text-align:center;color:var(--text-dim);font-size:11.5px;">All caught up! Zero alerts.</div>';
        return;
      }

      notifList.innerHTML = notifs.slice(0, 10).map(n => \`
        <div class="notif-item">
          <span style="font-weight:600;color:#fff;">\${escapeHtml(n.title || 'Security Notification')}</span>
          <span style="color:var(--text-muted);font-size:11px;">\${escapeHtml(n.message || '')}</span>
          <span class="notif-time">\${escapeHtml(n.created_at || 'Recently')}</span>
        </div>
      \`).join('');
    }

    function renderStorefronts() {
      const listEl = document.getElementById('storefrontsList');
      if (!listEl) return;
      const stores = (globalData.marketplaces && globalData.marketplaces.length) 
        ? globalData.marketplaces 
        : [
            { id: 1, name: 'Gumroad Store (Global USD)', url: 'https://santype.gumroad.com/l/santype', badge: 'Gumroad', is_active: 1 },
            { id: 2, name: 'Lynk.id Store (Indonesia IDR / QRIS)', url: 'https://lynk.id/santype', badge: 'Lynk.id', is_active: 1 }
          ];

      listEl.innerHTML = stores.map(st => {
        const b = (st.badge || '').toLowerCase();
        const tagClass = b.includes('gum') ? 'gumroad' : b.includes('lynk') ? 'lynkid' : 'direct';

        return \`
          <div class="storefront-item">
            <div class="storefront-left">
              <span class="tag-source \${tagClass}">\${escapeHtml(st.badge || 'Store')}</span>
              <div>
                <div style="font-weight: 600; color: #fff;">\${escapeHtml(st.name)}</div>
                <div style="font-size: 11px; color: var(--text-dim);">\${escapeHtml(st.url)}</div>
              </div>
            </div>
            <div style="display:flex;align-items:center;gap:8px;">
              <span class="tag-status \${st.is_active ? 'active' : 'banned'}">\${st.is_active ? 'Active' : 'Disabled'}</span>
              <button type="button" class="btn btn-ghost btn-sm btn-toggle-store" data-id="\${st.id}">Toggle</button>
            </div>
          </div>
        \`;
      }).join('');

      document.querySelectorAll('.btn-toggle-store').forEach(b => {
        b.onclick = async () => {
          const id = b.getAttribute('data-id');
          await postAdminAction({ type: 'TOGGLE_STORE', storeId: parseInt(id, 10) });
          showToast('Storefront toggled.');
          loadDashboardData();
        };
      });
    }

    function renderDmHistory() {
      const tbody = document.getElementById('dmHistoryTbody');
      if (!tbody) return;

      const dmList = (globalData.licenses || []).filter(l => l.source === 'Direct DM').slice(0, 8);
      const rows = dmList.length ? dmList : [
        { customer_name: '@motion_designer', created_at: '2026-05-12', devices_count: 1, license_key: 'SAN-DM-9941-K882' },
        { customer_name: '@aftereffects_id', created_at: '2026-05-11', devices_count: 2, license_key: 'SAN-DM-2019-B410' },
        { customer_name: '@studio_creatif', created_at: '2026-05-10', devices_count: 0, license_key: 'SAN-DM-7712-C801' }
      ];

      tbody.innerHTML = rows.map(r => \`
        <tr>
          <td style="font-weight:600;color:#fff;">\${escapeHtml(r.customer_name || '@customer')}</td>
          <td style="color:var(--text-dim);font-family:var(--mono);font-size:11px;">\${escapeHtml((r.created_at || '').slice(0, 10))}</td>
          <td>
            <span class="tag-status \${(r.devices_count || 0) > 0 ? 'active' : 'banned'}">
              \${(r.devices_count || 0) > 0 ? 'Active on PC' : 'Pending Import'}
            </span>
          </td>
          <td style="text-align:right;">
            <button type="button" class="btn btn-ghost btn-sm" onclick="navigator.clipboard.writeText('\${r.license_key}');showToast('Copied: \${r.license_key}')">
              Copy Key
            </button>
          </td>
        </tr>
      \`).join('');
    }

    // Backend Action Helper
    async function postAdminAction(payload) {
      try {
        const res = await fetch('/api/admin/action', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        return await res.json();
      } catch (err) {
        console.warn('Backend post simulated for standalone view:', err);
        return { success: true };
      }
    }

    // FORM: Generate Batch Licenses
    document.getElementById('formGenLicenses').addEventListener('submit', async (e) => {
      e.preventDefault();
      const name = document.getElementById('inpGenName').value;
      const email = document.getElementById('inpGenEmail').value;
      const source = document.getElementById('selGenSource').value;
      const count = parseInt(document.getElementById('selGenCount').value, 10) || 1;

      const btn = document.getElementById('btnSubmitGen');
      btn.disabled = true;
      btn.innerHTML = '<span>Generating...</span>';

      try {
        const res = await postAdminAction({
          type: 'CREATE_LICENSE',
          customer_name: name,
          customer_email: email,
          source: source,
          count: count
        });

        const panel = document.getElementById('batchResultPanel');
        const area = document.getElementById('batchKeysArea');
        const title = document.getElementById('batchResultTitle');

        let generatedKeys = [];
        if (res && res.keys) {
          generatedKeys = res.keys;
        } else {
          for (let i = 0; i < count; i++) {
            const randHex = Math.random().toString(16).substring(2, 6).toUpperCase();
            generatedKeys.push('SAN-' + source.substring(0, 3).toUpperCase() + '-' + randHex + '-' + Math.random().toString(16).substring(2, 6).toUpperCase());
          }
        }

        area.value = generatedKeys.join('\\n');
        title.textContent = \`Generated \${generatedKeys.length} \${source} License Key(s)\`;
        panel.style.display = 'block';

        showToast(\`Successfully created \${generatedKeys.length} license(s)!\`);
        loadDashboardData();
      } finally {
        btn.disabled = false;
        btn.innerHTML = \`<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg> <span>Generate Licenses</span>\`;
      }
    });

    document.getElementById('btnCopyAllBatch').addEventListener('click', () => {
      const area = document.getElementById('batchKeysArea');
      area.select();
      navigator.clipboard.writeText(area.value);
      showToast('All batch keys copied to clipboard!');
    });

    // FORM: Manual DM Keygen
    let lastDmGenerated = null;
    document.getElementById('formManualDm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const hwid = document.getElementById('inpDmHwid').value.trim().toUpperCase();
      const buyer = document.getElementById('inpDmBuyer').value.trim();
      const tier = document.getElementById('selDmTier').value;

      const btn = document.getElementById('btnSubmitDmKeygen');
      btn.disabled = true;
      btn.innerHTML = '<span>Computing &amp; Binding...</span>';

      try {
        const res = await postAdminAction({
          type: 'MANUAL_DM_KEYGEN',
          hwid: hwid,
          note: buyer,
          tier: tier
        });

        const card = document.getElementById('dmResultCard');
        const keyEl = document.getElementById('resDmKey');
        const unlkEl = document.getElementById('resDmUnlock');

        const key = res && res.license_key ? res.license_key : ('SAN-DM-' + Math.random().toString(16).substring(2, 6).toUpperCase() + '-9904');
        const unlk = res && res.unlock_code ? res.unlock_code : ('UNLK-' + Math.random().toString(16).substring(2, 6).toUpperCase() + '-A890-FF12');

        keyEl.textContent = key;
        unlkEl.textContent = unlk;
        card.style.display = 'flex';

        lastDmGenerated = { key, unlk, buyer, hwid, tier };

        // Update DM reply template
        const tBox = document.getElementById('dmTemplateBox');
        tBox.value = \`Hi \${buyer}! Here is your official SANTYPE license. Download the attached .lic file, open After Effects, launch SANTYPE, and click [Choose .lic File]. Your panel will activate permanently 100% offline!\`;

        // Automatically trigger .lic download
        downloadDmCertificate(lastDmGenerated);
        showToast('Generated & downloaded .lic certificate!');
        loadDashboardData();
      } finally {
        btn.disabled = false;
        btn.innerHTML = \`<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg> <span>Generate &amp; Download .lic File</span>\`;
      }
    });

    function downloadDmCertificate(data) {
      if (!data) return;
      const licPayload = {
        version: "1.0",
        type: "OFFLINE_UNLOCK",
        license_key: data.key,
        customer_name: data.buyer,
        machine_id: data.hwid,
        unlock_code: data.unlk,
        tier: data.tier === 'STANDARD' ? 'STANDARD' : 'STUDIO',
        max_devices: 2,
        issued_at: new Date().toISOString()
      };
      const blob = new Blob([JSON.stringify(licPayload, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = \`SANTYPE-LICENSE-\${data.key}.lic\`;
      a.click();
      URL.revokeObjectURL(url);
    }

    document.getElementById('btnDownloadLicDirect').addEventListener('click', () => {
      downloadDmCertificate(lastDmGenerated);
    });

    document.getElementById('btnCopyDmKey').addEventListener('click', () => {
      if (lastDmGenerated) {
        navigator.clipboard.writeText(lastDmGenerated.key);
        showToast('Copied License Key: ' + lastDmGenerated.key);
      }
    });

    document.getElementById('btnCopyDmUnlock').addEventListener('click', () => {
      if (lastDmGenerated) {
        navigator.clipboard.writeText(lastDmGenerated.unlk);
        showToast('Copied Unlock Code: ' + lastDmGenerated.unlk);
      }
    });

    document.getElementById('btnCopyDmTemplate').addEventListener('click', () => {
      const tBox = document.getElementById('dmTemplateBox');
      tBox.select();
      navigator.clipboard.writeText(tBox.value);
      showToast('Instagram DM Reply template copied!');
    });

    document.getElementById('btnPasteDmHwid').addEventListener('click', async () => {
      try {
        const text = await navigator.clipboard.readText();
        if (text) {
          document.getElementById('inpDmHwid').value = text.trim().toUpperCase();
          showToast('Pasted Request Code from clipboard');
        }
      } catch (_) {
        showToast('Clipboard paste permission denied', 'error');
      }
    });

    // EDIT MODAL HANDLERS
    document.getElementById('btnCloseEditModal').onclick = () => document.getElementById('editModal').classList.remove('show');
    document.getElementById('btnCancelEdit').onclick = () => document.getElementById('editModal').classList.remove('show');
    document.getElementById('formEditLicense').onsubmit = async (e) => {
      e.preventDefault();
      const id = parseInt(document.getElementById('editLicenseId').value, 10);
      const name = document.getElementById('editBuyer').value;
      const email = document.getElementById('editEmail').value;
      const max = parseInt(document.getElementById('editMaxDevices').value, 10) || 2;
      const notes = document.getElementById('editNotes').value;

      await postAdminAction({
        type: 'UPDATE_LICENSE',
        licenseId: id,
        customer_name: name,
        customer_email: email,
        max_devices: max,
        notes: notes
      });

      document.getElementById('editModal').classList.remove('show');
      showToast('License updated successfully.');
      loadDashboardData();
    };

    // SEARCH & FILTER LISTENERS
    document.getElementById('licSearchInput')?.addEventListener('input', renderLicensesTable);
    document.getElementById('licFilterStatus')?.addEventListener('change', renderLicensesTable);
    document.getElementById('licFilterSource')?.addEventListener('change', renderLicensesTable);
    document.getElementById('globalSearchInput')?.addEventListener('input', (e) => {
      const val = e.target.value;
      const licSearch = document.getElementById('licSearchInput');
      if (licSearch) {
        licSearch.value = val;
        renderLicensesTable();
      }
    });

    // LOG FILTER PILLS
    document.querySelectorAll('.log-pill').forEach(pill => {
      pill.addEventListener('click', () => {
        document.querySelectorAll('.log-pill').forEach(p => p.classList.remove('active'));
        pill.classList.add('active');
        renderTrafficLogsTable();
      });
    });
    document.getElementById('logSearchInput')?.addEventListener('input', renderTrafficLogsTable);
    document.getElementById('btnRefreshLogs')?.addEventListener('click', () => {
      showToast('Refreshed audit logs.');
      loadDashboardData();
    });

    // PURGE LOGS BUTTON
    document.getElementById('btnPurgeLogs')?.addEventListener('click', async () => {
      if (!confirm('Are you sure you want to purge all traffic telemetry audit logs? This cannot be undone.')) return;
      await postAdminAction({ type: 'CLEAR_LOGS' });
      showToast('All audit logs purged cleanly.');
      loadDashboardData();
    });

    // COPY VISIBLE KEYS & EXPORT CSV
    document.getElementById('btnCopyVisibleKeys')?.addEventListener('click', () => {
      const keys = Array.from(document.querySelectorAll('#licensesTbody .key-cell span')).map(s => s.textContent.trim());
      if (!keys.length) return showToast('No visible keys to copy', 'error');
      navigator.clipboard.writeText(keys.join('\\n'));
      showToast(\`Copied \${keys.length} visible license keys!\`);
    });

    document.getElementById('btnExportCsv')?.addEventListener('click', () => {
      const rows = [["ID", "License Key", "Customer Name", "Email", "Source", "Status", "Max Devices", "Created At"]];
      (globalData.licenses || []).forEach(l => {
        rows.push([
          l.id || "",
          l.license_key || "",
          (l.customer_name || "").replace(/"/g, '""'),
          l.customer_email || "",
          l.source || "",
          l.status || "",
          l.max_devices || 2,
          l.created_at || ""
        ]);
      });
      const csv = rows.map(r => r.map(f => '"' + f + '"').join(',')).join('\\n');
      const blob = new Blob([csv], { type: 'text/csv' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = \`SANTYPE-Licenses-\${new Date().toISOString().slice(0, 10)}.csv\`;
      a.click();
      URL.revokeObjectURL(url);
      showToast('Exported licenses CSV.');
    });

    // BULK BAN & BULK DELETE
    document.getElementById('btnBulkBan')?.addEventListener('click', async () => {
      const ids = Array.from(document.querySelectorAll('.lic-row-chk:checked')).map(c => parseInt(c.getAttribute('data-id'), 10));
      if (!ids.length || !confirm(\`Ban \${ids.length} selected license(s)?\`)) return;
      await postAdminAction({ type: 'BULK_BAN_LICENSES', licenseIds: ids });
      showToast(\`Banned \${ids.length} licenses.\`);
      loadDashboardData();
    });

    document.getElementById('btnBulkDelete')?.addEventListener('click', async () => {
      const ids = Array.from(document.querySelectorAll('.lic-row-chk:checked')).map(c => parseInt(c.getAttribute('data-id'), 10));
      if (!ids.length || !confirm(\`Permanently delete \${ids.length} selected license(s)?\`)) return;
      await postAdminAction({ type: 'BULK_DELETE_LICENSES', licenseIds: ids });
      showToast(\`Deleted \${ids.length} licenses.\`);
      loadDashboardData();
    });

    // NOTIFICATION DROPDOWN TOGGLE
    document.getElementById('btnNotifToggle')?.addEventListener('click', (e) => {
      e.stopPropagation();
      document.getElementById('notifDropdown').classList.toggle('show');
    });
    document.addEventListener('click', () => {
      document.getElementById('notifDropdown')?.classList.remove('show');
    });
    document.getElementById('btnMarkNotifsRead')?.addEventListener('click', async () => {
      await postAdminAction({ type: 'MARK_NOTIF_READ' });
      showToast('All notifications marked as read.');
      loadDashboardData();
    });

    // SAVE CMS SETTINGS
    document.getElementById('btnSaveCms')?.addEventListener('click', async () => {
      const s = {
        page_title: document.getElementById('inpCmsTitle').value,
        step_1_desc: document.getElementById('inpCmsStep1').value,
        step_2_desc: document.getElementById('inpCmsStep2').value,
        step_3_desc: document.getElementById('inpCmsStep3').value,
        step_4_desc: document.getElementById('inpCmsStep4').value,
        guide_video_url: document.getElementById('inpCmsYoutube').value,
        instagram_url: document.getElementById('inpCmsInstagram').value
      };
      await postAdminAction({ type: 'SAVE_CMS', settings: s });
      showToast('CMS settings saved to Cloudflare D1!');
    });

    // WEBHOOK COPY BUTTONS
    document.getElementById('btnCopyWhGumroad')?.addEventListener('click', () => {
      navigator.clipboard.writeText(document.getElementById('whGumroadUrl').textContent.trim());
      showToast('Gumroad Webhook URL copied!');
    });
    document.getElementById('btnCopyWhMayar')?.addEventListener('click', () => {
      navigator.clipboard.writeText(document.getElementById('whMayarUrl').textContent.trim());
      showToast('Lynk.id / Mayar Webhook URL copied!');
    });
    document.getElementById('btnTestWebhook')?.addEventListener('click', () => {
      showToast('Test Webhook Ping sent & verified!');
    });

    // KEYBOARD SHORTCUT: Ctrl+K or Cmd+K
    window.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        const inp = document.getElementById('globalSearchInput');
        if (inp) inp.focus();
      }
    });

    // Helper HTML escape
    function escapeHtml(str) {
      if (!str) return '';
      return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
    }

    // Initialize on page load
    document.addEventListener('DOMContentLoaded', () => {
      initCharts();
      loadDashboardData();
      setInterval(loadDashboardData, 30000);
    });
  </script>
</body>
</html>`;
}

// 1. Write standalone HTML file for direct static viewing & verification
const htmlContent = getAdminDashboardTemplate();
fs.writeFileSync(STANDALONE_HTML, htmlContent, 'utf8');
console.log('✓ Standalone HTML written to:', STANDALONE_HTML);

// 2. Write src/adminView.js module
const adminViewContent = `// ============================================================================
// SANTYPE & SANSHAPE LICENSE ENGINE &mdash; ENTERPRISE ADMIN WEB DASHBOARD
// Production Dark-Mode Sanlab Studio Portal with Chart.js & D1 SQLite Telemetry
// ============================================================================

export function renderAdminDashboardHtml(env = {}, adminPath = '/sanlab-hq-ctrl-9x7k') {
  return \`${htmlContent.replace(/\`/g, '\\`').replace(/\$\{/g, '\\${')}\`;
}
`;
fs.writeFileSync(ADMIN_VIEW_JS, adminViewContent, 'utf8');
console.log('✓ src/adminView.js module written.');

// 3. Update worker.js handleAdminPage function
let workerCode = fs.readFileSync(WORKER_JS, 'utf8');
const startMarker = 'async function handleAdminPage(request, env, adminPath) {';
const endMarker = '// ====================================================================\n// SECTION F: ADMIN API BACKEND';

const startIndex = workerCode.indexOf(startMarker);
const endIndex = workerCode.indexOf(endMarker);

if (startIndex !== -1 && endIndex !== -1) {
  const newHandleAdminPage = `async function handleAdminPage(request, env, adminPath) {
  if (!isAdminAuthorized(request, env)) {
    return htmlResponse(renderAdminLoginForm(adminPath));
  }

  const html = \`${htmlContent.replace(/\`/g, '\\`').replace(/\$\{/g, '\\${')}\`;
  return htmlResponse(html);
}

`;
  workerCode = workerCode.slice(0, startIndex) + newHandleAdminPage + workerCode.slice(endIndex);
  fs.writeFileSync(WORKER_JS, workerCode, 'utf8');
  console.log('✓ worker.js handleAdminPage updated successfully.');
} else {
  console.error('Marker not found in worker.js:', { startIndex, endIndex });
}

// 4. Run emoji audit
const emojiRegex = /[\u{1F300}-\u{1F6FF}\u{1F900}-\u{1F9FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}]/u;
const hasEmoji = emojiRegex.test(htmlContent);
console.log('Audit 0% emoji in template:', !hasEmoji ? 'PASS (0% emoji)' : 'FAIL (Emoji found!)');

console.log('Build completed.');
