# Petunjuk untuk asisten AI

Repo ini adalah situs me2mentor.delfolks.org: HTML, CSS, dan JavaScript tanpa build, dengan backend Google Apps Script di `apps-script/`. Gambaran umumnya ada di `README.md`.

## Sebelum mengubah tampilan atau teks

Baca skill merek di `.claude/skills/me2mentor-brand/SKILL.md` dan ikuti langkahnya. Skill itu berlaku untuk asisten apa pun, bukan hanya Claude: isinya Markdown biasa dan dua skrip Python tanpa pustaka tambahan.

| Perlu | Buka |
|---|---|
| Potongan HTML siap salin | `.claude/skills/me2mentor-brand/references/pola-halaman.md` |
| Nama token, gaya huruf, ikon | `.claude/skills/me2mentor-brand/references/token.md` |
| Aturan logo, suara, warna, gerak | `.claude/skills/me2mentor-brand/references/panduan-merek.md` |
| Ringkasan bergambar | `BRAND.md` |

## Aturan repo

- Jangan mengubah isi `merek/` dan `icons/` langsung. Ubah di `.claude/skills/me2mentor-brand/web/`, lalu jalankan `pasang.py`.
- Gaya khusus halaman ditulis di `assets/situs.css` dan hanya memakai `var(--…)`.
- Jangan mengganti `id` di `daftar.html`; `assets/me2mentor.js` bergantung padanya.
- Teks situs dalam bahasa Indonesia.
- Jangan memasukkan kata sandi, token, atau data alumni ke repo. Repo ini publik.
- Kerjakan di cabang baru. `main` adalah situs yang tayang.

## Sebelum commit

```bash
node tools/uji.js
python3 .claude/skills/me2mentor-brand/scripts/periksa.py .
diff -r .claude/skills/me2mentor-brand/web/merek merek
```

Uji backend harus lulus, pemeriksa merek tidak boleh menemukan SALAH, dan `diff` tidak boleh mengeluarkan apa pun. Lihat juga hasilnya di lebar 390px dan 1280px, tema terang dan gelap.
