"""
Logo Bagnarino s.r.l. — generato in codice, nessun file di grafica.

Prende i contorni veri delle lettere (Archivo 800 larghezza 125 per BAGNARINO,
IBM Plex Mono 500 per "s.r.l.") e li trasforma in tracciati SVG, con la
spaziatura regolata a mano coppia per coppia (TRACK). Il simbolo è la "B" a tre
fasce dell'identità Bagnarino (blu, ocra, blu), identica a quella di bagnarinocoworking.it.

Uso:  python3 strumenti/logo.py
Scrive: src/components/brand/logo-data.ts  e  public/brand/bagnarino-srl/*.svg
"""
import json, os, re
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen

QUI = os.path.dirname(os.path.abspath(__file__))
RADICE = os.path.dirname(QUI)
ARCHIVO = os.path.join(RADICE, "src/assets/og/archivo-800-125.ttf")
PLEX = os.path.join(RADICE, "src/assets/og/plex-mono-500.ttf")

INK, OCRA, CARTA, BIANCO = "#1B2A3A", "#C9973B", "#F1EBE0", "#FFFFFF"

# Spaziatura in unità del font (1000 = altezza del corpo). Valore base per tutte
# le coppie + correzioni ottiche: A accanto a lettere dritte si avvicina poco,
# le rotonde (G, O) si avvicinano un po' di più, R-I e I-N si allargano appena
# perché due aste verticali vicine "scuriscono" la parola.
TRACK_BASE = 34
TRACK = {
    "BA": -10, "AG": -4, "GN": 4, "NA": -10, "AR": -10,
    "RI": 8, "IN": 10, "NO": 0,
}


def contorni(font_path, testo, track_base=0, track=None, x0=0.0, scala=1.0, y_base=0.0):
    """Restituisce (d, larghezza) per il testo: tracciati con la linea di base a y_base."""
    track = track or {}
    f = TTFont(font_path)
    gs = f.getGlyphSet()
    cmap = f.getBestCmap()
    hmtx = f["hmtx"]
    x = 0.0
    parti = []
    for i, ch in enumerate(testo):
        g = cmap[ord(ch)]
        pen = SVGPathPen(gs, ntos=lambda v: ("%.2f" % v).rstrip("0").rstrip("."))
        # y in su nel font, y in giù in SVG
        tp = TransformPen(pen, (scala, 0, 0, -scala, x0 + x * scala, y_base))
        gs[g].draw(tp)
        parti.append(pen.getCommands())
        adv = hmtx[g][0]
        x += adv
        if i < len(testo) - 1:
            x += track_base + track.get(ch + testo[i + 1], 0)
    # larghezza reale (dal bordo sinistro al bordo destro dell'ultima lettera)
    bp = BoundsPen(gs)
    ultimo = cmap[ord(testo[-1])]
    gs[ultimo].draw(bp)
    destra = x - hmtx[ultimo][0] + bp.bounds[2]
    primo = cmap[ord(testo[0])]
    bp2 = BoundsPen(gs)
    gs[primo].draw(bp2)
    sinistra = bp2.bounds[0]
    return " ".join(parti), (destra - sinistra) * scala, sinistra * scala


CAP = 686  # altezza delle maiuscole di Archivo a 125/800


# La "B" originale dell'identità Bagnarino, identica a quella di bagnarinocoworking.it
# (img/logo-mark.svg, riquadro 380 x 402): lobo alto, filetto ocra, lobo basso.
B_ALTEZZA, B_LARGHEZZA = 402.0, 362.0
B_ORIGINALE = [
    ("M40 0H267A103 103 0 0 1 343.5 172H0V40A40 40 0 0 1 40 0Z", "ink"),
    ("M0 192H317C331 195 340 202 345 210H0Z", "accent"),
    ("M0 230H362A112 112 0 0 1 267 401H40A40 40 0 0 1 0 361Z", "ink"),
]


def _scala_tracciato(d, x, y, k):
    """Sposta e scala un tracciato assoluto (M H V L C A Z) di fattore k."""
    out, tok = [], re.findall(r"[MHVLCAZ]|-?[\d.]+", d)
    i, cmd = 0, None
    f = lambda v: f"{v:.2f}".rstrip("0").rstrip(".")
    while i < len(tok):
        if tok[i].isalpha():
            cmd = tok[i]; out.append(cmd); i += 1
            if cmd == "Z":
                continue
        n = {"M": 2, "L": 2, "H": 1, "V": 1, "C": 6, "A": 7}[cmd]
        v = [float(t) for t in tok[i:i + n]]; i += n
        if cmd == "H":
            out.append(f(x + v[0] * k))
        elif cmd == "V":
            out.append(f(y + v[0] * k))
        elif cmd == "A":
            out.append(" ".join([f(v[0] * k), f(v[1] * k), f(v[2]), str(int(v[3])), str(int(v[4])), f(x + v[5] * k), f(y + v[6] * k)]))
        else:
            out.append(" ".join(f((x if q % 2 == 0 else y) + c * k) for q, c in enumerate(v)))
        if not tok[i:i + 1] or tok[i].isalpha():
            continue
        out.append(" ")
    return "".join(out)


def simbolo(x, y, h):
    """La B di bagnarinocoworking.it, alta h. Restituisce (parti, larghezza)."""
    k = h / B_ALTEZZA
    return [(_scala_tracciato(d, x, y, k), r) for d, r in B_ORIGINALE], B_LARGHEZZA * k


def variante_1():
    """Marchio + logotipo su una riga. s.r.l. in mono sulla linea di base."""
    h = CAP  # il simbolo è alto quanto le maiuscole
    parti, w_s = simbolo(0, 0, h)
    gap = 0.36 * h
    d, w_word, sx = contorni(ARCHIVO, "BAGNARINO", TRACK_BASE, TRACK, x0=0, y_base=CAP)
    x_word = w_s + gap - sx
    d, w_word, sx = contorni(ARCHIVO, "BAGNARINO", TRACK_BASE, TRACK, x0=x_word, y_base=CAP)
    parti.append((d, "ink"))
    # s.r.l.: corpo al 34% della parola, sulla stessa linea di base
    sc = 0.42
    gap2 = 0.15 * h
    d2, w2, sx2 = contorni(PLEX, "s.r.l.", 0, {}, x0=0, scala=sc, y_base=CAP)
    x2 = x_word + sx + w_word + gap2 - sx2
    d2, w2, sx2 = contorni(PLEX, "s.r.l.", 0, {}, x0=x2, scala=sc, y_base=CAP)
    parti.append((d2, "muted"))
    larg = x2 + sx2 + w2
    return {"viewBox": f"0 0 {larg:.0f} {CAP}", "w": round(larg), "h": CAP, "parts": parti}


def variante_2():
    """Solo logotipo, con il filetto ocra (la fascia centrale della B) sotto,
    e s.r.l. a destra sotto il filetto."""
    d, w_word, sx = contorni(ARCHIVO, "BAGNARINO", TRACK_BASE, TRACK, x0=0, y_base=CAP)
    d, w_word, sx = contorni(ARCHIVO, "BAGNARINO", TRACK_BASE, TRACK, x0=-sx, y_base=CAP)
    parti = [(d, "ink")]
    fy = CAP + 0.14 * CAP
    fh = 0.085 * CAP
    parti.append((f"M0 {fy:.2f}H{w_word:.2f}V{fy + fh:.2f}H0Z", "accent"))
    sc = 0.30
    d2, w2, sx2 = contorni(PLEX, "s.r.l.", 0, {}, x0=0, scala=sc, y_base=0)
    base2 = fy + fh + 0.12 * CAP + 0.698 * 1000 * sc
    x2 = w_word - w2 - sx2
    d2, w2, sx2 = contorni(PLEX, "s.r.l.", 0, {}, x0=x2, scala=sc, y_base=base2)
    parti.append((d2, "muted"))
    d3, w3, sx3 = contorni(PLEX, "ALESSANDRIA", 60, {}, x0=0, scala=sc, y_base=0)
    d3, w3, sx3 = contorni(PLEX, "ALESSANDRIA", 60, {}, x0=-sx3, scala=sc, y_base=base2)
    parti.append((d3, "muted"))
    alt = base2 + 2
    return {"viewBox": f"0 0 {w_word:.0f} {alt:.0f}", "w": round(w_word), "h": round(alt), "parts": parti}


def variante_3():
    """Insegna: simbolo alto due righe, BAGNARINO sopra, riga mono sotto."""
    sc = 0.36
    cap_mono = 0.698 * 1000 * sc
    riga2 = CAP + 0.30 * CAP + cap_mono
    h = riga2
    parti, w_s = simbolo(0, 0, h)
    gap = 0.30 * CAP
    d, w_word, sx = contorni(ARCHIVO, "BAGNARINO", TRACK_BASE, TRACK, x0=0, y_base=CAP)
    xw = w_s + gap - sx
    d, w_word, sx = contorni(ARCHIVO, "BAGNARINO", TRACK_BASE, TRACK, x0=xw, y_base=CAP)
    parti.append((d, "ink"))
    testo = "s.r.l. · Alessandria"
    d3, w3, sx3 = contorni(PLEX, testo, 60, {}, x0=0, scala=sc, y_base=0)
    d3, w3, sx3 = contorni(PLEX, testo, 60, {}, x0=xw + sx - sx3, scala=sc, y_base=riga2)
    parti.append((d3, "muted"))
    larg = max(xw + sx + w_word, xw + sx + w3)
    return {"viewBox": f"0 0 {larg:.0f} {riga2:.0f}", "w": round(larg), "h": round(riga2), "parts": parti}


def monogramma():
    parti, w = simbolo(0, 0, 1200)
    return {"viewBox": f"0 0 {w:.0f} 1200", "w": round(w), "h": 1200, "parts": parti}


def icona(lato=64, sfondo=CARTA, raggio=0):
    """Icona quadrata: monogramma centrato su carta. Per favicon e icona Apple."""
    h = lato * 0.56
    w = B_LARGHEZZA * h / B_ALTEZZA
    parti, _ = simbolo((lato - w) / 2, (lato - h) / 2, h)
    righe = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {lato} {lato}">',
             f'<rect width="{lato}" height="{lato}" rx="{raggio}" fill="{sfondo}"/>']
    for d, ruolo in parti:
        righe.append(f'<path fill="{COLORI["chiaro"][ruolo]}" d="{d}"/>')
    righe.append("</svg>")
    return "".join(righe)


COLORI = {
    "chiaro": {"ink": INK, "accent": OCRA, "muted": INK},
    "scuro": {"ink": CARTA, "accent": OCRA, "muted": CARTA},
    "bianco": {"ink": BIANCO, "accent": BIANCO, "muted": BIANCO},
}


def svg(v, schema, titolo="Bagnarino s.r.l.", sfondo=None, pad=0):
    w, h = v["w"], v["h"]
    vb = v["viewBox"]
    if pad:
        x0, y0, vw, vh = [float(n) for n in vb.split()]
        vb = f"{x0 - pad:.0f} {y0 - pad:.0f} {vw + 2 * pad:.0f} {vh + 2 * pad:.0f}"
    righe = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb}" role="img" aria-label="{titolo}"><title>{titolo}</title>']
    if sfondo:
        x0, y0, vw, vh = [float(n) for n in vb.split()]
        righe.append(f'<rect x="{x0}" y="{y0}" width="{vw}" height="{vh}" fill="{sfondo}"/>')
    for d, ruolo in v["parts"]:
        righe.append(f'<path fill="{COLORI[schema][ruolo]}" d="{d}"/>')
    righe.append("</svg>")
    return "".join(righe)


if __name__ == "__main__":
    V = {"v1": variante_1(), "v2": variante_2(), "v3": variante_3(), "mono": monogramma()}
    ts = ["// Generato da strumenti/logo.py: non modificare a mano.",
          "export type ParteLogo = { d: string; ruolo: \"ink\" | \"accent\" | \"muted\" };",
          "export type DatiLogo = { viewBox: string; w: number; h: number; parts: ParteLogo[] };", ""]
    for k, v in V.items():
        dati = {"viewBox": v["viewBox"], "w": v["w"], "h": v["h"],
                "parts": [{"d": d, "ruolo": r} for d, r in v["parts"]]}
        ts.append(f"export const LOGO_{k.upper()}: DatiLogo = {json.dumps(dati)};")
    with open(os.path.join(RADICE, "src/components/brand/logo-data.ts"), "w") as fh:
        fh.write("\n".join(ts) + "\n")

    out = os.path.join(RADICE, "public/brand/bagnarino-srl")
    os.makedirs(out, exist_ok=True)
    scelta = V["v3"]  # variante in uso sul sito: come il logo di bagnarinocoworking.it, B alta due righe
    open(f"{out}/bagnarino-srl-orizzontale.svg", "w").write(svg(scelta, "chiaro"))
    open(f"{out}/bagnarino-srl-orizzontale-negativo.svg", "w").write(svg(scelta, "scuro"))
    open(f"{out}/bagnarino-srl-bianco.svg", "w").write(svg(scelta, "bianco"))
    open(f"{out}/bagnarino-srl-monogramma.svg", "w").write(svg(V["mono"], "chiaro", "Bagnarino s.r.l."))
    open(f"{out}/bagnarino-srl-monogramma-bianco.svg", "w").write(svg(V["mono"], "bianco", "Bagnarino s.r.l."))
    open(f"{out}/bagnarino-srl-icona.svg", "w").write(icona(64, raggio=0))
    open(os.path.join(RADICE, "src/app/icon.svg"), "w").write(icona(64, raggio=12))
    for k in ("v1", "v2"):
        open(f"{out}/proposta-{k}.svg", "w").write(svg(V[k], "chiaro"))
    print({k: (v["w"], v["h"]) for k, v in V.items()})
