"use client";

import Image from "next/image";
import { LOCALE } from "@data/locale";
import { Freccia, Lettere } from "./Lettere";
import { useDisponibilita, useStato } from "./Stato";

// Le quattro righe del titolo. "deriva" = quanto scivola di lato scorrendo (in % della riga).
const RIGHE = [
  { t: "Entra", deriva: -6, classe: "r1" },
  { t: "spettinato.", deriva: 8, classe: "r2" },
  { t: "Esci come", deriva: -10, classe: "r3" },
  { t: "si deve.", deriva: 12, classe: "r4" },
].map((r, i, tutte) => ({ ...r, da: tutte.slice(0, i).reduce((n, x) => n + x.t.length, 0) }));

export function Apertura() {
  const { apri } = useStato();
  const { prossimo } = useDisponibilita();

  return (
    <section className="apertura" id="inizio" aria-labelledby="titolo-pagina">
      <div className="apertura-sopra mono">
        <span>Barberia su appuntamento</span>
        <span>{LOCALE.via} — {LOCALE.citta}</span>
        <span className="tab">Dal martedì al sabato</span>
      </div>

      <h1 id="titolo-pagina" className="apertura-titolo">
        {RIGHE.map((r) => {
          const da = r.da;
          return (
            <span key={r.t} className={`apertura-riga ${r.classe}`} data-deriva={r.deriva}>
              <span className="apertura-riga-dentro">
                <Lettere testo={r.t} da={da} />
              </span>
            </span>
          );
        })}
      </h1>

      <figure className="apertura-foto" data-foto-apertura="">
        <Image
          src="/img/hero.webp"
          alt="Un barbiere rifinisce la nuca di un cliente con la macchinetta, in bianco e nero"
          fill
          priority
          sizes="(max-width: 760px) 70vw, 30vw"
          quality={70}
        />
        <figcaption className="mono">Fig. 01 — Rifinitura della nuca</figcaption>
      </figure>

      <div className="apertura-sotto">
        <dl className="apertura-cifre mono">
          <div>
            <dt>Taglio</dt>
            <dd className="tab">20 € · 30 min</dd>
          </div>
          <div>
            <dt>Taglio + barba</dt>
            <dd className="tab">30 € · 50 min</dd>
          </div>
          <div>
            <dt>Primo posto libero</dt>
            <dd className="tab">{prossimo ? prossimo.testo : "—"}</dd>
          </div>
        </dl>
        <button type="button" className="tasto tasto-rosso tasto-grande" onClick={() => apri()}>
          Prenota in 30 secondi <Freccia />
        </button>
      </div>
    </section>
  );
}

/** Nastro di parole: si muove solo quando scorri la pagina, nei due sensi. */
export function Nastro() {
  const parole = ["Taglio", "Barba", "Sfumatura", "Rasoio", "Panno caldo", "Forbice"];
  const giro = [...parole, ...parole, ...parole];
  return (
    <div className="nastro" aria-hidden="true">
      <div className="nastro-pista" data-nastro="-1">
        {giro.map((p, i) => (
          <span key={i} className={i % 2 ? "vuota" : undefined}>
            {p}
            <i className="nastro-segno" />
          </span>
        ))}
      </div>
      <div className="nastro-pista nastro-sotto" data-nastro="1">
        {giro.map((p, i) => (
          <span key={i} className={i % 2 ? undefined : "vuota"}>
            {p}
            <i className="nastro-segno" />
          </span>
        ))}
      </div>
    </div>
  );
}
