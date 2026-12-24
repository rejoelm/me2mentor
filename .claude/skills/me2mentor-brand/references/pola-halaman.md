# Pola halaman

Isi: [Kerangka](#kerangka) · [Pembuka](#pembuka) · [Langkah](#langkah) · [Bidang](#bidang) · [Kartu mentor](#kartu-mentor) · [Hari dan jam](#hari-dan-jam) · [Formulir](#formulir) · [Pesan](#pesan) · [Lembar](#lembar) · [Halaman bacaan](#halaman-bacaan)

Salin potongan di bawah, ganti isinya. Contoh utuh ada di `contoh/beranda.html`.

## Kerangka

```html
<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Judul halaman · Me2Mentor</title>
<meta name="description" content="Satu kalimat.">
<meta property="og:title" content="Judul halaman · Me2Mentor">
<meta property="og:image" content="https://me2mentor.delfolks.org/merek/og.png">
<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#ffffff" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#150d26" media="(prefers-color-scheme: dark)">
<link rel="icon" href="/favicon.ico" sizes="32x32">
<link rel="icon" href="/merek/logo/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/icons/apple-touch-icon.png">
<link rel="manifest" href="/site.webmanifest">
<link rel="preload" href="/merek/font/PlusJakartaSans.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/merek/token.css">
<link rel="stylesheet" href="/merek/komponen.css">
</head>
<body>
<a class="lompat" href="#isi">Langsung ke isi</a>
<header class="bilah"><div class="wadah">
  <a class="merek" href="/" aria-label="Me2Mentor, halaman utama"><picture>
    <source srcset="/merek/logo/logo-kecil-latar-gelap.svg" media="(prefers-color-scheme: dark)">
    <img src="/merek/logo/logo-kecil.svg" alt="" width="198" height="28"></picture></a>
  <nav class="menu" aria-label="Utama">
    <a href="/" aria-current="page">Tentang</a>
    <a href="/daftar">Daftar jadi mentor</a>
    <a href="/kode-etik">Kode etik</a>
    <a href="/privasi">Privasi</a>
  </nav>
</div></header>
<main id="isi">
  <section class="bagian"><div class="wadah"> … </div></section>
</main>
<footer class="kaki"><div class="wadah">
  <span>Me2Mentor, program alumni <a href="https://delfolks.org/">Del Folks</a></span>
</div></footer>
</body>
</html>
```

Bagian halaman dipisahkan dengan latar, bukan garis: selang-seling `.bagian` dan `.bagian.lain`. Jangan memuat Google Fonts; font sudah ada di `merek/font/`.

Ikon selalu dari sprite, dan ikut warna teksnya:

```html
<svg class="ikon" aria-hidden="true"><use href="/merek/ikon.svg#kopi"/></svg>
<svg class="ikon kecil" aria-hidden="true"><use href="/merek/ikon.svg#cari"/></svg>
```

## Pembuka

```html
<section class="wadah pembuka">
  <h1 class="tampil">Tanya alumni Del yang pernah mengalaminya</h1>
  <p class="pengantar">Satu atau dua kalimat.</p>
  <div class="aksi-grup"><a class="tombol" href="/daftar">Daftar jadi mentor</a><a class="tombol tenang" href="/kode-etik">Lihat kode etik</a></div>
</section>

<!-- Halaman depan: teks di dalam .kata, gambar lengkung menempel ke bagian berikutnya -->
<section class="wadah pembuka"><div class="kata"> … </div><img class="seni" src="/merek/logo/seni-lengkung.svg" alt="" width="464" height="256"></section>
```

Tanpa label kecil di atas judul. Kalau ada tanggal penting, tulis sebagai kalimat atau `.pesan` di bawah tombol.

## Langkah

```html
<ol class="langkah">
  <li><svg class="ikon" aria-hidden="true"><use href="/merek/ikon.svg#cari"/></svg><h3 class="judul-3">Pilih mentor</h3><p>Satu kalimat.</p></li>
</ol>
```

## Bidang

```html
<ul class="daftar-bidang"><li><svg class="ikon" aria-hidden="true"><use href="/merek/ikon.svg#kedokteran"/></svg>Kedokteran dan kesehatan</li></ul>
```

Pasangan bidang dan ikon: kuliah, luar-negeri, karier-pertama, pindah-karier, kedokteran, teknik, pemerintahan, wirausaha, riset, merantau. Nama lengkapnya ada di `token.md`.

## Kartu mentor

```html
<article class="kartu kartu-mentor">
  <div class="atas">
    <div class="lengkung mentor"><img src="…" alt=""></div>
    <div class="nama"><h3 class="judul-3">Nama</h3><p class="keterangan redup">Alumni angkatan 2016</p></div>
  </div>
  <p class="isi">Satu atau dua kalimat.</p>
  <div class="bidang label"><span class="baris-ikon"><svg class="ikon" aria-hidden="true"><use href="/merek/ikon.svg#riset"/></svg>Riset dan akademik</span></div>
  <p class="keterangan redup">2 sesi tersisa bulan ini.</p>
  <button class="tombol" type="button">Minta sesi</button>
</article>
```

Rincian tambahan memakai `<dl class="rinci"><dt>Kuota</dt><dd>2 sesi per bulan</dd></dl>`. Untuk bar akun, pakai `.lengkung.mentor.kecil`.

Tanpa foto, isi `.lengkung` dengan dua huruf inisial dan beri `aria-hidden="true"`. Letakkan kartu di atas `.bagian.lain` supaya batasnya terlihat. Deretan kartu memakai `.kisi-kartu`; di sana tiap kartu punya satu tombol, dan itu wajar.

## Hari dan jam

```html
<div class="hari" role="group" aria-label="Hari"><button type="button" aria-pressed="true"><span>Sel</span><b>9</b></button><button type="button" disabled><span>Rab</span><b>10</b></button></div>
<div class="slot" role="group" aria-label="Jam"><button type="button" aria-pressed="false">19.30</button></div>
<p class="keterangan redup" aria-live="polite">Selasa, 9 Februari, 19.30 WIB, 30 menit.</p>
```

## Formulir

```html
<div class="kolom">
  <label for="nama">Nama lengkap</label>
  <p class="bantu" id="b-nama">Seperti di rapor.</p>
  <input class="isian" id="nama" name="nama" autocomplete="name" aria-describedby="b-nama e-nama">
  <p class="galat" id="e-nama" hidden></p>
</div>
<fieldset class="kolom"><legend>Bidang</legend>
  <div class="pilihan-grup"><label class="pilihan"><input type="checkbox" name="bidang" value="riset">Riset dan akademik</label></div>
</fieldset>
<label class="centang"><input type="checkbox" name="setuju"> <span>Saya menyetujui <a href="/kode-etik">kode etik</a>.</span></label>
```

Formulir panjang dibagi menjadi beberapa `<fieldset class="babak"><legend class="judul-3">…</legend>`, tanpa nomor. Dua isian pendek yang berkaitan boleh berdampingan di dalam `<div class="berdampingan">`.

Saat salah: tambahkan `.salah` pada `.kolom` dan `aria-invalid="true"` pada isian, lalu tulis apa yang harus dilakukan ("Pilih tahun lulus Anda."), bukan "Kolom wajib diisi".

## Pesan

```html
<div class="pesan sukses" role="status"><svg class="ikon" aria-hidden="true"><use href="/merek/ikon.svg#setuju"/></svg><p><b>Apa yang terjadi.</b> Apa langkah berikutnya.</p></div>
```

Varian: `sukses`, `peringatan`, `galat` (dengan `role="alert"`), atau tanpa varian.

## Lembar

Untuk satu keputusan, misalnya menjawab permintaan. Bukan untuk formulir panjang.

```html
<dialog class="lembar" aria-labelledby="jl">
  <button class="pegangan" type="button" aria-label="Tutup"></button>
  <div class="berdua">
    <div class="lengkung mentor"><span class="inisial">RS</span><svg class="wajah" viewBox="0 0 24 8" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M3 6Q6.5 0 10 6M14 6Q17.5 0 21 6"/></svg></div>
    <div class="lengkung mentee"><span class="inisial">DM</span><svg class="wajah" viewBox="0 0 24 8" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M3 6Q6.5 0 10 6M14 6Q17.5 0 21 6"/></svg></div>
  </div>
  <h2 class="judul-2" id="jl">Dani ingin ngobrol 30 menit</h2>
  <p class="redup">Selasa, 9 Februari, 19.30 WIB.</p>
  <div class="aksi-grup"><button class="tombol" type="button" id="setuju">Setujui</button><button class="tombol kedua" type="button" data-tutup>Belum bisa</button></div>
</dialog>
<script src="/merek/lembar.js"></script>
<script>
var d=document.querySelector("dialog.lembar"),l=Me2Lembar(d);
document.getElementById("buka").onclick=l.buka;
document.getElementById("setuju").onclick=function(){d.querySelector(".berdua").classList.add("cocok")};
</script>
```

## Halaman bacaan

Kode etik, privasi, dan tulisan panjang: `<div class="wadah"><article class="bacaan">…</article></div>`. Judul, daftar, dan tabel di dalamnya sudah bergaya. Judul halaman tetap `<h1 class="judul-1">`.
