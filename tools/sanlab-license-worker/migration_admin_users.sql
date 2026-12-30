-- ====================================================================
-- MIGRATION: ADMIN USERS & ROLE-BASED ACCESS CONTROL (RBAC)
-- ====================================================================

CREATE TABLE IF NOT EXISTS admin_users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    name TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'STAFF', -- 'SUPER_ADMIN', 'SALES_DM', 'SUPPORT'
    is_active INTEGER DEFAULT 1,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    last_login DATETIME
);

CREATE INDEX IF NOT EXISTS idx_admin_users_username ON admin_users(username);
CREATE INDEX IF NOT EXISTS idx_admin_users_role ON admin_users(role);

-- Seed default Super Admin (Password: SanlabAdmin#2026!Santype - SHA-256 hash or plaintext fallback)
-- SHA-256 of 'SanlabAdmin#2026!Santype': 090726ee3a078e9fbe54c5e9f42777b78918fa5be51950e396603a11bf325d7c
INSERT OR IGNORE INTO admin_users (id, username, password_hash, name, role, is_active)
VALUES (
    1,
    'admin',
    '090726ee3a078e9fbe54c5e9f42777b78918fa5be51950e396603a11bf325d7c',
    'Admin Utama (Founder)',
    'SUPER_ADMIN',
    1
);
