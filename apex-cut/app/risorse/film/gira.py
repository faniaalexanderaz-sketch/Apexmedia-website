"""Gira il copione: da un file JSON (inquadrature, strati, parole, clip) ai fotogrammi finali.
Stesso codice per anteprima (meta' risoluzione) ed esportazione (piena). Viene da film.py del kit di Alex:
le scene non sono piu' scritte a mano ma descritte nel copione, strato per strato.

  gira.py prepara  copione.json
  gira.py immagine copione.json secondi uscita.png [--scala 0.5]
  gira.py tavola   copione.json uscita.jpg s1 s2 ...
  gira.py video    copione.json uscita.mp4 [--scala 0.5] [--da N --a N] [--processi 3] [--audio mix.wav] [--crf 16]
"""
import argparse, json, math, os, subprocess, sys
import cv2
import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import espr                                    # noqa: E402
from espr import seg, out                      # noqa: E402
from motore import Banco, Fr, rot              # noqa: E402
import trame as trame_mod                      # noqa: E402

NUMERI = {"x": 0, "y": 0, "z": 0, "rx": 0, "ry": 0, "rz": 0, "sc": 1, "a": 1}


class ErroreCopione(ValueError):
    pass


class Film:
    def __init__(self, copione, scala=1.0, prepara=True):
        c = self.c = copione
        self.FPS = int(c.get("fps", 30)); self.END = float(c["durata"])
        self.B = Banco(round(c.get("larghezza", 1080) * scala), round(c.get("altezza", 1920) * scala), self.FPS, c["cartella_trame"])
        self.COL = {k: tuple(v) for k, v in c["colori"].items()}
        self.BE = float(c.get("battito", .37415))
        self.PZ = c.get("parole", [])
        self.HID = {int(k): list(v) for k, v in c.get("nascoste", {}).items()}
        self.MM = {}
        if prepara:
            self.CW = trame_mod.costruisci(c, c["cartella_trame"], self._fotogramma_clip)
        else:
            self.CW = json.load(open(os.path.join(c["cartella_trame"], "sottotitoli.json")))
        inq = c["inquadrature"]
        if not inq or abs(float(inq[0]["inizio"])) > 1e-6: raise ErroreCopione("la prima inquadratura deve partire da 0")
        self.ST = [float(i["inizio"]) for i in inq]
        if any(b <= a for a, b in zip(self.ST, self.ST[1:])) or self.ST[-1] >= self.END: raise ErroreCopione("inquadrature non in ordine di tempo")
        self.CUT = self.ST[1:]; self.EN = self.CUT + [self.END]
        self.fun = dict(espr.FUNZIONI, beat=self.beat, W=self._w_inizio, Wf=self._w_fine)
        self.INQ = [self._compila_inquadratura(i, n) for n, i in enumerate(inq)]
        m = c.get("marchio") or {}
        self.marchio = m.get("trama"); self.senza_marchio = set(m.get("senza", []))
        self._gruppi()

    # --- tempi
    def beat(self, t): return math.exp(-((t % self.BE) / self.BE) * 4.5)
    def SC(self, t): return sum(t >= c for c in self.CUT)
    def _w_inizio(self, i, j): return self.PZ[int(i)][int(j)][1]
    def _w_fine(self, i, j): return self.PZ[int(i)][int(j)][2]

    # --- clip (video gia' ritagliati, un fotogramma per volta dalla memoria su disco)
    def _apri(self, n):
        if n not in self.MM:
            d = self.c["clip"].get(n)
            if not d: raise ErroreCopione(f"clip non dichiarata: {n}")
            a = np.load(d["dati"], mmap_mode="r"); s = np.load(d["ombra"], mmap_mode="r") if d.get("ombra") else None
            self.MM[n] = (a, s)
        return self.MM[n]

    def _fotogramma_clip(self, n, i):
        a, _ = self._apri(n); return np.array(a[max(0, min(len(a) - 1, int(i)))])

    def clip(self, n, i):
        a, s = self._apri(n); i = int(max(0, min(len(a) - 1, i))); k = f"{n}#{i}"; L = self.B.L
        if k not in L:
            f = np.array(a[i]); L[k] = [f, cv2.resize(f, None, fx=.5, fy=.5, interpolation=cv2.INTER_AREA)]
            if s is not None: L[k + "_sh"] = [np.array(s[i])]
            old = [q for q in L if "#" in q and not q.startswith(k)]
            for q in old[:max(0, len(old) - 60)]: del L[q]
        return k

    # --- strati
    def _num(self, d, chiavi, predefiniti=NUMERI):
        o = {}
        for k in chiavi:
            v = d.get(k, predefiniti.get(k))
            if v is not None: o[k] = espr.compila(v, ("beat", "W", "Wf"))
        return o

    def _quale(self, d):
        """Quale fotogramma della clip: formula libera, oppure partenza + velocita' (24 fotogrammi al secondo)."""
        if "fotogramma" in d: return espr.compila(d["fotogramma"], ("beat", "W", "Wf"))
        da = float(d.get("da", 0)); vel = float(d.get("vel", 1))
        return lambda amb: max(0, da + amb["q"] * 24 * vel)

    def _compila_strato(self, d):
        tipo = d.get("tipo"); T = self
        orient = ("rx", "ry", "rz", "sc")
        if tipo == "fondo":
            n = d.get("trama") or "h_" + d["colore"]; giri = espr.compila(d.get("giri", .5), ("beat",))
            return lambda f, amb: f.put(n, 0, 0, 760, w=4300, rz=amb["t"] * giri(amb))
        if tipo == "piano":
            n = d["trama"]; P = self._num(d, ("x", "y", "z", "w", "h", "rx", "ry", "rz", "sc", "a", "off")); ax = d.get("ancora", "c")
            if "w" not in P and "h" not in P: raise ErroreCopione("un piano vuole w o h")
            return lambda f, amb: f.put(n, ax=ax, **{k: v(amb) for k, v in P.items()})
        if tipo == "solido":
            n = d["trama"]; P = self._num(d, ("x", "y", "z", "w", "d") + orient, dict(NUMERI, d=60)); k = int(d.get("k", 9)); om = bool(d.get("ombra", True))
            def solido(f, amb):
                v = {q: fn(amb) for q, fn in P.items()}
                f.ext(n, v.pop("x"), v.pop("y"), v.pop("z"), v.pop("w"), d=v.pop("d"), k=k, shd=om, **v)
            return solido
        if tipo == "persona":
            n = d["clip"]; quale = self._quale(d); P = self._num(d, ("x", "y", "z", "h") + orient); sx, sy = d.get("ombra", (30, 34))
            def persona(f, amb):
                v = {q: fn(amb) for q, fn in P.items()}; k = T.clip(n, quale(amb)); x, y, z, h = v.pop("x"), v.pop("y"), v.pop("z"), v.pop("h")
                if k + "_sh" in T.B.L: f.put(k + "_sh", x + sx, y + sy, z, h=h * 200 / 160, off=30, **v)
                f.put(k, x, y, z, h=h, **v)
            return persona
        if tipo == "video":
            n = d["clip"]; quale = self._quale(d); P = self._num(d, ("x", "y", "z", "h", "rx", "ry", "rz", "sc", "a"), dict(NUMERI, h=2080))
            return lambda f, amb: f.put(T.clip(n, quale(amb)), **{k: v(amb) for k, v in P.items()})
        if tipo == "telefono":
            n = d["trama"]; P = self._num(d, ("x", "y", "z", "h") + orient); vd = d.get("video"); win = d.get("finestra", "all")
            quale = self._quale(vd) if vd else None
            def telefono(f, amb):
                v = {q: fn(amb) for q, fn in P.items()}; x, y, z, ih, sc = v.pop("x"), v.pop("y"), v.pop("z"), v.pop("h"), v.pop("sc")
                if sc < .03: return
                w = ih / 2; f.put("dev_sh", x + 36, y + 44, z, h=ih * 1.105, off=130, sc=sc, **v)
                for i in range(10): f.put("dev_s", x, y, z, w=w, h=ih, off=60 * (1 - i / 10), sc=sc, **v)
                if vd:
                    kv = T.clip(vd["clip"], quale(amb)); L = T.B.L
                    R = rot(v.get("rx", 0), v.get("ry", 0), v.get("rz", 0)); vw = w * .945; vh, cy = (ih * .958, 0) if win == "all" else (ih * .60, -ih * .18)
                    c = np.array([[-vw / 2, cy - vh / 2, 1], [vw / 2, cy - vh / 2, 1], [vw / 2, cy + vh / 2, 1], [-vw / 2, cy + vh / 2, 1]]) * sc @ R.T + np.array([x, y, z])
                    fh = min(1280, vh / vw * 720); y0 = (1280 - fh) / 2; kk = f"{kv}c{int(fh)}"
                    if kk not in L: L[kk] = [np.ascontiguousarray(a[int(y0 * a.shape[0] / 1280):int((y0 + fh) * a.shape[0] / 1280)]) for a in L[kv]]
                    f.quad(kk, c)
                f.put(n, x, y, z, w=w, sc=sc, **v)
            return telefono
        raise ErroreCopione(f"strato non previsto: {tipo}")

    def _compila_inquadratura(self, d, n):
        cam = d.get("camera", [0, 0, 0])
        if d["fondo"] not in self.COL: raise ErroreCopione(f"colore non previsto: {d['fondo']}")
        return {"fondo": self.COL[d["fondo"]], "camera": tuple(float(x) for x in cam), "piena": bool(d.get("piena", False)),
                "entrata": int(d.get("entrata", n % 4)), "verso": int(d.get("verso", 1 if n % 2 else -1)),
                "strati": [self._compila_strato(s) for s in d.get("strati", [])]}

    # --- camera: ogni taglio entra in un modo diverso (di lato, da lontano, dall'alto con rotazione, spinta), poi pulsa sul battito
    def cam(self, t):
        s = self.SC(t); a, b = self.ST[s], self.EN[s]; u = seg(t, a, b); I = self.INQ[s]; y0, y1, p = I["camera"]; full = I["piena"]
        e = (1 - seg(t, a, a + .16)) ** 3; g = I["verso"]; beat = self.beat(t)
        d = (1700 if full else 1960 - 230 * out(u)) - 70 * beat - 60 * u; yw = y0 + (y1 - y0) * (.55 * out(u) + .45 * u); ro = .05 * g * (1 - 2 * u); pi = p * (1 - u)
        if full: yw = ro = pi = 0
        m = I["entrata"]
        if s > 0:
            if m == 0: yw += .9 * e * g
            elif m == 1: d += (0 if full else 1300) * e
            elif m == 2: pi += .8 * e; ro += .3 * e
            else: d -= 700 * e; ro -= .35 * e * g
        if full: d = max(900, d); yw *= .4; pi *= .3
        tx = 9 * math.sin(t * 31) * beat; R = rot(pi, yw, ro + (0 if full else .01 * math.sin(t * 4)))
        return np.array([tx, 0, 0]) - R @ np.array([0, 0, d]), R

    def draw(self, t, C):
        s = self.SC(t); I = self.INQ[s]; f = Fr(self.B, C, I["fondo"]); a = self.ST[s]
        amb = dict(self.fun, t=t, q=t - a, u=seg(t, a, self.EN[s]), a=a, b=self.EN[s], pi=math.pi)
        for strato in I["strati"]: strato(f, amb)
        return f.im

    # --- sottotitoli: una parola alla volta, massimo tre per gruppo; quella detta sta sull'etichetta
    def _gruppi(self):
        PZ, HID = self.PZ, self.HID; CS = []
        for i, p in enumerate(PZ):
            c = []; n = 0
            for j, (w, _, _) in enumerate(p):
                if j in HID.get(i, []): continue
                if c and (n + len(w) > 13 or len(c) == 3): CS.append((i, c)); c = []; n = 0
                c.append(j); n += len(w)
            if c: CS.append((i, c))
        self.CS = [(PZ[i][c[0]][1], i, c) for i, c in CS]

    def caps(self, im, t):
        B = self.B; PZ, HID, CW, CS = self.PZ, self.HID, self.CW, self.CS
        f = Fr.__new__(Fr); f.B = B; f.p = np.zeros(3); f.R = np.eye(3); f.im = im; D0 = 1700
        if self.marchio and self.SC(t) not in self.senza_marchio: f.put(self.marchio, -300, -740, D0, w=330)
        for k, (t0, i, c) in enumerate(CS):
            t1 = min([CS[k + 1][0] if k + 1 < len(CS) else 99, PZ[i][c[-1]][2] + .12] + [PZ[i][j][1] for j in HID.get(i, []) if j > c[-1]])
            if not (t0 - .06 <= t < t1): continue
            gp = 26; tot = sum(CW[f"{i}_{j}"] for j in c) + gp * (len(c) - 1); rows = [c] if tot <= 1000 or len(c) == 1 else [c[:-1], c[-1:]]
            for r, row in enumerate(rows):
                w_ = [CW[f"{i}_{j}"] for j in row]; T = sum(w_) + gp * (len(row) - 1); sc = min(1, 900 / T); x = -T * sc / 2; y = 430 + (r - len(rows) + 1) * 175
                for j, ww in zip(row, w_):
                    a, b = PZ[i][j][1], PZ[i][j][2]; nx = PZ[i][j + 1][1] if j + 1 < len(PZ[i]) else 99
                    if t >= a - .045:
                        on = t < min(nx - .01, b + .2); p = 1 + .42 * (1 - out(seg(t, a - .02, a + .11))); g = 1 if j % 2 else -1
                        f.put(("h" if on else "w") + f"{i}_{j}", x + ww * sc / 2, y - (10 if on else 0), D0, w=(ww + (44 if on else 0)) * sc * p,
                              rz=(.035 * g if on else 0) + .18 * g * (1 - out(seg(t, a - .02, a + .13))))
                    x += (ww + gp) * sc

    # --- il fotogramma finito: sfocatura di movimento su sotto-fotogrammi, lampo e colori separati dopo il taglio, grana
    def frame(self, n, sottotitoli=True):
        B = self.B; FPS = self.FPS; t = n / FPS; s = self.SC(t); dt = .55 / FPS; A, Bc = self.cam(t), self.cam(t + dt); ok = self.SC(t + dt) == s; v = 0
        base = A[0] + A[1] @ np.array([0, 0, 1800.])
        for p in ([0, 0, 0], [450, 0, 0], [0, 700, 0]):
            P = base + np.array(p); qa, qb = A[1].T @ (P - A[0]), Bc[1].T @ (P - Bc[0])
            if ok and qb[2] > 50 and qa[2] > 50: v = max(v, math.hypot(1700 * (qa[0] / qa[2] - qb[0] / qb[2]), 1700 * (qa[1] / qa[2] - qb[1] / qb[2])))
        k = 1 if v < 15 else min(20, 5 + int(v / 14))      # la velocita' si misura sempre come a misura piena: stessi sotto-fotogrammi in anteprima
        if k == 1: im = self.draw(t, A)
        else:
            ac = np.zeros((B.H, B.W, 3), np.float32)
            for j in range(k):
                q = t + dt * j / k; q = q if self.SC(q) == s else t; cv2.accumulate(self.draw(q, self.cam(q)), ac)
            im = np.clip(ac / k, 0, 255).astype(np.uint8)
        e = t - self.ST[s]; sh = int(round(16 * max(0, 1 - e / .13) * B.S)) if s else 0
        if sh: im = np.dstack([np.roll(im[..., 0], -sh, 1), im[..., 1], np.roll(im[..., 2], sh, 1)])
        if s and e < .034: im = cv2.addWeighted(im, .6, np.full_like(im, 255), .4, 0)
        im = np.ascontiguousarray(im)
        if sottotitoli: self.caps(im, t)
        return np.clip(im.astype(np.float32) + B.G[n % 6][..., None] * 1.1, 0, 255).astype(np.uint8)


def carica(percorso, scala=1.0, prepara=True):
    with open(percorso, encoding="utf-8") as f: c = json.load(f)
    return Film(c, scala, prepara)


def _video(film, da, a, uscita, crf, avanzamento=None):
    B = film.B; parziale = uscita + ".parziale.mp4"
    p = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "bgr24", "-s", f"{B.W}x{B.H}", "-r", str(film.FPS), "-i", "-",
                          "-c:v", "libx264", "-crf", str(crf), "-preset", "veryfast", "-pix_fmt", "yuv420p", "-threads", "1", parziale], stdin=subprocess.PIPE)
    for n in range(da, a):
        p.stdin.write(film.frame(n).tobytes())
        if avanzamento and (n - da) % 5 == 4: avanzamento(n - da + 1)
    p.stdin.close(); p.wait()
    if p.returncode != 0: sys.exit(1)
    os.replace(parziale, uscita)


def main(argv=None):
    ap = argparse.ArgumentParser(); sub = ap.add_subparsers(dest="cosa", required=True)
    s = sub.add_parser("prepara"); s.add_argument("copione")
    s = sub.add_parser("immagine"); s.add_argument("copione"); s.add_argument("secondi", type=float); s.add_argument("uscita"); s.add_argument("--scala", type=float, default=1.0)
    s = sub.add_parser("tavola"); s.add_argument("copione"); s.add_argument("uscita"); s.add_argument("secondi", type=float, nargs="+"); s.add_argument("--colonne", type=int, default=9)
    s = sub.add_parser("video"); s.add_argument("copione"); s.add_argument("uscita"); s.add_argument("--scala", type=float, default=1.0)
    s.add_argument("--da", type=int, default=0); s.add_argument("--a", type=int, default=-1); s.add_argument("--processi", type=int, default=1)
    s.add_argument("--audio"); s.add_argument("--crf", type=int, default=16); s.add_argument("--pezzo", action="store_true")
    o = ap.parse_args(argv)
    if o.cosa == "prepara":
        carica(o.copione); print("@pronto"); return
    if o.cosa == "immagine":
        film = carica(o.copione, o.scala); cv2.imwrite(o.uscita, film.frame(int(o.secondi * film.FPS + .5))); return
    if o.cosa == "tavola":
        film = carica(o.copione, 1 / 3); r = [film.frame(int(x * film.FPS + .5)) for x in o.secondi]
        while len(r) % o.colonne: r.append(np.zeros_like(r[0]))
        cv2.imwrite(o.uscita, np.vstack([np.hstack(r[i:i + o.colonne]) for i in range(0, len(r), o.colonne)]), [1, 85]); return
    # video
    if o.pezzo:      # un pezzo, lanciato dal processo principale: le trame sono gia' pronte
        film = carica(o.copione, o.scala, prepara=False)
        _video(film, o.da, o.a, o.uscita, o.crf, lambda n: print(f"@fatti {o.da} {n}", flush=True)); return
    film = carica(o.copione, o.scala); totale = int(round(film.END * film.FPS)); da = o.da; a = totale if o.a < 0 else min(o.a, totale)
    N = max(1, min(o.processi, (a - da) // 30 or 1)); tagli = [da + (a - da) * i // N for i in range(N + 1)]
    pezzi = [f"{o.uscita}.pezzo{i}.mp4" for i in range(N)]; io_ = os.path.abspath(__file__)
    figli = [subprocess.Popen([sys.executable, "-I", io_, "video", o.copione, pezzi[i], "--scala", str(o.scala), "--da", str(tagli[i]), "--a", str(tagli[i + 1]),
                               "--crf", str(o.crf), "--pezzo"], stdout=subprocess.PIPE, text=True) for i in range(N)]
    import selectors
    sel = selectors.DefaultSelector(); fatti = {}
    for i, p in enumerate(figli): sel.register(p.stdout, selectors.EVENT_READ, i)
    aperti = N
    while aperti:
        for chiave, _ in sel.select():
            riga = chiave.fileobj.readline()
            if not riga: sel.unregister(chiave.fileobj); aperti -= 1; continue
            if riga.startswith("@fatti"):
                fatti[chiave.data] = int(riga.split()[2]); print("@avanzamento " + json.dumps({"fatti": sum(fatti.values()), "totale": a - da}), flush=True)
    if any(p.wait() != 0 for p in figli):
        for f in pezzi:
            if os.path.exists(f): os.remove(f)
        sys.exit(1)
    elenco = o.uscita + ".elenco.txt"
    with open(elenco, "w") as f: f.write("".join(f"file '{os.path.abspath(x)}'\n" for x in pezzi))
    cmd = ["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", elenco]
    if o.audio: cmd += ["-ss", str(da / film.FPS), "-i", o.audio]
    cmd += ["-c:v", "copy"] if not o.audio else ["-c:v", "copy", "-c:a", "aac", "-b:a", "192k"]
    cmd += ["-movflags", "+faststart", "-t", str((a - da) / film.FPS), o.uscita + ".parziale.mp4"]
    r = subprocess.run(cmd)
    for f in pezzi + [elenco]:
        if os.path.exists(f): os.remove(f)
    if r.returncode != 0: sys.exit(1)
    os.replace(o.uscita + ".parziale.mp4", o.uscita); print("@finito", flush=True)


if __name__ == "__main__":
    main()
