#!/usr/bin/env python3
"""Stampa un'immagine con i due inchiostri del manifesto: nero sulle ombre, bianco caldo sulle luci, un po' di grana.
Vale per i ritagli (tiene la trasparenza) e per le foto intere.

  python3 scripts/stampa.py ENTRATA USCITA.webp [--max 1500] [--contrasto 1.2] [--grana 0.10] [--qualita 82]
  python3 scripts/stampa.py --trama public/stampe/trama.webp      # carta, tessera 320x320
  python3 scripts/stampa.py --usura public/stampe/usura.webp      # maschera "carattere di legno consumato"
"""
import argparse, random
from PIL import Image, ImageOps, ImageEnhance, ImageFilter, ImageChops
ap = argparse.ArgumentParser()
ap.add_argument("entrata", nargs="?"); ap.add_argument("uscita", nargs="?")
ap.add_argument("--max", type=int, default=1500); ap.add_argument("--contrasto", type=float, default=1.2)
ap.add_argument("--grana", type=float, default=0.10); ap.add_argument("--qualita", type=int, default=82)
ap.add_argument("--trama"); ap.add_argument("--usura")
a = ap.parse_args()
INK, LUCE, CARTA = (17, 17, 17), (250, 245, 233), (232, 224, 204)

def tessera(n, sfoca):
    """Rumore che si ripete senza giunture (sfocato su una copia 3x3)."""
    r = Image.effect_noise((n, n), 90)
    g = Image.new("L", (n * 3, n * 3))
    for x in range(3):
        for y in range(3): g.paste(r, (x * n, y * n))
    return ImageOps.autocontrast(g.filter(ImageFilter.GaussianBlur(sfoca)).crop((n, n, 2 * n, 2 * n)))

if a.trama:
    fine, largo = tessera(320, 0.7), tessera(320, 14)
    g = Image.blend(fine, largo, 0.35)
    scuro = tuple(max(0, c - 13) for c in CARTA); chiaro = tuple(min(255, c + 9) for c in CARTA)
    ImageOps.colorize(g, scuro, chiaro).save(a.trama, "WEBP", quality=92, method=6); raise SystemExit
if a.usura:
    fine, largo = tessera(1024, 1.7), tessera(1024, 44)  # si mostra a 512 px: nitida anche sui telefoni
    # buchini solo dove il rumore fine e quello largo sono entrambi alti
    m = ImageChops.multiply(fine, largo.point(lambda v: min(212, int(v * 1.15))))
    alfa = m.point(lambda v: 255 if v < 135 else max(40, 255 - (v - 135) * 34))
    im = Image.new("RGBA", alfa.size, (0, 0, 0, 0)); im.putalpha(alfa)
    im.save(a.usura, "WEBP", quality=60, alpha_quality=92, method=6); raise SystemExit

im = Image.open(a.entrata); al = im.convert("RGBA").split()[3] if "A" in im.getbands() else None
g = ImageOps.autocontrast(im.convert("L"), cutoff=0.6)
g = ImageEnhance.Contrast(g).enhance(a.contrasto)
if max(g.size) > a.max:
    k = a.max / max(g.size); t = (round(g.width * k), round(g.height * k))
    g = g.resize(t, Image.LANCZOS); al = al.resize(t, Image.LANCZOS) if al else None
if a.grana:
    g = Image.blend(g, Image.effect_noise(g.size, 60).filter(ImageFilter.GaussianBlur(0.5)), a.grana)
    g = ImageEnhance.Contrast(g).enhance(1.08)
out = ImageOps.colorize(g, INK, LUCE)
if al: out = Image.merge("RGBA", (*out.split(), al))
out.save(a.uscita, "WEBP", quality=a.qualita, alpha_quality=95, method=6)
print(a.uscita, out.size)
