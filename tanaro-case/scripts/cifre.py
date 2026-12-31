"""Costruisce "Tanaro Num": le sole cifre di Wix Madefor Text, tutte larghe uguali.

Wix Madefor non ha le cifre tabellari (niente `tnum`): nelle tabelle i prezzi ballano.
Qui si prendono le cifre 0-9 a quattro pesi e si dà a tutte la stessa larghezza: quella del
disegno più largo (il 4) più 22 unità d'aria per lato, così l'1 non resta isolato più del
necessario. Ogni cifra è centrata. Il CSS usa questi file solo per U+0030-0039 (classe `.num`);
i numeri grandi (KPI) restano proporzionali, con la classe `.cifra`.

Uso:  pip install fonttools brotli
      python3 scripts/cifre.py
"""
from pathlib import Path
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer
from fontTools.subset import Subsetter, Options

RADICE = Path(__file__).resolve().parent.parent
ORIGINE = RADICE / "node_modules/@fontsource-variable/wix-madefor-text/files/wix-madefor-text-latin-wght-normal.woff2"
USCITA = RADICE / "src/app/fonts"
CIFRE = "0123456789"

for peso in (400, 500, 600, 700):
    f = instancer.instantiateVariableFont(TTFont(ORIGINE), {"wght": peso})
    o = Options()
    o.layout_features = []
    o.name_IDs = [1, 2, 4, 6]
    o.notdef_outline = True
    s = Subsetter(o)
    s.populate(text=CIFRE)
    s.subset(f)
    cmap = f.getBestCmap()
    glyf, hmtx = f["glyf"], f["hmtx"]
    nomi = [cmap[ord(c)] for c in CIFRE]
    for n in nomi:
        glyf[n].recalcBounds(glyf)
    larga = max(glyf[n].xMax - glyf[n].xMin for n in nomi) + 44
    for n in nomi:
        g = glyf[n]
        sposta = round((larga - (g.xMax - g.xMin)) / 2) - g.xMin
        if sposta:
            g.coordinates.translate((sposta, 0))
            g.recalcBounds(glyf)
        hmtx[n] = (larga, g.xMin)
    for r in f["name"].names:
        if r.nameID in (1, 4):
            r.string = "Tanaro Num"
        if r.nameID == 6:
            r.string = f"TanaroNum-{peso}"
    f.flavor = "woff2"
    dest = USCITA / f"TanaroNum-{peso}.woff2"
    f.save(dest)
    print(dest.name, dest.stat().st_size, "byte, larghezza cifre", larga)
