"""La colonna sonora dal copione: voce, soffio e colpo a ogni taglio, schiocco sulle parole grandi, clic a ogni parola,
musica che si abbassa sotto la voce e si ferma dove serve. Viene da audio.py del kit di Alex.

  suono.py copione.json uscita.wav
Nel copione, sezione "audio": {"voce": file, "voce_inizio": .06, "musica": {"file": .., "da": 6.5}, "colpi": [tempi o formule],
"fermi": [[inizio, fine], ...], "volume": -13.5}
"""
import json, subprocess, sys, os
import numpy as np
from scipy.signal import butter, sosfilt
from scipy.io import wavfile

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import espr  # noqa: E402

SR = 48000


def leggi(f):
    r = subprocess.run(["ffmpeg", "-v", "error", "-i", f, "-ac", "2", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True)
    if r.returncode != 0 or not r.stdout: raise SystemExit("non riesco a leggere " + f)
    return np.frombuffer(r.stdout, np.float32).reshape(-1, 2).copy()


def mescola(c, uscita):
    T = float(c["durata"]); N = int(T * SR); A = c.get("audio") or {}; PZ = c.get("parole", [])
    CUT = [float(i["inizio"]) for i in c["inquadrature"]][1:]
    rng = np.random.default_rng(1); fx = np.zeros((N, 2), np.float32); vo = np.zeros((N, 2), np.float32); mu = np.zeros((N, 2), np.float32)
    def add(b, x, t, g=1):
        i = max(0, int(t * SR)); n = min(len(x), N - i)
        if n > 0: b[i:i + n] += x[:n] * g if x.ndim == 2 else (x[:n] * g)[:, None]
    bp = lambda x, a, b: sosfilt(butter(2, [a, b], "band", fs=SR, output="sos"), x)
    def whoosh(d=.5): n = int(d * SR); x = rng.normal(0, 1, n); t = np.linspace(0, 1, n); return (bp(x, 150, 800) * (1 - t) + bp(x, 800, 5000) * t * .8) * np.sin(np.pi * t ** 1.4) ** 2 * .55
    def slap(p=1): n = int(.16 * SR); t = np.arange(n) / SR; return bp(rng.normal(0, 1, n), 400, 6500) * np.exp(-t * 55) * .45 + np.sin(2 * np.pi * (130 * p * t - 220 * t * t)) * np.exp(-t * 30) * .6
    def thud(f=70): n = int(.35 * SR); t = np.arange(n) / SR; return np.sin(2 * np.pi * f * t * (1 - .5 * t)) * np.exp(-t * 14) * .95 + bp(rng.normal(0, 1, n), 200, 1500) * np.exp(-t * 50) * .4
    def tick(): n = int(.03 * SR); t = np.arange(n) / SR; return np.sin(2 * np.pi * 1900 * t) * np.exp(-t * 180) * .5
    if A.get("voce"): add(vo, leggi(A["voce"]), float(A.get("voce_inizio", .06)))
    for k, cut in enumerate(CUT): add(fx, whoosh(.26 if k % 2 else .34), cut - .17, .5); add(fx, thud(58 if k % 3 else 48), cut, .55)
    for p in PZ:
        for w in p: add(fx, tick(), w[1], .22)
    amb = dict(espr.FUNZIONI, W=lambda i, j: PZ[int(i)][int(j)][1], Wf=lambda i, j: PZ[int(i)][int(j)][2])
    for x in A.get("colpi", []): add(fx, slap(1.1), espr.compila(x, ("W", "Wf"))(amb), .6)
    t = np.arange(N) / SR; g = np.ones(N, np.float32)
    M = A.get("musica")
    if M and M.get("file"):
        m = leggi(M["file"]); i = np.clip(((t + float(M.get("da", 0))) * SR).astype(int), 0, len(m) - 1); mu[:] = m[i]
        r = np.sqrt((mu ** 2).mean()); mu /= r if r > 1e-6 else 1
        for a, b in A.get("fermi", []):       # la musica si ferma sulle parole piu' forti
            g *= 1 - np.clip((t - a + .06) / .06, 0, 1) * np.clip((b - t + .05) / .05, 0, 1)
        g *= np.clip((T - t) / .7, 0, 1)
    parla = abs(vo).max(1) > .02
    if parla.any():
        e = np.sqrt(np.convolve((vo ** 2).mean(1), np.ones(4800) / 4800, "same")); e /= max(1e-6, np.percentile(e, 90)); duck = 1 - .42 * np.clip(e * 2, 0, 1)
        vo /= np.sqrt((vo[parla] ** 2).mean())
    else: duck = 1
    grezzo = uscita + ".grezzo.wav"
    wavfile.write(grezzo, SR, np.clip(vo * .13 + fx * .27 + mu * (.072 * g * duck)[:, None], -1, 1).astype(np.float32))
    v = float(A.get("volume", -13.5))
    r = subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", grezzo, "-af", f"loudnorm=I={v}:TP=-1.5:LRA=9", "-ar", str(SR), uscita]); os.remove(grezzo)
    if r.returncode != 0: raise SystemExit(1)


if __name__ == "__main__":
    with open(sys.argv[1], encoding="utf-8") as f: mescola(json.load(f), sys.argv[2])
    print("@finito", flush=True)
