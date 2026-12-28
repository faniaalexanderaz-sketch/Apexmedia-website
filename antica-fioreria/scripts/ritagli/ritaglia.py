"""Ritaglio di una foto prodotto: maschera BiRefNet, bordi ripuliti dal colore di fondo, rifilatura.
uso: ritaglia.py <foto> <cartella-uscita>
Non tocca l'oggetto: cambia solo la trasparenza e toglie il riflesso del fondo sui bordi."""
import sys, os, numpy as np
from PIL import Image
from rembg import new_session
from rembg.sessions.base import BaseSession
from pymatting import estimate_foreground_ml

src, outdir = sys.argv[1], sys.argv[2]
nome = os.path.splitext(os.path.basename(src))[0]
im = Image.open(src).convert('RGB')
s = new_session('birefnet-general')
masks = s.predict(im)
alpha = masks[0].convert('L').resize(im.size, Image.LANCZOS)
a = np.asarray(alpha).astype(np.float64) / 255.0
# soglie morbide: via il velo quasi trasparente, pieno dove e' quasi opaco
a = np.clip((a - 0.04) / (0.96 - 0.04), 0, 1)
rgb = np.asarray(im).astype(np.float64) / 255.0
fg = estimate_foreground_ml(rgb, a)
out = np.dstack([np.clip(fg, 0, 1), a])
res = Image.fromarray((out * 255).round().astype(np.uint8), 'RGBA')
bbox = res.getchannel('A').point(lambda v: 255 if v > 10 else 0).getbbox()
if bbox:
    l, t, r, b = bbox
    res = res.crop((max(0, l - 2), max(0, t - 2), min(res.width, r + 2), min(res.height, b + 2)))
res.save(os.path.join(outdir, nome + '.png'))
print(nome, im.size, '->', res.size, 'bbox', bbox, flush=True)
