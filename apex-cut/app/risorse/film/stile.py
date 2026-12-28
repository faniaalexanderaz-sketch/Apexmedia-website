"""Lo stile Apex nuovo (parola gigante dietro la persona, sottotitolo a due righe, micro transizioni), letto da scene.json.
E' il motore di riferimento di Alex portato nell'app: stessi conti e stesso ordine dei livelli
(fondo > forma > parola grande trasparente > persona ritagliata > sottotitolo > grana), ma ogni fotogramma di clip si ritaglia
una volta sola e resta su disco, le scritte e i fondi fissi si calcolano una volta, e i fotogrammi si disegnano su piu' processori.
L'agente scrive SOLO il json, mai codice.

  stile.py campioni scene.json uscita.jpg --clip CARTELLA --caratteri CARTELLA [--lavoro CARTELLA]
  stile.py video    scene.json uscita.mp4 --clip CARTELLA --caratteri CARTELLA [--lavoro CARTELLA] [--processi N]
                    [--scala 0.5] [--audio mix.wav] [--codifica mac]
--scala 0.5 = anteprima a 540x960 (un quarto dei punti da disegnare). --codifica mac = VideoToolbox, se su questo computer funziona.
Nella cartella di lavoro restano i ritagli (una maschera per fotogramma) e le scene gia' fatte, una per file:
rifare il video dopo aver cambiato una scena ridisegna solo quella. Stampa righe @avanzamento {json} e alla fine @fatto {json}.
"""
import argparse, functools, hashlib, json, math, os, re, subprocess, sys, time
import cv2, numpy as np
from PIL import Image, ImageDraw, ImageFont

W, H = 1080, 1920                 # le misure del disegno: tutti i numeri delle scene sono in questi punti
K, WK, HK = 1., 1080, 1920        # la scala e i punti veri del fotogramma (anteprima: K = .5, 540x960)
BIANCO = np.array([255, 255, 255], np.float32)
hexc = lambda h: np.array([int(h[i:i + 2], 16) for i in (5, 3, 1)], np.float32)          # BGR
cl = lambda x: max(0., min(1., x)); esce = lambda x: 1 - (1 - cl(x)) ** 4                 # parte veloce, frena morbido
CFG = dict(clip=".", caratteri=".", lavoro=".")
FONDI = ("carta", "inchiostro", "accento")
MODELLI = ("cerchio_testo_dietro", "primo_piano_testo_dietro", "luogo_testo_in_mezzo", "parola_luminosa", "oggetto_gigante", "clip_piena",
           "telefono", "confronto", "griglia", "lista_che_cresce", "numero", "chiusura_apex")
TRANSIZIONI = ("", "frusta", "zoom", "sale")
RITAGLIO, DISEGNO = 3, 2          # da alzare quando cambia il conto: i ritagli e le scene salvate prima non valgono piu'


def scala(k):
    """Cambia la grandezza del fotogramma. Va chiamata prima di disegnare: svuota quello che era stato calcolato all'altra grandezza."""
    global K, WK, HK
    K = float(k); WK, HK = int(round(W * K / 2)) * 2, int(round(H * K / 2)) * 2
    for f in (scritta, _carattere, _griglia, _sotto, _sfuma, _fondo, _luce, _tondo, _logo): f.cache_clear()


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
    k = h * K / col.shape[0]; tx, ty = x * K - col.shape[1] * k / 2, (y - h) * K; bx, by, bw, bh = dove
    x0, y0 = max(0, math.floor(tx + (bx - 2) * k) - 1), max(0, math.floor(ty + (by - 2) * k) - 1)
    x1, y1 = min(im.shape[1], math.ceil(tx + (bx + bw + 2) * k) + 1), min(im.shape[0], math.ceil(ty + (by + bh + 2) * k) + 1)
    if x1 <= x0 or y1 <= y0: return
    M = np.float32([[k, 0, tx - x0], [0, k, ty - y0]]); d = (x1 - x0, y1 - y0)
    c = cv2.warpAffine(col, M, d, flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE); a = cv2.warpAffine(a, M, d)[..., None]
    r = im[y0:y1, x0:x1]; np.clip(c, 0, 255, out=c); c -= r; c *= a; r += c                 # = fondo * (1 - a) + persona * a


@functools.lru_cache(maxsize=256)
def _carattere(peso, px): return ImageFont.truetype(os.path.join(CFG["caratteri"], "inter-tight-extrabold.ttf" if peso == "forte" else "inter-tight-light.ttf"), int(px))


@functools.lru_cache(maxsize=256)
def scritta(t, px, peso, larga=None):
    """Maschera della parola con spaziatura stretta (-3,8%)"""
    if not t.strip(): return np.zeros((2, 2), np.float32), px
    F = lambda p: _carattere(peso, p); mis = lambda p: sum(F(p).getlength(c) for c in t) - .038 * p * (len(t) - 1)
    if larga: px = min(px * larga / max(1., mis(px)), 1400.)
    v = px * K; f = F(v); w = int(mis(v) + v * .3); im = Image.new("L", (max(2, w), max(2, int(v * 1.35)))); d = ImageDraw.Draw(im); x = v * .1
    for c in t: d.text((x, v * .05), c, 255, font=f); x += f.getlength(c) - .038 * v
    m = np.asarray(im); ys, xs = np.where(m > 8)
    m = (m[:, xs.min():xs.max() + 1] if len(xs) else m[:, :2]).astype(np.float32) / 255; m.setflags(write=False); return m, px


def stampa(im, m, x, y, col, op=1., luce=0.):
    """x = sinistra, y = alto, in punti veri (misura del disegno per K). luce = alone bianco attorno alle lettere"""
    AL, LA = im.shape[:2]; x, y = int(x), int(y); h, w = m.shape; x0, y0, x1, y1 = max(x, 0), max(y, 0), min(x + w, LA), min(y + h, AL)
    if x1 <= x0 or y1 <= y0: return
    pezzo = m[y0 - y:y1 - y, x0 - x:x1 - x]
    if luce:                                                                             # l'alone finisce a 272 px dalle lettere: si calcola solo li' attorno
        R = int(272 * K); X0, Y0, X1, Y1 = max(0, (x0 - R) // 4 * 4), max(0, (y0 - R) // 4 * 4), min(LA, -(-(x1 + R) // 4) * 4), min(AL, -(-(y1 + R) // 4) * 4)
        T = np.zeros((Y1 - Y0, X1 - X0), np.float32); T[y0 - Y0:y1 - Y0, x0 - X0:x1 - X0] = pezzo
        s = cv2.resize(T, ((X1 - X0) // 4, (Y1 - Y0) // 4), interpolation=cv2.INTER_AREA); g = cv2.GaussianBlur(s, (0, 0), 5 * K) * .9 + cv2.GaussianBlur(s, (0, 0), 16 * K) * .9
        r = im[Y0:Y1, X0:X1]; r += cv2.resize(g, (X1 - X0, Y1 - Y0))[..., None] * (luce * np.array([225, 235, 255], np.float32)); np.minimum(r, 255, out=r)
    T = pezzo[..., None] * op; r = im[y0:y1, x0:x1]; r[:] = r * (1 - T) + col * T        # solo dove c'e' la scritta: stesso risultato, meno conti


@functools.lru_cache(maxsize=1)
def _griglia():
    yy, xx = np.mgrid[0:HK, 0:WK].astype(np.float32)
    if K != 1: yy /= K; xx /= K                                                         # le formule restano nelle misure del disegno
    al = np.exp(-(((xx - W * .5) / (W * .8)) ** 2 + ((yy - H * .4) / (H * .5)) ** 2))[..., None]
    grana = np.random.default_rng(1).normal(0, 3.2, (HK, WK, 1)).astype(np.float32); return yy, xx, al, grana


@functools.lru_cache(maxsize=64)
def _sotto(y): yy = _griglia()[0]; return np.clip(1 - .62 * np.clip((yy - (y - 160)) / 330, 0, 1), 0, 1)[..., None]    # scurisce sotto i sottotitoli: si leggono sempre


@functools.lru_cache(maxsize=16)
def _sfuma(da, quanto, base, forza): yy = _griglia()[0]; return np.clip(base - forza * np.clip((yy - da) / quanto, 0, 1), 0, 1)[..., None]


@functools.lru_cache(maxsize=16)
def _fondo(nome, colore): al = _griglia()[2]; c = np.array(colore, np.float32); return np.ones((HK, WK, 3), np.float32) * c * (.86 + .16 * al) + (26 * al if nome == "inchiostro" else 0)


@functools.lru_cache(maxsize=8)
def _luce(colore): _, xx, _, _ = _griglia(); yy = _griglia()[0]; return np.exp(-(((xx - 540) / 520) ** 2 + ((yy - 1000) / 520) ** 2))[..., None] * np.array(colore, np.float32) * .75


def pieno(f, zoom=1., dy=0):
    k = max(WK / f.shape[1], HK / f.shape[0]) * zoom; M = np.float32([[k, 0, (WK - f.shape[1] * k) / 2], [0, k, (HK - f.shape[0] * k) / 2 + dy * K]]); return cv2.warpAffine(f, M, (WK, HK), flags=cv2.INTER_CUBIC).astype(np.float32)


def copri(f, w, h, zoom=1.):
    """Il fotogramma che riempie un riquadro di w x h punti veri, tagliando quello che avanza."""
    k = max(w / f.shape[1], h / f.shape[0]) * zoom; M = np.float32([[k, 0, (w - f.shape[1] * k) / 2], [0, k, (h - f.shape[0] * k) / 2]])
    return cv2.warpAffine(f, M, (w, h), flags=cv2.INTER_LINEAR).astype(np.float32)


@functools.lru_cache(maxsize=64)
def _verde(nome):
    """Vero se la clip e' girata su fondo verde (la persona si ritaglia), falso se e' un luogo a tutto schermo."""
    cap = cv2.VideoCapture(_file_clip(nome)); cap.set(cv2.CAP_PROP_POS_FRAMES, 8); ok, f = cap.read(); cap.release()
    if not ok: return False
    g = cv2.resize(f, (90, 160), interpolation=cv2.INTER_AREA).astype(np.float32); d = g[..., 1] - np.maximum(g[..., 0], g[..., 2])
    return float(np.percentile(d[:8], 50)) > 40 and float((d > 40).mean()) > .2


@functools.lru_cache(maxsize=32)
def _tondo(w, h, r):
    """Rettangolo con gli angoli tondi, 0..1, in punti veri."""
    r = max(1, min(r, w // 2 - 1, h // 2 - 1)); m = np.zeros((h, w), np.uint8)
    cv2.rectangle(m, (r, 0), (w - 1 - r, h - 1), 255, -1); cv2.rectangle(m, (0, r), (w - 1, h - 1 - r), 255, -1)
    for cx, cy in ((r, r), (w - 1 - r, r), (r, h - 1 - r), (w - 1 - r, h - 1 - r)): cv2.circle(m, (cx, cy), r, 255, -1, cv2.LINE_AA)
    m = (m.astype(np.float32) / 255)[..., None]; m.setflags(write=False); return m


def riquadro(nome, sec, w, h, colore, zoom=1., alto=1., giu=0.):
    """Quello che si vede di una clip dentro un riquadro: il luogo che lo riempie, oppure la persona ritagliata su un colore pieno."""
    if not _verde(nome): return copri(fotogramma(nome, sec), w, h, zoom)
    b = np.empty((h, w, 3), np.float32); b[:] = colore
    posa(b, *ritagliato(nome, sec), w / K / 2, h / K * (1 + giu), h / K * alto * zoom); return b


def incolla(im, b, x, y, m=None):
    """Mette il riquadro b in im a x, y (punti veri), anche se esce in parte dal fotogramma. m = quanto copre, 0..1."""
    x, y = int(x), int(y); h, w = b.shape[:2]; x0, y0, x1, y1 = max(0, x), max(0, y), min(im.shape[1], x + w), min(im.shape[0], y + h)
    if x1 <= x0 or y1 <= y0: return
    pezzo = b[y0 - y:y1 - y, x0 - x:x1 - x]
    if m is None: im[y0:y1, x0:x1] = pezzo; return
    a = m[y0 - y:y1 - y, x0 - x:x1 - x]; r = im[y0:y1, x0:x1]; r[:] = r * (1 - a) + pezzo * a


@functools.lru_cache(maxsize=4)
def _logo(file, larga):
    """Il logo ufficiale, letto dal suo file e mai ridisegnato: svg fatto di linee dritte (maschera 0..1) oppure png con trasparenza."""
    larga = max(8, int(larga * K))
    try:
        if file.lower().endswith(".svg"):
            with open(file, encoding="utf-8") as f: t = f.read()
            vb = re.search(r'viewBox="([-\d.\s,]+)"', t); d = re.search(r'\sd="([^"]+)"', t)
            if not vb or not d or re.search(r"[CcSsQqTtAa]", d.group(1)): return None
            x0, y0, vw, vh = [float(v) for v in re.split(r"[\s,]+", vb.group(1).strip())]; S = 4 * larga / vw; alto = max(2, int(round(larga * vh / vw)))
            tot = np.zeros((alto * 4, larga * 4), np.uint8); punti = []; x = y = 0.
            def chiudi():                                                                 # le parti si sommano "pari e dispari": un contorno dentro l'altro fa il buco
                nonlocal tot, punti
                if len(punti) > 2: m = np.zeros_like(tot); cv2.fillPoly(m, [np.int32(np.round(punti))], 255, cv2.LINE_AA); tot = tot ^ m
                punti = []
            for c, a in re.findall(r"([MLHVZmlhvz])([^MLHVZmlhvz]*)", d.group(1)):
                n = [float(v) for v in re.findall(r"-?\d*\.?\d+", a)]
                if c in "Mm": chiudi()
                if c in "MmLl":
                    for i in range(0, len(n) - 1, 2): x, y = (x + n[i], y + n[i + 1]) if c.islower() else (n[i], n[i + 1]); punti.append(((x - x0) * S, (y - y0) * S))
                elif c in "Hh":
                    for v in n: x = x + v if c == "h" else v; punti.append(((x - x0) * S, (y - y0) * S))
                elif c in "Vv":
                    for v in n: y = y + v if c == "v" else v; punti.append(((x - x0) * S, (y - y0) * S))
                else: chiudi()
            chiudi(); return "maschera", cv2.resize(tot, (larga, alto), interpolation=cv2.INTER_AREA).astype(np.float32) / 255
        im = cv2.imread(file, cv2.IMREAD_UNCHANGED)
        if im is None: return None
        if im.ndim == 2: im = cv2.cvtColor(im, cv2.COLOR_GRAY2BGRA)
        if im.shape[2] == 3: im = np.dstack([im, np.full(im.shape[:2], 255, np.uint8)])
        return "immagine", cv2.resize(im, (larga, max(2, int(round(larga * im.shape[0] / im.shape[1])))), interpolation=cv2.INTER_AREA).astype(np.float32)
    except Exception: return None


def _telefono(im, nome, sec, cx, cy, alto, gradi, colore):
    """Un telefono dal disegno nostro, senza marchi, che ruota nello spazio con la clip vera dentro lo schermo. Misure del disegno."""
    th_, tw = int(alto * K), int(alto * .49 * K); b = max(2, int(alto * .018 * K)); r = int(alto * .082 * K); o = max(1, int(3 * K))
    tel = np.empty((th_, tw, 3), np.float32); tel[:] = (96, 90, 88)                      # filo chiaro sul bordo: si stacca anche dal fondo scuro
    v = tel[o:-o, o:-o]; m = _tondo(tw - 2 * o, th_ - 2 * o, r - o); v[:] = v * (1 - m) + np.float32([24, 21, 20]) * m
    sw, sh = tw - 2 * b, th_ - 2 * b; sm = _tondo(sw, sh, r - b); v = tel[b:b + sh, b:b + sw]; v[:] = v * (1 - sm) + riquadro(nome, sec, sw, sh, colore, 1.03, 1.3, .32) * sm
    cv2.circle(tel, (tw // 2, b + int(alto * .03 * K)), max(2, int(alto * .0085 * K)), (10, 10, 10), -1, cv2.LINE_AA)
    a, t = math.radians(gradi), math.radians(5); f = 2600 * K; A = []
    for X, Y in ((-tw / 2, -th_ / 2), (tw / 2, -th_ / 2), (tw / 2, th_ / 2), (-tw / 2, th_ / 2)):
        x1, z1 = X * math.cos(a), -X * math.sin(a); y2, z2 = Y * math.cos(t) - z1 * math.sin(t), Y * math.sin(t) + z1 * math.cos(t)
        A.append((cx * K + f * x1 / (f + z2), cy * K + f * y2 / (f + z2)))
    A = np.float32(A); bordo = int(90 * K); x0, y0 = [max(0, int(v) - bordo) for v in A.min(0)]; x1, y1 = min(WK, int(A[:, 0].max()) + bordo), min(HK, int(A[:, 1].max()) + bordo)
    if x1 - x0 < 8 or y1 - y0 < 8: return
    M = cv2.getPerspectiveTransform(np.float32([[0, 0], [tw, 0], [tw, th_], [0, th_]]), A - np.float32([x0, y0])); d = (x1 - x0, y1 - y0)
    c = cv2.warpPerspective(tel, M, d, flags=cv2.INTER_LINEAR); al = cv2.warpPerspective(_tondo(tw, th_, r)[..., 0], M, d, flags=cv2.INTER_LINEAR)
    om = cv2.warpAffine(al, np.float32([[.25, 0, 5 * K], [0, .25, 11 * K]]), (d[0] // 4 + 1, d[1] // 4 + 1)); om = cv2.resize(cv2.GaussianBlur(om, (0, 0), max(1., 7 * K)), d)   # ombra morbida, piu' in basso
    reg = im[y0:y1, x0:x1]; reg *= (1 - .42 * om)[..., None]; al = al[..., None]; reg[:] = reg * (1 - al) + c * al


def _riga(im, t_, forte, p, sx, y, al_, txt, luce=0., pf=190, pl=92, larga=920, stretta=900):
    """Una riga del sottotitolo: parte sfocata e piu' in basso, arriva nitida. Restituisce di quanto scendere per la riga dopo."""
    m, px = scritta(t_, pf if forte else pl, "forte" if forte else "leggero")
    if m.shape[1] > larga * K: m, px = scritta(t_, pf, "forte", stretta)
    b = (1 - p) * 22
    if b > .6: o = int(50 * K); m = cv2.GaussianBlur(cv2.copyMakeBorder(m, o, o, o, o, cv2.BORDER_CONSTANT), (0, 0), b * K)
    else: o = 0
    if p > .02: stampa(im, m, ((W * K - m.shape[1] + 2 * o) / 2 if al_ == "c" else sx * K) - o, y * K - o + 70 * K * (1 - p), txt, p, (luce if forte else 0) * p); return px * (1.02 if forte else 1.12)
    return 0


def _conta(testo, q, dur):
    """Il numero che sale da zero al suo valore nella prima meta' della scena. Le cifre restano quelle scritte: qui non si inventa niente."""
    m = re.search(r"\d[\d.,]*\d|\d", testo)
    if not m or q >= 9: return testo
    tok = m.group(0); dec = len(tok.split(",")[1]) if "," in tok else 0
    try: val = float(tok.replace(".", "").replace(",", "."))
    except ValueError: return testo
    v = val * esce(q / max(.25, min(.7, dur * .55)))
    n = f"{v:.{dec}f}".replace(".", ",") if dec else f"{int(round(v)):,}".replace(",", ".") if "." in tok else str(int(round(v)))
    return testo[:m.start()] + n + testo[m.end():]


def disegna(s, P, q=9., u=1.):
    # q = secondi dall'inizio della scena, u = 0..1 dentro la scena
    e = esce(q / .30); su = (1 - e) * 420; cresce = .94 + .06 * e + .05 * u; corre = 90 * (1 - 2 * u) * (q < 9); G_op = cl(q / .12)
    car, ink, acc = hexc(P["carta"]), hexc(P["inchiostro"]), hexc(P["accento"]); fondi = dict(carta=car, inchiostro=ink, accento=acc); mod = s["modello"]
    chiaro = s["fondo"] == "carta"; txt = ink if chiaro else BIANCO; luce = 0; t = q if q < 9 else 0; Q = s.get("quando") or []; quando = lambda j: Q[j] if j < len(Q) else .22 * j
    im = _fondo(s["fondo"], tuple(fondi[s["fondo"]].tolist())).copy() if s["fondo"] in fondi else None
    C = ritagliato(s["clip"], s["sec"] + t) if "clip" in s and mod not in ("telefono", "confronto", "griglia", "chiusura_apex", "clip_piena") else None
    gc, go = (ink, .10) if chiaro else (BIANCO, .34 if s["fondo"] == "accento" else .30)     # la parola grande: 10% nera su carta, 30-38% bianca sul colore
    righe = s["testo"]
    if mod == "cerchio_testo_dietro":
        G, _ = scritta(s["grande"], 400, "forte", 1240); stampa(im, G, (-80 + corre) * K, 470 * K, ink, .10 * G_op)
        cv2.circle(im, (int(540 * K), int(1330 * K)), int(500 * esce(q / .22) * K), acc.tolist(), -1, cv2.LINE_AA); posa(im, *C, 540, 1960 + su, 1450 * cresce); y, sx, al_ = 170, 90, "s"
    elif mod == "primo_piano_testo_dietro":
        G, _ = scritta(s["grande"], 500, "forte", 1330); stampa(im, G, (-60 + corre) * K, 330 * K, BIANCO, .38 * G_op); posa(im, *C, 600, 2330 + su, 2350 * cresce); im *= _sotto(1400); y, sx, al_ = 1400, 80, "s"
    elif mod == "luogo_testo_in_mezzo":
        f = pieno(fotogramma(s["fondo"], 1.2 + t), 1.15); im = cv2.GaussianBlur(f, (0, 0), 5 * K) * .8; G, _ = scritta(s["grande"], 500, "forte", 1120)
        stampa(im, G, (-20 + corre) * K, 360 * K, BIANCO, .62 * G_op, .25 * G_op); posa(im, *C, 560, 1960 + su, 1680 * cresce); im *= _sotto(1440); y, sx, al_ = 1440, 80, "s"
    elif mod == "parola_luminosa":
        posa(im, *C, 540, 2040 + su, 1800 * cresce); im *= _sfuma(900, 600, 1.05, .75); y, sx, al_, luce = 1240, 0, "c", .9
    elif mod == "oggetto_gigante":
        im += _luce(tuple(acc.tolist())); G, _ = scritta(s["grande"], 600, "forte", 1250); stampa(im, G, (-70 + corre) * K, 300 * K, BIANCO, .30 * G_op); posa(im, *C, 540, 2120 + su, 1930 * cresce); im *= _sotto(1500); y, sx, al_ = 1500, 80, "s"
    elif mod == "telefono":
        # telefono che ruota con la clip dentro; la parola grande gli passa dietro
        if s["fondo"] == "inchiostro": im += _luce(tuple(acc.tolist()))
        G, _ = scritta(s["grande"], 500, "forte", 1280); gradi = -34 + 42 * esce(q / .5) + 10 * u
        if chiaro: stampa(im, G, (-100 + corre) * K, 610 * K, gc, go * G_op); _telefono(im, s["clip"], s["sec"] + t, 540, 1120 + su, 1000 * cresce, gradi, acc); y, sx, al_ = 170, 90, "s"
        else: stampa(im, G, (-100 + corre) * K, 300 * K, gc, go * G_op); _telefono(im, s["clip"], s["sec"] + t, 540, 800 + su, 1040 * cresce, gradi, car); im *= _sotto(1420); y, sx, al_ = 1420, 80, "s"
    elif mod == "confronto":
        # lo schermo si apre in due: una clip sopra, il suo contrario sotto, le due scritte a cavallo della linea
        ap = esce(q / .26); mezzo = 7
        for j, nome in enumerate((s["clip"], s.get("clip2") or s["clip"])):
            ya, yb = (0, 960 - mezzo) if j == 0 else (960 + mezzo, 1920); h = int((yb - ya) * K)
            B = riquadro(nome, s.get("sec2", s["sec"]) + t if j else s["sec"] + t, WK, h, acc if j == 0 else ink + 26, (1.06 + .07 * u) if j == 0 else (1.13 - .07 * u), 1.55, .62)
            r = np.linspace(0, 1, h, dtype=np.float32)[:, None, None]; B *= 1 - .6 * np.clip(((r if j == 0 else 1 - r) - .42) / .58, 0, 1)   # piu' scuro verso il mezzo, dove sta la scritta
            incolla(im, B, 0, (ya + (ap - 1 if j == 0 else 1 - ap) * 980) * K)
        for j, (t_, forte) in enumerate(righe[:2]): _riga(im, t_, forte, esce((q - quando(j)) / .20), 80, (960 - mezzo - 236) if j == 0 else (960 + mezzo + 44), "s", BIANCO, 0, 170, 120)
        righe = []
    elif mod == "griglia":
        # quattro riquadri che entrano uno dopo l'altro, a ritmo
        nomi = [n for n in (s.get("clips") or []) if n] or [s["clip"]]; tinte = (acc, ink, ink, acc) if chiaro else (ink, car, car, ink) if s["fondo"] == "accento" else (acc, car, car, acc)
        w_, h_ = int(500 * K), int(580 * K)
        for i in range(4):
            ti = .03 + .12 * i
            if q < ti: continue
            ei = esce((q - ti) / .22); B = riquadro(nomi[i % len(nomi)], s["sec"] + t, w_, h_, tinte[i], 1 + .06 * u, 1.95, .97)
            incolla(im, B, (32, 548)[i % 2] * K, ((150, 754)[i // 2] + 150 * (1 - ei)) * K, _tondo(w_, h_, int(46 * K)) * ei)
        y, sx, al_ = 1390, 80, "s"
    elif mod == "lista_che_cresce":
        # la frase si costruisce riga per riga a sinistra, la persona sta a destra
        G, _ = scritta(s["grande"], 500, "forte", 1240); stampa(im, G, (-60 + corre) * K, 930 * K, gc, go * G_op); posa(im, *C, 840, 1960 + su, 1500 * cresce); y = 300
        for j, (t_, forte) in enumerate(righe[:4]): y += _riga(im, t_, forte, esce((q - quando(j)) / .20), 80, y, "s", txt, 0, 150, 88, 600, 580)
        righe = []
    elif mod == "numero":
        # il numero enorme sale, l'oggetto gli passa davanti
        if s["fondo"] == "inchiostro": im += _luce(tuple(acc.tolist()))
        _, px = scritta(s["grande"], 600, "forte", 980); px = min(px, 780); G, _ = scritta(_conta(s["grande"], q, s["durata"]), px, "forte")
        stampa(im, G, (WK - G.shape[1]) / 2, 320 * K, BIANCO, G_op); posa(im, *C, 540, 2110 + su, 1480 * cresce); im *= _sotto(1500); y, sx, al_ = 1500, 80, "s"
    elif mod == "chiusura_apex":
        # logo ufficiale, una frase, il sito
        if not chiaro: im += _luce(tuple(acc.tolist())) * (.3 + .55 * u)                # la luce cresce: nemmeno la chiusura sta ferma
        if s["grande"]: G, _ = scritta(s["grande"], 500, "forte", 1500); stampa(im, G, (-120 + 2.6 * corre) * K, 1180 * K, gc, (.10 if chiaro else .13) * G_op)
        M_ = P.get("marchio") or {}; L = _logo(M_["logo"], 330) if M_.get("logo") else None; el = esce(q / .30)
        if L:
            z = (.8 + .2 * el) * (1 + .12 * u); w_, h_ = max(2, int(L[1].shape[1] * z)), max(2, int(L[1].shape[0] * z)); m = cv2.resize(L[1], (w_, h_), interpolation=cv2.INTER_AREA)
            if L[0] == "maschera": stampa(im, m, (WK - w_) / 2, 640 * K - h_ / 2, txt, el, 0 if chiaro else .3 * el)
            else: incolla(im, m[..., :3], (WK - w_) / 2, 640 * K - h_ / 2, m[..., 3:] / 255 * el)
        y, sx, al_ = (900 if L else 700), 0, "c"
    else:
        im = pieno(fotogramma(s["fondo"], s["sec"] + t), 1.05); im *= _sfuma(1050, 600, 1., .8); y, sx, al_, luce = 1290, 0, "c", .5
    for j, (t_, forte) in enumerate(righe):                                           # riga leggera piccola + riga forte grande
        p = esce((q - (s.get("quando", [.0, .22])[j] if j < len(s.get("quando", [.0, .22])) else .22 * j)) / .20)
        m, px = scritta(t_, 190 if forte else 92, "forte" if forte else "leggero")
        if m.shape[1] > 920 * K: m, px = scritta(t_, 190, "forte", 900)
        b = (1 - p) * 22
        if b > .6: o = int(50 * K); m = cv2.GaussianBlur(cv2.copyMakeBorder(m, o, o, o, o, cv2.BORDER_CONSTANT), (0, 0), b * K)
        else: o = 0
        if p > .02: stampa(im, m, ((W * K - m.shape[1] + 2 * o) / 2 if al_ == "c" else sx * K) - o, y * K - o + 70 * K * (1 - p), txt, p, (luce if forte else 0) * p); y += px * (1.02 if forte else 1.12)
    im += _griglia()[3]; np.clip(im, 0, 255, out=im); return im.astype(np.uint8)


def camera(im, s, q, dur):
    """Micro transizione: la scena esce accelerando e la successiva entra frenando nella stessa direzione. Pose mediate = scia."""
    def posa_t(q):
        a = (1 - cl(q / .16)) ** 3; z = cl((q - (dur - .10)) / .10) ** 2; T = s.get("entra", "frusta"); Z = s.get("esci", "frusta")
        dx = (W * .95 * a if T == "frusta" else 0) - (W * .95 * z if Z == "frusta" else 0); dy = (H * .8 * a if T == "sale" else 0) - (H * .8 * z if Z == "sale" else 0)
        sc = (1 + 1.3 * a if T == "zoom" else 1) * (1 + 1.3 * z if Z == "zoom" else 1); return np.float32([[sc, 0, W / 2 * (1 - sc) + dx], [0, sc, H / 2 * (1 - sc) + dy]])
    A, B = posa_t(q), posa_t(q + .6 / 30); vera = np.float32([[1, 1, K], [1, 1, K]])           # lo spostamento e' nelle misure del disegno
    if abs(A - B).max() < .8:
        return im if abs(A - np.float32([[1, 0, 0], [0, 1, 0]])).max() < 1e-6 else cv2.warpAffine(im, A * vera, (WK, HK), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
    n = 8; ac = np.zeros((HK, WK, 3), np.float32)
    for j in range(n): cv2.accumulate(cv2.warpAffine(im, (A + (B - A) * j / n) * vera, (WK, HK), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT), ac)
    return (ac / n).astype(np.uint8)


# ---------- il json puo' arrivare sbagliato: qui ogni campo torna a un valore buono ----------
def _c_e(nome):
    return isinstance(nome, str) and bool(nome) and any(os.path.exists(os.path.join(CFG["clip"], nome + est)) for est in (".mp4", ".mov", ".m4v", ".webm"))


def sistema(P):
    """Corregge quello che non va e usa il valore normale dove un campo manca. Si ferma solo se una scena chiede una clip che non esiste:
    una persona non si sostituisce con una forma."""
    for k, v in (("accento", "#FF3A2D"), ("carta", "#F1EEE8"), ("inchiostro", "#0E0D10")):
        if not (isinstance(P.get(k), str) and re.fullmatch(r"#[0-9a-fA-F]{6}", P[k])): P[k] = v
    num = lambda v, d, lo, hi: max(lo, min(hi, float(v))) if isinstance(v, (int, float)) and not isinstance(v, bool) and v == v else d
    S = []
    for s in P["scene"] if isinstance(P.get("scene"), list) else []:
        if not isinstance(s, dict): continue
        s = dict(s); mod = s["modello"] = s.get("modello") if s.get("modello") in MODELLI else "cerchio_testo_dietro"
        s["durata"] = num(s.get("durata"), 1., .3, 4.); s["sec"] = num(s.get("sec"), 0., 0., 600.)
        if "sec2" in s: s["sec2"] = num(s["sec2"], s["sec"], 0., 600.)
        s["grande"] = re.sub(r"\s+", " ", str(s.get("grande") or "")).strip().lower()[:18]
        T = []
        for r in s.get("testo") if isinstance(s.get("testo"), list) else []:
            if isinstance(r, str): r = [r, 0]
            if isinstance(r, (list, tuple)) and r and isinstance(r[0], str) and r[0].strip(): T.append([re.sub(r"\s+", " ", r[0]).strip()[:40], 1 if len(r) > 1 and r[1] else 0])
        s["testo"] = T[:4 if mod == "lista_che_cresce" else 2]
        for k in ("entra", "esci"): s[k] = s.get(k) if s.get(k) in TRANSIZIONI else ""
        if isinstance(s.get("quando"), list): s["quando"] = [num(v, .22 * j, 0., 4.) for j, v in enumerate(s["quando"][:4])]
        else: s.pop("quando", None)
        if mod in ("luogo_testo_in_mezzo", "clip_piena"):
            if not _c_e(s.get("fondo")): raise SystemExit(f"@errore Manca il luogo della scena {len(S) + 1}: non lo sostituisco con un disegno.")
        elif s.get("fondo") not in FONDI or (mod == "numero" and s.get("fondo") == "carta"): s["fondo"] = "inchiostro" if mod in ("parola_luminosa", "oggetto_gigante", "numero", "chiusura_apex", "confronto") else "carta"
        if mod == "griglia":
            s["clips"] = [n for n in (s.get("clips") if isinstance(s.get("clips"), list) else []) if _c_e(n)][:4] or ([s["clip"]] if _c_e(s.get("clip")) else [])
            if not s["clips"]: raise SystemExit(f"@errore Mancano le clip della scena {len(S) + 1}: non le sostituisco con un disegno.")
            s["clip"] = s["clips"][0]
        elif mod == "clip_piena": s.pop("clip", None)
        elif mod != "chiusura_apex":
            if not _c_e(s.get("clip")): raise SystemExit(f"@errore Manca la clip della scena {len(S) + 1}: non la sostituisco con un disegno.")
            if mod == "confronto" and not _c_e(s.get("clip2")): s["clip2"] = s["clip"]
        if mod not in ("parola_luminosa", "clip_piena", "confronto", "griglia", "chiusura_apex") and not s["grande"]: s["grande"] = (max(re.findall(r"\w+", " ".join(r[0] for r in s["testo"])) or ["apex"], key=len)).lower()[:18]
        S.append(s)
    if not S: raise SystemExit("@errore Non ci sono scene da disegnare.")
    P["scene"] = S
    M = P.get("marchio") if isinstance(P.get("marchio"), dict) else None
    if M and M.get("logo") and not (isinstance(M["logo"], str) and os.path.isfile(M["logo"])): M["logo"] = None
    P["marchio"] = M
    return P


# ---------- lavoro ----------
def _chiave_scena(s, P, extra=()):
    """Cambia solo se cambia quello che si vede in quella scena: cosi' una modifica rifa' una scena sola."""
    nomi = [s.get("clip"), s["fondo"], s.get("clip2")] + list(s.get("clips") or [])
    clip = [_firma(n) for n in dict.fromkeys(nomi) if n and n not in FONDI]; M = P.get("marchio") if s["modello"] == "chiusura_apex" else None
    if M and M.get("logo"): st = os.stat(M["logo"]); M = [M, st.st_size, int(st.st_mtime)]
    return hashlib.sha256(json.dumps([DISEGNO, RITAGLIO, s, [P[k] for k in FONDI], clip, M, list(extra)], sort_keys=True, ensure_ascii=False).encode()).hexdigest()[:20]


_P = None


def _avvia(cfg, P, k=1.):
    global _P
    CFG.update(cfg); _P = P; cv2.setNumThreads(1)
    if k != K: scala(k)


def _uno(a):
    k, i, N = a; s = _P["scene"][k]; return camera(disegna(s, _P, i / 30, i / N), s, i / 30, s["durata"]).tobytes()


CODIFICA = {"x264": ["-c:v", "libx264", "-crf", "20", "-preset", "veryfast"], "x264-anteprima": ["-c:v", "libx264", "-crf", "24", "-preset", "veryfast"],
            "mac": ["-c:v", "h264_videotoolbox", "-allow_sw", "1", "-b:v", "12M", "-profile:v", "high"]}


def _scegli_codifica(chiesta):
    """VideoToolbox (il codificatore del Mac) solo se su questo computer funziona davvero: lo provo con un pezzetto."""
    if chiesta == "mac":
        r = subprocess.run(["ffmpeg", "-v", "error", "-f", "lavfi", "-i", "color=c=gray:s=540x960:r=30:d=0.3", *CODIFICA["mac"], "-pix_fmt", "yuv420p", "-f", "null", "-"], capture_output=True)
        if r.returncode == 0: return "mac"
    return "x264" if K == 1 else "x264-anteprima"


def _codifica(uscita, come="x264"):
    return subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "bgr24", "-s", f"{WK}x{HK}", "-r", "30", "-i", "-", *CODIFICA[come], "-pix_fmt", "yuv420p", uscita], stdin=subprocess.PIPE)


def main(argv=None):
    ap = argparse.ArgumentParser(); ap.add_argument("cosa", choices=["campioni", "video"]); ap.add_argument("scene"); ap.add_argument("uscita")
    ap.add_argument("--clip", required=True); ap.add_argument("--caratteri", required=True); ap.add_argument("--lavoro")
    ap.add_argument("--processi", type=int, default=max(1, min(8, (os.cpu_count() or 2))))
    ap.add_argument("--scala", type=float, default=1.); ap.add_argument("--audio"); ap.add_argument("--codifica", choices=["x264", "mac"], default="x264")
    o = ap.parse_args(argv); o.uscita = os.path.abspath(o.uscita)
    CFG.update(clip=os.path.abspath(o.clip), caratteri=os.path.abspath(o.caratteri), lavoro=os.path.abspath(o.lavoro or os.path.join(os.path.dirname(o.uscita), "lavoro-stile")))
    with open(o.scene, encoding="utf-8") as f: P = json.load(f)
    scala(.5 if o.scala < .75 else 1.); P = sistema(P)
    t0 = time.time(); S = P["scene"]
    if o.cosa == "campioni":
        R = [cv2.resize(disegna(s, P), (540, 960), interpolation=cv2.INTER_AREA) for s in S]; col = 3
        while len(R) % col: R.append(np.zeros_like(R[0]))
        cv2.imwrite(o.uscita, np.vstack([np.hstack(R[i:i + col]) for i in range(0, len(R), col)]), [cv2.IMWRITE_JPEG_QUALITY, 92])
        print("@fatto " + json.dumps(dict(scene=len(S), secondi=round(time.time() - t0, 1))), flush=True); return
    # ogni scena e' un pezzo di video a parte: quelle gia' fatte e non cambiate non si rifanno
    come = _scegli_codifica(o.codifica); cart = os.path.join(CFG["lavoro"], "scene"); mini = os.path.join(CFG["lavoro"], "miniature"); os.makedirs(cart, exist_ok=True); os.makedirs(mini, exist_ok=True)
    chiavi = [_chiave_scena(s, P, (K, come)) for s in S]; pezzi = [os.path.join(cart, c + ".mp4") for c in chiavi]; N = [max(1, round(s["durata"] * 30)) for s in S]
    da_fare = [k for k in range(len(S)) if not os.path.exists(pezzi[k])]; da_fare = [k for n, k in enumerate(da_fare) if pezzi[k] not in [pezzi[j] for j in da_fare[:n]]]
    totale = sum(N[k] for k in da_fare); fatti = 0
    def pronta(k):                                                                     # la finestra fa vedere le scene man mano che sono pronte
        m = os.path.join(mini, chiavi[k] + ".jpg"); print("@scena " + json.dumps(dict(n=k + 1, di=len(S), miniatura=m if os.path.exists(m) else None)), flush=True)
    for k in range(len(S)):
        if k not in da_fare and os.path.exists(pezzi[k]): pronta(k)
    if da_fare:
        import multiprocessing as mp
        with mp.get_context("spawn").Pool(max(1, min(o.processi, totale)), _avvia, (dict(CFG), P, K)) as pool:
            arrivo = pool.imap(_uno, [(k, i, N[k]) for k in da_fare for i in range(N[k])], chunksize=4)
            for k in da_fare:
                ff = _codifica(pezzi[k] + ".parziale.mp4", come)
                for i in range(N[k]):
                    b = next(arrivo); ff.stdin.write(b); fatti += 1
                    if i == min(N[k] - 1, max(N[k] // 2, 9)):
                        cv2.imwrite(os.path.join(mini, chiavi[k] + ".jpg"), cv2.resize(np.frombuffer(b, np.uint8).reshape(HK, WK, 3), (270, 480), interpolation=cv2.INTER_AREA), [cv2.IMWRITE_JPEG_QUALITY, 82])
                    if fatti % 15 == 0 or fatti == totale: print("@avanzamento " + json.dumps(dict(fatti=fatti, totale=totale, scena=k + 1)), flush=True)
                ff.stdin.close()
                if ff.wait() != 0: raise SystemExit("@errore Non sono riuscito a scrivere il video.")
                os.replace(pezzi[k] + ".parziale.mp4", pezzi[k])
                for j in range(len(S)):
                    if pezzi[j] == pezzi[k]: pronta(j)
    t1 = time.time(); elenco = os.path.join(cart, f"elenco-{os.getpid()}.txt")
    with open(elenco, "w", encoding="utf-8") as f: f.write("".join("file '" + p.replace("'", "'\\''") + "'\n" for p in pezzi))
    suono = ["-i", os.path.abspath(o.audio), "-map", "0:v", "-map", "1:a", "-c:a", "aac", "-b:a", "192k", "-shortest"] if o.audio else []
    r = subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", elenco, *suono, "-c:v", "copy", "-movflags", "+faststart", o.uscita + ".parziale.mp4"]); os.remove(elenco)
    if r.returncode != 0: raise SystemExit("@errore Non sono riuscito a unire le scene.")
    os.replace(o.uscita + ".parziale.mp4", o.uscita)
    print("@fatto " + json.dumps(dict(scene=len(S), scene_rifatte=len(da_fare), fotogrammi=sum(N), fotogrammi_rifatti=totale, secondi_video=round(sum(N) / 30, 2),
                                      disegno_s=round(t1 - t0, 1), unione_s=round(time.time() - t1, 1), processi=o.processi, codifica=come, larghezza=WK, altezza=HK)), flush=True)


if __name__ == "__main__":
    try: main()
    except SystemExit as e:
        if isinstance(e.code, str): print(e.code if e.code.startswith("@errore") else "@errore " + e.code, flush=True); sys.exit(1)
        raise
