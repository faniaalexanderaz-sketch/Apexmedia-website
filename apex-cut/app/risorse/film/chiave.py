"""Scontorna una clip o una foto girata su fondo verde: persona/oggetto con bordo bianco da adesivo e ombra.
Viene da key.py del kit di Alex. Una clip a tutto schermo (un ambiente) si passa con --piena e resta com'e'.

  chiave.py clip.mp4 uscita.npy [--piena] [--soglie 30 110]
Scrive uscita.npy (N,1280,720,4 premoltiplicato) e uscita_sh.npy (l'ombra).
"""
import argparse, subprocess, sys
import cv2
import numpy as np

W, H = 720, 1280


def leggi(file):
    """Fotogrammi BGR a 720x1280 (ritaglio al centro se le proporzioni sono diverse). Anche una foto: un solo fotogramma."""
    vf = f"scale={W}:{H}:force_original_aspect_ratio=increase,crop={W}:{H}"
    r = subprocess.run(["ffmpeg", "-v", "error", "-i", file, "-vf", vf, "-r", "24", "-f", "rawvideo", "-pix_fmt", "bgr24", "-"], capture_output=True)
    if r.returncode != 0 or not r.stdout: raise SystemExit("non riesco a leggere " + file)
    return np.frombuffer(r.stdout, np.uint8).reshape(-1, H, W, 3)


def soglie_da(f):
    """Soglie adatte a questo verde: guardo quanto e' verde il bordo dell'immagine (un verde scuro vuole soglie piu' basse)."""
    g = f.astype(np.float32); d = g[..., 1] - np.maximum(g[..., 0], g[..., 2])
    bordo = np.concatenate([d[:40].ravel(), d[:, :30].ravel(), d[:, -30:].ravel()]); verde = bordo[bordo > 25]
    if len(verde) < 2000: return (30, 110)
    v = float(np.median(verde)); return (max(10., v * .2), max(36., v * .62))


def scontorna(f, lo=30, hi=110):
    g = f.astype(np.float32); m = np.maximum(g[..., 0], g[..., 2]); d = g[..., 1] - m
    al = 1 - np.clip((d - lo) / (hi - lo), 0, 1); al = al * al * (3 - 2 * al); g[..., 1] = np.minimum(g[..., 1], m + 4)   # via il riflesso verde
    b = (al > .55).astype(np.uint8); b = cv2.morphologyEx(b, cv2.MORPH_OPEN, np.ones((5, 5))); k, lab, st, _ = cv2.connectedComponentsWithStats(b)
    keep = np.isin(lab, [j for j in range(1, k) if st[j, 4] > 2500]).astype(np.uint8) * 255                              # via le macchie piccole
    near = cv2.dilate(keep, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (9, 9))); al *= near / 255.
    ol = cv2.GaussianBlur(cv2.dilate(keep, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (17, 17))), (0, 0), 1.6).astype(np.float32); ol = np.clip((ol - 90) * 4, 0, 255) / 255
    A = al + (1 - al) * ol; o = np.zeros((H, W, 4), np.float32)
    o[..., :3] = g * al[..., None] + np.array([246, 248, 250], np.float32) * ((1 - al) * ol)[..., None]; o[..., 3] = 255 * A   # bordo bianco da adesivo
    return np.clip(o, 0, 255).astype(np.uint8)


def ombra(alfa):
    s = cv2.copyMakeBorder(cv2.resize(alfa, (90, 160), interpolation=cv2.INTER_AREA), 20, 20, 15, 15, cv2.BORDER_CONSTANT)
    return cv2.GaussianBlur(s, (0, 0), 3) * .45


def _adesivo(colore, al):
    """Da colore (BGR float) e alfa 0..1 a immagine premoltiplicata con bordo bianco."""
    keep = (al > .5).astype(np.uint8) * 255
    ol = cv2.GaussianBlur(cv2.dilate(keep, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (17, 17))), (0, 0), 1.6).astype(np.float32); ol = np.clip((ol - 90) * 4, 0, 255) / 255
    A = al + (1 - al) * ol; o = np.zeros((H, W, 4), np.float32)
    o[..., :3] = colore * al[..., None] + np.array([246, 248, 250], np.float32) * ((1 - al) * ol)[..., None]; o[..., 3] = 255 * A
    return np.clip(o, 0, 255).astype(np.uint8)


def trasparente(file):
    """Una foto che ha gia' la trasparenza (oggetto ritagliato): niente chiave cromatica, solo bordo e ombra. None se non ce l'ha."""
    a = cv2.imread(file, cv2.IMREAD_UNCHANGED)
    if a is None or a.ndim != 3 or a.shape[2] != 4 or int(a[..., 3].min()) > 250: return None
    k = min(W / a.shape[1], H / a.shape[0]); a = cv2.resize(a, (max(1, int(a.shape[1] * k)), max(1, int(a.shape[0] * k))), interpolation=cv2.INTER_AREA)
    t = np.zeros((H, W, 4), np.uint8); y = (H - a.shape[0]) // 2; x = (W - a.shape[1]) // 2; t[y:y + a.shape[0], x:x + a.shape[1]] = a
    return _adesivo(t[..., :3].astype(np.float32), t[..., 3].astype(np.float32) / 255)


def prepara(ingresso, uscita, piena=False, soglie=None):
    """Scrive uscita (.npy) e la sua ombra. Restituisce (fotogrammi, parte dell'immagine coperta dal soggetto)."""
    if not uscita.endswith(".npy"): raise SystemExit("l'uscita deve finire in .npy")
    gia = None if piena else trasparente(ingresso)
    F = [None] if gia is not None else leggi(ingresso); N = len(F)
    O = np.lib.format.open_memmap(uscita, "w+", np.uint8, (N, H, W, 4)); S = np.lib.format.open_memmap(uscita[:-4] + "_sh.npy", "w+", np.uint8, (N, 200, 120, 4))
    coperto = 0
    for i, f in enumerate(F):
        if gia is not None: O[i] = gia
        elif piena: O[i, ..., :3] = f; O[i, ..., 3] = 255
        else:
            if soglie is None: soglie = soglie_da(f)
            O[i] = scontorna(f, *soglie)
        S[i, ..., 3] = ombra(O[i, ..., 3]); coperto += float((O[i, ..., 3] > 128).mean())
    O.flush(); S.flush()
    return N, coperto / N


def main(argv=None):
    ap = argparse.ArgumentParser(); ap.add_argument("ingresso"); ap.add_argument("uscita"); ap.add_argument("--piena", action="store_true")
    ap.add_argument("--soglie", type=float, nargs=2)
    o = ap.parse_args(argv)
    N, c = prepara(o.ingresso, o.uscita, o.piena, tuple(o.soglie) if o.soglie else None)
    print(f"@fatto {N} {c:.3f}", flush=True)


if __name__ == "__main__":
    main()
