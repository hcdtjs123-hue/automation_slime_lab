# HOW TO RUN PROJECT

Dokumen ini fokus ke cara menjalankan project ini di lokal.

## Prasyarat

Pastikan di mesin lokal sudah ada:

- Node.js
- `pnpm` atau `npm`

## Setup Lokal

Masuk ke folder project lalu install dependency:

```bash
pnpm install
```

Install browser Playwright:

```bash
pnpm run install:browsers
```

## File Yang Perlu Disiapkan

Sebelum run, siapkan 2 file ini:

- `.env`
- `params.json`

Kalau `.env` belum ada, buat dari template:

```bash
cp .env.example .env
```

## Variabel Yang Harus Diganti di `.env`

Ubah nilai berikut sesuai akun dan environment lokal Anda:

- `SLIMELAB_URL`
  Isi domain/path login tanpa `https://`.
  Contoh: `popcorn-pos.com/Admin`
- `SLIMELAB_STORE`
  Nama store saat login.
- `SLIMELAB_NIK`
  NIK login.
- `SLIMELAB_PASSWORD`
  Password login.

Variabel opsional:

- `SLIMELAB_DELAY`
  Delay antar aksi dalam milidetik. Default aman: `1500`.
- `SLIMELAB_START_DATE`
  Dipakai hanya kalau `params.json` tidak digunakan.
- `SLIMELAB_END_DATE`
  Dipakai hanya kalau `params.json` tidak digunakan.
- `SLIMELAB_PARAMS`
  Path file params lain kalau tidak mau memakai `params.json` default.

Contoh `.env`:

```ini
SLIMELAB_URL=popcorn-pos.com/Admin
SLIMELAB_STORE=Slime Lab
SLIMELAB_NIK=000000
SLIMELAB_PASSWORD=ganti-password-anda
SLIMELAB_DELAY=1500
```

## Isi `params.json`

File ini menentukan tanggal export yang akan dijalankan saat run lokal.

Contoh:

```json
{
  "exportPlan": [
    { "startDate": "12-04-2026", "endDate": "12-04-2026" }
  ]
}
```

Format tanggal wajib `DD-MM-YYYY`.

Kalau ingin banyak export dalam satu kali run:

```json
{
  "exportPlan": [
    { "startDate": "12-04-2026", "endDate": "12-04-2026" },
    { "startDate": "13-04-2026", "endDate": "15-04-2026" }
  ]
}
```

## Cara Run di Lokal

Jalankan:

```bash
pnpm start
```

Atau:

```bash
npm start
```

Kalau ingin pakai file params lain:

```bash
pnpm start params-april.json
```

## Output

Hasil export akan disimpan di:

```text
output/slime_lab/
```

Contoh nama file:

- `slime_lab-12-04-2026.xlsx`
- `slime_lab-13-04-2026__15-04-2026.xlsx`

## Catatan

- Browser akan terbuka saat script jalan karena mode-nya bukan headless.
- Kalau `params.json` ada, tanggal dari file itu yang dipakai.
- Kalau `params.json` tidak ada, project akan fallback ke `SLIMELAB_START_DATE` dan `SLIMELAB_END_DATE`, lalu ke tanggal hari ini.
