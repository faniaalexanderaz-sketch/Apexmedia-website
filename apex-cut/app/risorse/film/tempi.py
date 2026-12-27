"""I tempi delle parole dalla voce, senza trascrizione: il testo lo conosco gia'.
Trovo le pause nella registrazione, assegno le frasi ai pezzi di parlato, stringo le pause quasi a zero e accelero del 10%
(come retime.py del kit di Alex). Dentro ogni frase le parole si dividono il tempo secondo la loro lunghezza.
"""
import re, subprocess
import numpy as np
from scipy.io import wavfile

SR = 48000
VOCALI = "aeiouàèéìòùAEIOU"


def frasi_da_testo(righe):
    """Da righe di testo a frasi di parole. *parola* = parola grande in scena. Restituisce (frasi, grandi)."""
    frasi, grandi = [], set()
    for riga in righe:
        ps = []
        for grezza in riga.split():
            g = grezza.startswith("*") or grezza.endswith("*") or "*" in grezza
            w = grezza.replace("*", "").strip()
            if not re.search(r"\w", w): continue
            if g: grandi.add((len(frasi), len(ps)))
            ps.append(w)
        if ps: frasi.append(ps)
    return frasi, grandi


def peso(w):
    l = re.sub(r"\W", "", w); return max(1.0, sum(c in VOCALI for c in l) * 1.6 + len(l) * .5) + (1.2 if re.search(r"[.?!,;:]$", w) else 0)


def _parlato(v):
    """Pezzi di parlato [(inizio, fine)] in secondi."""
    n = int(.02 * SR); m = len(v) // n
    if m < 5: return []
    e = np.sqrt((v[:m * n].reshape(m, n) ** 2).mean(1)); alto = np.percentile(e, 95)
    if alto < 1e-4: return []
    on = e > alto * .07; pezzi = []; i = 0
    while i < m:
        if on[i]:
            j = i
            while j < m and on[j]: j += 1
            pezzi.append([i * .02, j * .02]); i = j
        else: i += 1
    uniti = []
    for a, b in pezzi:
        if uniti and a - uniti[-1][1] < .12: uniti[-1][1] = b
        else: uniti.append([a, b])
    return [(a, b) for a, b in uniti if b - a >= .06]


def _dividi(pezzi, frasi):
    """Assegna a ogni frase il suo tratto di voce."""
    P = len(frasi); pesi = [sum(peso(w) for w in f) for f in frasi]
    if len(pezzi) >= P and P > 1:
        # scelgo i confini tra le frasi tutti insieme: pause lunghe ai confini, e ogni frase lunga quanto me l'aspetto dal testo
        n = len(pezzi); dur = [b - a for a, b in pezzi]; tot = sum(dur); att = [x / sum(pesi) * tot for x in pesi]; cum = np.cumsum([0] + dur)
        pausa = [0] + [pezzi[i][0] - pezzi[i - 1][1] for i in range(1, n)]; NO = -1e9
        best = [[NO] * (n + 1) for _ in range(P + 1)]; da = [[0] * (n + 1) for _ in range(P + 1)]; best[0][0] = 0
        for k in range(1, P + 1):
            for j in range(k, n - (P - k) + 1):
                for i in range(k - 1, j):
                    if best[k - 1][i] <= NO: continue
                    v = best[k - 1][i] - 1.4 * abs(cum[j] - cum[i] - att[k - 1]) + (min(pausa[i], .6) if i else 0)
                    if v > best[k][j]: best[k][j] = v; da[k][j] = i
        tagli = [n]
        for k in range(P, 0, -1): tagli.append(da[k][tagli[-1]])
        tagli = tagli[::-1]
        return [(pezzi[a][0], pezzi[b - 1][1]) for a, b in zip(tagli[:-1], tagli[1:])]
    a, b = (pezzi[0][0], pezzi[-1][1]) if pezzi else (0, 0); c = np.cumsum([0] + pesi) / sum(pesi)
    return [(a + (b - a) * c[i], a + (b - a) * c[i + 1]) for i in range(P)]


def senza_voce(frasi, ritmo=.34):
    """Senza registrazione: tempi stimati, solo per provare il montaggio."""
    R = []; T = .04
    for f in frasi:
        r = []
        for w in f: d = ritmo * peso(w) / 3.2; r.append([w, round(T, 3), round(T + d, 3)]); T += d
        R.append(r); T += .1
    return R, T


def dalla_voce(file, frasi, uscita, velocita=1.10):
    """Scrive la voce stretta e accelerata in `uscita`. Restituisce (parole con i tempi, durata)."""
    r = subprocess.run(["ffmpeg", "-v", "error", "-i", file, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True)
    if r.returncode != 0 or len(r.stdout) < SR: raise SystemExit("non riesco a leggere la voce")
    v = np.frombuffer(r.stdout, np.float32); pezzi = _parlato(v)
    if not pezzi: raise SystemExit("nella registrazione non sento parlare")
    tratti = _dividi(pezzi, frasi); o = [np.zeros(int(.04 * SR), np.float32)]; T = .04; R = []; k = velocita
    for i, (f, (a, b)) in enumerate(zip(frasi, tratti)):
        nx = tratti[i + 1][0] if i + 1 < len(tratti) else len(v) / SR
        a0 = max(0, a - .04); b0 = max(a0 + .1, min(b + .05, nx - .03) if i + 1 < len(tratti) else min(len(v) / SR, b + .08))
        x = v[int(a0 * SR):int(b0 * SR)].copy(); n = min(int(.012 * SR), len(x) // 2); x[:n] *= np.linspace(0, 1, n); x[-n:] *= np.linspace(1, 0, n)
        pesi = np.array([peso(w) for w in f]); c = np.cumsum(np.concatenate([[0], pesi])) / pesi.sum()
        R.append([[w, round((T + (a - a0) + (b - a) * c[j]) / k, 3), round((T + (a - a0) + (b - a) * c[j + 1]) / k, 3)] for j, w in enumerate(f)])
        o.append(x); T += len(x) / SR
        g = .09 if re.search(r"[?!]$", f[-1]) else .03; o.append(np.zeros(int(g * SR), np.float32)); T += int(g * SR) / SR
    grezza = uscita + ".grezza.wav"; wavfile.write(grezza, SR, np.concatenate(o))
    r = subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", grezza, "-af", f"atempo={k}", uscita])
    import os; os.remove(grezza)
    if r.returncode != 0: raise SystemExit("non riesco a preparare la voce")
    return R, T / k
