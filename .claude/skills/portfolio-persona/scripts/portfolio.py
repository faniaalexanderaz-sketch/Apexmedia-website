#!/usr/bin/env python3
"""Prepara le tre immagini del portfolio (apex-media-site/public/work) da screenshot PNG.

  python3 portfolio.py SLUG --desktop d.png --mobile m.png --intera i1.png [i2.png ...] [--radice /percorso/repo]

  desktop: schermata 1440x900 (o 2880x1800)  -> SLUG-desktop.webp 1600x1000
  mobile:  schermata 390x844 (o 780x1688)    -> SLUG-mobile.webp 640x1385
  intera:  pagina intera a 1440 di larghezza; piu' file = incollati uno sotto l'altro (siti a schermata unica)
           -> SLUG-full.webp largo 1200. Stampa l'ALTEZZA da scrivere in src/data/portfolio.ts
"""
import argparse, os
from PIL import Image
ap = argparse.ArgumentParser()
ap.add_argument("slug"); ap.add_argument("--desktop"); ap.add_argument("--mobile")
ap.add_argument("--intera", nargs="+"); ap.add_argument("--radice", default=".")
ap.add_argument("--max-altezza", type=int, default=16000)
a = ap.parse_args()
dove = os.path.join(a.radice, "apex-media-site/public/work")
def adatta(src, w, h):
    im = Image.open(src).convert("RGB")
    k = max(w / im.width, h / im.height)
    im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)
    return im.crop((0, 0, w, h))
if a.desktop:
    adatta(a.desktop, 1600, 1000).save(f"{dove}/{a.slug}-desktop.webp", "WEBP", quality=84, method=6)
if a.mobile:
    adatta(a.mobile, 640, 1385).save(f"{dove}/{a.slug}-mobile.webp", "WEBP", quality=84, method=6)
if a.intera:
    pezzi = []
    for f in a.intera:
        im = Image.open(f).convert("RGB")
        pezzi.append(im.resize((1200, round(im.height * 1200 / im.width)), Image.LANCZOS))
    H = min(sum(p.height for p in pezzi), a.max_altezza)
    tela = Image.new("RGB", (1200, H)); y = 0
    for p in pezzi:
        tela.paste(p, (0, y)); y += p.height
    tela.save(f"{dove}/{a.slug}-full.webp", "WEBP", quality=80, method=6)
    print(f"ALTEZZA di {a.slug}-full.webp: {H}  (da scrivere in apex-media-site/src/data/portfolio.ts)")
for k in ("desktop", "mobile", "full"):
    f = f"{dove}/{a.slug}-{k}.webp"
    if os.path.exists(f): print(f, Image.open(f).size, round(os.path.getsize(f) / 1024), "kB")
