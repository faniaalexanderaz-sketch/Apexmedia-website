"""Lo stile Apex nuovo (parola gigante dietro la persona, sottotitolo a due righe, micro transizioni), letto da scene.json.
E' il motore di riferimento di Alex portato nell'app: stessi conti e stesso ordine dei livelli
(fondo > forma > parola grande trasparente > persona ritagliata > sottotitolo > grana), ma ogni fotogramma di clip si ritaglia
una volta sola e resta su disco, le scritte e i fondi fissi si calcolano una volta, e i fotogrammi si disegnano su piu' processori.
L'agente scrive SOLO il json, mai codice.

  stile.py campioni scene.json uscita.jpg --clip CARTELLA --caratteri CARTELLA [--lavoro CARTELLA]
  stile.py video    scene.json uscita.mp4 --clip CARTELLA --caratteri CARTELLA [--lavoro CARTELLA] [--processi N]
Nella cartella di lavoro restano i ritagli (una maschera per fotogramma) e le scene gia' fatte, una per file:
rifare il video dopo aver cambiato una scena ridisegna solo quella. Stampa righe @avanzamento {json} e alla fine @fatto {json}.
"""
import argparse, functools, hashlib, json, math, os, subprocess, sys, time
import cv2, numpy as np
from PIL import Image, ImageDraw, ImageFont

W, H = 1080, 1920
BIANCO = np.array([255, 255, 255], np.float32)
hexc = lambda h: np.array([int(h[i:i + 2], 16) for i in (5, 3, 1)], np.float32)          # BGR
cl = lambda x: max(0., min(1., x)); esce = lambda x: 1 - (1 - cl(x)) ** 4                 # parte veloce, frena morbido
CFG = dict(clip=".", caratteri=".", lavoro=".")
FONDI = ("carta", "inchiostro", "accento")
RITAGLIO, DISEGNO = 3, 1          # da alzare quando cambia il conto: i ritagli e le scene salvate prima non valgono piu'


# ---------- clip: il ritaglio di ogni fotogramma si calcola una volta sola e resta su disco ----------
def maschera(f):
    """Dove c'e' la persona (alfa 0..1): il verde va via, bordo pulito SENZA contorno bianco."""
    g = f.astype(np.float32); m = np.maximum(g[..., 0], g[..., 2]); d = g[..., 1] - m
    k = max(float(np.percentile(d[:60], 50)), 8.); a = 1 - np.clip((d - k * .14) / (k * .42), 0, 1)   # soglia presa dal verde vero della clip
    b = (a > .5).astype(np.uint8); q, l, s, _ = cv2.connectedComponentsWithStats(b)
    keep = np.isin(l, [i for i in range(1, q) if s[i, 4] > 2500]).astype(np.uint8)
    a *= cv2.dilate(keep, np.ones((9, 9), np.uint8)); return cv2.GaussianBlur(cv2.erode(a, np.ones((3, 3))), (0, 0), .8)


def pulisci(f, a):
    """Toglie il riflesso verde dal colore: vicino ai bordi il verde scende di piu'."""
    g = f.astype(np.float32); m = np.maximum(g[..., 0], g[..., 2])
    lim = (g[..., 0] + g[..., 2]) / 2; e = cv2.GaussianBlur((a < .97).astype(np.float32), (0, 0), 6); e = np.clip(e * 2.2, 0, 1)
    g[..., 1] = np.minimum(g[..., 1], m * (1 - e) + np.minimum(m, lim * 1.0) * e); return g


def ritaglia(f):
    """Fondo verde via. Restituisce colore (float) e alfa 0..1."""
    a = maschera(f); return pulisci(f, a), a


def _file_clip(nome):
    for est in (".mp4", ".mov", ".m4v", ".webm"):
        p = os.path.join(CFG["clip"], nome + est)
        if os.path.exists(p): return p
    raise SystemExit(f"@errore Non trovo la clip «{nome}».")


def _firma(nome):
    p = _file_clip(nome); st = os.stat(p); return [nome, st.st_size, int(st.st_mtime)]


_LETTORI, _ULTIMO = {}, {}


def _lettore(nome):
    L = _LETTORI.get(nome)
    if L is None:
        cap = cv2.VideoCapture(_file_clip(nome)); fps = cap.get(cv2.CAP_PROP_FPS) or 24.; n = int(cap.get(cv2.CAP_PROP_FRAME_COUNT) or 0)
        L = _LETTORI[nome] = dict(cap=cap, pos=0, f=None, fps=fps, n=n)
    return L


def _quale(nome, sec):
    """Il fotogramma della clip a quel secondo: il piu' vicino, e mai negli ultimi due decimi (come nel motore di riferimento: 2,85 s su clip da 3)."""
    L = _lettore(nome); fine = max(2.85, L["n"] / L["fps"] - .2) if L["n"] else 2.85
    n = int(max(0., min(sec, fine)) * L["fps"] + .5); return min(n, L["n"] - 1) if L["n"] else n


def _leggi(nome, n):
    """Fotogramma n della clip. Si legge in avanti: il file resta aperto, e si riapre solo per tornare indietro."""
    L = _lettore(nome)
    if n < L["pos"] - 1:
        L["cap"].release(); L["cap"] = cv2.VideoCapture(_file_clip(nome)); L["pos"] = 0; L["f"] = None
    while L["pos"] <= n:
        ok, f = L["cap"].read()
        if not ok: break
        L["f"] = f; L["pos"] += 1
    if L["f"] is None: raise SystemExit(f"@errore Non riesco a leggere la clip «{nome}».")
    return L["f"]


def fotogramma(nome, sec): return _leggi(nome, _quale(nome, sec))


def _cartella_ritagli(nome):
    return os.path.join(CFG["lavoro"], "ritagli", hashlib.sha256(json.dumps([RITAGLIO, os.path.abspath(_file_clip(nome))] + _firma(nome)[1:]).encode()).hexdigest()[:16])


def ritagliato(nome, sec):
    """Colore, alfa e rettangolo occupato dalla persona a quel secondo. La maschera di ogni fotogramma si calcola una volta e resta su disco (poche decine di KB)."""
    n = _quale(nome, sec); u = _ULTIMO.get(nome)
    if u and u[0] == n: return u[1:]
    f = _leggi(nome, n); p = os.path.join(_cartella_ritagli(nome), f"{n:05d}.png")
    a8 = cv2.imread(p, cv2.IMREAD_GRAYSCALE) if os.path.exists(p) else None
    if a8 is None or a8.shape != f.shape[:2]:
        a8 = np.clip(maschera(f) * 255 + .5, 0, 255).astype(np.uint8); os.makedirs(os.path.dirname(p), exist_ok=True)
        tmp = p[:-4] + f".{os.getpid()}.tmp.png"; cv2.imwrite(tmp, a8, [cv2.IMWRITE_PNG_COMPRESSION, 1]); os.replace(tmp, p)
    a = a8.astype(np.float32) / 255; col = pulisci(f, a); _ULTIMO[nome] = (n, col, a, cv2.boundingRect(a8)); return _ULTIMO[nome][1:]


# ---------- pezzi del disegno ----------
def posa(im, col, a, dove, x, y, h):
    """x = centro, y = bordo basso, h = altezza finale. Si lavora solo nel rettangolo dove la persona c'e' davvero (dove = x, y, largo, alto nella clip)."""
    k = h / col.shape[0]; tx, ty = x - col.shape[1] * k / 2, y - h; bx, by, bw, bh = dove
    x0, y0 = max(0, math.floor(tx + (bx - 2) * k) - 1), max(0, math.floor(ty + (by - 2) * k) - 1)
    x1, y1 = min(W, math.ceil(tx + (bx + bw + 2) * k) + 1), min(H, math.ceil(ty + (by + bh + 2) * k) + 1)
    if x1 <= x0 or y1 <= y0: return
    M = np.float32([[k, 0, tx - x0], [0, k, ty - y0]]); d = (x1 - x0, y1 - y0)
    c = cv2.warpAffine(col, M, d, flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE); a = cv2.warpAffine(a, M, d)[..., None]
    r = im[y0:y1, x0:x1]; np.clip(c, 0, 255, out=c); c -= r; c *= a; r += c                 # = fondo * (1 - a) + persona * a


@functools.lru_cache(maxsize=256)
def _carattere(peso, px): return ImageFont.truetype(os.path.join(CFG["caratteri"], "inter-tight-extrabold.ttf" if peso == "forte" else "inter-tight-light.ttf"), int(px))


@functools.lru_cache(maxsize=256)
def scritta(t, px, peso, larga=None):
    """Maschera della parola con spaziatura stretta (-3,8%)"""
    F = lambda p: _carattere(peso, p); mis = lambda p: sum(F(p).getlength(c) for c in t) - .038 * p * (len(t) - 1)
    if larga: px = px * larga / mis(px)
    f = F(px); w = int(mis(px) + px * .3); im = Image.new("L", (w, int(px * 1.35))); d = ImageDraw.Draw(im); x = px * .1
    for c in t: d.text((x, px * .05), c, 255, font=f); x += f.getlength(c) - .038 * px
    m = np.asarray(im); ys, xs = np.where(m > 8); m = m[:, xs.min():xs.max() + 1].astype(np.float32) / 255; m.setflags(write=False); return m, px


def stampa(im, m, x, y, col, op=1., luce=0.):
    """x = sinistra, y = alto. luce = alone bianco attorno alle lettere"""
    x, y = int(x), int(y); h, w = m.shape; x0, y0, x1, y1 = max(x, 0), max(y, 0), min(x + w, W), min(y + h, H)
    if x1 <= x0 or y1 <= y0: return
    pezzo = m[y0 - y:y1 - y, x0 - x:x1 - x]
    if luce:                                                                             # l'alone finisce a 272 px dalle lettere: si calcola solo li' attorno
        X0, Y0, X1, Y1 = max(0, (x0 - 272) // 4 * 4), max(0, (y0 - 272) // 4 * 4), min(W, -(-(x1 + 272) // 4) * 4), min(H, -(-(y1 + 272) // 4) * 4)
        T = np.zeros((Y1 - Y0, X1 - X0), np.float32); T[y0 - Y0:y1 - Y0, x0 - X0:x1 - X0] = pezzo
        s = cv2.resize(T, ((X1 - X0) // 4, (Y1 - Y0) // 4), interpolation=cv2.INTER_AREA); g = cv2.GaussianBlur(s, (0, 0), 5) * .9 + cv2.GaussianBlur(s, (0, 0), 16) * .9
        r = im[Y0:Y1, X0:X1]; r += cv2.resize(g, (X1 - X0, Y1 - Y0))[..., None] * (luce * np.array([225, 235, 255], np.float32)); np.minimum(r, 255, out=r)
    T = pezzo[..., None] * op; r = im[y0:y1, x0:x1]; r[:] = r * (1 - T) + col * T        # solo dove c'e' la scritta: stesso risultato, meno conti


@functools.lru_cache(maxsize=1)
def _griglia():
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32); al = np.exp(-(((xx - W * .5) / (W * .8)) ** 2 + ((yy - H * .4) / (H * .5)) ** 2))[..., None]
    grana = np.random.default_rng(1).normal(0, 3.2, (H, W, 1)).astype(np.float32); return yy, xx, al, grana


@functools.lru_cache(maxsize=64)
def _sotto(y): yy = _griglia()[0]; return np.clip(1 - .62 * np.clip((yy - (y - 160)) / 330, 0, 1), 0, 1)[..., None]    # scurisce sotto i sottotitoli: si leggono sempre


@functools.lru_cache(maxsize=16)
def _sfuma(da, quanto, base, forza): yy = _griglia()[0]; return np.clip(base - forza * np.clip((yy - da) / quanto, 0, 1), 0, 1)[..., None]


@functools.lru_cache(maxsize=16)
def _fondo(nome, colore): al = _griglia()[2]; c = np.array(colore, np.float32); return np.ones((H, W, 3), np.float32) * c * (.86 + .16 * al) + (26 * al if nome == "inchiostro" else 0)


@functools.lru_cache(maxsize=8)
def _luce(colore): _, xx, _, _ = _griglia(); yy = _griglia()[0]; return np.exp(-(((xx - 540) / 520) ** 2 + ((yy - 1000) / 520) ** 2))[..., None] * np.array(colore, np.float32) * .75


def pieno(f, zoom=1., dy=0):
    k = max(W / f.shape[1], H / f.shape[0]) * zoom; M = np.float32([[k, 0, (W - f.shape[1] * k) / 2], [0, k, (H - f.shape[0] * k) / 2 + dy]]); return cv2.warpAffine(f, M, (W, H), flags=cv2.INTER_CUBIC).astype(np.float32)


def disegna(s, P, q=9., u=1.):
    # q = secondi dall'inizio della scena, u = 0..1 dentro la scena
    e = esce(q / .30); su = (1 - e) * 420; cresce = .94 + .06 * e + .05 * u; corre = 90 * (1 - 2 * u) * (q < 9); G_op = cl(q / .12)
    car, ink, acc = hexc(P["carta"]), hexc(P["inchiostro"]), hexc(P["accento"]); fondi = dict(carta=car, inchiostro=ink, accento=acc); mod = s["modello"]
    chiaro = s["fondo"] == "carta"; txt = ink if chiaro else BIANCO; luce = 0; t = q if q < 9 else 0
    im = _fondo(s["fondo"], tuple(fondi[s["fondo"]].tolist())).copy() if s["fondo"] in fondi else None
    C = ritagliato(s["clip"], s["sec"] + t) if "clip" in s else None
    if mod == "cerchio_testo_dietro":
        G, _ = scritta(s["grande"], 400, "forte", 1240); stampa(im, G, -80 + corre, 470, ink, .10 * G_op)
        cv2.circle(im, (540, 1330), int(500 * esce(q / .22)), acc.tolist(), -1, cv2.LINE_AA); posa(im, *C, 540, 1960 + su, 1450 * cresce); y, sx, al_ = 170, 90, "s"
    elif mod == "primo_piano_testo_dietro":
        G, _ = scritta(s["grande"], 500, "forte", 1330); stampa(im, G, -60 + corre, 330, BIANCO, .38 * G_op); posa(im, *C, 600, 2330 + su, 2350 * cresce); im *= _sotto(1400); y, sx, al_ = 1400, 80, "s"
    elif mod == "luogo_testo_in_mezzo":
        f = pieno(fotogramma(s["fondo"], 1.2 + t), 1.15); im = cv2.GaussianBlur(f, (0, 0), 5) * .8; G, _ = scritta(s["grande"], 500, "forte", 1120)
        stampa(im, G, -20 + corre, 360, BIANCO, .62 * G_op, .25 * G_op); posa(im, *C, 560, 1960 + su, 1680 * cresce); im *= _sotto(1440); y, sx, al_ = 1440, 80, "s"
    elif mod == "parola_luminosa":
        posa(im, *C, 540, 2040 + su, 1800 * cresce); im *= _sfuma(900, 600, 1.05, .75); y, sx, al_, luce = 1240, 0, "c", .9
    elif mod == "oggetto_gigante":
        im += _luce(tuple(acc.tolist())); G, _ = scritta(s["grande"], 600, "forte", 1250); stampa(im, G, -70 + corre, 300, BIANCO, .30 * G_op); posa(im, *C, 540, 2120 + su, 1930 * cresce); im *= _sotto(1500); y, sx, al_ = 1500, 80, "s"
    else:
        im = pieno(fotogramma(s["fondo"], s["sec"] + t), 1.05); im *= _sfuma(1050, 600, 1., .8); y, sx, al_, luce = 1290, 0, "c", .5
    for j, (t_, forte) in enumerate(s["testo"]):                                      # riga leggera piccola + riga forte grande
        p = esce((q - s.get("quando", [.0, .22])[j]) / .20)
        m, px = scritta(t_, 190 if forte else 92, "forte" if forte else "leggero")
        if m.shape[1] > 920: m, px = scritta(t_, 190, "forte", 900)
        b = (1 - p) * 22
        if b > .6: m = cv2.GaussianBlur(cv2.copyMakeBorder(m, 50, 50, 50, 50, cv2.BORDER_CONSTANT), (0, 0), b); o = 50
        else: o = 0
        if p > .02: stampa(im, m, ((W - m.shape[1] + 2 * o) / 2 if al_ == "c" else sx) - o, y - o + 70 * (1 - p), txt, p, (luce if forte else 0) * p); y += px * (1.02 if forte else 1.12)
    im += _griglia()[3]; np.clip(im, 0, 255, out=im); return im.astype(np.uint8)


def camera(im, s, q, dur):
    """Micro transizione: la scena esce accelerando e la successiva entra frenando nella stessa direzione. Pose mediate = scia."""
    def posa_t(q):
        a = (1 - cl(q / .16)) ** 3; z = cl((q - (dur - .10)) / .10) ** 2; T = s.get("entra", "frusta"); Z = s.get("esci", "frusta")
        dx = (W * .95 * a if T == "frusta" else 0) - (W * .95 * z if Z == "frusta" else 0); dy = (H * .8 * a if T == "sale" else 0) - (H * .8 * z if Z == "sale" else 0)
        sc = (1 + 1.3 * a if T == "zoom" else 1) * (1 + 1.3 * z if Z == "zoom" else 1); return np.float32([[sc, 0, W / 2 * (1 - sc) + dx], [0, sc, H / 2 * (1 - sc) + dy]])
    A, B = posa_t(q), posa_t(q + .6 / 30)
    if abs(A - B).max() < .8:
        return im if abs(A - np.float32([[1, 0, 0], [0, 1, 0]])).max() < 1e-6 else cv2.warpAffine(im, A, (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
    n = 8; ac = np.zeros((H, W, 3), np.float32)
    for j in range(n): cv2.accumulate(cv2.warpAffine(im, A + (B - A) * j / n, (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT), ac)
    return (ac / n).astype(np.uint8)


# ---------- lavoro ----------
def _chiave_scena(s, P):
    """Cambia solo se cambia quello che si vede in quella scena: cosi' una modifica rifa' una scena sola."""
    clip = [_firma(n) for n in (s.get("clip"), s["fondo"]) if n and n not in FONDI]
    return hashlib.sha256(json.dumps([DISEGNO, RITAGLIO, s, [P[k] for k in FONDI], clip], sort_keys=True, ensure_ascii=False).encode()).hexdigest()[:20]


_P = None


def _avvia(cfg, P):
    global _P
    CFG.update(cfg); _P = P; cv2.setNumThreads(1)


def _uno(a):
    k, i, N = a; s = _P["scene"][k]; return camera(disegna(s, _P, i / 30, i / N), s, i / 30, s["durata"]).tobytes()


def _codifica(uscita):
    return subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "bgr24", "-s", f"{W}x{H}", "-r", "30", "-i", "-",
                             "-c:v", "libx264", "-crf", "20", "-preset", "veryfast", "-pix_fmt", "yuv420p", uscita], stdin=subprocess.PIPE)


def main(argv=None):
    ap = argparse.ArgumentParser(); ap.add_argument("cosa", choices=["campioni", "video"]); ap.add_argument("scene"); ap.add_argument("uscita")
    ap.add_argument("--clip", required=True); ap.add_argument("--caratteri", required=True); ap.add_argument("--lavoro")
    ap.add_argument("--processi", type=int, default=max(1, min(8, (os.cpu_count() or 2))))
    o = ap.parse_args(argv); o.uscita = os.path.abspath(o.uscita)
    CFG.update(clip=os.path.abspath(o.clip), caratteri=os.path.abspath(o.caratteri), lavoro=os.path.abspath(o.lavoro or os.path.join(os.path.dirname(o.uscita), "lavoro-stile")))
    with open(o.scene, encoding="utf-8") as f: P = json.load(f)
    t0 = time.time(); S = P["scene"]
    if o.cosa == "campioni":
        R = [cv2.resize(disegna(s, P), (540, 960), interpolation=cv2.INTER_AREA) for s in S]; col = 3
        while len(R) % col: R.append(np.zeros_like(R[0]))
        cv2.imwrite(o.uscita, np.vstack([np.hstack(R[i:i + col]) for i in range(0, len(R), col)]), [cv2.IMWRITE_JPEG_QUALITY, 92])
        print("@fatto " + json.dumps(dict(scene=len(S), secondi=round(time.time() - t0, 1))), flush=True); return
    # ogni scena e' un pezzo di video a parte: quelle gia' fatte e non cambiate non si rifanno
    cart = os.path.join(CFG["lavoro"], "scene"); os.makedirs(cart, exist_ok=True)
    pezzi = [os.path.join(cart, _chiave_scena(s, P) + ".mp4") for s in S]; N = [max(1, round(s["durata"] * 30)) for s in S]
    da_fare = [k for k in range(len(S)) if not os.path.exists(pezzi[k])]; da_fare = [k for n, k in enumerate(da_fare) if pezzi[k] not in [pezzi[j] for j in da_fare[:n]]]
    totale = sum(N[k] for k in da_fare); fatti = 0
    if da_fare:
        import multiprocessing as mp
        with mp.get_context("spawn").Pool(max(1, min(o.processi, totale)), _avvia, (dict(CFG), P)) as pool:
            arrivo = pool.imap(_uno, [(k, i, N[k]) for k in da_fare for i in range(N[k])], chunksize=4)
            for k in da_fare:
                ff = _codifica(pezzi[k] + ".parziale.mp4")
                for _ in range(N[k]):
                    ff.stdin.write(next(arrivo)); fatti += 1
                    if fatti % 15 == 0 or fatti == totale: print("@avanzamento " + json.dumps(dict(fatti=fatti, totale=totale, scena=k + 1)), flush=True)
                ff.stdin.close()
                if ff.wait() != 0: raise SystemExit("@errore Non sono riuscito a scrivere il video.")
                os.replace(pezzi[k] + ".parziale.mp4", pezzi[k])
    t1 = time.time(); elenco = os.path.join(cart, f"elenco-{os.getpid()}.txt")
    with open(elenco, "w", encoding="utf-8") as f: f.write("".join("file '" + p.replace("'", "'\\''") + "'\n" for p in pezzi))
    r = subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", elenco, "-c", "copy", "-movflags", "+faststart", o.uscita + ".parziale.mp4"]); os.remove(elenco)
    if r.returncode != 0: raise SystemExit("@errore Non sono riuscito a unire le scene.")
    os.replace(o.uscita + ".parziale.mp4", o.uscita)
    print("@fatto " + json.dumps(dict(scene=len(S), scene_rifatte=len(da_fare), fotogrammi=sum(N), fotogrammi_rifatti=totale, secondi_video=round(sum(N) / 30, 2),
                                      disegno_s=round(t1 - t0, 1), unione_s=round(time.time() - t1, 1), processi=o.processi)), flush=True)


if __name__ == "__main__":
    main()
