#!/usr/bin/env python3
"""Menyalin berkas merek Me2Mentor ke folder situs.  Pakai: pasang.py FOLDER_SITUS"""
import filecmp, shutil, sys
from pathlib import Path

def utama():
    if len(sys.argv) != 2:
        sys.exit("Pakai: pasang.py FOLDER_SITUS")
    situs = Path(sys.argv[1]).resolve()
    if not situs.is_dir():
        sys.exit(f"Folder tidak ada: {situs}")
    web = Path(__file__).resolve().parent.parent / "web"
    baru = ganti = 0
    for asal in sorted(p for p in web.rglob("*") if p.is_file()):
        rel = asal.relative_to(web)
        tuju = situs / rel
        if tuju.exists():
            if filecmp.cmp(asal, tuju, shallow=False):
                continue
            cad = situs / ".merek-cadangan" / rel
            if not cad.exists():
                cad.parent.mkdir(parents=True, exist_ok=True)
                shutil.copy2(tuju, cad)
            ganti += 1
            print("ganti ", rel)
        else:
            baru += 1
        tuju.parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(asal, tuju)
    print(f"Selesai: {baru} berkas baru, {ganti} diganti.")
    if ganti:
        print("Versi lama ada di .merek-cadangan/. Hapus folder itu sebelum commit.")

if __name__ == "__main__":
    utama()
