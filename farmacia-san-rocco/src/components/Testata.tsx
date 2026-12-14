"use client";

import { statoApertura } from "@/lib/orari";
import { Croce } from "./Croce";
import { BottonePrenota } from "./prenota/BottonePrenota";
import { useOra } from "./useOra";

export function StatoApertura({ className = "" }: { className?: string }) {
  const ora = useOra();
  if (!ora) return <span className={`stato stato-vuoto ${className}`} aria-hidden />;
  const s = statoApertura(ora);
  return (
    <a href="#orari" className={`stato ${s.aperta ? "stato-aperta" : "stato-chiusa"} ${className}`}>
      <span className="stato-punto" aria-hidden />
      <span className="stato-titolo">{s.titolo}</span>
      <span className="stato-dettaglio">{s.dettaglio}</span>
    </a>
  );
}

export function Testata() {
  return (
    <header className="testata">
      <div className="testata-riga">
        <a href="#" className="marchio">
          <Croce size={26} className="marchio-croce" />
          <span className="marchio-nome">
            San Rocco
            <small>Farmacia · Alessandria</small>
          </span>
        </a>
        <nav aria-label="Sezioni" className="nav">
          <a href="#servizi">Servizi</a>
          <a href="#team">Chi siamo</a>
          <a href="#orari">Orari</a>
          <a href="#domande">Domande</a>
        </nav>
        <StatoApertura className="testata-stato" />
        <BottonePrenota className="btn btn-corallo btn-testata">
          <span className="solo-desk">Prenota un servizio</span>
          <span className="solo-mob">Prenota</span>
        </BottonePrenota>
      </div>
    </header>
  );
}
