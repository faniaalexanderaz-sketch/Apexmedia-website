"use client";

import { useRef } from "react";
import { TESTI } from "@data/testi";
import { useOra } from "@/lib/modo";
import { prossimeSerate, type Serata } from "@/lib/serate";
import { dataParti, hhmm, minuti } from "@/lib/tempo";
import { D } from "./Doppio";
import { useStato } from "./Stato";

const T = TESTI.serate;

export function postiRimasti(s: Serata, inLista: Record<string, number>) {
  return Math.max(0, s.capienza - s.presi - (inLista[s.chiave] ?? 0));
}

function Card({ s, prima }: { s: Serata; prima: boolean }) {
  const { apriLista, inLista } = useStato();
  const restano = postiRimasti(s, inLista);
  const pieno = restano === 0;
  const p = dataParti(s.data);
  const quota = 1 - restano / s.capienza;
  const titoloId = `serata-${s.chiave}`;
  const frasePosti = pieno
    ? "Lista piena. Alla porta si entra a 15 € finché c'è spazio."
    : restano <= 15
      ? `Ultimi ${restano} posti in lista`
      : `Restano ${restano} posti in lista su ${s.capienza}`;

  return (
    <li className={`serata${s.stasera || prima ? " stasera" : ""}`} aria-labelledby={titoloId}>
      <div className="serata-data" aria-hidden="true">
        <span className="serata-gg">{p.giorno}</span>
        <span className="serata-num">{p.numero}</span>
        <span className="serata-mese">{p.mese}</span>
      </div>
      <div className="serata-corpo">
        {(s.stasera || prima) && <p className="serata-tag">{s.stasera ? "Stasera" : "La prossima"}</p>}
        <h3 className="serata-nome titolo" id={titoloId}>
          <span className="sr-only">{p.giorno} {p.numero} {p.mese}: </span>
          {s.nome}
        </h3>
        <p className="serata-dj">{s.dj}</p>
        <p className="serata-genere">{s.genere}</p>
        <p className="serata-frase">{s.frase}</p>
        <dl className="serata-fatti">
          <div>
            <dt>Orario</dt>
            <dd>{hhmm(minuti(s.inizio))} – {hhmm(minuti(s.fine))}</dd>
          </div>
          <div>
            <dt>In lista</dt>
            <dd>{s.prezzo} € con un drink</dd>
          </div>
        </dl>
        <div className="posti">
          <div className="posti-barra" aria-hidden="true">
            <span style={{ transform: `scaleX(${quota.toFixed(3)})` }} />
          </div>
          <p className={`posti-testo${restano <= 15 ? " pochi" : ""}`} aria-live="polite">{frasePosti}</p>
        </div>
        <button
          type="button"
          className={`btn ${s.stasera || prima ? "btn-primario" : "btn-secondario"} serata-btn`}
          onClick={() => apriLista(s.chiave)}
          disabled={pieno}
          aria-describedby={titoloId}
        >
          {pieno ? "Lista piena" : "Mettiti in lista"}
        </button>
      </div>
    </li>
  );
}

export function Serate({ iniziali }: { iniziali: Serata[] }) {
  const o = useOra();
  const serate = o ? prossimeSerate(6, o) : iniziali;
  const binario = useRef<HTMLOListElement>(null);

  const scorri = (verso: 1 | -1) => {
    const el = binario.current;
    if (!el) return;
    const passo = (el.querySelector("li")?.getBoundingClientRect().width ?? 300) + 16;
    el.scrollBy({ left: passo * verso, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  };

  return (
    <section className="serate sezione" id="serate" aria-labelledby="serate-titolo">
      <div className="serate-testa">
        <p className="occhiello"><D v={T.occhiello} /></p>
        <h2 id="serate-titolo" className="titolo titolo-sezione" data-righe>
          <D v={T.titolo} />
        </h2>
        <p className="serate-intro"><D v={T.testo} /></p>
        <div className="serate-frecce">
          <button type="button" className="freccia" onClick={() => scorri(-1)} aria-label="Serate precedenti">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>
          </button>
          <button type="button" className="freccia" onClick={() => scorri(1)} aria-label="Serate successive">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg>
          </button>
        </div>
      </div>
      <div className="serate-binario-wrap">
        <svg className="serate-filo" viewBox="0 0 1000 20" preserveAspectRatio="none" aria-hidden="true">
          <path data-luce pathLength={1} d="M0 10 H1000" />
        </svg>
        <ol className="serate-binario" ref={binario} tabIndex={0} aria-label="Prossime sei serate, scorri in orizzontale">
          {serate.map((s, i) => (
            <Card key={s.chiave} s={s} prima={i === 0} />
          ))}
        </ol>
      </div>
    </section>
  );
}
