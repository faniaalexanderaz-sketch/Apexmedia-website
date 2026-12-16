"""Preset unico per tutte le foto di GRUCCIA: stessa curva, stessa temperatura (appena calda), stessa grana fine.
Uso: python3 -I scripts/preset.py <cartella_raw> <cartella_public_img> <manifesto.json>
raw/capi/<slug>-<fronte|profilo|spalle>.(png|jpg)   -> img/capi/...webp   (lato lungo 2400)
raw/foto/<nome>.(png|jpg)                            -> img/foto/...webp   (lato lungo 2400)
raw/ritagli/<nome>.png  (RGBA, già scontornati)      -> img/ritagli/...webp (alfa conservata)
Il manifesto contiene larghezza, altezza e un segnaposto sfocato (data URL) per ogni immagine."""
import sys, os, json, base64, io
import numpy as np
from PIL import Image, ImageFilter

RAW, OUT, MAN = sys.argv[1], sys.argv[2], sys.argv[3]
rng = np.random.default_rng(1987)

def grade(rgb):
    x = rgb.astype(np.float32) / 255.0
    lum = (x * [0.2126, 0.7152, 0.0722]).sum(-1, keepdims=True)
    x = lum + (x - lum) * 0.82                    # colori naturali, appena desaturati
    x = x * np.array([1.018, 1.0, 0.962])         # temperatura leggermente calda
    x = 0.035 + 0.945 * x                         # neri di pellicola, bianchi avorio
    x = x + 0.045 * np.sin((x - 0.5) * np.pi) * 0.5  # curva a S morbida
    return np.clip(x, 0, 1)

def grain(x, amount=0.014):
    h, w = x.shape[:2]
    n = rng.normal(0, amount, (h, w, 1)).astype(np.float32)
    lum = x.mean(-1, keepdims=True)
    return np.clip(x + n * (1.25 - 0.5 * lum), 0, 1)   # grana un po' più forte nelle ombre

def blur_url(im):
    t = im.convert("RGB").copy()
    t.thumbnail((16, 16))
    b = io.BytesIO(); t.save(b, "WEBP", quality=40)
    return "data:image/webp;base64," + base64.b64encode(b.getvalue()).decode()

manifest = {}
def lavora(src, dst_rel, lato=2400, alfa=False):
    im = Image.open(src)
    a = im.split()[3] if alfa and im.mode == "RGBA" else None
    rgb = im.convert("RGB")
    s = min(1.0, lato / max(rgb.size))
    if s < 1:
        rgb = rgb.resize((round(rgb.width * s), round(rgb.height * s)), Image.LANCZOS)
        if a is not None: a = a.resize(rgb.size, Image.LANCZOS)
    rgb = rgb.filter(ImageFilter.UnsharpMask(radius=1.2, percent=40, threshold=2))
    out = Image.fromarray((grain(grade(np.asarray(rgb))) * 255).astype(np.uint8))
    if a is not None: out.putalpha(a)
    dst = os.path.join(OUT, dst_rel)
    os.makedirs(os.path.dirname(dst), exist_ok=True)
    out.save(dst, "WEBP", quality=86, method=6)
    key = dst_rel.rsplit(".", 1)[0]
    manifest[key] = [out.width, out.height, blur_url(out)]

for cartella, alfa in (("capi", False), ("foto", False), ("ritagli", True)):
    d = os.path.join(RAW, cartella)
    if not os.path.isdir(d): continue
    for f in sorted(os.listdir(d)):
        if f.lower().endswith((".png", ".jpg", ".jpeg", ".webp")):
            lavora(os.path.join(d, f), f"{cartella}/{f.rsplit('.',1)[0]}.webp", alfa=alfa)
            print("ok", cartella, f)

with open(MAN, "w") as fh:
    json.dump(manifest, fh, separators=(",", ":"))
print(len(manifest), "immagini")
