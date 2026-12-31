#!/usr/bin/env python3
"""Toglie lo sfondo a una foto e salva un ritaglio WebP trasparente, rifilato.

Uso:  python3 ritaglia.py foto.jpg uscita.webp [--lato 1400] [--modello birefnet-general]
      python3 ritaglia.py foto.jpg uscita.webp --controllo   # salva anche uscita-controllo.png

Il controllo mette il ritaglio su fondo magenta e su fondo nero, ingrandito:
aloni chiari, bordi mangiati e pezzi di sfondo rimasti si vedono subito.
"""
import argparse, sys
from pathlib import Path
from PIL import Image, ImageFilter
import numpy as np

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("ingresso"); ap.add_argument("uscita")
    ap.add_argument("--lato", type=int, default=1400, help="lato lungo massimo in pixel")
    ap.add_argument("--modello", default="birefnet-general")
    ap.add_argument("--margine", type=int, default=6)
    ap.add_argument("--stringi", type=int, default=1, help="pixel di bordo da erodere per togliere l'alone")
    ap.add_argument("--controllo", action="store_true")
    a = ap.parse_args()

    from rembg import remove, new_session
    im = Image.open(a.ingresso).convert("RGB")
    if max(im.size) > 2400:
        im.thumbnail((2400, 2400), Image.LANCZOS)
    try:
        ses = new_session(a.modello)
    except Exception as e:  # modello non scaricabile: si ripiega
        print("modello", a.modello, "non disponibile:", e, "-> isnet-general-use", file=sys.stderr)
        ses = new_session("isnet-general-use")
    out = remove(im, session=ses, post_process_mask=False)
    alpha = out.getchannel("A")
    if a.stringi > 0:
        alpha = alpha.filter(ImageFilter.MinFilter(2 * a.stringi + 1)).filter(ImageFilter.GaussianBlur(0.6))
        out.putalpha(alpha)
    arr = np.array(alpha)
    ys, xs = np.where(arr > 12)
    if len(xs) == 0:
        sys.exit("ritaglio vuoto: il soggetto non è stato trovato")
    m = a.margine
    box = (max(0, xs.min() - m), max(0, ys.min() - m), min(out.width, xs.max() + m), min(out.height, ys.max() + m))
    out = out.crop(box)
    if max(out.size) > a.lato:
        out.thumbnail((a.lato, a.lato), Image.LANCZOS)
    Path(a.uscita).parent.mkdir(parents=True, exist_ok=True)
    out.save(a.uscita, "WEBP", quality=88, method=6)
    cov = float((np.array(out.getchannel("A")) > 128).mean())
    print(f"{a.uscita}: {out.width}x{out.height}, copertura {cov:.0%}, {Path(a.uscita).stat().st_size // 1024} KB")
    if a.controllo:
        w, h = out.size
        foglio = Image.new("RGB", (w * 2 + 30, h + 20), "white")
        for i, col in enumerate([(255, 0, 255), (0, 0, 0)]):
            bg = Image.new("RGB", (w, h), col); bg.paste(out, (0, 0), out)
            foglio.paste(bg, (10 + i * (w + 10), 10))
        p = str(Path(a.uscita).with_suffix("")) + "-controllo.png"
        foglio.save(p); print("controllo:", p)

if __name__ == "__main__":
    main()
