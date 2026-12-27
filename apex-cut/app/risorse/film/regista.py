"""Il regista: dalle frasi con i tempi e dalle clip a disposizione scrive il copione, con le regole dei reel di Alex.
Un'inquadratura nuova ogni frase (o mezza frase), mai due fondi uguali di fila, ogni taglio una scena diversa,
parole grandi dietro o davanti alla persona, mai sul viso; ogni clip torna due o tre volte.
"""
INK = (16, 15, 22); PAP = (246, 245, 241); VIO = (91, 46, 255); YEL = (255, 216, 77); RED = (238, 44, 60)
D = lambda c, k=.55: [int(x * k) for x in c]
FONDI = ["vio", "yel", "red", "ink", "pap"]
PUNTI = {"vio": (120, 84, 255), "yel": (255, 190, 20), "pap": (222, 216, 240), "ink": (52, 46, 84), "red": (255, 96, 96)}
COLORI = {"pap": PAP, "yel": YEL, "ink": INK, "vio": VIO, "red": RED}
PAROLA_SU = {"vio": (YEL, D(YEL, .5)), "yel": (PAP, VIO), "red": (PAP, D(RED, .5)), "ink": (YEL, D(YEL, .5)), "pap": (RED, D(RED, .45)), "video": (YEL, D(YEL, .5))}
CAMERE = [(.5, -.4, .1), (-.45, .35, -.05), (.5, -.5, 0), (-.3, .25, .06), (.3, -.2, 0), (-.35, .2, .08), (.6, -.5, .05), (-.5, .35, -.08)]


class Scorta:
    """Le clip di un tipo, a giro: ogni volta che una torna, parte da un altro punto."""
    def __init__(self, clip): self.c = list(clip); self.i = 0; self.usi = {}
    def __bool__(self): return bool(self.c)
    def __len__(self): return len(self.c)
    def prendi(self, vel=1.3):
        x = self.c[self.i % len(self.c)]; self.i += 1; u = self.usi.get(x["nome"], 0); self.usi[x["nome"]] = u + 1
        libero = max(1, x["fotogrammi"] - 26); return dict(clip=x["nome"], da=(u * 19) % libero, vel=vel if x["fotogrammi"] > 1 else 0)


def _tagli(parole):
    """Dove comincia ogni inquadratura: (inizio, frase, prima parola, ultima parola)."""
    T = []
    for i, f in enumerate(parole):
        a = 0 if not T else max(T[-1][0] + .3, f[0][1] - .05); dur = f[-1][2] - f[0][1]
        if dur > 1.25 and len(f) >= 4:
            m = min(range(2, len(f) - 1), key=lambda j: abs(f[j][1] - (f[0][1] + dur / 2)))
            T.append([a, i, 0, m - 1]); T.append([f[m][1] - .03, i, m, len(f) - 1])
        else: T.append([a, i, 0, len(f) - 1])
    return T


def scrivi(parole, grandi, persone, ambienti, cartella_trame, caratteri, voce=None, musica=None, logo=None, marchio="", chiusura=""):
    P = Scorta(persone); A = Scorta(ambienti)
    if not P and not A: raise SystemExit("servono almeno una clip o una foto")
    tagli = _tagli(parole); fine_parlato = parole[-1][-1][2]
    trame = [dict(nome="h_" + n, tipo="mezzitoni", colore=list(COLORI[n]), punti=list(PUNTI[n])) for n in FONDI]
    telefono = False; inq = []; nascoste = {}; colpi = []; giro = ["P", "A", "D", "T", "G", "A", "P", "S"]; g = 0; fondo_prima = None; nf = 0
    for n, (inizio, i, j0, j1) in enumerate(tagli):
        # il modulo: a giro, saltando quelli per cui mancano le clip
        while True:
            m = giro[g % len(giro)]; g += 1
            if n == 0: m = "A" if A else "P"
            if m in ("A", "T") and not A: continue
            if m == "S" and len(A) < 2: continue
            if m in ("P", "G") and not P: continue
            if m == "D" and len(P) < 2: continue
            break
        pieno = m in ("A", "S")
        fondo = FONDI[nf % len(FONDI)]
        if not pieno:
            if fondo == fondo_prima: nf += 1; fondo = FONDI[nf % len(FONDI)]
            nf += 1; fondo_prima = fondo
        F = dict(tipo="fondo", colore=fondo, giri=(.5, -1, 2, -.5)[n % 4]); v = 1 if n % 2 else -1; S = []
        # la parola grande di questa inquadratura, se c'e'
        gr = next((j for j in range(j0, j1 + 1) if (i, j) in grandi), None); parola = None
        if gr is not None:
            testo = "".join(c for c in parole[i][gr][0].upper() if c.isalnum() or c in "?!€%'’"); col, lato = PAROLA_SU["video" if pieno else fondo]
            nome = f"p{len(inq)}"; trame.append(dict(nome=nome, tipo="parola", testo=testo, colore=list(col), lato=list(lato)))
            nascoste.setdefault(str(i), []).append(gr); colpi.append(f"W({i},{gr})"); larga = min(980, 250 + 115 * len(testo)); quando = f"W({i},{gr})"
            parola = lambda x, y, z, k=1., **o: dict(dict(tipo="solido", trama=nome, x=x, y=y, z=z, w=larga * k, d=110, k=13, sc=f"pop(t,{quando})", rz=-.05 * v), **o)
        if m == "A":
            S = [dict(tipo="video", **A.prendi(1.6))]
            if parola: S.append(parola(0, -480, -260, .9, ry=f"1.2*spin(t,{quando})-.1"))
        elif m == "S":
            S = [dict(tipo="video", **A.prendi(1.5), x="-600-500*(1-out(seg(q,0,.18)))", z=4, h=2060), dict(tipo="video", **A.prendi(1.5), x="590+600*(1-out(seg(q,0,.18)))", z=-6, h=2080, rz=.03)]
            if parola: S.append(parola(0, 0, -280, .85, rx=f"1.2*spin(t,{quando})"))
        elif m == "P":
            dietro = n % 4 < 2
            S = [F] + ([parola(0, -430, 330, 1.25, d=160)] if parola and dietro else []) + [dict(tipo="persona", **P.prendi(), x=0, y=160, z=0, h=1980)]
            if parola and not dietro: S.append(parola(0, 450, -280, 1., rx=f"1.3*spin(t,{quando})"))
        elif m == "G":
            S = [F, dict(tipo="persona", **P.prendi(1.5), x=20 * v, y=330, z=-180, h=2900, rz=.04 * v)]
            if parola: S.append(parola(0, 520, -300, 1., rz=-.04 * v))
        elif m == "D":
            S = [F, dict(tipo="persona", **P.prendi(), x=-250, y=230, z=160, h=1650, ry=.3, rz=-.04, sc="pop(t,a-.05)"), dict(tipo="persona", **P.prendi(), x=270, y=300, z=-140, h=1600, ry=-.25, rz=.04, sc="pop(t,a+.12)")]
            if parola: S.append(parola(0, -520, -260, .9, ry=f"1.3*spin(t,{quando})"))
        elif m == "T":
            telefono = True
            S = [F, dict(tipo="telefono", trama="tel", x=0, y=-60, z=0, h=1300, video=A.prendi(1.8), finestra="all", ry="2.6*spin(t,a,.4)+.3*sin(t*5)", rz=.06 * v)]
            if P: S.append(dict(tipo="persona", **P.prendi(), x=330 * v, y=420, z=-260, h=1250, sc="pop(t,a+.14)"))
            if parola: S.append(parola(0, 470, -380, .9, rz=-.06 * v))
        inq.append(dict(inizio=round(inizio, 3), fondo=fondo, camera=list((0, 0, 0) if pieno else CAMERE[n % len(CAMERE)]), piena=pieno, strati=S))
    durata = fine_parlato + .45; senza = [k for k, q in enumerate(inq) if q["piena"] and any(s.get("tipo") == "solido" for s in q["strati"])]
    if chiusura or logo:
        t0 = round(fine_parlato + .12, 3); fondo = "vio" if fondo_prima != "vio" else "ink"; S = [dict(tipo="fondo", colore=fondo, giri=.4)]
        if P: S.append(dict(tipo="persona", **P.prendi(.6), x=0, y=560, z=160, h=1700, sc="pop(t,a+.05,.3)"))
        if logo:
            trame.append(dict(nome="logo", tipo="logo", logo=logo)); S.append(dict(tipo="solido", trama="logo", x=0, y=-620, z=-60, w=400, d=120, k=14, sc="pop(t,a)", ry="2.6*spin(t,a,.5)+.15*sin(t*2.5)"))
        if chiusura:
            trame.append(dict(nome="fine", tipo="parola", testo=chiusura.upper()[:22], colore=list(PAP), lato=D(VIO) if fondo == "ink" else list(INK)))
            S.append(dict(tipo="solido", trama="fine", x=0, y=-360, z=-80, w=900, d=80, k=12, sc="pop(t,a+.18)", rx="1.4*spin(t,a+.18)")); colpi.append(str(t0 + .18))
        senza.append(len(inq)); inq.append(dict(inizio=t0, fondo=fondo, camera=[-.5, .4, .05], strati=S)); durata = t0 + 1.9
    if telefono: trame.append(dict(nome="tel", tipo="telefono", schermo="video"))
    c = dict(fps=30, larghezza=1080, altezza=1920, durata=round(durata, 3), battito=.37415, cartella_trame=cartella_trame, caratteri=caratteri,
             colori={k: list(v) for k, v in COLORI.items()}, clip={x["nome"]: dict(dati=x["dati"], ombra=x.get("ombra")) for x in list(persone) + list(ambienti)},
             trame=trame, parole=parole, nascoste=nascoste, inquadrature=inq,
             audio=dict(voce=voce, voce_inizio=.06, musica=dict(file=musica, da=0) if musica else None, colpi=colpi, fermi=[]))
    if logo and marchio:
        c["trame"].append(dict(nome="tag", tipo="marchio", logo=logo, testo=marchio)); c["marchio"] = dict(trama="tag", senza=senza)
    return c
