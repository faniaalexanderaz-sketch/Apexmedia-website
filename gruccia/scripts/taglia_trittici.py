"""Divide ogni trittico (una sola foto con le tre viste) in tre lastre: profilo, fronte, spalle.
Le cuciture tra le viste si trovano cercando la colonna con il salto di luminosità più netto vicino a 1/3 e 2/3.
Uso: python3 -I scripts/taglia_trittici.py <cartella_trittici> <cartella_capi>"""
import sys, os
import numpy as np
from PIL import Image

SRC, OUT = sys.argv[1], sys.argv[2]
os.makedirs(OUT, exist_ok=True)

def cucitura(g, attesa, raggio):
    a, b = int(attesa - raggio), int(attesa + raggio)
    d = np.abs(np.diff(g[:, a:b], axis=1)).mean(0)   # salto medio su tutta l'altezza
    return a + int(d.argmax()) + 1

for f in sorted(os.listdir(SRC)):
    if not f.endswith(".png"): continue
    im = Image.open(os.path.join(SRC, f)).convert("RGB")
    W, H = im.size
    g = np.asarray(im.convert("L"), dtype=np.float32)
    c1, c2 = cucitura(g, W / 3, W * 0.04), cucitura(g, 2 * W / 3, W * 0.04)
    m = int(W * 0.004)  # margine dalla cucitura
    pannelli = [(0, c1 - m), (c1 + m, c2 - m), (c2 + m, W)]
    larg = min(b - a for a, b in pannelli)
    slug = f[:-4]
    for (a, b), vista in zip(pannelli, ("profilo", "fronte", "spalle")):
        cx = (a + b) // 2
        x0 = max(a, min(cx - larg // 2, b - larg))
        im.crop((x0, 0, x0 + larg, H)).save(os.path.join(OUT, f"{slug}-{vista}.png"))
    print(slug, W, c1, c2, larg)
