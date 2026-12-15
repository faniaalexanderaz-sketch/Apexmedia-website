"use client";

import { TESTI } from "@data/testi";
import { useOra } from "@/lib/modo";
import { prossimeSerate, type Serata } from "@/lib/serate";
import { dataBreve, hhmm, minuti, romaToUtc, statoLocale } from "@/lib/tempo";
import { serataDiOggi } from "@/lib/serate";
import { useStato } from "./Stato";

const T = TESTI.hero;

export function CtaHero() {
  const { apriLista, apriTavolo } = useStato();
  return (
    <div className="hero-azioni">
      <button type="button" className="btn btn-primario g" onClick={() => apriTavolo("aperitivo")}>
        {T.cta.giorno}
      </button>
      <button type="button" className="btn btn-primario n" onClick={() => apriLista()}>
        {T.cta.notte}
      </button>
      <a className="link-freccia g" href="#menu">{T.secondario.giorno}</a>
      <a className="link-freccia n" href="#serate">{T.secondario.notte}</a>
    </div>
  );
}

/** Sul telefono il badge di stato sta qui, nell'hero, invece che nella testata. */
export function StatoMobile() {
  const o = useOra();
  if (!o) return <p className="stato stato-mobile stato-vuoto" aria-hidden="true">&nbsp;</p>;
  const s = statoLocale(o, serataDiOggi(o));
  return (
    <p className={`stato stato-mobile${s.aperto ? " aperto" : ""}`}>
      <span className="stato-punto" aria-hidden="true" />
      {s.testo}
    </p>
  );
}

const due = (n: number) => String(n).padStart(2, "0");

/** Conto alla rovescia alla prossima serata (o alla chiusura della lista, se è stasera). */
export function ContoAllaRovescia({ iniziali }: { iniziali: Serata[] }) {
  const o = useOra(true);
  const serate = o ? prossimeSerate(2, o) : iniziali;
  const s = serate[0];
  if (!s) return null;

  let etichetta = "Prossima serata";
  let resto: number | null = null;
  if (o) {
    const adesso = romaToUtc(o.data, hhmm(o.minuti)).getTime() + o.secondi * 1000;
    const chiusuraLista = romaToUtc(s.data, s.inizio).getTime();
    const fine = romaToUtc(s.data, "23:59").getTime() + (minuti(s.fine) + 1) * 60000;
    if (s.stasera && adesso >= chiusuraLista && adesso < fine) {
      etichetta = "Si balla adesso";
      resto = null;
    } else if (s.stasera) {
      etichetta = "La lista chiude tra";
      resto = chiusuraLista - adesso;
    } else {
      etichetta = "Mancano";
      resto = chiusuraLista - adesso;
    }
  }

  const tot = resto !== null ? Math.max(0, Math.floor(resto / 1000)) : 0;
  const g = Math.floor(tot / 86400);
  const h = Math.floor((tot % 86400) / 3600);
  const m = Math.floor((tot % 3600) / 60);
  const sec = tot % 60;

  return (
    <div className="conto">
      <p className="conto-serata">
        <span className="conto-chi">{s.stasera ? "Stasera" : dataBreve(s.data)}</span>
        <span>{s.nome} · {s.dj}</span>
      </p>
      <p className="conto-tempo" aria-live="off">
        <span className="conto-etichetta">{etichetta}</span>
        {resto !== null ? (
          <span className="conto-cifre" role="timer" aria-label={`${g} giorni, ${h} ore e ${m} minuti`}>
            {g > 0 && <><b>{g}</b><small>g</small></>}
            <b>{due(h)}</b><small>h</small>
            <b>{due(m)}</b><small>m</small>
            <b>{due(sec)}</b><small>s</small>
          </span>
        ) : (
          <span className="conto-cifre">{o ? "alla porta 15 €" : "—"}</span>
        )}
      </p>
    </div>
  );
}
