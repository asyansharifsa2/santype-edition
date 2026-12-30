# SANTYPE & SANSHAPE License Engine & Admin Web Dashboard

**Arsitektur**: Cloudflare Worker + Cloudflare D1 Database (SQLite Global) + Web Crypto (ECDSA P-256 / ES256).  
**Lokasi**: `C:\Users\ADMIN\Documents\Asyan\Text Animator\SantypeLicenseAdmin\`

---

## Ringkasan Fitur

1. **D1 Database Schema (`schema.sql`)**:
   - `licenses`: ID, `license_key` (`SAN-XXXX-XXXX-XXXX`), `buyer_name`, `buyer_email`, `tier`, `max_devices` (default 2), `status` (`ACTIVE`/`BANNED`), `created_at`, `notes`.
   - `devices`: ID, `license_id`, `hwid`, `device_name`, `activated_at`, `last_heartbeat`.
   - `audit_logs`: ID, `action`, `details`, `timestamp`.
2. **Endpoint Aktivasi & Keamanan (`POST /api/activate`)**:
   - Menghitung kuota PC aktif. Jika < `max_devices`, mengikat HWID dan mengembalikan **ECDSA P-256 Signed JWT Token** (`ES256`).
   - Jika kuota penuh (misal sudah 2 PC), menolak aktivasi dengan status `409 Conflict` & pesan instruksi reset.
   - Idempotent: Perangkat yang sama dapat aktivasi ulang tanpa memakan slot tambahan.
3. **Endpoint Heartbeat (`POST /api/heartbeat`)**:
   - Melacak timestamp `last_heartbeat` dan memverifikasi status lisensi secara real-time (`ACTIVE` atau `BANNED`).
4. **Webhook Otomatisasi Penjualan**:
   - `POST /webhook/mayar`: Webhook pembayaran QRIS / Virtual Account Mayar.id $\rightarrow$ otomatis menerbitkan lisensi `SAN-XXXX-XXXX-XXXX`.
   - `POST /webhook/gumroad`: Webhook Gumroad Ping $\rightarrow$ sinkronisasi otomatis lisensi Gumroad.
5. **Admin Web Dashboard (`GET /admin`)**:
   - Terlindungi login PIN / Password Admin Secret.
   - Single-file antarmuka dark-mode Sanlab:
     * Ringkasan metrik (Total Lisensi, Device Aktif, Lisensi Diblokir).
     * Form 1-Klik Buat Lisensi Manual.
     * Pencarian interaktif & tombol aksi real-time: **[Reset Slot PC]** dan **[BAN / Aktifkan Lisensi]**.
     * Modal detail perangkat terhubung per lisensi.

---

## Petunjuk Menjalankan Pengujian Lokal

Script pengujian mandiri tanpa dependensi eksternal (menggunakan engine native `node:sqlite` di Node 26):

```bash
cd "C:\Users\ADMIN\Documents\Asyan\Text Animator\SantypeLicenseAdmin"
node test-worker.js
```

Hasil verifikasi otomatis menguji 59 assertions:
- Pembuatan lisensi manual dan format `SAN-XXXX-XXXX-XXXX`
- Aktivasi PC 1 (Slot 1/2) & verifikasi tanda tangan kriptografi ECDSA P-256
- Reaktivasi PC 1 (Idempotent)
- Aktivasi PC 2 (Slot 2/2)
- Penolakan aktivasi PC 3 saat kuota penuh (`DEVICE_LIMIT_REACHED`)
- Heartbeat & deteksi perangkat tak terdaftar
- Toggle status BAN $\rightarrow$ penolakan seketika pada aktivasi & heartbeat
- Pemulihan status UNBAN
- Reset slot PC oleh Admin $\rightarrow$ pembersihan HWID & aktivasi sukses pada PC baru
- Webhook pembayaran Mayar.id & Gumroad
- Metrik dashboard & endpoint public key JWK

---

## Panduan Deployment ke Cloudflare Workers

### 1. Buat D1 Database di Cloudflare
```bash
npx wrangler d1 create sanlab_licenses_db
```
Salin `database_id` yang dihasilkan ke dalam file `wrangler.toml`:
```toml
[[d1_databases]]
binding = "sanlab_licenses_db"
database_name = "sanlab_licenses_db"
database_id = "<MASUKKAN_DATABASE_ID_DARI_CLOUDFLARE>"
```

### 2. Jalankan Migrasi Skema ke D1 Remote
```bash
npx wrangler d1 execute sanlab_licenses_db --remote --file=./schema.sql
```

### 3. Set Secret Kunci Admin
```bash
npx wrangler secret put ADMIN_SECRET
```
(Ketikkan kata sandi admin rahasia Anda, misal: `sanlab-production-super-secret-2026`)

### 4. Deploy Worker ke Cloudflare
```bash
npx wrangler deploy
```

Setelah deploy, buka dashboard di:  
`https://<worker-subdomain>.workers.dev/admin`
