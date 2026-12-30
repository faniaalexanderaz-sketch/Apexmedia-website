#!/usr/bin/env python3
"""Misura le bottiglie ritagliate in public/foto/ritagli/ e scrive le misure in data/vini.ts.

Per ogni bottiglia trova il riquadro dell'etichetta bianca (in percentuale del file): lì sopra
il sito scrive il nome del vino in HTML. Da rilanciare se si rifà un ritaglio:

    python3 scripts/misura-ritagli.py
"""
import json, os, re
import numpy as np
from PIL import Image

QUI = os.path.dirname(os.path.abspath(__file__))
RITAGLI = os.path.join(QUI, "..", "public", "foto", "ritagli")
DATI = os.path.join(QUI, "..", "data", "vini.ts")
NOMI = ["grignolino", "barbera", "superiore", "dolcetto", "cortese", "metodo"]


def misura(nome):
    im = Image.open(os.path.join(RITAGLI, nome + ".webp")).convert("RGBA")
    w, h = im.size
    a = np.asarray(im).astype(int)
    r, g, b, alfa = a[..., 0], a[..., 1], a[..., 2], a[..., 3]
    chiaro = (alfa > 220) & (np.minimum(np.minimum(r, g), b) > 178) & ((np.maximum(np.maximum(r, g), b) - np.minimum(np.minimum(r, g), b)) < 26)
    chiaro[: int(h * 0.38)] = False  # sopra c'è la capsula (quella del metodo classico è chiara)
    chiaro[int(h * 0.9) :] = False
    righe = chiaro.sum(axis=1)
    buone = np.where(righe > righe.max() * 0.6)[0]
    y0, y1 = buone.min(), buone.max()
    # il lato in ombra dell'etichetta è più scuro: per la larghezza la soglia si abbassa
    carta = (alfa > 220) & (np.minimum(np.minimum(r, g), b) > 120) & ((np.maximum(np.maximum(r, g), b) - np.minimum(np.minimum(r, g), b)) < 30)
    colonne = carta[y0:y1].sum(axis=0)
    ok = np.where(colonne > (y1 - y0) * 0.8)[0]
    x0, x1 = ok.min(), ok.max()
    p = lambda v, tot: round(100 * v / tot, 2)
    return {"src": f"/foto/ritagli/{nome}.webp", "w": w, "h": h, "etichetta": {"x": p(x0, w), "y": p(y0, h), "w": p(x1 - x0, w), "h": p(y1 - y0, h)}}


voci = {n: misura(n) for n in NOMI}
blocco = "const RITAGLI: Record<string, Ritaglio> = " + json.dumps(voci, indent=2) + ";"
blocco = re.sub(r'"(\w+)":', r"\1:", blocco)
testo = open(DATI).read()
testo = re.sub(r"(// RITAGLI-INIZIO[^\n]*\n).*?(\n// RITAGLI-FINE)", lambda m: m.group(1) + blocco + m.group(2), testo, flags=re.S)
open(DATI, "w").write(testo)
for n, v in voci.items():
    print(n, v["w"], v["h"], v["etichetta"])
