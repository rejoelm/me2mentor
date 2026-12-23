# Panduan merek Me2Mentor

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="merek/logo/logo-latar-gelap.svg">
  <img src="merek/logo/logo.svg" alt="Me2Mentor" width="420">
</picture>

Yang besar merangkul yang kecil, dan bersama-sama menjadi M2M: ungu untuk mentor, biru untuk mentee.

Halaman ini ringkasannya. Aturan lengkapnya ada di [panduan merek](.claude/skills/me2mentor-brand/references/panduan-merek.md), dan semua nilai warna, huruf, ruang, serta ikon ada di [daftar token](.claude/skills/me2mentor-brand/references/token.md).

## Lima aturan utama

1. **Warna milik orang, tinta milik tombol.** Biru dan ungu hanya menandai mentee dan mentor. Tombol dan tautan memakai tinta gelap.
2. **Tidak ada gradasi biru ke ungu.** Kedua warna saling mengait, tidak melebur.
3. **Satu tombol utama per layar.**
4. **Foto dan inisial orang selalu di dalam bentuk lengkung**, bukan lingkaran.
5. **Kata sederhana, penolakan yang netral.** "Minta sesi", "Belum bisa".

## Logo

![Bentuk logo, ruang kosong, ukuran, dan larangannya](docs/merek/logo.png)

Berkasnya ada di [`merek/logo/`](merek/logo). Ekspresi untuk stiker ada di [`merek/ekspresi/`](merek/ekspresi).

## Warna

![Warna tema terang dan gelap](docs/merek/warna.png)

## Huruf

**Outfit** untuk 22px ke atas, **Plus Jakarta Sans** untuk 20px ke bawah. Keduanya berlisensi SIL Open Font License dan ada di [`merek/font/`](merek/font).

![Contoh Outfit dan Plus Jakarta Sans](docs/merek/tipografi.png)

## Ikon

Tiga puluh ikon di [`merek/ikon.svg`](merek/ikon.svg), digambar dari lengkung logo.

![Tiga puluh ikon dan aturan gambarnya](docs/merek/ikon.png)

![Ikon aplikasi terang, gelap, dan satu warna](docs/merek/ikon-aplikasi.png)

## Di layar

Nama dan profil pada contoh ini karangan.

![Contoh kartu mentor](docs/merek/kartu-mentor.png)

![Lembar persetujuan: dua lengkung merapat saat sesi terjadwal](docs/merek/lembar.png)

## Mengubah merek

Sumbernya adalah skill di [`.claude/skills/me2mentor-brand/`](.claude/skills/me2mentor-brand/). Ubah di sana, lalu pasang ulang ke situs:

```bash
python3 .claude/skills/me2mentor-brand/scripts/pasang.py .
python3 .claude/skills/me2mentor-brand/scripts/periksa.py .
```
