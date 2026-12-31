#!/usr/bin/env python3
"""Luce radente per Nebbia: scalda il vetro e prepara le ombre lunghe.

uso: python3 -I scripts/ombre.py RITAGLI ORIGINALI USCITA
  RITAGLI    cartella con le materie prime scontornate (webp con trasparenza)
  ORIGINALI  cartella con flacone-*.webp e boccetta-*.webp usciti da preset.py
  USCITA     src/assets
Scrive ritaglio-<id>.webp (oggetto + ombra nella stessa foto), flacone-*, boccetta-* scaldati,
ombra-<profumo>.webp e src/lib/ritagli-misure.ts.
"""
import glob, os, sys
import numpy as np
from PIL import Image, ImageFilter

rit, orig, out = sys.argv[1:4]
SCURO = np.array([58, 28, 8], float)
sfoca = lambda a, r: np.asarray(Image.fromarray((np.clip(a, 0, 1) * 255).astype("uint8")).filter(ImageFilter.GaussianBlur(r)), float) / 255

misure = {}
for f in sorted(glob.glob(rit + "/*.webp")):
    nome = os.path.basename(f)[:-5]
    im = Image.open(f).convert("RGBA")
    im = im.crop(im.getchannel("A").point(lambda v: 255 if v > 12 else 0).getbbox())
    im.thumbnail((720, 720), Image.LANCZOS)
    w, h = im.size
    W, H = int(w * 1.3), int(h * 1.2)
    base = Image.new("L", (W, H)); base.paste(im.getchannel("A"), (0, 0))
    a = np.asarray(base, float) / 255
    # l'ombra di una cosa appoggiata con la luce bassa da sinistra: la sagoma trascinata a destra e in basso
    ombra = np.zeros_like(a)
    passi, dx, dy = 26, w * 0.2, h * 0.11
    for k in range(1, passi + 1):
        t = k / passi
        sp = np.zeros_like(a); x, y = int(dx * t), int(dy * t)
        sp[y:, x:] = a[: H - y, : W - x]
        ombra = np.maximum(ombra, sp * (1 - 0.72 * t))
    ombra = 0.62 * sfoca(ombra, w * 0.012) + 0.25 * sfoca(ombra, w * 0.03)
    # il bordo della tela non deve tagliare l'ombra
    bordo = np.ones_like(a); m = int(w * 0.06)
    bordo[:, -m:] *= np.linspace(1, 0, m)[None]; bordo[-m:, :] *= np.linspace(1, 0, m)[:, None]
    ombra = ombra * bordo * 0.8
    tela = np.dstack([np.full_like(a, c) for c in SCURO] + [ombra * 255]).clip(0, 255).astype("uint8")
    tela = Image.fromarray(tela, "RGBA")
    sopra = Image.new("RGBA", (W, H)); sopra.paste(im, (0, 0))
    Image.alpha_composite(tela, sopra).save(f"{out}/ritaglio-{nome}.webp", quality=84, method=6)
    misure[nome] = (w / W, w / h)

SAT = {"boccetta": 1.55, "flacone": 1.4}
for f in sorted(glob.glob(orig + "/flacone-*.webp") + glob.glob(orig + "/boccetta-*.webp")):
    nome = os.path.basename(f)
    im = Image.open(f).convert("RGBA")
    p = np.asarray(im, float); rgb, al = p[..., :3] / 255, p[..., 3:]
    g = rgb.mean(2, keepdims=True)
    rgb = g + (rgb - g) * SAT[nome.split("-")[0]]
    rgb = np.clip(rgb, 0, 1) ** 0.8                          # piu' luce dentro il vetro
    rgb = (rgb - 0.06) / 0.86
    rgb = rgb * np.array([1.07, 1.0, 0.88])                    # la luce calda della finestra
    q = np.dstack([rgb.clip(0, 1) * 255, al]).astype("uint8")
    im2 = Image.fromarray(q, "RGBA"); im2.save(f"{out}/{nome}", quality=88, method=6)
    if nome.startswith("flacone-"):
        # l'ombra del vetro e' colorata dal liquido: sagoma ribaltata, piu' leggera dove passa la luce
        s = im2.transpose(Image.FLIP_TOP_BOTTOM); s.thumbnail((360, 600), Image.LANCZOS)
        w, h = s.size; pad = round(w * 0.2)       # il CSS lo sa: larghezza 140%, sinistra -20%
        t = Image.new("RGBA", (w + pad * 2, h + pad)); t.paste(s, (pad, 0))
        a = np.asarray(t.getchannel("A"), float) / 255
        col = np.asarray(t.convert("RGB").filter(ImageFilter.GaussianBlur(16)), float)
        lum = col.mean(2) / 255
        y = np.linspace(0, 1, a.shape[0])[:, None]
        den = np.clip(1.05 - lum * 0.75, 0.3, 1)
        al = sfoca(a, 3) * (1 - y) + sfoca(a, 11) * y
        al = al * den * (1 - 0.7 * y) * 1.1
        c = np.clip(col * 0.55 + SCURO * 0.45, 0, 255) * 0.75
        Image.fromarray(np.dstack([c, al * 255]).clip(0, 255).astype("uint8"), "RGBA").save(f"{out}/ombra-{nome[8:]}", quality=80, method=6)

righe = "\n".join(f'  "{k}": {{ ox: {v[0]:.4f}, forma: {v[1]:.4f} }},' for k, v in misure.items())
open(os.path.join(out, "../lib/ritagli-misure.ts"), "w").write(
    "// Scritto da scripts/ombre.py: non modificare a mano.\nexport const MISURE: Record<string, { ox: number; forma: number }> = {\n" + righe + "\n};\n")
