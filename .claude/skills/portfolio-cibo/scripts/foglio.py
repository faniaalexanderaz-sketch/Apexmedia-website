#!/usr/bin/env python3
"""Mette la pagina intera in colonne affiancate, così si guarda tutta in un colpo.
   Cerca anche le fasce vuote (stesso colore per più di uno schermo)."""
import sys
import numpy as np
from PIL import Image
Image.MAX_IMAGE_PIXELS = None
def foglio(src, out, largh, colh, maxcol):
    im = Image.open(src).convert('RGB')
    # fasce vuote: righe quasi di un solo colore
    a = np.asarray(im.resize((64, im.height)))
    piatte = a.std(axis=(1, 2)) < 2.0
    schermo = 844 if im.width < 600 else 900
    inizio = None; vuoti = []
    for y, p in enumerate(list(piatte) + [False]):
        if p and inizio is None: inizio = y
        if not p and inizio is not None:
            if y - inizio > schermo * 0.85: vuoti.append((inizio, y))
            inizio = None
    s = largh / im.width; im2 = im.resize((largh, max(1, int(im.height * s))))
    cols = []; y = 0
    while y < im2.height and len(cols) < maxcol:
        cols.append(im2.crop((0, y, largh, min(im2.height, y + colh)))); y += colh
    W = sum(c.width for c in cols) + 8 * (len(cols) + 1)
    sh = Image.new('RGB', (W, colh + 16), (40, 40, 40)); x = 8
    for c in cols: sh.paste(c, (x, 8)); x += c.width + 8
    sh.save(out, quality=80)
    print(f'{out}  ({len(cols)} colonne)')
    for v in vuoti: print(f'  PARTE VUOTA in {src.split("/")[-1]}: da {v[0]}px a {v[1]}px ({(v[1]-v[0])/schermo:.1f} schermi)')
d, n = sys.argv[1], sys.argv[2]
foglio(f'{d}/{n}-390-full.png', f'{d}/{n}-foglio-m.jpg', 250, 1500, 12)
foglio(f'{d}/{n}-1440-full.png', f'{d}/{n}-foglio-d.jpg', 560, 1500, 6)
