#!/usr/bin/env python3
"""Toglie lo sfondo a una foto e prepara il ritaglio per il web.

  python3 ritaglia.py FOTO USCITA.webp [--max 1600] [--erodi 1] [--ombra appoggio|terra|no]
                                       [--grigio] [--margine 0.06] [--modello birefnet-general]

Scrive:
  USCITA.webp          il ritaglio con trasparenza, rifilato sul soggetto (+ margine)
  USCITA-ombra.webp    (se --ombra) l'ombra da mettere SOTTO, stessa misura del ritaglio
  USCITA-prova.jpg     il ritaglio su due fondi accesi: da GUARDARE prima di usarlo

Serve `pip install rembg onnxruntime pillow`. Un solo ritaglio alla volta su tutta la macchina
(blocco su file): il modello usa 4-6 GB di memoria.
"""
import argparse, fcntl, json, os, sys
from PIL import Image, ImageFilter, ImageChops, ImageOps

ap = argparse.ArgumentParser()
ap.add_argument("foto"); ap.add_argument("uscita")
ap.add_argument("--max", type=int, default=1600)
ap.add_argument("--erodi", type=int, default=1, help="pixel tolti al bordo (0-3): toglie l'alone")
ap.add_argument("--ombra", default="no", choices=["appoggio", "terra", "no"])
ap.add_argument("--grigio", action="store_true", help="bianco e nero")
ap.add_argument("--margine", type=float, default=0.06)
ap.add_argument("--modello", default="birefnet-general")
ap.add_argument("--gia-ritagliata", action="store_true", help="la foto ha gia' la trasparenza")
a = ap.parse_args()

im = Image.open(a.foto)
if a.gia_ritagliata:
    out = im.convert("RGBA")
else:
    lock = open("/tmp/portfolio-rembg.lock", "w")
    fcntl.flock(lock, fcntl.LOCK_EX)
    from rembg import remove, new_session
    out = remove(im.convert("RGB"), session=new_session(a.modello), post_process_mask=True)
    fcntl.flock(lock, fcntl.LOCK_UN)

r, g, b, al = out.split()
for _ in range(a.erodi):
    al = al.filter(ImageFilter.MinFilter(3))
if a.erodi:
    al = al.filter(ImageFilter.GaussianBlur(0.6))
al = al.point(lambda v: 0 if v < 10 else v)
if a.grigio:
    gr = ImageOps.autocontrast(Image.merge("RGB", (r, g, b)).convert("L"), cutoff=1)
    r = g = b = gr
out = Image.merge("RGBA", (r, g, b, al))

box = al.getbbox()
if not box:
    sys.exit("ritaglio vuoto: il soggetto non e' stato trovato")
out = out.crop(box)
m = int(max(out.size) * a.margine)
tela = Image.new("RGBA", (out.width + 2 * m, out.height + 2 * m), (0, 0, 0, 0))
tela.paste(out, (m, m))
if max(tela.size) > a.max:
    k = a.max / max(tela.size)
    tela = tela.resize((round(tela.width * k), round(tela.height * k)), Image.LANCZOS)
    m = round(m * k)

base = a.uscita[:-5] if a.uscita.endswith(".webp") else a.uscita
tela.save(base + ".webp", "WEBP", quality=88, alpha_quality=100, method=6)
info = {"file": base + ".webp", "w": tela.width, "h": tela.height, "kb": round(os.path.getsize(base + ".webp") / 1024)}

alfa = tela.split()[3]
ombra = None
if a.ombra == "appoggio":
    # oggetto appoggiato su un piano visto dall'alto: sagoma sfocata e spostata in basso a destra
    s = alfa.filter(ImageFilter.GaussianBlur(max(tela.size) * 0.018))
    s = ImageChops.offset(s, round(m * 0.25), round(m * 0.38))
    vicino = ImageChops.offset(alfa.filter(ImageFilter.GaussianBlur(max(tela.size) * 0.004)), 2, 4)
    s = ImageChops.lighter(s.point(lambda v: int(v * 0.34)), vicino.point(lambda v: int(v * 0.30)))
    ombra = Image.merge("RGBA", (Image.new("L", tela.size, 12),) * 3 + (s,))
elif a.ombra == "terra":
    # soggetto in piedi: la sagoma schiacciata a terra, piu' scura vicino ai piedi
    w, h = tela.size
    bb = alfa.getbbox()
    sag = alfa.crop(bb)
    alt = max(8, int(sag.height * 0.085))
    sch = sag.resize((sag.width, alt), Image.BILINEAR).transpose(Image.FLIP_TOP_BOTTOM)
    s = Image.new("L", (w, h), 0)
    y = min(h - alt, bb[3] - int(alt * 0.62))
    s.paste(sch, (bb[0] + int(sag.width * 0.03), y))
    s = s.filter(ImageFilter.GaussianBlur(max(w, h) * 0.012)).point(lambda v: int(v * 0.42))
    ombra = Image.merge("RGBA", (Image.new("L", tela.size, 12),) * 3 + (s,))
if ombra:
    ombra.save(base + "-ombra.webp", "WEBP", quality=70, alpha_quality=80, method=6)
    info["ombra"] = base + "-ombra.webp"

# foglio di prova: su colore acceso e su bianco, per vedere aloni e bordi mangiati
pw = min(700, tela.width)
ph = round(tela.height * pw / tela.width)
prova = Image.new("RGB", (pw * 2, ph))
for i, col in enumerate([(232, 52, 40), (250, 250, 248)]):
    f = Image.new("RGBA", tela.size, col + (255,))
    if ombra:
        f.alpha_composite(ombra)
    f.alpha_composite(tela)
    prova.paste(f.resize((pw, ph), Image.LANCZOS).convert("RGB"), (pw * i, 0))
prova.save(base + "-prova.jpg", quality=86)
info["prova"] = base + "-prova.jpg"
print(json.dumps(info))
