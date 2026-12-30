-- Migration: Add order_id and update status check to include FROZEN_SUSPICIOUS
PRAGMA foreign_keys = OFF;

CREATE TABLE IF NOT EXISTS licenses_new (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    license_key TEXT UNIQUE NOT NULL,
    order_id TEXT UNIQUE,
    buyer_name TEXT NOT NULL,
    buyer_email TEXT NOT NULL,
    tier TEXT NOT NULL CHECK(tier IN ('STANDARD', 'PRO_OFFLINE_AI', 'STUDIO')),
    max_devices INTEGER NOT NULL DEFAULT 2,
    status TEXT NOT NULL DEFAULT 'ACTIVE' CHECK(status IN ('ACTIVE', 'BANNED', 'FROZEN_SUSPICIOUS')),
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    notes TEXT
);

INSERT INTO licenses_new (id, license_key, order_id, buyer_name, buyer_email, tier, max_devices, status, created_at, notes)
SELECT id, license_key, NULL, buyer_name, buyer_email, tier, max_devices, status, created_at, notes FROM licenses;

DROP TABLE licenses;

ALTER TABLE licenses_new RENAME TO licenses;

CREATE INDEX IF NOT EXISTS idx_licenses_key ON licenses(license_key);
CREATE INDEX IF NOT EXISTS idx_licenses_order_id ON licenses(order_id);
CREATE INDEX IF NOT EXISTS idx_licenses_email ON licenses(buyer_email);
CREATE INDEX IF NOT EXISTS idx_licenses_status ON licenses(status);

PRAGMA foreign_keys = ON;
