# SANTYPE EDITION — Ringkasan Lengkap Arsitektur & Fitur Plugin

Dokumen ini menyajikan gambaran menyeluruh (*full technical & product overview*) dari plugin **SANTYPE EDITION (Text Animator)** untuk **Adobe After Effects** dan **Adobe Premiere Pro**, dirancang sebagai konteks strategis bagi perencanaan fitur, pemasaran, atau pengembangan lanjutan.

---

## 1. Identitas Produk & Edisi Distribusi

- **Nama Produk**: **SANTYPE EDITION** (`com.textanimator.panel`, versi `1.1.2`)
- **Platform Target**: Adobe CEP (CSXS 9–12, mendukung After Effects & Premiere Pro CC 2019 hingga 2025+)
- **Bahasa Antarmuka**: Bilingual (Bahasa Indonesia & Bahasa Inggris)
- **Desain Visual**: *True Dark Graphite* (`#101112` base, aksen biru `#3B82F6`) dengan dukungan *Light Mode* penuh, tata letak satu halaman *scrollable* berbasis *card*, dan kanvas *live preview* interaktif yang tidak memodifikasi komposisi host sebelum pengguna menekan tombol **Apply**.
- **4 Paket Distribusi Resmi**:
  1. `SANTYPE-EDITION-STANDARD.zip` — Edisi After Effects ukuran ringan (~462 KB).
  2. `SANTYPE-EDITION-OFFLINE-AI.zip` — Edisi After Effects lengkap dengan *bundled* mesin transkripsi AI lokal (`whisper-cli` + model GGML + `ffmpeg`, ~312 MB, berjalan 100% offline tanpa internet/API key).
  3. `SANTYPE-PREMIERE-PRO-STANDARD.zip` — Edisi khusus Premiere Pro ukuran ringan (~462 KB).
  4. `SANTYPE-PREMIERE-PRO-OFFLINE-AI.zip` — Edisi khusus Premiere Pro lengkap dengan bundel Offline AI (~312 MB).
- **Status Sistem Lisensi**: Saat ini seluruh *gate* aktivasi/lisensi telah dihapus (`<MainPath>./index.html</MainPath>`) sehingga plugin langsung siap pakai begitu diinstal.

---

## 2. Arsitektur Teknis & Struktur Direktori

```text
SANTYPE-RC2/
├── CSXS/
│   └── manifest.xml             # Konfigurasi ekstensi CEP (AEFT & PPRO, Node.js/CEF flags)
├── index.html                   # Entry point utama panel UI
├── css/
│   └── style.css                # Sistem desain Dark Graphite (#101112) & Light Mode
├── js/
│   ├── ui.js                    # Helper komponen UI & CSInterface bridge
│   ├── app.js                   # Controller aplikasi, state, Preset Library, & tool builders
│   ├── preview.js               # Mesin preview <canvas> 60fps untuk semua modul
│   ├── handwritingEngine.js     # Mesin centerline skeletonization & kurva Bezier (Handwriting)
│   └── hoverTextEngine.js       # Mesin bake posisi karakter cx/cy & jarak hover (Hover Text)
├── host/
│   ├── json2.js                 # Polyfill JSON untuk ExtendScript ES3
│   ├── animcore.js              # Single Source of Truth (TACore): generator expression & kurva
│   └── host.jsx                 # Host ExtendScript ES3 untuk After Effects & Premiere Pro
├── scripts/
│   ├── sync-core.js             # Penjaga sinkronisasi 100% antara animcore.js dan host.jsx
│   ├── audit_es3_reserved.js    # Linter statis pencegah pelanggaran sintaks ES3 di JSX
│   └── build-editions.js        # Builder otomatis 4 paket distribusi ZIP
└── tests/                       # Suite pengujian regresi & unit test per fitur
```

### Prinsip Engineering Utama
1. **Single Source of Truth (`TACore` di `host/animcore.js`)**:
   - File `host/animcore.js` dimuat di dua tempat sekaligus: di sisi browser (`<script src="host/animcore.js">`) untuk merender *preview canvas*, dan di-embed ke dalam `host/host.jsx` untuk membangun *expression* After Effects.
   - Hasilnya, kurva *easing*, *bounce*, *stagger*, dan urutan kata/huruf yang terlihat di *preview panel* dijamin **100% identik secara matematis** dengan hasil di komposisi After Effects.
2. **Kepatuhan Ketat ExtendScript ES3**:
   - Mesin ExtendScript Adobe menggunakan standar ECMAScript 3 (tanpa `let`/`const`, arrow function, template literal, atau akses properti dengan kata kunci cadangan seperti `.char`, `.default`, `.class`, `.float`).
   - Script `scripts/audit_es3_reserved.js` memastikan `0` pelanggaran ES3 di seluruh kode `host/`.
3. **Kompatibilitas Lintas Host (After Effects & Premiere Pro)**:
   - Di **After Effects (`AEFT`)**: Memanipulasi `CompItem`, `TextLayer`, `ShapeLayer`, `Text Animator`, `Expression Selector`, dan `TrackMatteType`.
   - Di **Premiere Pro (`PPRO`)**: Mengelola *Sequence*, klip grafis (*Essential Graphics / MOGRT / Text Graphic*), trek subtitle, dan efek transformasi (`Motion` / `Transform` / `Gaussian Blur`) melalui QE DOM & scripting standar PPRO.

---

## 3. Daftar Lengkap Kategori & Fitur (Modul)

### Kategori 1: Core Animation (Animasi Inti)
1. **Intro Animation (`intro`)**:
   - Menganimasikan kemunculan teks per **Karakter**, **Kata**, **Kata (Per Huruf)**, **Baris**, atau **1 Kalimat Utuh**.
   - Kontrol lengkap: Arah geser (*Up, Down, Left, Right*), Jarak (`dist`), *Opacity*, *Scale*, *Rotation*, *Blur*, *Tracking*, *Color Animation* (Fill/Stroke/Pulse), *Bounce* & frekuensi pantulan, *Stagger*, *Grouping*, serta urutan (*Normal, Reverse, Random*).
   - Mendukung sistem **Multi-Rule** (menargetkan kata/baris tertentu dengan gaya berbeda dalam satu layer, misal Kata `1-2` muncul dari bawah sementara Kata `3` *scale-up* dengan warna kuning).
2. **Outro Animation (`outro`)**:
   - Menganimasikan kepergian teks menjelang `outPoint` layer dengan parameter yang simetris dengan Intro, tanpa merusak animasi Intro yang sudah terpasang pada layer yang sama.
3. **Dynamic Text Box (`box`)**:
   - Membuat kotak latar belakang (*background box*) berbasis `ShapeLayer` yang otomatis mengikuti ukuran `sourceRectAtTime` teks (termasuk sudut membulat `roundness`, `padding X/Y`, `fill`, `stroke`, dan animasi masuk/keluar kotak).
4. **Preset Library (`presets`)**:
   - Pustaka preset lintas modul (Intro, Outro, Box, Subtitle, Handwriting, dll.) dengan pratinjau langsung (*hover to preview*), pencarian, filter kategori, serta fitur **Save Current as Preset** dan ekspor/impor JSON.

---

### Kategori 2: Subtitle & AI Workflow
5. **Subtitle Studio & Offline AI Auto-Caption (`subtitle`)**:
   - **Impor & Editor SRT**: Memuat file `.srt`, mengedit teks & *timecode*, menggabungkan/memecah baris, serta merender ke timeline sebagai *Text Layer* dengan gaya tipografi & animasi preset.
   - **Offline AI Speech-to-Text**: Mengekstrak audio langsung dari layer video/audio yang dipilih di timeline After Effects atau Premiere Pro menggunakan `ffmpeg`, lalu menjalankan transkripsi lokal dengan `whisper-cli` (mendukung pemilihan bahasa, jumlah kata maksimal per baris, dan durasi cue) tanpa koneksi internet.

---

### Kategori 3: Text Utilities & Layout Tools
6. **Split Text (`split-text`)**:
   - Memecah satu *Text Layer* menjadi beberapa layer terpisah berdasarkan **Karakter**, **Kata**, atau **Baris** sambil mempertahankan posisi visual yang presisi di komposisi.
7. **Text Counter / Number Rig (`counter`)**:
   - Pembuat animasi angka berjalan (uang, persentase, penghitung statistik, timer) dengan pemisah ribuan, desimal, prefix/suffix, dan kontrol kurva.
8. **Kinetic Typography & Path / Layout Tools**:
   - Alat bantu tata letak tipografi dinamis untuk mempercepat pembuatan motion graphics modern.

---

### Kategori 4: Creative Motion *(Kategori Baru)*
9. **Handwriting Animation (`handwriting-anim`)** *(Selesai — Fase 1 s/d 4)*:
   - Mengubah *Text Layer* (dengan **font apa pun**, dioptimalkan khusus untuk font *Handwriting / Script / Cursive / Calligraphy*) menjadi animasi goresan menulis tangan sejati di sepanjang **garis tengah huruf (*centerline*)**, bukan sekadar *outline contour*.
   - **Pipeline Teknis**:
     1. *Rasterize* teks di `<canvas>` (atau fallback kontur vektor hibrida dari AE `Create Shapes from Text` untuk font kustom/Adobe Fonts).
     2. *Zhang-Suen Skeletonization (Thinning)* + pembersihan piksel sudut (*corner cleanup*) + pemangkasan cabang pendek (*spur pruning*).
     3. *Cursive Stroke Chaining* (menyambung kembali segmen huruf sambung di persimpangan loop agar goresan tidak terputus) + deteksi titik `i/j` untuk ditulis terakhir.
     4. Penyederhanaan *Ramer-Douglas-Peucker (RDP)* + *Catmull-Rom to Bezier smoothing*.
     5. Perhitungan ketebalan otomatis berbasis *2D Chamfer Distance Transform* (persentil ke-90) untuk menutupi *downstroke* tebal font kaligrafi.
     6. Pembuatan `ShapeLayer` + `Trim Paths` di After Effects dengan pilihan mode **Matte on Text** (*Alpha Matte* di atas teks asli), **Stroke Only** (gaya pena langsung), dan opsi **Connected** (menyambung jembatan antar huruf dalam satu kata).
10. **Hover Reactive Text (`hover-text`)** *(Sedang Berjalan — Fase 1 Selesai, Fase 2–4 Berikutnya)*:
    - Membuat efek interaktif berbasis jarak (*proximity/hover*) terhadap layer kontrol Null ("kursor hover") dengan slider `Radius`, `Softness`, `Trail`, dan *Guide Layer* lingkaran.
    - **Mode A (Animator 1 Layer)**: Mem-bake koordinat pusat karakter `cx[]` dan `cy[]` dari pengukuran `<canvas>` `measureText` (dengan kerning prefix) + `sourceRectAtTime(txt.inPoint, false)` ke dalam *Expression Selector* tanpa ketergantungan melingkar.
    - **Mode B (Per-Character Layers)**: Memecah teks per huruf dengan ekspresi jarak langsung dan fitur *Swap Char on Hover*.
    - Dilengkapi *Auto Motion* bawaan (`None`, `Sweep`, `Wiggle`), tombol **Re-bake**, dan fitur debug visual **Show Character Centers**.

---

## 4. Poin Kekuatan untuk Diskusi Strategi Produk

- **Zero-Footprint Preview**: Semua fitur (termasuk *Handwriting* dan *Hover Reactive Text*) memiliki simulasi `<canvas>` 60fps di dalam panel CEP, sehingga pengguna dapat bereksperimen secara instan tanpa mengotori *Undo History* atau memperlambat komposisi After Effects.
- **100% Native After Effects Output**: Semua hasil akhir yang dibangun di timeline AE menggunakan komponen bawaan AE (`Text Animator`, `Expression Selector`, `Shape Layer`, `Trim Paths`, `Slider Control`), sehingga file proyek `.aep` dapat dibuka atau dirender di komputer lain **tanpa harus menginstal plugin SANTYPE**.
- **Offline-First & Tanpa Ketergantungan Cloud**: Baik mesin animasi, *centerline vectorization*, maupun *AI Auto-Caption* berjalan 100% lokal di perangkat pengguna.
