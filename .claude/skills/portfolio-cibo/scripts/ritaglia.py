#!/usr/bin/env python3
"""Toglie lo sfondo a una foto e salva un ritaglio pulito (WebP con trasparenza).

uso: python3 ritaglia.py foto.png uscita.webp [--max 1600] [--ombra piatta|base|no]
                                              [--margine 0.04] [--modello birefnet-general]

- un solo ritaglio alla volta su tutta la macchina (lock), per non finire la memoria
- rifila al soggetto, toglie l'alone chiaro del bordo, ombra morbida già dentro il file
- scrive anche uscita.controllo.jpg: il ritaglio su fondo chiaro, scuro e acceso,
  più quattro dettagli del bordo ingranditi. VA GUARDATO prima di usare l'immagine.
"""
import argparse, fcntl, os, sys
import numpy as np
from PIL import Image, ImageFilter, ImageChops

def ritaglia(src, modello):
    from rembg import remove, new_session
    with open('/tmp/portfolio-cibo-rembg.lock', 'w') as lock:
        fcntl.flock(lock, fcntl.LOCK_EX)
        s = new_session(modello)
        return remove(Image.open(src).convert('RGB'), session=s)

def pulisci(im):
    """Bordo netto: alfa leggermente ristretta e colore del bordo preso dall'interno."""
    r, g, b, a = im.split()
    a = a.point(lambda v: 0 if v < 12 else v)
    a = a.filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(0.6))
    rgb = Image.merge('RGB', (r, g, b))
    # spinge verso l'esterno il colore del soggetto, così il bordo non resta chiaro
    interno = a.point(lambda v: 255 if v > 200 else 0)
    sfum = rgb.copy()
    for _ in range(4):
        sfum = sfum.filter(ImageFilter.MaxFilter(3)) if False else sfum.filter(ImageFilter.GaussianBlur(2))
        sfum.paste(rgb, (0, 0), interno)
    rgb = Image.composite(rgb, sfum, interno)
    return Image.merge('RGBA', (*rgb.split(), a))

def rifila(im, margine):
    box = im.getchannel('A').point(lambda v: 255 if v > 8 else 0).getbbox()
    if not box: sys.exit('ritaglio vuoto: la foto non ha un soggetto riconoscibile')
    im = im.crop(box)
    m = int(max(im.size) * margine)
    tela = Image.new('RGBA', (im.width + 2 * m, im.height + 2 * m), (0, 0, 0, 0))
    tela.paste(im, (m, m))
    return tela

def ombra(im, tipo):
    if tipo == 'no': return im
    w, h = im.size
    a = im.getchannel('A')
    extra = int(max(w, h) * 0.09)
    tela = Image.new('RGBA', (w + 2 * extra, h + 2 * extra), (0, 0, 0, 0))
    if tipo == 'piatta':  # oggetto visto dall'alto, appoggiato su un piano
        dx, dy = int(w * 0.018), int(h * 0.03)
        vicina = Image.new('L', tela.size, 0); vicina.paste(a, (extra + dx // 2, extra + dy // 2))
        vicina = vicina.filter(ImageFilter.GaussianBlur(max(w, h) * 0.008)).point(lambda v: int(v * 0.32))
        larga = Image.new('L', tela.size, 0); larga.paste(a, (extra + dx, extra + dy))
        larga = larga.filter(ImageFilter.GaussianBlur(max(w, h) * 0.035)).point(lambda v: int(v * 0.30))
        om = ImageChops.lighter(vicina, larga)
    else:  # 'base': oggetto in piedi, ombra di contatto sotto
        box = a.point(lambda v: 255 if v > 40 else 0).getbbox()
        bw = box[2] - box[0]
        ell = Image.new('L', tela.size, 0)
        from PIL import ImageDraw
        d = ImageDraw.Draw(ell)
        cx = extra + (box[0] + box[2]) // 2; by = extra + box[3]
        eh = max(8, int(bw * 0.10))
        d.ellipse((cx - int(bw * 0.52), by - eh // 2, cx + int(bw * 0.52), by + eh // 2), fill=150)
        om = ell.filter(ImageFilter.GaussianBlur(max(6, bw * 0.045)))
    nero = Image.new('RGBA', tela.size, (20, 12, 6, 0)); nero.putalpha(om)
    tela = Image.alpha_composite(tela, nero)
    sopra = Image.new('RGBA', tela.size, (0, 0, 0, 0)); sopra.paste(im, (extra, extra))
    return Image.alpha_composite(tela, sopra)

def controllo(im, dove):
    w, h = im.size
    s = 520 / max(w, h)
    mini = im.resize((max(1, int(w * s)), max(1, int(h * s))), Image.LANCZOS)
    fondi = [(250, 246, 238), (24, 22, 20), (214, 40, 60)]
    riga1 = Image.new('RGB', (540 * 3, 540), (90, 90, 90))
    for i, c in enumerate(fondi):
        f = Image.new('RGB', (540, 540), c)
        f.paste(mini, ((540 - mini.width) // 2, (540 - mini.height) // 2), mini)
        riga1.paste(f, (540 * i, 0))
    # quattro dettagli del bordo al 100% (o ingranditi se l'immagine è piccola)
    a = np.array(im.getchannel('A'))
    ys, xs = np.where((a > 60) & (a < 200))
    riga2 = Image.new('RGB', (540 * 3, 405), (90, 90, 90))
    if len(xs):
        punti = [np.argmin(ys), np.argmax(xs), np.argmax(ys), np.argmin(xs)]
        for i, p in enumerate(punti):
            cx, cy = int(xs[p]), int(ys[p]); r = 100
            box = (max(0, cx - r), max(0, cy - r), min(w, cx + r), min(h, cy + r))
            det = im.crop(box).resize((400, 400), Image.LANCZOS)
            f = Image.new('RGB', (400, 400), fondi[i % 2 * 1] if i % 2 else fondi[0])
            f.paste(det, (0, 0), det)
            riga2.paste(f, (5 + 405 * i, 2))
    foglio = Image.new('RGB', (540 * 3, 945), (90, 90, 90))
    foglio.paste(riga1, (0, 0)); foglio.paste(riga2, (0, 540))
    foglio.save(dove, quality=84)

if __name__ == '__main__':
    ap = argparse.ArgumentParser()
    ap.add_argument('src'); ap.add_argument('out')
    ap.add_argument('--max', type=int, default=1600)
    ap.add_argument('--ombra', default='no', choices=['piatta', 'base', 'no'])
    ap.add_argument('--margine', type=float, default=0.03)
    ap.add_argument('--modello', default='birefnet-general')
    ap.add_argument('--qualita', type=int, default=86)
    ap.add_argument('--gia-ritagliata', action='store_true', help='la foto ha già la trasparenza: solo rifilo, ombra e controllo')
    a = ap.parse_args()
    im = Image.open(a.src).convert('RGBA') if a.gia_ritagliata else ritaglia(a.src, a.modello)
    im = rifila(pulisci(im), a.margine)
    if max(im.size) > a.max:
        s = a.max / max(im.size); im = im.resize((int(im.width * s), int(im.height * s)), Image.LANCZOS)
    im = ombra(im, a.ombra)
    os.makedirs(os.path.dirname(os.path.abspath(a.out)), exist_ok=True)
    im.save(a.out, 'WEBP', quality=a.qualita, alpha_quality=92, method=6)
    controllo(im, os.path.splitext(a.out)[0] + '.controllo.jpg')
    print(f'{a.out}  {im.width}x{im.height}  {os.path.getsize(a.out)//1024} KB  (guarda {os.path.splitext(a.out)[0]}.controllo.jpg e poi cancellalo)')
