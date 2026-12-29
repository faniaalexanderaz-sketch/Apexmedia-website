"""Prepara i ritagli per il sito: versioni AVIF e WebP in piu' larghezze e un elenco (ritagli.json)
con le misure che servono al CSS (dove cade la base, per mettere le ombre al posto giusto).

uso: prepara.py <cartella-ritagli-png> <prodotti.json> <cartella-uscita> [slug ...]
Non ingrandisce mai una foto: se l'originale e' piccolo esce solo nelle larghezze che regge."""
import sys, os, json
from PIL import Image

sorgente, catalogo, uscita = sys.argv[1:4]
solo = set(sys.argv[4:])
LARGHEZZE = [480, 960, 1440]
prodotti = json.load(open(catalogo))
elenco = {}
os.makedirs(uscita, exist_ok=True)

for p in prodotti:
    slug = p['slug']
    if solo and slug not in solo:
        continue
    nome = os.path.splitext(os.path.basename(p['foto']))[0]
    png = os.path.join(sorgente, nome + '.png')
    if not os.path.exists(png):
        continue
    im = Image.open(png).convert('RGBA')
    W, H = im.size
    a = im.getchannel('A')
    px = a.load()
    # base: le righe piu' basse dell'oggetto (ultimo 7% dell'altezza)
    prima = int(H * 0.93)
    sin, des = W, 0
    for y in range(prima, H):
        riga = [x for x in range(0, W, 2) if px[x, y] > 128]
        if riga:
            sin, des = min(sin, riga[0]), max(des, riga[-1])
    if des <= sin:
        sin, des = int(W * 0.3), int(W * 0.7)
    base_c = round((sin + des) / 2 / W * 100, 1)
    base_l = round((des - sin) / W * 100, 1)
    # larghezza nel campo della scheda (4:5): i pezzi alti possono uscire dal bordo in alto
    rapporto = W / H
    oggetto_l = round(min(0.86, 1.3 * rapporto) * 100, 1)
    file = []
    for l in LARGHEZZE:
        if l > W:
            if not file or file[-1] != W:
                l = W
            else:
                break
        h = round(H * l / W)
        r = im if l == W else im.resize((l, h), Image.LANCZOS)
        r.save(os.path.join(uscita, f'{slug}-{l}.webp'), 'WEBP', quality=84, alpha_quality=92, method=6)
        r.save(os.path.join(uscita, f'{slug}-{l}.avif'), 'AVIF', quality=62, speed=4)
        file.append(l)
        if l == W:
            break
    elenco[slug] = {'l': W, 'a': H, 'baseC': base_c, 'baseL': base_l, 'oggettoL': oggetto_l, 'larghezze': file}
    print(slug, W, H, 'base', base_c, base_l, 'larghezze', file, flush=True)

percorso = os.path.join(uscita, 'ritagli.json')
vecchio = json.load(open(percorso)) if os.path.exists(percorso) else {}
vecchio.update(elenco)
json.dump(vecchio, open(percorso, 'w'), indent=1, sort_keys=True)
