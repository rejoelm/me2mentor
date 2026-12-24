# me2mentor.delfolks.org

Me2Mentor: pertemuan mentor–mentee alumni SMA Unggul Del ("Kopi 30 Menit") lewat Google Meet. Program Del Folks, dipisah dari situs studi delfolks.org.

- Situs statis, GitHub Pages, tanpa build. Domain di berkas `CNAME`.
- Tahap 1 (dibuka 4 Januari 2027): pendaftaran alumni. Satu akun Google bisa menjadi mentee, mentor, atau keduanya. Mentee menulis satu kebutuhan, mentor mengisi profil dan waktu kosong, lalu perwakilan angkatan memverifikasi sekali.
- Tahap 2 (pilot 1 Februari 2027): pencocokan, Papan Kebutuhan, dan undangan Google Meet.

## Halaman

| Alamat | Berkas | Isi |
| --- | --- | --- |
| `/` | `index.html` | Tentang: cara kerja, sepuluh bidang, aturan singkat |
| `/daftar` | `daftar.html` | Masuk dengan Google, pilih peran, kebutuhan mentee, profil mentor, status verifikasi, antrean verifikator. `?sebagai=mentee` atau `?sebagai=mentor` melewati pilihan peran |
| `/kode-etik` | `kode-etik.html` | Kode etik |
| `/privasi` | `privasi.html` | Pemberitahuan privasi |

`/daftar?demo` menampilkan contoh tampilan dengan backend tiruan di peramban; tidak ada data yang dikirim.

## Berkas

- `BRAND.md`: panduan merek bergambar.
- `.claude/skills/me2mentor-brand/`: skill merek untuk asisten AI, sumber dari `merek/` dan `icons/`.
- `AGENTS.md`, `CLAUDE.md`: petunjuk repo untuk asisten AI.
- `merek/`: warna, huruf, komponen, ikon, dan logo. Dipasang oleh skill; jangan diubah langsung.
- `assets/situs.css`: gaya khusus halaman pendaftaran.
- `assets/me2mentor.js`: fungsi halaman pendaftaran.
- `assets/config.js`: `endpoint` (URL `/exec` Apps Script) dan `googleClientId`. Selama keduanya kosong, halaman Daftar hanya menampilkan tanggal buka.
- `apps-script/`: backend Apps Script milik akun Del Folks. Langkah pemasangannya ada di `apps-script/README.md`.
- `tools/uji.js`: uji backend tanpa Google, `node tools/uji.js`.

## Domain

Catatan DNS di Cloudflare (zona delfolks.org): `CNAME` `me2mentor` → `rejoelm.github.io`, mode *DNS only* (awan abu-abu) supaya GitHub bisa membuat sertifikat HTTPS. Di repo: Settings → Pages → Source `main` / root, Custom domain `me2mentor.delfolks.org`, lalu centang *Enforce HTTPS* setelah sertifikat terbit.
