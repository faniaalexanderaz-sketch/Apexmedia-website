"""Dove va il tempo nel motore dello stile (risorse/film/stile.py): un processore solo, funzione per funzione.
Prima alcune operazioni base, per capire quanto vale il computer; poi tutte le scene.
  python -I strumenti/profilo-stile.py risorse/film/stile.py <cartella con clip/ e scene.json> <cartella dei caratteri>
"""
import cProfile, importlib.util, io, json, os, pstats, sys, time
import cv2, numpy as np

sp = importlib.util.spec_from_file_location("stile", sys.argv[1]); st = importlib.util.module_from_spec(sp); sp.loader.exec_module(st)
cv2.setNumThreads(1); base = sys.argv[2]
st.CFG.update(clip=os.path.join(base, "clip"), caratteri=sys.argv[3], lavoro=os.path.join(base, "lavoro-profilo"))
with open(os.path.join(base, "scene.json"), encoding="utf-8") as f: P = json.load(f)


def cronometro(nome, giri, cosa):
    t = time.perf_counter()
    for _ in range(giri): cosa()
    print(f"  {nome:58s} {1000 * (time.perf_counter() - t) / giri:7.1f} ms")


print("operazioni base (una alla volta, un processore):")
pieno = np.random.default_rng(1).random((1920, 1080, 3), np.float32); clip = np.random.default_rng(2).random((1280, 720, 3), np.float32)
otto = (pieno * 255).astype(np.uint8); dst = np.empty_like(pieno); M = np.float32([[1.5, 0, 0], [0, 1.5, 0]])
cronometro("nuova tabella da 25 MB (np.ones)", 30, lambda: np.ones((1920, 1080, 3), np.float32))
cronometro("stessa tabella riusata (fill)", 30, lambda: dst.fill(1))
cronometro("somma e prodotto con tabelle nuove (a*0.5+a)", 20, lambda: pieno * .5 + pieno)
cronometro("somma e prodotto sul posto", 20, lambda: (np.multiply(pieno, .5, out=dst), np.add(dst, pieno, out=dst)))
cronometro("ingrandisci una clip (warpAffine cubico, tabella nuova)", 15, lambda: cv2.warpAffine(clip, M, (1080, 1920), flags=cv2.INTER_CUBIC))
cronometro("ingrandisci una clip (warpAffine cubico, tabella riusata)", 15, lambda: cv2.warpAffine(clip, M, (1080, 1920), dst=dst, flags=cv2.INTER_CUBIC))
cronometro("sposta un fotogramma (warpAffine lineare, 8 bit)", 15, lambda: cv2.warpAffine(otto, M, (1080, 1920)))
cronometro("sfoca tutto il fotogramma (sigma 5)", 8, lambda: cv2.GaussianBlur(pieno, (0, 0), 5))
cronometro("da numeri con la virgola a 8 bit (astype)", 20, lambda: pieno.astype(np.uint8))
cronometro("fotogramma in fila di byte (tobytes)", 20, lambda: otto.tobytes())


def tutto():
    for k, s in enumerate(P["scene"]):
        N = round(s["durata"] * 30); t = time.perf_counter()
        for i in range(N): st.camera(st.disegna(s, P, i / 30, i / N), s, i / 30, s["durata"]).tobytes()
        print(f"  scena {k + 1} {s['modello']:26s} {N} fotogrammi  {1000 * (time.perf_counter() - t) / N:6.0f} ms l'uno")


print("le scene (ritagli da calcolare):"); t0 = time.perf_counter(); tutto(); freddo = time.perf_counter() - t0
print("le scene (ritagli gia' su disco), col profilo:"); pr = cProfile.Profile(); t0 = time.perf_counter(); pr.enable(); tutto(); pr.disable()
print(f"totale: {freddo:.1f} s la prima volta, {time.perf_counter() - t0:.1f} s la seconda (col profilo acceso)")
o = io.StringIO(); pstats.Stats(pr, stream=o).sort_stats("tottime").print_stats(16)
print("\n".join(r[:140] for r in o.getvalue().splitlines() if r.strip())[:6000])
