# Migrasi situs me2mentor yang lama

Halaman versi pertama (Desember 2026) memakai `assets/dasar.css` dan `assets/me2mentor.css`, diturunkan dari delfolks.org. Formulirnya dipakai `assets/me2mentor.js` lewat id dan beberapa kelas, dan ada uji di `tools/uji.js`.

## Urutan

1. Cabang baru, lalu `pasang.py`.
2. Ganti `<head>`, header, dan footer di `index.html`, `daftar.html`, `kode-etik.html`, `privasi.html`, `404.html` menurut `pola-halaman.md`. Pertahankan skrip alamat bersih di awal `<head>`, `config.js`, dan elemen `.k-dibuka` serta `.k-pencocokan`.
3. Ganti kelas menurut tabel. **Jangan mengubah `id`**, karena JavaScript bergantung padanya.
4. Cari kelas yang dibuat JavaScript (`buat('…', 'mm-…')`, `className`) dan ganti dengan pasangan yang sama.
5. Hapus aturan yang sudah tidak dipakai dari CSS lama. Kalau habis, hapus berkasnya beserta tautannya.
6. Jalankan `node tools/uji.js`, `periksa.py`, lalu coba `/daftar?demo` dari awal sampai terkirim.

## Kelas

| Lama | Baru |
|---|---|
| `.topbar > .in` | `.bilah > .wadah` |
| `.brand` | `.merek` dengan `logo-kecil.svg` |
| `.nav` | `.menu` |
| `main.prose` di halaman bacaan | `.wadah > .bacaan` |
| `.btn` | `.tombol` |
| `.btn.ghost` | `.tombol.kedua`, atau `.tombol.tenang` untuk tautan pendukung |
| `.btn.bahaya` | `.tombol` di dalam lembar konfirmasi yang menjelaskan akibatnya |
| `.mm-hero`, `.lead` | `.pembuka`, `.pengantar` |
| `.mm-tahap` | hapus; tulis tahapnya sebagai kalimat |
| `.mm-langkah` dengan angka bergradasi | `.langkah` dengan ikon |
| `.mm-chips`, `.mm-chip` | `.daftar-bidang` di halaman, `.bidang` di kartu |
| `.mm-avatar` | `.lengkung.mentor` |
| `.mm-kartu` | `.kartu.kartu-mentor` tanpa garis bergradasi di atas |
| `.mm-status` dengan garis kiri | `.pesan.peringatan`, `.pesan.sukses`, atau `.pesan.galat` |
| `.alert`, `.alert.info` | `.pesan.galat`, `.pesan` |
| `.isi .blok` dengan nomor `.no` | `.babak` dengan `legend.judul-3`, tanpa nomor |
| `.isi .dua` | `.berdampingan` |
| `.mm-rinci` | `.rinci` |
| `input`, `select`, `textarea` di `.isi` | tambah kelas `.isian` |
| `.opsi`, `.pil` | `.pilihan-grup`, `.pilihan` |
| `.kolom`, `.bantu`, `.galat`, `.salah`, `.centang` | namanya sama |
| `footer .in` | `.kaki > .wadah` |

## Token

| Lama | Baru |
|---|---|
| `--paper` | `--latar` |
| `--paper-2` | `--latar-2` |
| `--card` | `--permukaan` |
| `--ink` | `--tinta` |
| `--ink-2`, `--ink-3` | `--tinta-2` |
| `--line`, `--line-2` | `--garis`, atau tanpa garis |
| `--control` | `--kendali` |
| `--toba`, `--toba-text`, `--toba-2` | `--aksi` untuk tombol, `--tinta` untuk tautan, `--fokus` untuk cincin fokus |
| `--toba-soft` | `--latar-2`, atau `--mentee-lembut` kalau menandai mentee |
| `--ungu`, `--ungu-soft` | `--mentor-teks`, `--mentor-lembut`, hanya untuk mentor |
| `--brand-grad` | hapus |
| `--ulos`, `--ulos-soft` | `--galat`, `--galat-lembut` |
| `--oker`, `--oker-soft` | `--peringatan`, `--peringatan-lembut` |
| `--hutan`, `--hutan-soft` | `--sukses`, `--sukses-lembut` |

## Yang harus dijaga di `assets/me2mentor.js`

Urutan ini pernah dicoba pada seluruh situs dan semua uji lama lulus. Yang perlu perhatian:

- JavaScript dan uji mencari kelas `.mm-slot`, `.mm-hari`, `.mm-mulai`, `.mm-selesai`, `.mm-antre`, dan `.mm-kosong`. Pertahankan, lalu tambahkan kelas baru di sampingnya, misalnya `isian mm-hari`.
- `#mm-galat`, `#mm-info`, dan `#mm-form-galat` diisi lewat `textContent`, yang akan menghapus ikon di dalamnya. Beri `<p></p>` sesudah ikon dan tulis ke `lastElementChild.textContent`.
- `#mm-status` berganti warna menurut `a.status`: terverifikasi memakai `sukses`, ditolak memakai `galat`, selain itu `peringatan`. Ganti ikonnya juga.
- Ikon bidang bisa dibuat dari urutan daftar `BIDANG`, karena urutannya sama dengan daftar di `pola-halaman.md`.
- Ikon SVG dari JavaScript harus dibuat dengan `createElementNS`.

## Yang sering terlewat

- Tombol Google digambar oleh Google sendiri dan tidak boleh diubah bentuknya. Beri `theme: "outline"` dan `shape: "pill"` supaya senada.
- `--galat` adalah warna, `.galat` adalah kelas untuk teks kesalahan. Keduanya memang bernama sama.
- Naikkan angka `?v=` pada tautan CSS dan JS supaya peramban lama memuat berkas baru.
- delfolks.org tetap memakai gayanya sendiri. Skill ini hanya untuk Me2Mentor.
