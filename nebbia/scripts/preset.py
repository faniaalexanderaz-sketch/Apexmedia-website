"""Preset unico per tutte le foto di Nebbia: stessa curva, stessa temperatura, stessa grana.
Uso: python3 -I scripts/preset.py <cartella_png_originali> <cartella_uscita>
Ingresso: PNG di Higgsfield (vedi CREDITS.md). Uscita: master WebP per next/image."""
import sys, os
import numpy as np
from PIL import Image, ImageFilter

SRC, OUT = sys.argv[1], sys.argv[2]
os.makedirs(OUT, exist_ok=True)
rng = np.random.default_rng(7)
TARGET = np.array([217, 216, 212]) / 255.0  # grigio nebbia #D9D8D4

def grade(rgb):
    x = rgb.astype(np.float32) / 255.0
    lum = (x * [0.2126, 0.7152, 0.0722]).sum(-1, keepdims=True)
    x = lum + (x - lum) * 0.78                      # meno saturazione
    bal = TARGET / TARGET.mean()
    x = x * (0.85 + 0.15 * bal)                     # temperatura verso il grigio caldo
    x = 0.045 + 0.93 * x                            # neri sollevati, bianchi latte
    x = x + 0.06 * np.sin((x - 0.5) * np.pi) * 0.5  # curva a S morbida
    return np.clip(x, 0, 1)

def grain(x, amount=0.022):
    h, w = x.shape[:2]
    n = rng.normal(0, amount, (h, w, 1)).astype(np.float32)
    return np.clip(x + n, 0, 1)

def save(arr, alpha, name, q=88):
    im = Image.fromarray((arr * 255).astype(np.uint8))
    if alpha is not None:
        im.putalpha(alpha)
    im.save(os.path.join(OUT, name), "WEBP", quality=q, method=6)

FOTO = {"filari": "pianura-filari", "argine": "pianura-argine", "strada": "pianura-strada",
        "mani": "mani", "bottega": "bottega", "materie": "materie"}
for src, dst in FOTO.items():
    im = Image.open(os.path.join(SRC, src + ".png")).convert("RGB")
    s = min(1.0, 2400 / max(im.size))
    im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
    im = im.filter(ImageFilter.UnsharpMask(radius=1.6, percent=55, threshold=2))
    save(grain(grade(np.asarray(im))), None, dst + ".webp")

FLACONI = {"c1": "cittadella", "c2": "argine", "c3": "feltro", "c4": "sabato", "c5": "prima-nebbia", "c6": "brina"}
for src, dst in FLACONI.items():
    im = Image.open(os.path.join(SRC, src + ".png")).convert("RGBA")
    a = im.split()[3]
    if src == "c6":  # via la scia d'ombra a destra lasciata dal ritaglio
        cols = (np.asarray(a)[::2] > 128).sum(0)
        xs = np.where(cols > 60)[0]
        arr = np.asarray(im).copy(); arr[:, : xs.min() - 4, 3] = 0; arr[:, xs.max() + 4 :, 3] = 0
        im = Image.fromarray(arr); a = im.split()[3]
    bb = a.point(lambda v: 255 if v > 8 else 0).getbbox()
    im = im.crop(bb)
    rgb = grain(grade(np.asarray(im.convert("RGB"))), 0.015)
    save(rgb, im.split()[3], "flacone-" + dst + ".webp", 90)
# boccette dell'organo (ritagliate) e foto delle famiglie di materie: aggiunte col rifacimento "organo"
for tinta in ["chiaro", "oro", "ambra", "verde", "scuro", "latte"]:
    f = os.path.join(SRC, "boccetta-" + tinta + ".png")
    if not os.path.exists(f):
        continue
    im = Image.open(f).convert("RGBA")
    im = im.crop(im.split()[3].point(lambda v: 255 if v > 8 else 0).getbbox())
    s = 420 / im.height
    im = im.resize((round(im.width * s), 420), Image.LANCZOS)
    rgb = grain(grade(np.asarray(im.convert("RGB"))), 0.012)
    save(rgb, im.split()[3], "boccetta-" + tinta + ".webp", 88)
for fam in ["agrumi", "erbe", "spezie", "fiori", "legni", "resine", "muschi", "minerali"]:
    f = os.path.join(SRC, "fam-" + fam + ".png")
    if not os.path.exists(f):
        continue
    im = Image.open(f).convert("RGB")
    im = im.resize((1200, round(im.height * 1200 / im.width)), Image.LANCZOS)
    save(grain(grade(np.asarray(im))), None, "famiglia-" + fam + ".webp", 84)
print("ok")
