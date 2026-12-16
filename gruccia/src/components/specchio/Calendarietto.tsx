"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { fasceDelGiorno, occupata, FASCE_SERA } from "@data/servizi";
import { prossimiGiorni, giornoBreve, isoGiorno } from "@/lib/giorni";

/** Il calendario che compare al centro dello specchio nel capitolo "Su appuntamento". */
export function Calendarietto() {
  const [giorni, setGiorni] = useState<Date[]>([]);
  const [scelto, setScelto] = useState(0);
  useEffect(() => {
    const t = setTimeout(() => setGiorni(prossimiGiorni(7)), 0);
    return () => clearTimeout(t);
  }, []);
  const g = giorni[scelto];
  const fasce = g ? fasceDelGiorno(g).filter((f) => !occupata(g, f)) : [];
  return (
    <div className="calendarietto" aria-label="Prossimi appuntamenti liberi">
      <p className="etichetta">Shopping privato · 60 minuti</p>
      <div className="cal-giorni" role="tablist">
        {giorni.map((d, i) => {
          const [gs, n] = giornoBreve(d);
          return (
            <button key={i} type="button" role="tab" aria-selected={i === scelto} className={`cal-giorno${i === scelto ? " scelto" : ""}`} onClick={() => setScelto(i)}>
              <span className="etichetta">{gs}</span>
              <span className="t-s">{n}</span>
            </button>
          );
        })}
      </div>
      <div className="cal-ore">
        {fasce.slice(0, 6).map((f) => (
          <Link key={f} href={`/su-appuntamento?servizio=privato&giorno=${g ? isoGiorno(g) : ""}&ora=${f}`} className="azione">
            ore {f}
            {FASCE_SERA.has(f) ? " · a boutique chiusa" : ""}
          </Link>
        ))}
      </div>
    </div>
  );
}
