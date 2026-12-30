-- ====================================================================
-- SANLAB LICENSE ENGINE & D1 DATABASE SCHEMA
-- Version: 2.0.0 (Tahap 1 - Complete Redesign)
-- ====================================================================

-- 1. LICENSES TABLE
CREATE TABLE IF NOT EXISTS licenses (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    license_key TEXT UNIQUE NOT NULL,
    order_id TEXT,
    customer_name TEXT,
    customer_email TEXT,
    source TEXT DEFAULT 'Gumroad', -- Gumroad, Lynk.id, Mayar, Direct DM, Manual
    status TEXT DEFAULT 'ACTIVE', -- ACTIVE, BANNED, FROZEN_SUSPICIOUS
    max_devices INTEGER DEFAULT 2,
    notes TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_licenses_key ON licenses(license_key);
CREATE INDEX IF NOT EXISTS idx_licenses_order ON licenses(order_id);
CREATE INDEX IF NOT EXISTS idx_licenses_status ON licenses(status);

-- 2. ACTIVATIONS (BOUND DEVICES) TABLE
CREATE TABLE IF NOT EXISTS activations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    license_id INTEGER NOT NULL REFERENCES licenses(id) ON DELETE CASCADE,
    machine_id TEXT NOT NULL,
    device_label TEXT,
    unlock_code TEXT NOT NULL,
    ip_address TEXT,
    country TEXT,
    user_agent TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_activations_lic_id ON activations(license_id);
CREATE INDEX IF NOT EXISTS idx_activations_machine ON activations(machine_id);

-- 3. NOTIFICATIONS TABLE (REAL-TIME ALERT CENTER)
CREATE TABLE IF NOT EXISTS notifications (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    type TEXT NOT NULL, -- NEW_SALE, NEW_DEVICE, SECURITY_ALERT
    title TEXT NOT NULL,
    message TEXT NOT NULL,
    metadata TEXT, -- JSON payload
    is_read INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_notifications_read ON notifications(is_read);

-- 4. TRAFFIC & SECURITY LOGS TABLE
CREATE TABLE IF NOT EXISTS traffic_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    action TEXT NOT NULL, -- PAGE_VIEW, NEW_SALE, ACTIVATE_OK, OVER_LIMIT_DENIED, HEARTBEAT_PING, KILL_SWITCH_TRIGGERED
    license_key TEXT,
    machine_id TEXT,
    ip_address TEXT,
    country TEXT,
    user_agent TEXT,
    details TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_traffic_action ON traffic_logs(action);
CREATE INDEX IF NOT EXISTS idx_traffic_time ON traffic_logs(created_at);

-- 5. SITE SETTINGS & CMS CONTENT TABLE
CREATE TABLE IF NOT EXISTS site_settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Seed default CMS settings
INSERT OR IGNORE INTO site_settings (key, value) VALUES
('guide_title', 'Cara Aktivasi SANTYPE di Adobe After Effects'),
('guide_steps', '1. Buka After Effects dan jalankan extension SANTYPE.\n2. Klik menu Settings atau ikon Gembok di panel SANTYPE.\n3. Salin Machine ID (contoh: SANT-XXXX-XXXX) yang tertera.\n4. Tempel License Key dan Machine ID pada formulir di atas, lalu klik Generate Unlock Code.\n5. Salin Unlock Code yang muncul dan tempelkan kembali ke panel After Effects.'),
('guide_image_url', 'https://raw.githubusercontent.com/sanlab-studio/assets/main/santype-hwid-guide.jpg'),
('guide_video_url', 'https://www.youtube.com/embed/dQw4w9WgXcQ'),
('support_instagram_url', 'https://www.instagram.com/sanlab.studio/'),
('support_instagram_handle', '@sanlab.studio');

-- 6. MARKETPLACES TABLE
CREATE TABLE IF NOT EXISTS marketplaces (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    url TEXT NOT NULL,
    badge TEXT DEFAULT 'Official Store',
    sort_order INTEGER DEFAULT 0,
    is_active INTEGER DEFAULT 1,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Seed default marketplaces
INSERT OR IGNORE INTO marketplaces (id, name, url, badge, sort_order, is_active) VALUES
(1, 'Gumroad (Global USD)', 'https://gumroad.com', 'Instant License Key', 1, 1),
(2, 'Lynk.id (Indonesia IDR / QRIS)', 'https://lynk.id', 'Voucher Otomatis', 2, 1);
