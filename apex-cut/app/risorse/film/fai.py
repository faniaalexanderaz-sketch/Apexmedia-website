"""Dalla ricetta al reel finito, in un colpo: scontorna le clip, mette a tempo la voce, scrive il copione, fa l'audio e gira il video.

  fai.py ricetta.json cartella_di_lavoro uscita.mp4 [--scala 0.5] [--processi N]
Stampa righe @passo {json} mentre lavora e @finito {json} alla fine. Gli errori per la persona escono come @errore testo.
"""
import argparse, hashlib, json, os, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import chiave, gira, regista, suono, tempi  # noqa: E402


def dire(passo, parte, testo): print("@passo " + json.dumps(dict(passo=passo, parte=round(parte, 3), testo=testo), ensure_ascii=False), flush=True)


def main(argv=None):
    ap = argparse.ArgumentParser(); ap.add_argument("ricetta"); ap.add_argument("lavoro"); ap.add_argument("uscita")
    ap.add_argument("--scala", type=float, default=1.0); ap.add_argument("--processi", type=int, default=max(1, min(8, (os.cpu_count() or 2) - 1)))
    o = ap.parse_args(argv)
    with open(o.ricetta, encoding="utf-8") as f: R = json.load(f)
    L = o.lavoro; os.makedirs(os.path.join(L, "clip"), exist_ok=True); avvisi = []
    frasi, grandi = tempi.frasi_da_testo(R["testo"])
    if not frasi: raise SystemExit("@errore Manca il testo della voce.")
    if not grandi:   # nessuna parola segnata: metto grande l'ultima parola lunga di una frase si' e una no
        for i, f in enumerate(frasi):
            if i % 2 == 0 and len(f[-1]) >= 4: grandi.add((i, len(f) - 1))
    # 1. clip: scontorno dal verde (una volta sola per file)
    persone, ambienti = [], []; clip = R.get("clip", [])
    for k, c in enumerate(clip):
        dire("clip", k / max(1, len(clip)), f"Preparo le clip ({k + 1} di {len(clip)})")
        st = os.stat(c["file"]); piena = c["tipo"] == "ambiente"
        h = hashlib.sha256(f"{c['file']}|{st.st_size}|{int(st.st_mtime)}|{piena}|2".encode()).hexdigest()[:16]; dati = os.path.join(L, "clip", h + ".npy"); info = dati + ".json"
        if os.path.exists(info) and os.path.exists(dati): N, coperto = json.load(open(info))
        else:
            N, coperto = chiave.prepara(c["file"], dati, piena); json.dump([N, coperto], open(info, "w"))
        if not piena and (coperto < .04 or coperto > .93):
            avvisi.append(f"«{os.path.basename(c['file'])}»: il fondo non sembra verde, lo scontorno può essere sbagliato.")
        (ambienti if piena else persone).append(dict(nome=f"c{k}", dati=dati, ombra=dati[:-4] + "_sh.npy", fotogrammi=N))
    # 2. voce e tempi delle parole
    dire("voce", 0, "Metto a tempo la voce")
    if R.get("voce"):
        voce = os.path.join(L, "voce.wav"); parole, _ = tempi.dalla_voce(R["voce"], frasi, voce, float(R.get("velocita", 1.10)))
    else:
        voce = None; parole, _ = tempi.senza_voce(frasi); avvisi.append("Nessuna voce: i tempi sono stimati e il reel esce senza parlato.")
    # 3. copione
    dire("regia", 0, "Scrivo la regia")
    C = regista.scrivi(parole, grandi, persone, ambienti, os.path.join(L, "trame"), R["caratteri"], voce=voce, musica=R.get("musica"),
                       logo=R.get("logo"), marchio=R.get("marchio", ""), chiusura=R.get("chiusura", ""))
    copione = os.path.join(L, "copione.json"); json.dump(C, open(copione, "w", encoding="utf-8"), ensure_ascii=False)
    # 4. audio
    dire("audio", 0, "Monto voce, musica ed effetti")
    mix = os.path.join(L, "mix.wav"); suono.mescola(C, mix)
    # 5. video
    dire("video", 0, "Giro il video")
    gira.main(["video", copione, o.uscita, "--scala", str(o.scala), "--processi", str(o.processi), "--audio", mix])
    print("@fatto " + json.dumps(dict(durata=C["durata"], inquadrature=len(C["inquadrature"]), avvisi=avvisi), ensure_ascii=False), flush=True)


if __name__ == "__main__":
    try: main()
    except SystemExit as e:
        if isinstance(e.code, str): print(e.code if e.code.startswith("@errore") else "@errore " + e.code, flush=True); sys.exit(1)
        raise
