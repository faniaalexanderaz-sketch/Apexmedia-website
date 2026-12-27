"""Motore dei fotogrammi: piani nello spazio con prospettiva vera, disegnati con OpenCV.
Viene dal motore del reel «Piena o vuota» (kit di Alex): stesse formule, reso indipendente dalla misura
del fotogramma (l'anteprima usa la stessa strada a meta' risoluzione)."""
import math, os
import cv2
import numpy as np

cv2.setNumThreads(1)
PI = math.pi


def rot(rx, ry, rz):
    cx, sx, cy, sy, cz, sz = math.cos(rx), math.sin(rx), math.cos(ry), math.sin(ry), math.cos(rz), math.sin(rz)
    return np.array([[cy, 0, sy], [0, 1, 0], [-sy, 0, cy]]) @ np.array([[1, 0, 0], [0, cx, -sx], [0, sx, cx]]) @ np.array([[cz, -sz, 0], [sz, cz, 0], [0, 0, 1]])


class Banco:
    """Misure del fotogramma, trame caricate e fondi pronti. Le misure del mondo sono sempre quelle di 1080x1920:
    a meta' risoluzione cambia solo la proiezione."""

    def __init__(self, larghezza=1080, altezza=1920, fps=30, cartella_trame="trame"):
        self.W, self.H, self.FPS = int(larghezza), int(altezza), fps
        self.S = self.W / 1080.0          # scala rispetto alla misura piena
        self.F = 1700.0 * self.S          # focale
        self.cartella = cartella_trame
        self.L = {}                       # nome -> piramide di trame (BGRA premoltiplicato)
        self._fondi = {}
        W, H = self.W, self.H
        rng = np.random.default_rng(3)
        self.PN = (cv2.resize(rng.normal(0, 1, (480, 270)).astype(np.float32), (W, H)) * 1.5 + rng.normal(0, 1.2, (H, W)).astype(np.float32))[..., None]
        yg, xg = np.mgrid[0:H, 0:W]
        self.RL = np.exp(-(((xg - W / 2) / (W * .75)) ** 2 + ((yg - H * .42) / (H * .42)) ** 2)).astype(np.float32)[..., None]
        # la grana: sei tavole a rotazione, uguali a ogni avvio
        self.G = [cv2.resize(rng.normal(0, 2.2, (H // 2, W // 2)).astype(np.float32), (W, H)) + rng.normal(0, 1.5, (H, W)).astype(np.float32) for _ in range(6)]

    def fondo(self, colore):
        """Fondo pieno con una luce morbida al centro e un filo di carta. `colore` in RGB."""
        k = tuple(colore)
        if k not in self._fondi:
            self._fondi[k] = np.clip(np.array(k[::-1], np.float32) * (.80 + .24 * self.RL) + 18 * self.RL + self.PN * .8, 0, 255).astype(np.uint8)
        return self._fondi[k]

    def metti(self, nome, immagine):
        """Registra una trama gia' in memoria (BGRA premoltiplicato) con la sua piramide."""
        m = [immagine]
        while min(m[-1].shape[:2]) > 60 and len(m) < 6:
            m.append(cv2.resize(m[-1], None, fx=.5, fy=.5, interpolation=cv2.INTER_AREA))
        self.L[nome] = m
        return m

    def tex(self, n):
        if n not in self.L:
            self.metti(n, np.load(os.path.join(self.cartella, n + ".npy")))
        return self.L[n]


class Fr:
    """Un fotogramma in costruzione: camera (posizione, rotazione) e immagine."""

    def __init__(s, banco, camera, colore_fondo):
        s.B = banco
        s.p, s.R = camera
        s.im = banco.fondo(colore_fondo).copy()

    def pt(s, P):
        B = s.B
        q = s.R.T @ (np.asarray(P, float) - s.p)
        return (B.F * q[0] / q[2] + B.W / 2, B.F * q[1] / q[2] + B.H / 2) if q[2] > 50 else None

    def quad(s, n, c, a=1.):
        if a <= .004: return
        B = s.B; W, H = B.W, B.H
        pr = [s.pt(q) for q in c]
        if any(q is None for q in pr): return
        m = B.tex(n); ih, iw = m[0].shape[:2]; pr = np.array(pr, np.float32)
        if abs(pr).max() > 25000 * B.S: return
        x0, y0 = np.floor(pr.min(0)).astype(int); x1, y1 = np.ceil(pr.max(0)).astype(int) + 1
        x0, y0, x1, y1 = max(x0, 0), max(y0, 0), min(x1, W), min(y1, H)
        if x1 <= x0 or y1 <= y0: return
        k = max(np.linalg.norm(pr[1] - pr[0]) / iw, np.linalg.norm(pr[3] - pr[0]) / ih, 1e-4); i = 0
        while i + 1 < len(m) and k < .6: i += 1; k *= 2
        t = m[i]; th, tw = t.shape[:2]
        M = cv2.getPerspectiveTransform(np.float32([[0, 0], [tw, 0], [tw, th], [0, th]]), pr - np.float32([x0, y0]))
        if not np.isfinite(M).all(): return
        o = cv2.warpPerspective(t, M, (int(x1 - x0), int(y1 - y0)), flags=cv2.INTER_LINEAR)
        if a < 1: o = cv2.convertScaleAbs(o, alpha=a)
        d = s.im[y0:y1, x0:x1]; ia = cv2.merge([255 - o[..., 3]] * 3)
        cv2.add(cv2.multiply(d, ia, scale=1 / 255), o[..., :3], dst=d)

    def put(s, n, x, y, z, w=None, h=None, rz=0, ry=0, rx=0, a=1., ax='c', off=0, sc=1):
        ih, iw = s.B.tex(n)[0].shape[:2]
        if w is None: w = h * iw / ih
        if h is None: h = w * ih / iw
        w *= sc; h *= sc
        if w < 3 or h < 3: return
        if ax == 'b': y -= h / 2
        R = rot(rx, ry, rz)
        s.quad(n, np.array([[-w / 2, -h / 2, off], [w / 2, -h / 2, off], [w / 2, h / 2, off], [-w / 2, h / 2, off]]) @ R.T + np.array([x, y, z]), a)

    def ext(s, n, x, y, z, w, d=60, k=9, shd=True, **o):
        """Solido con spessore: la faccia, il fianco a fette e l'ombra dietro."""
        if o.get('sc', 1) <= .02: return
        ih, iw = s.B.tex(n)[0].shape[:2]; h = w * ih / iw
        if shd:
            S = s.B.tex(n + '_sh')[0].shape
            s.put(n + '_sh', x + 20, y + 30, z, w=h * S[1] * 4 / ih, off=d + 30, **o)
        for i in range(k): s.put(n + '_s', x, y, z, w=w, h=h, off=d * (1 - i / k), **o)
        s.put(n, x, y, z, w=w, **o)
