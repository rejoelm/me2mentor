# Token Me2Mentor

Pakai sebagai `var(--nama)`. Dirakit dari design system.

## Warna

| Token | Terang | Gelap | Dipakai untuk |
|---|---|---|---|
| `latar` | #ffffff | #150d26 | Latar halaman. |
| `latar-2` | #f4f2f8 | #1f1534 | Latar bagian yang dipisahkan tanpa garis: isi di bawah bilah, latar kartu. |
| `permukaan` | #ffffff | #291d42 | Kartu, lembar, dan kolom isian di atas latar-2. |
| `tinta` | #1d1233 | #f5f2fa | Teks utama dan ikon di latar, latar-2, permukaan, mentee-lembut, mentor-lembut. |
| `tinta-2` | #55496b | #c3b9d4 | Teks pendukung di latar, latar-2, dan permukaan. |
| `garis` | #dcd6e6 | #3d2f5a | Pemisah tipis di dalam kartu. Hiasan saja, bukan tepi kendali. |
| `kendali` | #7f7494 | #9486b0 | Tepi kolom isian dan tombol sekunder, minimal 3:1 di semua latar. |
| `aksi` | tinta | tinta | Isian tombol utama dan pilihan yang sedang aktif. Tombol memakai tinta, bukan biru atau ungu. |
| `pada-aksi` | #ffffff | #1d1233 | Teks dan ikon di atas aksi. |
| `aksi-tekan` | #3a2b57 | #d5cbe3 | Isian aksi saat ditekan atau disorot. Teks di atasnya pada-aksi. |
| `mentee` | #007cc2 | #4db4ec | Biru Del Folks. Garis mentee pada logo, bingkai foto mentee. Bukan warna teks kecil. |
| `mentee-lembut` | #e2edf6 | #14344c | Isian bingkai foto dan label mentee. |
| `mentee-teks` | #0a5f98 | #9bd6f7 | Teks kecil tentang mentee di latar, permukaan, dan mentee-lembut. |
| `mentor` | #6c2993 | #b98ae0 | Ungu Del Folks. Garis mentor pada logo, bingkai foto mentor. |
| `mentor-lembut` | #efe4f5 | #40255c | Isian bingkai foto dan label mentor. |
| `mentor-teks` | #6c2993 | #dcc2f3 | Teks kecil tentang mentor di latar, permukaan, dan mentor-lembut. |
| `sukses` | #256445 | #86d6ac | Teks dan ikon status berhasil, selalu bersama kata, di latar, permukaan, dan sukses-lembut. |
| `sukses-lembut` | #dfeee5 | #173b2a | Isian pesan berhasil. |
| `peringatan` | #7a4e08 | #f2c56b | Teks dan ikon peringatan di latar, permukaan, dan peringatan-lembut. |
| `peringatan-lembut` | #f8edd6 | #41300f | Isian pesan peringatan. |
| `galat` | #a8342a | #f5a59b | Teks dan ikon kesalahan di latar, permukaan, dan galat-lembut. |
| `galat-lembut` | #f8e5e2 | #4a1d18 | Isian pesan kesalahan. |
| `fokus` | #0073b5 | #4db4ec | Cincin fokus papan ketik, 3px padat, jarak 2px. |

## Gaya huruf (pakai sebagai kelas)

| Kelas | Ukuran | Jarak baris | Bobot | Spasi huruf | Dipakai untuk |
|---|---|---|---|---|---|
| `tampil` | 3.5rem | 1.05 | 600 | -0.025em | Satu kalimat pembuka per halaman. Di ponsel turun ke judul-1. |
| `judul-1` | 2.5rem | 1.1 | 600 | -0.02em | Judul halaman. |
| `judul-2` | 1.75rem | 1.2 | 600 | -0.012em | Judul bagian dan judul lembar. |
| `judul-3` | 1.375rem | 1.3 | 600 | -0.005em | Nama orang dan judul kartu. |
| `pengantar` | 1.25rem | 1.5 | 400 | 0em | Kalimat pertama di bawah judul halaman. |
| `isi` | 1.0625rem | 1.6 | 400 | 0em | Teks utama. Baris maksimal 68 karakter. |
| `isi-tegas` | 1.0625rem | 1.6 | 600 | 0em | Penekanan di dalam isi. Tegaskan dengan bobot, bukan dengan ukuran atau warna. |
| `label` | 0.9375rem | 1.35 | 600 | 0em | Tombol, menu, dan label kolom isian. |
| `keterangan` | 0.8125rem | 1.5 | 500 | 0.01em | Keterangan di bawah kolom, waktu, dan sumber. |
| `mungil` | 0.6875rem | 1.4 | 600 | 0.02em | Nama tab di ponsel. Ukuran terkecil yang boleh dipakai. |

## Ruang, sudut, bayangan

| Token | Nilai | Dipakai untuk |
|---|---|---|
| `ruang-1` | 0.25rem | 4px. Ikon ke angka di sebelahnya. |
| `ruang-2` | 0.5rem | 8px. Ikon ke label, antar slot waktu. |
| `ruang-3` | 0.75rem | 12px. Antar baris di dalam kartu. |
| `ruang-4` | 1rem | 16px. Isi dalam kartu dan tepi layar ponsel. |
| `ruang-5` | 1.5rem | 24px. Antar kartu, isi dalam lembar. |
| `ruang-6` | 2rem | 32px. Judul bagian ke isinya di layar lebar. |
| `ruang-7` | 3rem | 48px. Antar bagian di ponsel. |
| `ruang-8` | 5rem | 80px. Antar bagian di layar lebar. |
| `radius-s` | 8px | Kolom isian kecil, gambar di dalam kartu. |
| `radius-m` | 12px | Unsur di dalam kartu berisi ruang-4. Sepusat dengan radius-l: 28 dikurangi 16. |
| `radius-l` | 28px | Kartu dan lembar. |
| `radius-penuh` | 999px | Tombol, slot waktu, dan lengkung foto (dua sudut atas saja). |
| `angkat-1` | 0 1px 2px rgba(29,18,51,0.06), 0 6px 20px rgba(29,18,51,0.06) | Kartu yang bisa ditekan di atas latar-2. |
| `angkat-2` | 0 2px 6px rgba(29,18,51,0.08), 0 24px 60px rgba(29,18,51,0.18) | Lembar dan dialog. |

## Ikon

| Nama | Arti |
|---|---|
| `mentor` | Mentor: lengkung penuh, wajah senang |
| `mentee` | Mentee: lengkung yang sama, lebih kecil |
| `pasangan` | Mentor dan mentee sudah cocok |
| `kopi` | Kopi 30 Menit, satu sesi |
| `paket` | Paket tiga sesi |
| `jadwal` | Jadwal dan slot kosong |
| `batas-waktu` | Batas jawab 72 jam |
| `papan` | Papan Kebutuhan |
| `sesi` | Sesi Google Meet |
| `permintaan` | Permintaan sesi |
| `setuju` | Setuju |
| `tolak` | Belum bisa, atau tutup |
| `terverifikasi` | Alumni terverifikasi angkatannya |
| `privat` | Hanya terlihat pengelola |
| `umpan-balik` | Umpan balik setelah sesi |
| `pengingat` | Pengingat |
| `cari` | Cari mentor |
| `atur` | Saring dan atur |
| `perhatian` | Peringatan atau kesalahan, selalu dengan kata |
| `panah` | Lanjut, atau pergi ke halaman lain |
| `kuliah` | Kuliah S1 di dalam negeri |
| `luar-negeri` | Studi lanjut dan beasiswa luar negeri |
| `karier-pertama` | Karier pertama (CV dan wawancara) |
| `pindah-karier` | Pindah karier |
| `kedokteran` | Kedokteran dan kesehatan |
| `teknik` | Teknik dan teknologi |
| `pemerintahan` | Pemerintahan, ASN, dan BUMN |
| `wirausaha` | Wirausaha dan startup |
| `riset` | Riset dan akademik |
| `merantau` | Merantau dan hidup di kota atau negara baru |
