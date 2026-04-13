# Slime Lab Export Automation

Proyek otomatisasi menggunakan **Playwright** dan **TypeScript** untuk mengunduh laporan transaksi (*Report Invoice*) dari sistem Popcorn POS (Slime Lab).

Script ini akan secara otomatis:
1. Membuka browser (Google Chrome / Chromium).
2. Login ke sistem.
3. Menuju halaman **Reports > Transaction**.
4. Mengisi filter *Date Range* sesuai konfigurasi.
5. Menekan *Export with Detail*.
6. Menyimpan file hasil ekstrak `.xlsx` ke dalam folder `output/`.

---

## 🛠 Prasyarat

Pastikan komputer/server Anda sudah terinstall perangkat lunak berikut:
- **Node.js** (Rekomendasi versi LTS v18 atau v20)
- **pnpm** atau **npm**

---

## 🚀 Instalasi

1. **Clone repositori** atau masuk ke dalam folder proyek:
   ```bash
   cd slime_lab
   ```

2. **Install semua dependensi**:
   ```bash
   pnpm install
   # atau jika memakai npm:
   npm install
   ```

3. **Install Browser Playwright** (jika ini pertama kali Anda menggunakan Playwright):
   ```bash
   pnpm run install:browsers
   # atau
   npm run install:browsers
   ```

---

## ⚙️ Konfigurasi Environment (`.env`)

Script ini membutuhkan kredensial login. Buat file `.env` di root proyek (sejajar dengan `package.json`), atau gandakan dari template `.env.example`:

```bash
cp .env.example .env
```

Isi file `.env` dengan data yang benar:

```ini
SLIMELAB_URL=popcorn-pos.com/Admin
SLIMELAB_STORE=Slime Lab
SLIMELAB_NIK=006000
SLIMELAB_PASSWORD=owner123

# (Opsional) Delay animasi/jeda antar interaksi dalam milidetik.
# Jika internet lambat, naikkan menjadi 2000 atau 3000.
SLIMELAB_DELAY=1500

# (Opsional) Fallback tanggal jika params.json tidak ada (DD-MM-YYYY)
# SLIMELAB_START_DATE=12-04-2026
# SLIMELAB_END_DATE=12-04-2026
```

---

## 📅 Konfigurasi Multipel Ekspor (`params.json`)

Anda bisa mengunduh lebih dari satu periode (*range* tanggal) dalam satu kali jalan menggunakan file `params.json`. Buat file `params.json` di root proyek seperti berikut:

```json
{
  "exportPlan": [
    { "startDate": "01-03-2026", "endDate": "30-03-2026" },
    { "startDate": "01-04-2026", "endDate": "05-04-2026" }
  ]
}
```

**Prioritas Skema Pengambilan Tanggal:**
1. ✅ Membaca dari `params.json` jika file tersedia (direkomendasikan).
2. 🔄 Membaca `SLIMELAB_START_DATE` dari `.env` (jika `params.json` dihapus).
3. ⚠ Jika keduanya kosong, script secara **otomatis mengekspor HARI INI** (00:00 - 23:59).

---

## ▶️ Menjalankan Script

Untuk memulai automasi, jalankan perintah ini di terminal:

```bash
pnpm start
# atau
npm start
```

Anda juga bisa mem-passing file parameter custom (berguna jika Anda memisahkan file parameter per minggu/bulan):

```bash
pnpm start params-maret.json
```

**Hasil Download:**
Bisa ditemukan di folder laporan `output/slime_lab/`. Setiap ekspor akan diberi nama file yang jelas. Contoh:
- `slime_lab-12-04-2026.xlsx`
- `slime_lab-01-03-2026__30-03-2026.xlsx`

---

## 📂 Struktur Proyek

```text
slime_lab/
├── .env                # File kredensial & delay (Jangan di-commit!)
├── params.json         # File array data tanggal yang mau diunduh
├── package.json        
├── playwright.config.ts 
├── tsconfig.json       # Konfigurasi TypeScript
├── output/             # Hasil ekstraksi excel masuk ke sini
└── src/
    ├── date.ts         # Logic parsing format & split tanggal
    ├── ocnfig.ts       # Manajemen environment fallback
    ├── params.ts       # Validator dan loader untuk params.json
    ├── playwright-helper.ts # Fungsi utility Playwright (sleep, click)
    ├── slime-export.ts # Entry Point file UTAMA! (Loop eksekutor)
    └── slimelab-actions/ # Action modular
        ├── export.ts   # Flow memilih custom range, klik apply, download
        ├── index.ts    # Barrel eksport action
        ├── login.ts    # Flow mengisi credential
        └── navigation.ts # Flow navigasi sidebar Sidebar -> Report
```
