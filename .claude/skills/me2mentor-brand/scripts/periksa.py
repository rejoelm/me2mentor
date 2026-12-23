#!/usr/bin/env python3
"""Memeriksa halaman terhadap aturan merek Me2Mentor.
Pakai: periksa.py FOLDER_ATAU_BERKAS [...]      Keluar 1 kalau ada SALAH.
SALAH = melanggar aturan. CEK = perlu dinilai manusia."""
import re, sys
from pathlib import Path

LEWATI = {"merek", ".git", ".claude", "docs", ".merek-cadangan", "node_modules", "tools", "apps-script"}
MEREK = Path(__file__).resolve().parent.parent / "web" / "merek"
TOKEN = set(re.findall(r"(--[\w-]+)\s*:", (MEREK / "token.css").read_text("utf-8") + (MEREK / "komponen.css").read_text("utf-8")))
IKON = set(re.findall(r'<symbol id="([^"]+)"', (MEREK / "ikon.svg").read_text("utf-8")))
EMOJI = "[\U0001F300-\U0001FAFF\u2728\u2705\u274C\u2B50\u2764\u26A1]"
WARNA = re.compile(r"#[0-9a-fA-F]{3,8}\b|\b(?:rgba?|hsla?|oklch)\(")

def css(teks, lapor, lokal):
    """teks: CSS dengan baris yang sama seperti berkas aslinya"""
    teks = re.sub(r"/\*.*?\*/", lambda m: re.sub(r"[^\n]", " ", m[0]), teks, flags=re.S)
    for m in re.finditer(r"([\w-]+)\s*:\s*([^;{}]+)", teks):
        sifat, nilai, di = m[1].lower(), m[2].strip(), m.start()
        if WARNA.search(nilai) and "url(" not in nilai:
            lapor("SALAH", di, f"warna ditulis langsung: {nilai[:50]}. Pakai var(--…)")
        if "gradient(" in nilai and "mask" not in sifat:
            lapor("SALAH", di, "gradasi. Merek ini memakai warna rata")
        if sifat == "font-family" and "var(" not in nilai and nilai != "inherit":
            lapor("SALAH", di, "font ditulis langsung. Pakai var(--font-judul) atau var(--font-teks)")
        if sifat == "text-transform" and "uppercase" in nilai:
            lapor("SALAH", di, "huruf kapital semua. Tegaskan dengan bobot")
        if sifat in ("border-left", "border-inline-start") and re.search(r"\b[3-9]px", nilai):
            lapor("SALAH", di, "garis tebal di sisi kiri. Pakai .pesan")
        if sifat == "font-size" and re.search(r"\dpx", nilai):
            lapor("CEK", di, f"ukuran huruf {nilai} dalam px. Pakai kelas gaya huruf atau rem")
        if sifat == "color" and re.fullmatch(r"var\(--(mentee|mentor)\)", nilai):
            lapor("CEK", di, "warna orang sebagai teks. Untuk teks kecil pakai versi -teks")
        if sifat.startswith("background") and re.fullmatch(r"var\(--(mentee|mentor)\)", nilai):
            lapor("CEK", di, "bidang berwarna orang. Pastikan bukan tombol")
        for v in re.findall(r"var\((--[\w-]+)\s*\)", nilai):
            if v not in TOKEN and v not in lokal:
                lapor("SALAH", di, f"token {v} tidak ada")
    if re.search(r"@keyframes|animation\s*:", teks) and "prefers-reduced-motion" not in teks:
        lapor("SALAH", 0, "ada animasi tanpa aturan prefers-reduced-motion")

def html(teks, lapor, lokal):
    bersih = re.sub(r"<!--.*?-->|<script.*?</script>|<style.*?</style>", lambda m: re.sub(r"[^\n]", " ", m[0]), teks, flags=re.S)
    utuh = "<html" in teks
    for m in re.finditer(r"<style[^>]*>(.*?)</style>", teks, re.S):
        css(m[1], lambda t, d, p, o=m.start(1): lapor(t, o + d, p), lokal)
    for m in re.finditer(r'\sstyle="([^"]*)"', bersih):
        css(m[1], lambda t, d, p, o=m.start(1): lapor(t, o, p), lokal)
    if utuh:
        if not re.search(r'<html[^>]*lang="id"', teks):
            lapor("SALAH", 0, 'tambahkan lang="id" pada <html>')
        for f in ("merek/token.css", "merek/komponen.css"):
            if f not in teks:
                lapor("SALAH", 0, f"{f} belum dimuat")
        if 'name="viewport"' not in teks:
            lapor("SALAH", 0, "meta viewport belum ada")
        n = len(re.findall(r"<h1[\s>]", bersih))
        if n != 1:
            lapor("CEK", 0, f"ada {n} <h1>. Sebaiknya satu")
    for pola, pesan in ((r"fonts\.googleapis\.com", "font dimuat dari Google. Sudah ada di merek/font"),
                        (r"font-?awesome|lucide|material-(?:icons|symbols)|heroicons|bootstrap-icons", "pustaka ikon lain. Pakai merek/ikon.svg")):
        for m in re.finditer(pola, teks, re.I):
            lapor("SALAH", m.start(), pesan)
    for m in re.finditer(r'ikon\.svg#([\w-]+)', teks):
        if m[1] not in IKON:
            lapor("SALAH", m.start(), f"ikon '{m[1]}' tidak ada")
    for m in re.finditer(r"<img\b[^>]*>", bersih):
        if " alt=" not in m[0]:
            lapor("SALAH", m.start(), "gambar tanpa alt")
    utama = [m for m in re.finditer(r'class="([^"]*\btombol\b[^"]*)"', bersih) if not re.search(r"\b(kedua|tenang)\b", m[1])]
    if len(utama) > 1 and "kisi-kartu" not in bersih:
        lapor("CEK", utama[1].start(), f"{len(utama)} tombol utama di berkas ini. Satu saja yang boleh terlihat per layar")
    isi = re.sub(r"<[^>]+>", lambda m: " " * len(m[0]), bersih)
    for pola, tingkat, pesan in ((EMOJI, "SALAH", "emoji. Pakai ikon atau kata"),
                                 (r"\bditolak\b", "CEK", "'ditolak'. Biasanya lebih baik 'belum bisa' atau 'belum diterima'"),
                                 (r"\b(?:submit|click here|klik di sini)\b", "CEK", "label tidak menyebut hasilnya"),
                                 (r"\b(?:[01]?\d|2[0-3]):[0-5]\d\b", "CEK", "jam memakai titik dua. Tulis 19.30"),
                                 (r"\bME2MENTOR\b|\bMe2mentor\b", "SALAH", "ditulis 'Me2Mentor' di dalam kalimat")):
        for m in re.finditer(pola, isi, 0 if "ME2" in pola else re.I):
            lapor(tingkat, m.start(), pesan)

def utama_():
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    berkas = []
    for a in map(Path, sys.argv[1:]):
        if a.is_dir():
            berkas += [p for p in sorted(a.rglob("*")) if p.suffix in (".html", ".css") and not LEWATI & set(p.relative_to(a).parts)]
        elif a.exists():
            berkas.append(a)
        else:
            sys.exit(f"Tidak ada: {a}")
    lokal = set()
    for p in berkas:
        lokal |= set(re.findall(r"(--[\w-]+)\s*:", p.read_text("utf-8")))
    hitung = {"SALAH": 0, "CEK": 0}
    for p in berkas:
        teks, temuan = p.read_text("utf-8"), []
        def lapor(tingkat, di, pesan):
            temuan.append((teks.count("\n", 0, di) + 1, tingkat, pesan))
        (css if p.suffix == ".css" else html)(teks, lapor, lokal)
        for baris, tingkat, pesan in sorted(set(temuan)):
            hitung[tingkat] += 1
            print(f"{tingkat:5} {p}:{baris}  {pesan}")
    print(f"{len(berkas)} berkas, {hitung['SALAH']} salah, {hitung['CEK']} perlu dicek.")
    sys.exit(1 if hitung["SALAH"] else 0)

if __name__ == "__main__":
    try:
        utama_()
    except BrokenPipeError:
        sys.stderr.close()
