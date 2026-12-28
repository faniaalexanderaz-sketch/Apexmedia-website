"""Dalla regia al reel nello stile nuovo, in un colpo: voce stretta e messa a tempo, scene.json, colonna sonora, video.
La regia la scrive l'agente (solo dati: che cosa si dice in ogni scena, quale modello, quali clip). I secondi li calcola questo file
dalla voce vera; il disegno lo fa stile.py, sempre uguale.

  reel.py ricetta.json cartella_di_lavoro uscita.mp4 [--anteprima] [--processi N] [--codifica mac]
Stampa @passo {json} mentre lavora, le righe di stile.py (@avanzamento, @scena) e alla fine @finito {json}. Gli errori per la persona: @errore testo.
"""
import argparse, json, os, re, subprocess, sys, time
import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import stile, suono, tempi  # noqa: E402

SR = tempi.SR
CHIUSURA_S = 1.7
PERSONA = ("cerchio_testo_dietro", "primo_piano_testo_dietro", "parola_luminosa", "lista_che_cresce")


def dire(passo, testo): print("@passo " + json.dumps(dict(passo=passo, testo=testo), ensure_ascii=False), flush=True)


def pulita(w): return re.sub(r"[^\wàèéìòùÀÈÉÌÒÙ]", "", w).lower()


def parole_di(scena): return [w for w in re.split(r"\s+", str(scena.get("voce") or "").strip()) if re.search(r"\w", w)]


# ---------- la voce: via le pause lunghe, poi i tempi parola per parola ----------
def _frasi(parole):
    """Le parole di fila divise dove la voce respira (punteggiatura): e' li' che cadono le pause vere."""
    F = [[]]; forza = []                                                                # forza del confine dopo ogni frase: punto 3, due punti 2, virgola 1
    for i, w in enumerate(parole):
        F[-1].append(i)
        if (re.search(r"[.?!,;:…]$", w) or len(F[-1]) >= 9) and i + 1 < len(parole):
            forza.append(3 if re.search(r"[.?!…]$", w) else 2 if re.search(r"[;:]$", w) else 1 if w.endswith(",") else 0); F.append([])
    return F, forza


def _unisci(F, forza, quante):
    """Se la voce ha fatto meno pause delle frasi scritte, unisco le frasi divise dal confine piu' debole finche' tornano i conti."""
    F = [list(f) for f in F]; forza = list(forza)
    while len(F) > max(1, quante):
        k = min(range(len(forza)), key=lambda i: (forza[i], len(F[i]) + len(F[i + 1]))); F[k:k + 2] = [F[k] + F[k + 1]]; del forza[k]
    return F


def _assegna(pezzi, pesi):
    """A ogni frase i suoi pezzi di parlato (da, a): pause lunghe ai confini, e ogni frase lunga quanto me l'aspetto dal testo."""
    n, P = len(pezzi), len(pesi)
    if n < P or P == 1: return None
    dur = [b - a for a, b in pezzi]; tot = sum(dur); att = [x / sum(pesi) * tot for x in pesi]; cum = np.cumsum([0] + dur)
    pausa = [0] + [pezzi[i][0] - pezzi[i - 1][1] for i in range(1, n)]; NO = -1e9
    best = [[NO] * (n + 1) for _ in range(P + 1)]; da = [[0] * (n + 1) for _ in range(P + 1)]; best[0][0] = 0
    for k in range(1, P + 1):
        for j in range(k, n - (P - k) + 1):
            for i in range(max(k - 1, j - 12), j):
                if best[k - 1][i] <= NO: continue
                v = best[k - 1][i] - 1.4 * abs(cum[j] - cum[i] - att[k - 1]) + (min(pausa[i], .6) if i else 0)
                if v > best[k][j]: best[k][j] = v; da[k][j] = i
    if best[P][n] <= NO: return None
    tagli = [n]
    for k in range(P, 0, -1): tagli.append(da[k][tagli[-1]])
    tagli = tagli[::-1]; return list(zip(tagli[:-1], tagli[1:]))


def metti_a_tempo(file, parole, uscita, voluta=None, silenzi=()):
    """Scrive in `uscita` la voce senza pause oltre 0,12 s e un po' accelerata. Restituisce ([inizio, fine] di ogni parola, durata).
    silenzi = indici delle parole prima delle quali resta mezzo secondo di silenzio (la frase piu' importante)."""
    r = subprocess.run(["ffmpeg", "-v", "error", "-i", file, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True)
    if r.returncode != 0 or len(r.stdout) < SR: raise SystemExit("@errore Non riesco a leggere la voce.")
    v = np.frombuffer(r.stdout, np.float32); pezzi = tempi._parlato(v)
    if not pezzi: raise SystemExit("@errore Nella voce non sento parlare.")
    F, forza = _frasi(parole); F = _unisci(F, forza, len(pezzi)); pesi = [sum(tempi.peso(parole[i]) for i in f) for f in F]; giri = _assegna(pezzi, pesi)
    # 1. il tempo di ogni parola nella registrazione com'e'
    T0 = [None] * len(parole)
    if giri:
        for f, (a, b) in zip(F, giri):
            miei = pezzi[a:b]; D = sum(y - x for x, y in miei); c = np.cumsum([0] + [tempi.peso(parole[i]) for i in f]); c = c / c[-1] * D
            def dove(s):                                                                # da "secondi di parlato dentro la frase" a secondi veri, saltando le pause
                for x, y in miei:
                    if s <= y - x + 1e-9: return x + s
                    s -= y - x
                return miei[-1][1]
            for j, i in enumerate(f): T0[i] = [dove(c[j] + 1e-6), dove(c[j + 1])]
    else:                                                                               # meno pause che frasi: le parole si dividono tutto il parlato
        D = sum(y - x for x, y in pezzi); c = np.cumsum([0] + [tempi.peso(w) for w in parole]); c = c / c[-1] * D
        def dove(s):
            for x, y in pezzi:
                if s <= y - x + 1e-9: return x + s
                s -= y - x
            return pezzi[-1][1]
        T0 = [[dove(c[j] + 1e-6), dove(c[j + 1])] for j in range(len(parole))]
    # 2. la voce stretta: ogni pezzo di parlato col suo respiro, le pause tagliate a 0,12 s
    o = [np.zeros(int(.04 * SR), np.float32)]; T = .04; sposta = []                      # (inizio vero, fine vera, inizio nuovo)
    for k, (a, b) in enumerate(pezzi):
        prima = pezzi[k - 1][1] if k else 0.; dopo = pezzi[k + 1][0] if k + 1 < len(pezzi) else len(v) / SR
        a0 = max(prima + (a - prima) / 2, a - .04) if k else max(0., a - .04); b0 = min(b + .05, b + (dopo - b) / 2)
        x = v[int(a0 * SR):int(b0 * SR)].copy(); n = min(int(.012 * SR), len(x) // 2)
        if n: x[:n] *= np.linspace(0, 1, n); x[-n:] *= np.linspace(1, 0, n)
        sposta.append((a0, b0, T)); o.append(x); T += len(x) / SR
        if k + 1 < len(pezzi):
            g = max(0., min(dopo - b, .12) - .09); o.append(np.zeros(int(g * SR), np.float32)); T += int(g * SR) / SR
    def nuovo(t):
        for a0, b0, t0 in sposta:
            if t <= b0: return t0 + max(0., t - a0)
        return sposta[-1][2] + sposta[-1][1] - sposta[-1][0]
    R = [[nuovo(a), nuovo(b)] for a, b in T0]; audio = np.concatenate(o)
    # 3. mezzo secondo di silenzio prima della frase piu' importante
    for i in sorted(set(silenzi), reverse=True):
        if not 0 < i < len(R): continue
        taglio = (R[i - 1][1] + R[i][0]) / 2; gia = R[i][0] - R[i - 1][1]; piu = max(0., .5 - gia)
        if piu < .05: continue
        p = int(taglio * SR); audio = np.concatenate([audio[:p], np.zeros(int(piu * SR), np.float32), audio[p:]])
        for j in range(i, len(R)): R[j][0] += piu; R[j][1] += piu
        T += piu
    # 4. la velocita': quella che porta il video alla durata chiesta, tra normale e un quinto piu' svelta
    k = max(1., min(1.2, T / voluta)) if voluta else 1.1
    grezza = uscita + ".grezza.wav"
    from scipy.io import wavfile
    wavfile.write(grezza, SR, audio)
    r = subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", grezza, "-af", f"atempo={k:.4f}", uscita]); os.remove(grezza)
    if r.returncode != 0: raise SystemExit("@errore Non riesco a preparare la voce.")
    return [[round(a / k, 3), round(b / k, 3)] for a, b in R], T / k, k


def stima(parole):
    """Senza voce: tempi stimati dal testo, solo per provare il montaggio."""
    R = []; T = .04
    for w in parole: d = .34 * tempi.peso(w) / 3.2; R.append([round(T, 3), round(T + d, 3)]); T += d + (.1 if re.search(r"[.?!]$", w) else 0)
    return R, T


# ---------- dalle scene della regia alle scene del motore ----------
def _righe(parole):
    """Sottotitolo di una scena dalle sue parole: riga leggera con l'inizio, riga forte con la fine (la parola che conta)."""
    p = [w.strip(" \"'«»()") for w in parole]; p = [w for w in p if w]
    if not p: return []
    n = 2 if len(p) > 2 and len(pulita(p[-1])) < 4 else 1; forte = " ".join(p[-n:]); prima = " ".join(p[:-n])
    forte = re.sub(r"[,;:]$", "", forte)
    while len(prima) > 24 and " " in prima: prima = prima.split(" ", 1)[1]
    return ([[prima, 0]] if prima else []) + [[forte, 1]]


def _grande(parole): return max((pulita(w) for w in parole), key=len, default="")[:14]


def spezza(scene, tempi_parole, tipi):
    """Una scena dura quanto le sue parole. Se supera 1,5 s si divide in due inquadrature (altro modello, altra clip dello stesso tipo);
    se dura meno di 0,4 s si unisce a quella prima. Cosi' il ritmo resta tra 0,6 e 1,3 secondi senza che l'agente conti i secondi."""
    S = []
    for s in scene:
        n = len(s["_parole"])
        if n == 0: continue
        S.append(dict(s, _da=s["_primo"], _a=s["_primo"] + n))
    inizio = lambda s: tempi_parole[s["_da"]][0]
    k = 0
    while k < len(S):
        s = S[k]; fine = inizio(S[k + 1]) if k + 1 < len(S) else tempi_parole[s["_a"] - 1][1] + .15; dur = fine - inizio(s); n = s["_a"] - s["_da"]
        if dur < .4 and k > 0 and (fine - inizio(S[k - 1])) <= 1.5:
            S[k - 1]["_a"] = s["_a"]; S[k - 1]["_parole"] = S[k - 1]["_parole"] + s["_parole"]; S[k - 1]["testo"] = _righe(S[k - 1]["_parole"]); del S[k]; continue
        if dur > 1.5 and n >= 2 and s["modello"] not in ("lista_che_cresce", "griglia", "confronto"):      # questi tre si costruiscono a ritmo da soli
            meta = inizio(s) + dur / 2; j = min(range(s["_da"] + 1, s["_a"]), key=lambda i: abs(tempi_parole[i][0] - meta))
            A = dict(s, _a=j, _parole=s["_parole"][:j - s["_da"]]); B = dict(s, _da=j, _parole=s["_parole"][j - s["_da"]:])
            A["testo"], B["testo"] = _righe(A["_parole"]), _righe(B["_parole"]); A["esci"] = ""
            # la meta' che contiene la parola grande resta com'era; l'altra cambia modello e clip, cosi' non ci sono due inquadrature uguali di fila
            sua = pulita(str(s.get("grande") or "")); X = B if sua and sua not in [pulita(w) for w in A["_parole"]] and sua in [pulita(w) for w in B["_parole"]] else A
            Y = A if X is B else B; Y["forte"] = False; Y["grande"] = _grande(Y["_parole"]); B["silenzio"] = False     # il silenzio sta prima della prima parola: resta alla prima meta'
            vicino = (S[k + 1]["modello"] if k + 1 < len(S) else "") if Y is B else (S[k - 1]["modello"] if k else ""); tipo = tipi.get(s.get("clip"))
            if s["modello"] in PERSONA or tipo == "persona":
                Y["modello"] = next(m for m in PERSONA[:3] + PERSONA[:3] if m not in (s["modello"], vicino))
                altre = [c for c, t in tipi.items() if t == "persona" and c != s.get("clip")]
                if altre: Y["clip"] = altre[k % len(altre)]
            elif tipo == "oggetto": Y["modello"] = "oggetto_gigante" if s["modello"] != "oggetto_gigante" and vicino != "oggetto_gigante" else "telefono"
            elif s["modello"] != "telefono" and vicino != "telefono": Y["modello"] = "telefono"    # stessa clip, ma dentro il telefono
            elif tipo == "luogo": Y["modello"] = "clip_piena"
            if Y["modello"] in PERSONA + ("telefono", "oggetto_gigante"): Y["fondo"] = next(f for f in ("inchiostro", "accento", "carta") if f != s.get("fondo"))
            if Y["modello"] in ("parola_luminosa", "oggetto_gigante"): Y["fondo"] = "inchiostro"
            S[k:k + 1] = [A, B]; continue
        k += 1
    return S


def componi(R, tempi_parole, durata_voce):
    """Le scene per stile.py: secondi presi dalle parole (al fotogramma), riga del sottotitolo che compare sulla parola detta,
    uscita ed entrata nella stessa direzione, mai la stessa parte di clip due volte di fila."""
    tipi = R["clip"].get("tipi", {}); lunghe = R["clip"].get("durate", {}); primo = 0; scene = []
    for s in R["scene"]:
        p = parole_di(s); scene.append(dict(s, _parole=p, _primo=primo)); primo += len(p)
    S = spezza(scene, tempi_parole, tipi); fot = lambda t: round(t * 30)
    tagli = [0] + [max(1, fot(tempi_parole[s["_da"]][0] - .03)) for s in S[1:]] + [fot(durata_voce + .12)]
    for i in range(1, len(tagli)): tagli[i] = max(tagli[i], tagli[i - 1] + 9)                 # mai meno di 0,3 s
    usi = {}; uscite = []; prima = "zoom"; forti = 0
    for k, s in enumerate(S):
        t0 = tagli[k] / 30; dur = (tagli[k + 1] - tagli[k]) / 30; mod = s["modello"]; clip = s.get("clip")
        e = dict(modello=mod, fondo=s.get("fondo") or "carta", grande=s.get("grande") or "", testo=s.get("testo") or _righe(s["_parole"]), durata=round(dur, 4), entra=prima,
                 esci=s.get("esci") or "")
        if mod == "clip_piena": e["fondo"] = clip
        elif mod == "luogo_testo_in_mezzo": e["fondo"] = s.get("luogo"); e["clip"] = clip
        elif mod == "confronto": e["clip"] = clip; e["clip2"] = s.get("clip2") or clip
        elif mod == "griglia": e["clips"] = s.get("clips") or [clip]; e["clip"] = e["clips"][0]
        else: e["clip"] = clip
        # da che secondo parte la clip: ogni volta un punto diverso, e mai oltre la fine
        nome = e.get("clip") or e["fondo"]; n = usi.get(nome, 0); usi[nome] = n + 1; lunga = float(lunghe.get(nome, 3.)); spazio = max(0., lunga - dur - .35)
        e["sec"] = round(min(spazio, (.3, 1.1, .7, 1.5, .1, .9)[n % 6]), 2)
        if mod == "confronto": e["sec2"] = e["sec"]
        # ogni riga compare quando si sente la sua prima parola
        dette = [pulita(w) for w in s["_parole"]]; quando = []; da = 0
        for j, (riga, _) in enumerate(e["testo"]):
            w = pulita(riga.split(" ")[0]) if riga else ""; q = None
            if w in dette[da:]: i = dette.index(w, da); q = tempi_parole[s["_da"] + i][0] - t0 - .03; da = i + max(1, len(riga.split(" ")))
            q = max(quando[-1] + .08 if quando else 0., min(q if q is not None else .22 * j, max(0., dur - .3))); quando.append(round(q, 3))
        e["quando"] = quando
        forte = bool(s.get("forte")) and forti < 2; forti += forte
        uscite.append(dict(t=round(t0 + dur, 3), tipo=e["esci"], forte=forte, scatto=round(t0 + (quando[-1] if quando else 0), 3)))
        prima = e["esci"]; S[k] = e
    chiusura = str(R.get("chiusura") or "").strip()[:28]; M = R.get("marchio") or {}
    if chiusura or M.get("sito") or M.get("logo"):
        righe = ([[chiusura, 1]] if chiusura else []) + ([[M["sito"], 0]] if M.get("sito") else [])
        if not M.get("logo") and M.get("nome"): righe = [[str(M["nome"])[:22], 1]] + righe[-1:]
        S.append(dict(modello="chiusura_apex", fondo="inchiostro", grande=pulita(str(M.get("nome") or "").split(" ")[0])[:10], testo=righe[:2], durata=CHIUSURA_S, entra=prima, esci="", sec=0, quando=[.15, .38]))
    return S, uscite


def main(argv=None):
    ap = argparse.ArgumentParser(); ap.add_argument("ricetta"); ap.add_argument("lavoro"); ap.add_argument("uscita"); ap.add_argument("--anteprima", action="store_true")
    ap.add_argument("--processi", type=int, default=max(1, min(8, (os.cpu_count() or 2)))); ap.add_argument("--codifica", choices=["x264", "mac"], default="x264")
    o = ap.parse_args(argv); t0 = time.time(); avvisi = []; tempo = {}
    with open(o.ricetta, encoding="utf-8") as f: R = json.load(f)
    L = os.path.abspath(o.lavoro); os.makedirs(L, exist_ok=True)
    if not R.get("scene"): raise SystemExit("@errore Manca la regia del video.")
    parole = [w for s in R["scene"] for w in parole_di(s)]
    if not parole: raise SystemExit("@errore Manca il testo della voce.")
    # 1. voce e tempi
    dire("voce", "Metto a tempo la voce")
    voluta = float(R["durata"]) - CHIUSURA_S if R.get("durata") else None
    if R.get("voce"):
        primo = 0; silenzi = []
        for s in R["scene"]:
            if s.get("silenzio") and primo: silenzi.append(primo)
            primo += len(parole_di(s))
        st = os.stat(R["voce"]); firma = json.dumps([R["voce"], st.st_size, int(st.st_mtime), parole, voluta, silenzi[:1], 3]); voce = os.path.join(L, "voce.wav"); nota = voce + ".json"
        gia = json.load(open(nota, encoding="utf-8")) if os.path.exists(nota) and os.path.exists(voce) else {}
        if gia.get("firma") == firma: T, durata, vel = gia["tempi"], gia["durata"], gia["velocita"]              # stessa voce, stesso testo: non si rifa'
        else:
            T, durata, vel = metti_a_tempo(R["voce"], parole, voce, voluta, silenzi[:1])
            json.dump(dict(firma=firma, tempi=T, durata=durata, velocita=vel), open(nota, "w", encoding="utf-8"))
    else:
        voce = None; T, durata = stima(parole); vel = 1.; avvisi.append("Nessuna voce: i tempi sono stimati e il video esce senza parlato.")
    tempo["voce"] = round(time.time() - t0, 1)
    # 2. scene
    dire("scene", "Calcolo i tagli sulle parole"); S, uscite = componi(R, T, durata)
    colori = R.get("colori") or {}; P = dict(accento=colori.get("accento"), carta=colori.get("carta"), inchiostro=colori.get("inchiostro"), marchio=R.get("marchio"), scene=S)
    file_scene = os.path.join(L, "scene.json"); json.dump(P, open(file_scene, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    totale = sum(s["durata"] for s in S)
    if R.get("durata") and abs(totale - float(R["durata"])) > 2.5: avvisi.append(f"Il video dura {totale:.0f} secondi invece di {int(R['durata'])}: il testo scritto era {'più lungo' if totale > float(R['durata']) else 'più corto'}.")
    # 3. audio
    t1 = time.time(); dire("audio", "Monto voce, musica ed effetti"); mix = os.path.join(L, "mix.wav"); musica = R.get("musica") or None
    if musica and not (musica.get("file") and os.path.exists(musica["file"])): musica = None
    suono.mescola_stile(dict(durata=totale, voce=voce, musica=musica, tagli=uscite, volume=-14.), mix)
    tempo["audio"] = round(time.time() - t1, 1)
    # 4. video
    t2 = time.time(); dire("video", "Disegno le scene")
    stile.main(["video", file_scene, o.uscita, "--clip", R["clip"]["cartella"], "--caratteri", R["caratteri"], "--lavoro", L, "--processi", str(o.processi), "--audio", mix,
                "--scala", ".5" if o.anteprima else "1", "--codifica", o.codifica])
    tempo["video"] = round(time.time() - t2, 1); tempo["tutto"] = round(time.time() - t0, 1)
    modelli = [s["modello"] for s in S]
    print("@finito " + json.dumps(dict(durata=round(totale, 2), scene=len(S), modelli=len(set(modelli)), velocita=round(vel, 3), avvisi=avvisi, tempi=tempo,
                                       testi=[" ".join(r[0] for r in s["testo"]) for s in S]), ensure_ascii=False), flush=True)


if __name__ == "__main__":
    try: main()
    except SystemExit as e:
        if isinstance(e.code, str): print(e.code if e.code.startswith("@errore") else "@errore " + e.code, flush=True); sys.exit(1)
        raise
