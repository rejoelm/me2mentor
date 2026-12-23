---
name: me2mentor-brand
description: Menerapkan merek Me2Mentor (logo Rangkul, warna, huruf, ikon, gerak, gaya tulisan) pada situs me2mentor.delfolks.org, halaman, email, poster, slide, atau komponen Me2Mentor dan Del Folks mentoring. Pakai juga untuk memeriksa apakah tampilannya sudah sesuai merek.
---

# Merek Me2Mentor

Me2Mentor mempertemukan alumni SMA Unggul Del untuk satu obrolan 30 menit tentang satu keputusan. Semua aturan tampilannya turun dari satu gagasan: **yang besar merangkul yang kecil, dan bersama-sama menjadi M2M.**

Nilai warna, huruf, dan ruang sudah jadi di `web/merek/token.css`. Pakai yang ada di sana, jangan menebak nilai baru, supaya halaman yang dibuat hari ini dan enam bulan lagi terlihat satu keluarga.

## Isi folder

| Berkas | Kapan dibuka |
|---|---|
| `web/` | Berkas yang disalin ke situs: token, komponen, ikon, font, logo, favicon, gambar pratinjau |
| `scripts/pasang.py` | Menyalin `web/` ke folder situs |
| `scripts/periksa.py` | Memeriksa halaman terhadap aturan merek |
| `references/pola-halaman.md` | Sebelum menulis HTML: kerangka halaman dan potongan tiap komponen |
| `references/migrasi.md` | Saat mengubah halaman lama di repo `rejoelm/me2mentor` |
| `references/token.md` | Mencari nama token, gaya huruf, atau ikon |
| `references/panduan-merek.md` | Aturan lengkap, terutama logo, suara, dan bahan di luar situs |
| `contoh/beranda.html` | Contoh halaman utuh yang lolos pemeriksaan |

## Lima aturan yang paling sering dilanggar

1. **Warna milik orang, tinta milik tombol.** Biru `--mentee` dan ungu `--mentor` hanya menandai orang: bingkai foto dan label peran. Tombol, tautan, dan pilihan aktif memakai `--aksi`. Kalau tombol ikut biru, biru tidak lagi berarti mentee.
2. **Tidak ada gradasi biru ke ungu.** Pada logo kedua garis saling mengait, tidak melebur. Gradasi juga membuat halaman terlihat seperti templat.
3. **Satu tombol utama per layar.** Sisanya `.tombol.kedua` atau tautan `.tombol.tenang`.
4. **Foto dan inisial orang selalu di dalam `.lengkung`**, bukan lingkaran. Mentor besar di kiri, mentee kecil di kanan. Bentuk ini yang membuat halaman dikenali sebagai Me2Mentor tanpa logo.
5. **Kata sederhana dan penolakan yang netral.** "Minta sesi", "Belum bisa". Bukan "Ajukan permohonan" atau "Ditolak".

## Langkah untuk situs

1. Tentukan folder situs. Untuk repo `rejoelm/me2mentor`, buat cabang baru; jangan langsung ke `main` karena `main` adalah situs yang tayang.
2. Pasang berkas merek:

   ```bash
   python3 scripts/pasang.py /jalur/ke/situs
   ```

   Skrip menulis folder `merek/`, `icons/`, `favicon.ico`, dan `site.webmanifest`. Berkas lama yang berbeda disalin dulu ke `.merek-cadangan/`; hapus folder itu sebelum commit.
3. Buka `references/pola-halaman.md`. Untuk halaman lama, buka juga `references/migrasi.md`.
4. Tulis halaman dengan kelas yang ada. Kalau perlu gaya baru, taruh di CSS situs dan pakai `var(--…)`; jangan mengubah isi folder `merek/`, karena akan tertimpa saat dipasang ulang.
5. Periksa:

   ```bash
   python3 scripts/periksa.py /jalur/ke/situs
   ```

   Perbaiki semua SALAH. Baca setiap CEK dan putuskan sendiri; skrip tidak tahu mana tombol yang tersembunyi atau kalimat yang memang perlu.
6. Lihat hasilnya di lebar 390px dan 1280px, tema terang dan gelap. Skrip tidak bisa menilai susunan, jadi langkah ini tidak bisa diganti.

## Memilih logo

| Tinggi lambang | Berkas di `web/merek/logo/` |
|---|---|
| 48px ke atas | `logo.svg`, atau `lambang-besar.svg` tanpa tulisan |
| 20 sampai 47px, misalnya bilah atas | `logo-kecil.svg`, atau `lambang-sedang.svg` |
| Di bawah 20px | `lambang-kecil.svg` |
| Stempel, cetak satu warna | `lambang-satu-tinta.svg` |

Ekspresi tambahan untuk stiker dan pesan ada di `web/merek/ekspresi/`; bukan pengganti logo.

Di latar gelap pakai berkas berakhiran `-latar-gelap`. Pada versi kecil wajahnya sengaja hilang, karena hanya akan menjadi bintik. Jangan menggambar ulang, membalik, memiringkan, atau mengganti warna logo.

## Huruf

`Outfit` untuk 22px ke atas, `Plus Jakarta Sans` untuk 20px ke bawah. Pakai kelasnya (`tampil`, `judul-1`, `judul-2`, `judul-3`, `pengantar`, `isi`, `isi-tegas`, `label`, `keterangan`, `mungil`), karena jarak antarhuruf dan antarbaris sudah diatur menurut ukurannya. Tegaskan dengan bobot, bukan huruf kapital semua atau warna.

## Gerak

Tanggapi saat jari menyentuh, pakai pegas `var(--pegas)`, dan biarkan pengguna memotong gerak di tengah jalan. Lembar dari bawah sudah tersedia di `merek/lembar.js`. Satu momen gembira saja: dua lengkung merapat dan tersenyum saat sesi terjadwal (`.berdua.cocok`).

## Bahan di luar situs

Untuk poster, slide, email, atau unggahan, baca `references/panduan-merek.md` dan ambil nilai dari `references/token.md`. Email tidak memuat font sendiri, jadi pakai urutan cadangan `"Plus Jakarta Sans", Arial, sans-serif` dan logo PNG, bukan SVG.
