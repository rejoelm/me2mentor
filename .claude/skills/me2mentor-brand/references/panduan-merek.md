# Panduan merek Me2Mentor

Isi: [Tiga prinsip](#tiga-prinsip), [Suara](#suara), [Logo](#logo), [Warna](#warna), [Tipografi](#tipografi), [Ikonografi](#ikonografi), [Bentuk dan ruang](#bentuk-dan-ruang), [Material](#material), [Gerak](#gerak), [Aksesibilitas](#aksesibilitas)

Me2Mentor mempertemukan alumni SMA Unggul Del untuk satu obrolan 30 menit tentang satu keputusan. Tampilannya mengikuti satu gagasan: **yang besar merangkul yang kecil, dan bersama-sama menjadi M2M.** Setiap aturan di bawah berasal dari sana.

## Tiga prinsip

- **Warna milik orang, tinta milik tombol.** Biru `mentee` dan ungu `mentor` hanya menandai orang. Semua yang bisa ditekan memakai `aksi`. Dengan begitu warna selalu berarti sesuatu.
- **Satu halaman, satu tindakan.** Paling banyak satu tombol utama per layar. Tindakan lain memakai tombol kedua atau tautan bergaris bawah.
- **Lengkung untuk orang, persegi untuk informasi.** Foto dan inisial selalu dalam bentuk lengkung berkaki rata. Kartu dan kolom isian tetap persegi bersudut bulat.

## Suara

- Tulis kalimat pendek, kata sehari-hari, huruf kapital hanya di awal kalimat. Contoh: "Minta sesi", bukan "Ajukan Permohonan Mentoring".
- Sapa dengan "Anda". Pakai "kalian" hanya saat berbicara kepada mentor dan mentee sekaligus.
- Tombol menyebut hasilnya: "Setujui", "Belum bisa", "Daftar jadi mentor". Jangan "OK" atau "Kirim".
- Penolakan selalu netral: "Belum bisa", bukan "Ditolak". Jangan menyebut siapa yang salah.
- Waktu ditulis "19.30 WIB", tanggal "Selasa, 9 Februari 2027".
- Judul menyebut isi atau tindakannya: "Tanya alumni Del yang pernah mengalaminya". Hindari semboyan berpasangan seperti "Satu kopi, satu keputusan", yang bisa dipakai layanan mana pun.
- Beri contoh nyata, misalnya pertanyaan yang benar-benar mungkin diajukan, bukan daftar kategori saja.
- Tanpa emoji. Wajah pada logo sudah cukup ramah.
- Nama layanan ditulis **Me2Mentor** di dalam kalimat dan **me2mentor** hanya di dalam logo.

## Logo

- Pakai `web/merek/logo/logo.svg` di atas latar terang dan `logo-latar-gelap.svg` di atas latar gelap.
- Pilih potongan menurut tinggi lambang: `lambang-besar` untuk 48px ke atas, `lambang-sedang` untuk 20 sampai 47px, `lambang-kecil` di bawah 20px. Wajah hilang di ukuran kecil karena hanya akan menjadi bintik.
- Pakai `logo-kecil` untuk bilah atas situs, di mana lambang setinggi 20 sampai 47px.
- `logo-huruf-m` hanya untuk bahan promosi yang lebar, misalnya spanduk. Jangan dipasang berdekatan dengan logo utama.
- Sisakan ruang kosong setebal dua garis ungu di setiap sisi.
- Untuk stempel atau cetak satu warna, pakai `lambang-satu-tinta`.
- Wajah utama adalah wajah senang. Ekspresi lain di `web/merek/ekspresi/` hanya untuk pesan dan stiker, tidak menggantikan logo.
- Mentor selalu di kiri. Jangan dibalik, ditarik, dimiringkan, atau diganti warnanya.

## Warna

- Halaman memakai `latar`. Kelompokkan isi dengan `latar-2`, bukan dengan garis. `garis` hanya untuk pemisah di dalam kartu.
- Teks utama `tinta`, teks pendukung `tinta-2`. Tidak ada abu-abu ketiga.
- `mentee` dan `mentor` dipakai untuk bidang besar dan garis logo. Untuk teks kecil pakai `mentee-teks` dan `mentor-teks`.
- Jangan membuat gradasi dari biru ke ungu. Kedua warna saling mengait, tidak melebur.
- `sukses`, `peringatan`, dan `galat` selalu ditemani ikon atau kata. Warna saja tidak cukup bagi pembaca buta warna.

## Tipografi

- **Outfit** untuk 22px ke atas, bobot 600. Lengkung huruf m dan n senada dengan logo, dan logotype memakai huruf yang sama.
- **Plus Jakarta Sans** untuk 20px ke bawah, sama dengan delfolks.org. Huruf a dua tingkat lebih mudah dibaca saat kecil.
- Spasi huruf mengikuti ukuran: `tampil` -0.025em, `judul-1` -0.02em, `judul-2` -0.012em, `isi` 0, `keterangan` +0.01em. Jangan memakai satu nilai untuk semua ukuran.
- Jarak baris berlawanan dengan ukuran: 1.05 di `tampil`, 1.6 di `isi`.
- Tegaskan dengan bobot (`isi-tegas`), bukan dengan huruf miring, huruf kapital semua, atau warna.
- Semua ukuran memakai rem supaya ikut pengaturan ukuran teks pembaca. Batasi baris `isi` sampai 68 karakter.
- Angka jam dan tanggal di dalam slot memakai `font-variant-numeric: tabular-nums` supaya tidak bergeser.
- Di ponsel, `tampil` turun ke `judul-1`.

## Ikonografi

- Ikon membantu memilih atau mengenali status. Jangan memasang ikon di setiap judul atau butir daftar hanya sebagai hiasan.
- Pakai 30 ikon di `web/merek/ikon.svg`. Jangan mencampur dengan pustaka lain. Kalau ada kebutuhan baru, gambar dengan aturan yang sama.
- Kotak 24, isi 20, garis 2, sambungan bulat, ujung garis rata. Ujung bulat hanya untuk mata.
- Setiap lengkung adalah setengah lingkaran dengan kaki tegak, seperti pada logo.
- Ikon memakai warna teks di sebelahnya, tidak pernah berwarna sendiri.
- Ukuran: 20px di dalam tombol, 24px di baris isi, 28px paling besar. Untuk gambar yang lebih besar, pakai lambang atau lengkung foto.
- Ikon `mentor` dan `mentee` hanya berbeda tinggi, jadi selalu tulis labelnya.
- Ikon tanpa label hanya boleh untuk `cari`, `tolak` (sebagai tutup), dan `pengingat`, dan tetap butuh nama untuk pembaca layar.

## Bentuk dan ruang

- Jarak hanya dari skala `ruang-1` sampai `ruang-8`.
- Sudut sepusat: sudut dalam sama dengan sudut luar dikurangi jarak isinya. Kartu `radius-l` (28) berisi `ruang-4` (16), jadi unsur di dalamnya `radius-m` (12).
- Tombol dan slot waktu berbentuk kapsul, `radius-penuh`. Bidang sentuh paling kecil 44 x 44px.
- Mentor memakai lengkung besar, mentee lengkung kecil. Saat keduanya setuju, dua lengkung merapat dan membentuk m seperti logo.

## Material

- Bilah atas tembus pandang: `latar` 72 persen dengan kabur 20px. Isi halaman lewat di bawahnya, tanpa garis pemisah.
- Hanya satu lapis tembus pandang di satu tempat. Lembar dan kartu selalu padat.
- `angkat-1` untuk kartu yang bisa ditekan, `angkat-2` untuk lembar dan dialog. Benda yang diam tidak berbayang.

## Gerak

- Tanggapi saat jari menyentuh, bukan saat dilepas. Tombol mengecil ke 0,97 dalam 80ms.
- Gerak memakai pegas, bukan durasi tetap. Bawaan: redaman 1, respons 0,35 detik, tanpa pantulan (`--pegas` di bundle.css).
- Pantulan kecil, redaman 0,8 (`--pegas-lempar`), hanya setelah benda dilempar dengan jari atau saat dua lengkung merapat.
- Lembar mengikuti jari satu banding satu, meneruskan kecepatan jari saat dilepas, dan bisa ditangkap lagi di tengah jalan. Di ujung geraknya, lembar menahan perlahan.
- Benda keluar lewat jalan yang sama dengan masuknya.
- Satu momen gembira saja: dua lengkung merapat dan tersenyum saat sesi terjadwal. Tidak ada confetti.

## Aksesibilitas

- Teks minimal 4,5:1 dan tepi kendali minimal 3:1 di kedua tema.
- Cincin fokus `fokus`, 3px padat, jarak 2px. Jangan dihilangkan.
- Kalau pembaca memilih gerak dikurangi, pegas dan pengecilan tombol mati; perubahan warna dan wajah tetap ada.
- Kalau pembaca memilih transparansi dikurangi, bilah atas menjadi padat.
