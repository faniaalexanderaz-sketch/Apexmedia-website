"use client";

import { useState } from "react";
import { nomeCompleto, persona } from "@data/equipe";
import { quandoBreve } from "@/lib/tempo";
import { useStato } from "./Stato";
import { Calendario, Freccia, Telefono, Foglio } from "./Icone";
import { STUDIO } from "@data/studio";

/** Testo che cambia con un rullo morbido: il nuovo sale, il vecchio esce. */
export function Rullo({ testo }: { testo: string }) {
  const [s, setS] = useState<{ cur: string; prev: string | null; k: number }>({ cur: testo, prev: null, k: 0 });
  if (s.cur !== testo) setS({ cur: testo, prev: s.cur, k: s.k + 1 });
  return (
    <span className="rullo" aria-live="polite">
      {s.prev !== null && (
        <span key={s.k - 1} data-esce="" aria-hidden onAnimationEnd={() => setS((x) => ({ ...x, prev: null }))}>
          {s.prev}
        </span>
      )}
      <span key={s.k}>{s.cur}</span>
    </span>
  );
}

export function useProssimoTesto() {
  const { prossimo, ora } = useStato();
  if (!prossimo || !ora) return null;
  return { quando: quandoBreve(prossimo.data, prossimo.inizio, ora.data), chi: persona(prossimo.persona)! };
}

/** Pillola in testata: "Prossimo posto libero: domani 9:30". */
export function ProssimoPill() {
  const t = useProssimoTesto();
  const { apriCassetto, prossimo } = useStato();
  return (
    <button
      className="prossimo"
      onClick={() => apriCassetto(prossimo ? { motivo: "prima", persona: prossimo.persona, data: prossimo.data, inizio: prossimo.inizio } : { motivo: "prima" })}
    >
      <span className="pallino" aria-hidden />
      <span>
        Prossimo posto libero
        <br />
        <b className="num">{t ? <Rullo testo={t.quando} /> : "…"}</b>
      </span>
    </button>
  );
}

/** Scheda sopra la foto dell'hero. */
export function PostoCard() {
  const t = useProssimoTesto();
  const { apriCassetto, prossimo } = useStato();
  return (
    <div className="posto-card">
      <p className="occhiello">Prossimo posto per una prima visita</p>
      <p className="quando num">{t ? <Rullo testo={t.quando} /> : " "}</p>
      <p className="morbido" style={{ fontSize: "0.9375rem", lineHeight: 1.4 }}>
        {t ? `con ${nomeCompleto(t.chi)}` : " "} · 45 minuti · 60 €
      </p>
      <button
        className="btn btn--bosco btn--piccolo"
        onClick={() => apriCassetto(prossimo ? { motivo: "prima", persona: prossimo.persona, data: prossimo.data, inizio: prossimo.inizio } : { motivo: "prima" })}
      >
        Prenota questo orario <Freccia size={18} />
      </button>
    </div>
  );
}

/** Barra fissa in basso su telefono: prezzi, prenotazione, telefono. A un tocco da ovunque. */
export function BarraMobile() {
  const t = useProssimoTesto();
  const { apriCassetto, prossimo, cassetto } = useStato();
  return (
    <nav className="barra" aria-label="Azioni rapide" hidden={cassetto.aperto}>
      <a className="barra-voce" href="#prezzi">
        <Foglio size={22} />
        Prezzi
      </a>
      <button
        className="barra-prenota"
        onClick={() => apriCassetto(prossimo ? { motivo: "prima", persona: prossimo.persona, data: prossimo.data, inizio: prossimo.inizio } : { motivo: "prima" })}
      >
        <small>Prossimo posto libero</small>
        <b className="num">{t ? <>Prenota {t.quando}</> : "Prenota la prima visita"}</b>
      </button>
      <a className="barra-voce" href={`tel:${STUDIO.telefonoLink}`}>
        <Telefono size={22} />
        Chiama
      </a>
    </nav>
  );
}

export function BottonePrenota({ className = "btn", testo = "Prenota la prima visita", motivo = "prima", persona: p }: { className?: string; testo?: string; motivo?: string; persona?: string }) {
  const { apriCassetto } = useStato();
  return (
    <button className={className} onClick={() => apriCassetto({ motivo, persona: p })}>
      <Calendario size={20} />
      {testo}
    </button>
  );
}
