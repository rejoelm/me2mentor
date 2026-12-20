# me2mentor.delfolks.org

Me2Mentor: pertemuan mentor–mentee alumni SMA Unggul Del ("Kopi 30 Menit") lewat Google Meet. Program Del Folks, dipisah dari situs studi delfolks.org.

- Situs statis, GitHub Pages, tanpa build. Domain di berkas `CNAME`.
- Tahap 1 (dibuka 4 Januari 2027): pendaftaran mentor. Alumni masuk dengan Google, mengisi profil dan waktu kosong, lalu diverifikasi perwakilan angkatan.
- Tahap 2 (pilot 1 Februari 2027): pencocokan, Papan Kebutuhan, dan undangan Google Meet.

## Halaman

| Alamat | Berkas | Isi |
| --- | --- | --- |
| `/` | `index.html` | Tentang: cara kerja, untuk siapa, sepuluh bidang, aturan singkat |
| `/daftar` | `daftar.html` | Masuk dengan Google, profil mentor, status verifikasi, antrean verifikator |
| `/kode-etik` | `kode-etik.html` | Kode etik |
| `/privasi` | `privasi.html` | Pemberitahuan privasi |

`/daftar?demo` menampilkan contoh tampilan dengan backend tiruan di peramban; tidak ada data yang dikirim.

## Berkas

- `assets/dasar.css`: gaya dasar yang diambil dari situs delfolks.org (warna, kerangka halaman, tombol, formulir `.isi`).
- `assets/me2mentor.css`, `assets/me2mentor.js`: kelas dan fungsi Me2Mentor, semuanya berawalan `mm-`.
- `assets/config.js`: `endpoint` (URL `/exec` Apps Script) dan `googleClientId`. Selama keduanya kosong, halaman Daftar hanya menampilkan tanggal buka.
- `apps-script/`: backend Apps Script milik akun Del Folks. Langkah pemasangannya ada di `apps-script/README.md`.
- `tools/uji.js`: uji backend tanpa Google, `node tools/uji.js`.

## Domain

Catatan DNS di Cloudflare (zona delfolks.org): `CNAME` `me2mentor` → `rejoelm.github.io`, mode *DNS only* (awan abu-abu) supaya GitHub bisa membuat sertifikat HTTPS. Di repo: Settings → Pages → Source `main` / root, Custom domain `me2mentor.delfolks.org`, lalu centang *Enforce HTTPS* setelah sertifikat terbit.
