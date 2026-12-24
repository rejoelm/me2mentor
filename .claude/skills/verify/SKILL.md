---
name: verify
description: Memeriksa Me2Mentor dari ujung ke ujung di peramban sungguhan, dari uji backend sampai pendaftaran mentor di layar HP dan desktop. Pakai setiap kali HTML, CSS, JavaScript, atau Apps Script berubah, sebelum bilang pekerjaan selesai, sebelum membuka PR, dan sebelum rilis.
---

# Verifikasi Me2Mentor

Dari akar repo, jalankan:

```bash
node .claude/skills/verify/scripts/verifikasi.cjs
```

Skrip ini menjalankan `tools/uji.js`, lalu mendaftar sebagai mentor lewat mode contoh (`/daftar?demo`) di lebar 390px dan 1280px, tema terang dan gelap. Tidak ada data yang dikirim keluar. Selesainya sekitar 20 detik.

## Selesai artinya

1. Baris terakhir berbunyi `SEMUA LULUS`. Kalau ada `GAGAL`, perbaiki penyebabnya, jangan melonggarkan pemeriksaannya, lalu jalankan lagi.
2. Tangkapan layar sudah dibuka dan dilihat. Folder-nya tercetak di akhir. Minimal lihat `hp-terang-2-terisi`, `hp-gelap-3-menunggu`, dan `desktop-terang-4-disetujui`: teks tidak terpotong, tidak bertumpuk, dan terbaca di tema gelap.
3. Kalau tampilan berubah, pemeriksa merek juga lulus: `python3 .claude/skills/me2mentor-brand/scripts/periksa.py .`

Tulis hasilnya di PR: baris terakhir skrip dan apa yang terlihat di tangkapan layar.

## Yang tidak diperiksa

Masuk dengan Google sungguhan, Apps Script yang sudah terpasang, dan email verifikasi. Ketiganya baru bisa diuji setelah `endpoint` dan `googleClientId` terisi di `assets/config.js`. Jangan menyebutnya sudah teruji sebelum dicoba di situs yang tayang.

## Kalau alur pendaftaran berubah

Perbarui `scripts/verifikasi.cjs` di PR yang sama. Untuk perbaikan bug, tambahkan dulu pemeriksaan yang gagal karena bug itu.
